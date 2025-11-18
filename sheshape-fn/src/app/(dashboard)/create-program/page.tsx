// src/app/(dashboard)/create-program/page.tsx
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ArrowLeft, Save, Dumbbell, Upload, X, Image as ImageIcon } from "lucide-react";
import { toast } from "react-toastify";
import Image from "next/image";

// Form schema
const programSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  difficultyLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  durationDays: z.coerce.number().min(1, "Duration must be at least 1 day"),
  price: z.coerce.number().min(0, "Price cannot be negative"),
  isActive: z.boolean().default(true),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  targetGoals: z.array(z.string()).optional(),
  equipmentNeeded: z.array(z.string()).optional(),
  bodyFocus: z.array(z.string()).optional(),
  imageUrl: z.string().optional(),
});

type ProgramFormValues = z.infer<typeof programSchema>;

// Categories from backend enum
const CATEGORIES = [
  { value: "STRENGTH", label: "Strength Training" },
  { value: "CARDIO", label: "Cardio & Endurance" },
  { value: "YOGA", label: "Yoga & Flexibility" },
  { value: "PILATES", label: "Pilates" },
  { value: "HIIT", label: "High Intensity Interval Training" },
  { value: "WEIGHT_LOSS", label: "Weight Loss" },
  { value: "MUSCLE_BUILDING", label: "Muscle Building" },
  { value: "REHABILITATION", label: "Rehabilitation & Recovery" },
  { value: "FUNCTIONAL", label: "Functional Fitness" },
  { value: "DANCE", label: "Dance Fitness" },
  { value: "OUTDOOR", label: "Outdoor Activities" },
  { value: "GENERAL_FITNESS", label: "General Fitness" },
];

// Common options for multi-select fields
const EQUIPMENT_OPTIONS = [
  "Dumbbells",
  "Barbell",
  "Kettlebell",
  "Resistance Bands",
  "Pull-up Bar",
  "Bench",
  "Yoga Mat",
  "Foam Roller",
  "Jump Rope",
  "Medicine Ball",
  "TRX",
  "None Required",
];

const BODY_FOCUS_OPTIONS = [
  "Full Body",
  "Upper Body",
  "Lower Body",
  "Core",
  "Arms",
  "Legs",
  "Back",
  "Chest",
  "Shoulders",
  "Glutes",
];

const TARGET_GOALS = [
  "Weight Loss",
  "Muscle Gain",
  "Strength Building",
  "Endurance",
  "Flexibility",
  "Toning",
  "Athletic Performance",
  "General Fitness",
  "Rehabilitation",
  "Stress Relief",
];

