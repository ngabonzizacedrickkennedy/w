// sheshape-fn/src/components/admin/programs/ProgramForm.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ProgramImageUpload } from "./ProgramImageUpload";
import { toast } from "react-toastify";
import { ArrowLeft, Save, Trash2 } from "lucide-react";

// Form validation schema
const programSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  difficultyLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  durationDays: z.coerce.number().min(1, "Duration must be at least 1 day"),
  price: z.coerce.number().min(0, "Price must be a positive number"),
  isActive: z.boolean(),
  imageUrl: z.string().optional(),
});

type ProgramFormValues = z.infer<typeof programSchema>;

interface ProgramFormProps {
  mode: "create" | "edit";
  programId?: string;
}

export function ProgramForm({ mode, programId }: ProgramFormProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(mode === "edit");
  const [error, setError] = useState<string | null>(null);
  const [programImage, setProgramImage] = useState<string>("");
  const [activeTab, setActiveTab] = useState("details");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ProgramFormValues>({
    resolver: zodResolver(programSchema),
    defaultValues: {
      title: "",
      description: "",
      difficultyLevel: "BEGINNER",
      durationDays: 30,
      price: 0,
      isActive: true,
      imageUrl: "",
    },
  });

  // Dynamic back path based on user role
  const getBackPath = () => {
    if (user?.role === "TRAINER") {
      return "/my-programs";
    } else if (user?.role === "ADMIN") {
      return "/admin/programs";
    }
    return "/my-programs";
  };

  const watchIsActive = watch("isActive");

  // Fetch program data if in edit mode
  useEffect(() => {
    if (mode === "edit" && programId) {
      const fetchProgram = async () => {
        try {
          setIsInitialLoading(true);
          const response = await api.get(`/api/gym/programs/${programId}`);
          const program = response.data;

          // Populate form with existing data
          reset({
            title: program.title,
            description: program.description,
            difficultyLevel: program.difficultyLevel,
            durationDays: program.durationDays,
            price: program.price,
            isActive: program.isActive,
            imageUrl: program.imageUrl || "",
          });

          // Set program image
          setProgramImage(program.imageUrl || "");
        } catch (err: unknown) {
          console.error("Error fetching program:", err);
          let errorMessage = "Failed to load program. Please try again.";

          if (err && typeof err === "object" && "response" in err) {
            const axiosError = err as {
              response?: {
                data?: {
                  message?: string;
                };
              };
            };
            errorMessage = axiosError.response?.data?.message || errorMessage;
          } else if (err instanceof Error) {
            errorMessage = err.message;
          }

          setError(errorMessage);
        } finally {
          setIsInitialLoading(false);
        }
      };

      fetchProgram();
    }
  }, [programId, mode, reset]);

  // Handle image upload
  const handleImageUpload = (imageUrl: string) => {
    setProgramImage(imageUrl);
    setValue("imageUrl", imageUrl);
  };

  // Handle form submission
  const onSubmit = async (data: ProgramFormValues): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      // Format data for API including image URL
      const formattedData = {
        ...data,
        durationDays: parseInt(data.durationDays.toString()),
        price: parseFloat(data.price.toString()),
        imageUrl: programImage || null,
      };

      if (mode === "edit" && programId) {
        await api.put(`/api/gym/programs/${programId}`, formattedData);
        toast.success("Program updated successfully");
      } else {
        await api.post(`/api/gym/programs`, formattedData);
        toast.success("Program created successfully");
      }

      router.push(getBackPath());
    } catch (err: unknown) {
      console.error("Error saving program:", err);

      let errorMessage = "Failed to save program. Please try again.";

      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };
        errorMessage = axiosError.response?.data?.message || errorMessage;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle program deletion
const handleDelete = async (): Promise<void> => {
  if (!programId) return;

  if (
    confirm(
      "Are you sure you want to delete this program? This action cannot be undone."
    )
  ) {
    try {
      await api.delete(`/api/gym/programs/${programId}`);
      toast.success("Program deleted successfully");
      router.push(getBackPath());
    } catch (err: any) {
      // Extract error message from response
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error ||
                          'Failed to delete program. It may have active users.';
      
      toast.error(errorMessage);
    }
  }
};
  if (isInitialLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="outline" onClick={() => router.push(getBackPath())}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">
          {mode === "create" ? "Create Program" : "Edit Program"}
        </h1>
        {mode === "edit" && (
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="details">Program Details</TabsTrigger>
            <TabsTrigger value="image">Featured Image</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="Program title"
                    {...register("title")}
                    disabled={isLoading}
                  />
                  {errors.title && (
                    <p className="text-sm text-destructive">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">
                    Description <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your program..."
                    rows={4}
                    {...register("description")}
                    disabled={isLoading}
                  />
                  {errors.description && (
                    <p className="text-sm text-destructive">
                      {errors.description.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="difficultyLevel">
                      Difficulty <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={watch("difficultyLevel")}
                      onValueChange={(value) =>
                        setValue(
                          "difficultyLevel",
                          value as "BEGINNER" | "INTERMEDIATE" | "ADVANCED"
                        )
                      }
                      disabled={isLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select difficulty" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BEGINNER">Beginner</SelectItem>
                        <SelectItem value="INTERMEDIATE">
                          Intermediate
                        </SelectItem>
                        <SelectItem value="ADVANCED">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.difficultyLevel && (
                      <p className="text-sm text-destructive">
                        {errors.difficultyLevel.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="durationDays">
                      Duration (days){" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="durationDays"
                      type="number"
                      min="1"
                      placeholder="30"
                      {...register("durationDays")}
                      disabled={isLoading}
                    />
                    {errors.durationDays && (
                      <p className="text-sm text-destructive">
                        {errors.durationDays.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">
                      Price ($) <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="29.99"
                      {...register("price")}
                      disabled={isLoading}
                    />
                    {errors.price && (
                      <p className="text-sm text-destructive">
                        {errors.price.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="isActive">Active Status</Label>
                    <p className="text-sm text-muted-foreground">
                      {watchIsActive
                        ? "Program is visible and available"
                        : "Program is hidden"}
                    </p>
                  </div>
                  <Switch
                    id="isActive"
                    checked={watchIsActive}
                    onCheckedChange={(checked) => setValue("isActive", checked)}
                    disabled={isLoading}
                  />
                </div>
              </CardContent>

              <CardFooter className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(getBackPath())}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
                  <Save className="mr-2 h-4 w-4" />
                  {mode === "create" ? "Create Program" : "Save Changes"}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="image" className="space-y-4">
            <Card>
              <ProgramImageUpload
                imageUrl={programImage}
                onImageUploaded={handleImageUpload}
              />
            </Card>
          </TabsContent>
        </Tabs>
      </form>
    </div>
  );
}
