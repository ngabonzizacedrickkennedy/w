// src/components/admin/programs/SessionForm.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { api } from "@/lib/api";
import { toast } from "react-toastify";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  ArrowLeft,
  Save,
  Trash2,
  Upload,
  X,
  Video as VideoIcon,
} from "lucide-react";

// Define session interface
interface GymSession {
  id: number;
  title: string;
  description?: string;
  videoUrl?: string;
  durationMinutes?: number;
  sessionOrder: number;
  programId: number;
  createdAt: string;
  updatedAt: string;
}

// Define API error response type
interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

// Define form schema with Zod
const sessionSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters" }),
  description: z.string().optional(),
  videoUrl: z
    .string()
    .url({ message: "Please enter a valid URL" })
    .optional()
    .or(z.literal("")),
  durationMinutes: z
    .string()
    .refine((val) => !val || !isNaN(parseInt(val)), {
      message: "Duration must be a valid number",
    })
    .transform((val) => (val ? parseInt(val) : undefined)),
  sessionOrder: z.string().transform((val) => parseInt(val)),
});

type SessionFormValues = z.infer<typeof sessionSchema>;

interface SessionFormProps {
  programId: string;
  sessionId?: string;
  mode: "create" | "edit";
  isTrainer?: boolean;
}