export default function CreateProgramPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State for multi-select fields
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [selectedBodyFocus, setSelectedBodyFocus] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");

  // Image upload state
  const [programImage, setProgramImage] = useState<string>("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProgramFormValues>({
    resolver: zodResolver(programSchema),
    defaultValues: {
      title: "",
      description: "",
      difficultyLevel: "BEGINNER",
      durationDays: 30,
      price: 0,
      isActive: true,
      category: "",
      tags: [],
      targetGoals: [],
      equipmentNeeded: [],
      bodyFocus: [],
      imageUrl: "",
    },
  });

  const watchIsActive = watch("isActive");
  const watchDifficultyLevel = watch("difficultyLevel");
  const watchCategory = watch("category");

  // Handlers for multi-select
  const toggleItem = (
    item: string,
    list: string[],
    setList: (items: string[]) => void
  ) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const addCustomTag = () => {
    if (customTag.trim() && !selectedTags.includes(customTag.trim())) {
      setSelectedTags([...selectedTags, customTag.trim()]);
      setCustomTag("");
    }
  };

  const removeTag = (tag: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== tag));
  };

  // Image upload handlers
  const handleSelectFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should not exceed 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setProgramImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    await uploadImage(file);
  };

  const uploadImage = async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    try {
      setIsUploadingImage(true);
      const response = await api.post("/api/uploads/program-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const uploadedImageUrl = response.data.imageUrl;
      setProgramImage(uploadedImageUrl);
      setValue("imageUrl", uploadedImageUrl);
      toast.success("Program image uploaded successfully");
    } catch (error: any) {
      console.error("Upload error:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Upload failed");
      setProgramImage("");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setProgramImage("");
    setValue("imageUrl", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (data: ProgramFormValues) => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Merge form data with state arrays
      const programData = {
        ...data,
        tags: selectedTags,
        targetGoals: selectedGoals,
        equipmentNeeded: selectedEquipment,
        bodyFocus: selectedBodyFocus,
        imageUrl: programImage || null,
      };

      const response = await api.post("/api/gym/programs", programData);
      toast.success("Program created successfully!");
      router.push("/my-programs");
    } catch (err: any) {
      console.error("Failed to create program:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Failed to create program. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Create New Program</h1>
            <p className="text-muted-foreground mt-1">
              Design a new fitness program for your clients
            </p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Dumbbell className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>Program Details</CardTitle>
              <CardDescription>
                Fill in the information below to create your program
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Featured Image Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Featured Image</h3>
              <p className="text-sm text-muted-foreground">
                Upload an image to appear as the featured image for your program. Recommended size: 1200 x 630 pixels.
              </p>

              {programImage ? (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border">
                  <Image src={programImage} alt="Program featured image" fill className="object-cover" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={handleRemoveImage}
                    disabled={isUploadingImage}
                  >
                    <X className="h-4 w-4 mr-1" />
                    Remove
                  </Button>
                </div>
              ) : (
                <div className="w-full aspect-video bg-neutral-100 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border">
                  <ImageIcon className="h-12 w-12 text-neutral-400 mb-2" />
                  <p className="text-sm text-neutral-600">No image uploaded</p>
                </div>
              )}

              <div className="flex gap-2">
                <Button type="button" onClick={handleSelectFile} disabled={isUploadingImage} className="w-full">
                  {isUploadingImage ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      {programImage ? "Change Image" : "Upload Image"}
                    </>
                  )}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={isUploadingImage}
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Supported formats: JPG, PNG, WebP. Maximum size: 5MB.
              </p>
            </div>

            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Basic Information</h3>

              <div className="space-y-2">
                <Label htmlFor="title">
                  Program Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="e.g., 8-Week Muscle Building Program"
                  {...register("title")}
                  disabled={isSubmitting}
                  className={errors.title ? "border-red-500" : ""}
                />
                {errors.title && (
                  <p className="text-red-500 text-sm">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">
                  Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe your program, what it includes, and who it's for..."
                  rows={5}
                  {...register("description")}
                  disabled={isSubmitting}
                  className={errors.description ? "border-red-500" : ""}
                />
                {errors.description && (
                  <p className="text-red-500 text-sm">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>

            {/* Program Settings */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Program Settings</h3>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={watchCategory}
                  onValueChange={(value) => setValue("category", value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="difficultyLevel">
                    Difficulty Level <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={watchDifficultyLevel}
                    onValueChange={(value) =>
                      setValue("difficultyLevel", value as any)
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="difficultyLevel">
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BEGINNER">Beginner</SelectItem>
                      <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                      <SelectItem value="ADVANCED">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.difficultyLevel && (
                    <p className="text-red-500 text-sm">
                      {errors.difficultyLevel.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="durationDays">
                    Duration (Days) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="durationDays"
                    type="number"
                    min="1"
                    placeholder="e.g., 30"
                    {...register("durationDays")}
                    disabled={isSubmitting}
                    className={errors.durationDays ? "border-red-500" : ""}
                  />
                  {errors.durationDays && (
                    <p className="text-red-500 text-sm">
                      {errors.durationDays.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">
                  Price ($) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g., 49.99"
                  {...register("price")}
                  disabled={isSubmitting}
                  className={errors.price ? "border-red-500" : ""}
                />
                {errors.price && (
                  <p className="text-red-500 text-sm">{errors.price.message}</p>
                )}
                <p className="text-sm text-muted-foreground">
                  Set to 0 for free programs
                </p>
              </div>
            </div>

            {/* Target Goals */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Target Goals</h3>
              <p className="text-sm text-muted-foreground">
                Select the primary fitness goals this program addresses
              </p>
              <div className="flex flex-wrap gap-2">
                {TARGET_GOALS.map((goal) => (
                  <Badge
                    key={goal}
                    variant={
                      selectedGoals.includes(goal) ? "default" : "outline"
                    }
                    className="cursor-pointer hover:bg-primary/80"
                    onClick={() =>
                      toggleItem(goal, selectedGoals, setSelectedGoals)
                    }
                  >
                    {goal}
                  </Badge>
                ))}
              </div>
              {selectedGoals.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  Selected: {selectedGoals.join(", ")}
                </p>
              )}
            </div>

            {/* Equipment Needed */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Equipment Needed</h3>
              <p className="text-sm text-muted-foreground">
                Select all equipment required for this program
              </p>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map((equipment) => (
                  <Badge
                    key={equipment}
                    variant={
                      selectedEquipment.includes(equipment)
                        ? "default"
                        : "outline"
                    }
                    className="cursor-pointer hover:bg-primary/80"
                    onClick={() =>
                      toggleItem(
                        equipment,
                        selectedEquipment,
                        setSelectedEquipment
                      )
                    }
                  >
                    {equipment}
                  </Badge>
                ))}
              </div>
              {selectedEquipment.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  Selected: {selectedEquipment.join(", ")}
                </p>
              )}
            </div>

            {/* Body Focus */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Body Focus Areas</h3>
              <p className="text-sm text-muted-foreground">
                Select which body parts this program targets
              </p>
              <div className="flex flex-wrap gap-2">
                {BODY_FOCUS_OPTIONS.map((focus) => (
                  <Badge
                    key={focus}
                    variant={
                      selectedBodyFocus.includes(focus) ? "default" : "outline"
                    }
                    className="cursor-pointer hover:bg-primary/80"
                    onClick={() =>
                      toggleItem(focus, selectedBodyFocus, setSelectedBodyFocus)
                    }
                  >
                    {focus}
                  </Badge>
                ))}
              </div>
              {selectedBodyFocus.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  Selected: {selectedBodyFocus.join(", ")}
                </p>
              )}
            </div>

            {/* Tags */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Tags</h3>
              <p className="text-sm text-muted-foreground">
                Add custom tags to help users find your program
              </p>
              <div className="flex gap-2">
                <Input
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  placeholder="Add a tag (e.g., 'beginner-friendly')"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomTag();
                    }
                  }}
                  disabled={isSubmitting}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addCustomTag}
                  disabled={isSubmitting || !customTag.trim()}
                >
                  Add
                </Button>
              </div>
              {selectedTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedTags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1 hover:text-destructive"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Visibility */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Visibility</h3>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <Label htmlFor="isActive" className="text-base font-medium">
                    Active Status
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {watchIsActive
                      ? "Program is visible and available for purchase"
                      : "Program is hidden and not available"}
                  </p>
                </div>
                <Switch
                  id="isActive"
                  checked={watchIsActive}
                  onCheckedChange={(checked) => setValue("isActive", checked)}
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-between border-t pt-6">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoadingSpinner size="sm" className="mr-2" />}
              <Save className="mr-2 h-4 w-4" />
              Create Program
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Info Box */}
      <Card className="mt-6 bg-muted/50">
        <CardContent className="pt-6">
          <h4 className="font-semibold mb-2">Next Steps</h4>
          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
            <li>After creating the program, you can add workout sessions</li>
            <li>Add exercises, videos, and detailed instructions</li>
            <li>Set the program as active when ready to publish</li>
            <li>Monitor enrollments from your dashboard</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}