export function SessionForm({ programId, sessionId, mode, isTrainer = false }: SessionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(mode === "edit");
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Initialize form
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      title: "",
      description: "",
      videoUrl: "",
      durationMinutes: 1,
      sessionOrder: 1,
    },
  });

  const currentVideoUrl = watch("videoUrl");

  // If editing, fetch session data
  useEffect(() => {
    if (mode === "edit" && sessionId) {
      const fetchSession = async () => {
        try {
          setIsInitialLoading(true);
          const response = await api.get(`/api/gym/sessions/${sessionId}`);
          const session: GymSession = response.data;

          // Set form values
          reset({
            title: session.title,
            description: session.description || "",
            videoUrl: session.videoUrl || "",
            durationMinutes: session.durationMinutes,
            sessionOrder: session.sessionOrder,
          });

          if (session.videoUrl) {
            setUploadedVideoUrl(session.videoUrl);
          }
        } catch (err) {
          console.error("Error fetching session:", err);
          setError("Failed to load session data. Please try again.");
        } finally {
          setIsInitialLoading(false);
        }
      };

      fetchSession();
    } else if (mode === "create") {
      // For new sessions, determine the next session order
      const fetchSessionsCount = async () => {
        try {
          const response = await api.get(
            `/api/gym/programs/${programId}/sessions`
          );
          const sessions: GymSession[] = response.data;

          // Set the next order number
          if (sessions.length > 0) {
            const maxOrder = Math.max(
              ...sessions.map((s: GymSession) => s.sessionOrder)
            );
            setValue("sessionOrder", maxOrder + 1);
          } else {
            setValue("sessionOrder", 1);
          }
        } catch (err) {
          console.error("Error fetching sessions count:", err);
          // Default to 1 if there's an error
          setValue("sessionOrder", 1);
        }
      };

      fetchSessionsCount();
    }
  }, [programId, sessionId, mode, reset, setValue]);

  // Handle video file selection
  const handleVideoFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("video/")) {
      toast.error("Please select a valid video file");
      return;
    }

    // Validate file size (100MB max)
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      toast.error("Video file size must not exceed 100MB");
      return;
    }

    setSelectedVideo(file);
  };

  // Upload video to S3
  // src/components/admin/programs/SessionForm.tsx

  // Replace the uploadVideo function with this:
  const uploadVideo = async () => {
    if (!selectedVideo) {
      toast.error("Please select a video file first");
      return;
    }

    setIsUploadingVideo(true);

    try {
      const formData = new FormData();
      formData.append("video", selectedVideo);

      const response = await api.post("/api/uploads/session-video", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 300000, // 5 minutes for video uploads (instead of 30 seconds)
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            console.log(`Upload progress: ${percentCompleted}%`);
            // Optional: You can add a progress bar here
          }
        },
      });

      const videoUrl = response.data.videoUrl;

      // Update form with uploaded video URL
      setValue("videoUrl", videoUrl);
      setUploadedVideoUrl(videoUrl);
      setSelectedVideo(null);

      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      toast.success("Video uploaded successfully");
    } catch (err) {
      console.error("Error uploading video:", err);
      toast.error("Failed to upload video. Please try again.");
    } finally {
      setIsUploadingVideo(false);
    }
  };
  // Remove uploaded video
  const removeVideo = () => {
    setValue("videoUrl", "");
    setUploadedVideoUrl("");
    setSelectedVideo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle form submission
  const onSubmit = async (data: SessionFormValues) => {
    setIsLoading(true);
    setError(null);

    try {
      // Format data for API
      const formattedData = {
        ...data,
        sessionOrder: parseInt(data.sessionOrder.toString()),
        durationMinutes: data.durationMinutes,
        // Convert empty strings to null
        videoUrl: data.videoUrl === "" ? null : data.videoUrl,
        description: data.description === "" ? null : data.description,
      };

      if (mode === "edit" && sessionId) {
        // Update existing session
        await api.put(`/api/gym/sessions/${sessionId}`, formattedData);
        toast.success("Session updated successfully");
      } else {
        // Create new session
        await api.post(
          `/api/gym/programs/${programId}/sessions`,
          formattedData
        );
        toast.success("Session created successfully");
      }

      // Navigate back to program details
     // Navigate back to program details
      const viewRoute = isTrainer 
        ? `/trainer/programs/view/${programId}`
        : `/admin/programs/view/${programId}`;
      router.push(viewRoute);
    } catch (err: unknown) {
      console.error("Error saving session:", err);

      // Type guard for API error response
      let errorMessage = "Failed to save session. Please try again.";

      if (err && typeof err === "object" && "response" in err) {
        const apiError = err as ApiErrorResponse;
        errorMessage = apiError.response?.data?.message || errorMessage;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle session deletion
  const deleteSession = async () => {
    if (!sessionId) return;

    if (
      !confirm(
        "Are you sure you want to delete this session? This action cannot be undone."
      )
    ) {
      return;
    }

    setIsLoading(true);

    try {
      await api.delete(`/api/gym/sessions/${sessionId}`);
      toast.success("Session deleted successfully");
      const viewRoute = isTrainer 
        ? `/trainer/programs/view/${programId}`
        : `/admin/programs/view/${programId}`;
      router.push(viewRoute);
    } catch (err) {
      console.error("Error deleting session:", err);
      toast.error("Failed to delete session");
    } finally {
      setIsLoading(false);
    }
  };

  if (isInitialLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => {
          const viewRoute = isTrainer 
            ? `/trainer/programs/view/${programId}`
            : `/admin/programs/view/${programId}`;
          router.push(viewRoute);
        }}
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Program
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>
            {mode === "create" ? "Create New Session" : "Edit Session"}
          </CardTitle>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Session Title *</Label>
                <Input
                  id="title"
                  {...register("title")}
                  disabled={isLoading}
                  placeholder="e.g., Chest and Triceps Day"
                  className={errors.title ? "border-red-500" : ""}
                />
                {errors.title && (
                  <p className="text-red-500 text-sm">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  {...register("description")}
                  disabled={isLoading}
                  rows={4}
                  placeholder="Describe what this session covers..."
                />
              </div>

              {/* Video Upload Section */}
              <div className="space-y-4 border rounded-lg p-4 bg-neutral-50">
                <Label>Session Video</Label>

                {uploadedVideoUrl ? (
                  // Show uploaded video
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded">
                      <div className="flex items-center space-x-2">
                        <VideoIcon className="h-5 w-5 text-green-600" />
                        <span className="text-sm text-green-700 font-medium">
                          Video uploaded
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={removeVideo}
                        disabled={isLoading}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>

                    <video
                      src={uploadedVideoUrl}
                      controls
                      className="w-full rounded border"
                      style={{ maxHeight: "300px" }}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : (
                  // Show upload interface
                  <div className="space-y-3">
                    {selectedVideo ? (
                      // File selected, show upload button
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded">
                          <div className="flex items-center space-x-2">
                            <VideoIcon className="h-5 w-5 text-blue-600" />
                            <div>
                              <p className="text-sm font-medium text-blue-700">
                                {selectedVideo.name}
                              </p>
                              <p className="text-xs text-blue-600">
                                {(selectedVideo.size / (1024 * 1024)).toFixed(
                                  2
                                )}{" "}
                                MB
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedVideo(null);
                              if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                              }
                            }}
                            disabled={isUploadingVideo}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>

                        <Button
                          type="button"
                          onClick={uploadVideo}
                          disabled={isUploadingVideo}
                          className="w-full"
                        >
                          {isUploadingVideo ? (
                            <>
                              <LoadingSpinner size="sm" className="mr-2" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="mr-2 h-4 w-4" />
                              Upload Video
                            </>
                          )}
                        </Button>
                      </div>
                    ) : (
                      // No file selected, show file input
                      <div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="video/*"
                          onChange={handleVideoFileChange}
                          className="hidden"
                          id="video-upload"
                          disabled={isLoading || isUploadingVideo}
                        />
                        <label htmlFor="video-upload">
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading || isUploadingVideo}
                            asChild
                          >
                            <span>
                              <Upload className="mr-2 h-4 w-4" />
                              Select Video File
                            </span>
                          </Button>
                        </label>
                        <p className="text-xs text-neutral-500 mt-2">
                          Maximum file size: 100MB. Supported formats: MP4, MOV,
                          AVI, etc.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="durationMinutes">
                    Duration in Minutes (Optional)
                  </Label>
                  <Input
                    id="durationMinutes"
                    type="number"
                    {...register("durationMinutes")}
                    disabled={isLoading}
                    min="1"
                    placeholder="e.g., 45"
                    className={errors.durationMinutes ? "border-red-500" : ""}
                  />
                  {errors.durationMinutes && (
                    <p className="text-red-500 text-sm">
                      {errors.durationMinutes.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sessionOrder">Session Order *</Label>
                  <Input
                    id="sessionOrder"
                    type="number"
                    {...register("sessionOrder")}
                    disabled={isLoading}
                    min="1"
                    className={errors.sessionOrder ? "border-red-500" : ""}
                  />
                  {errors.sessionOrder && (
                    <p className="text-red-500 text-sm">
                      {errors.sessionOrder.message}
                    </p>
                  )}
                  <p className="text-sm text-neutral-500">
                    The order in which this session appears in the program.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-between">
           <Button
  variant="outline"
  type="button"
  onClick={() => {
    const viewRoute = isTrainer 
      ? `/trainer/programs/view/${programId}`
      : `/admin/programs/view/${programId}`;
    router.push(viewRoute);
  }}
  disabled={isLoading || isUploadingVideo}
>
  Cancel
</Button>
            <div className="flex space-x-2">
              {mode === "edit" && (
                <Button
                  variant="destructive"
                  type="button"
                  disabled={isLoading || isUploadingVideo}
                  onClick={deleteSession}
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </Button>
              )}
              <Button type="submit" disabled={isLoading || isUploadingVideo}>
                {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
                <Save className="mr-2 h-4 w-4" />
                {mode === "create" ? "Create Session" : "Save Changes"}
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
