"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import * as z from "zod";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  User,
  Phone,
  Upload,
  AlertTriangle,
  Calendar,
  MapPin,
  Weight,
  Ruler,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Heart,
  Shield,
  Clock,
} from "lucide-react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Progress } from "@/components/ui/progress";

// ENHANCED Form schema with clear error messages
const profileSetupSchema = z.object({
  // Personal Information
  firstName: z.string().min(1, { message: "First name is required" }),
  lastName: z.string().min(1, { message: "Last name is required" }),
  dateOfBirth: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"]).optional(),
  phoneNumber: z.string().optional(),

  // Physical Attributes with clear validation messages
  heightCm: z
    .number()
    .min(100, { message: "Height must be at least 100 cm" })
    .max(250, { message: "Height cannot exceed 250 cm" })
    .optional()
    .or(z.nan())
    .transform((val) => (isNaN(val as number) ? undefined : val)),
  currentWeightKg: z
    .number()
    .min(30, { message: "Weight must be at least 30 kg" })
    .max(300, { message: "Weight cannot exceed 300 kg" })
    .optional()
    .or(z.nan())
    .transform((val) => (isNaN(val as number) ? undefined : val)),
  targetWeightKg: z
    .number()
    .min(30, { message: "Target weight must be at least 30 kg" })
    .max(300, { message: "Target weight cannot exceed 300 kg" })
    .optional()
    .or(z.nan())
    .transform((val) => (isNaN(val as number) ? undefined : val)),

  // Fitness Information
  fitnessLevel: z
    .enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"])
    .optional(),
  primaryGoal: z
    .enum([
      "WEIGHT_LOSS",
      "MUSCLE_GAIN",
      "STRENGTH_BUILDING",
      "ENDURANCE",
      "FLEXIBILITY",
      "GENERAL_FITNESS",
    ])
    .optional(),

  // Fitness Details with clear validation
  workoutFrequency: z
    .number()
    .min(1, { message: "Must be at least 1 workout per week" })
    .max(7, { message: "Cannot exceed 7 workouts per week" })
    .optional()
    .or(z.nan())
    .transform((val) => (isNaN(val as number) ? undefined : val)),
  workoutDuration: z
    .number()
    .min(15, { message: "Workout must be at least 15 minutes" })
    .max(180, { message: "Workout cannot exceed 180 minutes" })
    .optional()
    .or(z.nan())
    .transform((val) => (isNaN(val as number) ? undefined : val)),
  preferredWorkoutDays: z.array(z.string()).optional(),
  preferredWorkoutTimes: z.array(z.string()).optional(),

  // Health Information
  healthConditions: z.array(z.string()).optional(),
  medications: z.array(z.string()).optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  dietaryRestrictions: z.array(z.string()).optional(),

  // Preferences
  timezone: z.string().optional(),
  language: z.string().optional(),
  emailNotifications: z.boolean().optional(),
  pushNotifications: z.boolean().optional(),
  privacyLevel: z.enum(["PUBLIC", "FRIENDS", "PRIVATE"]).optional(),
});

type ProfileSetupFormValues = z.infer<typeof profileSetupSchema>;

// ========== ROLE-BASED LABEL MAPPING FUNCTION ==========
const getFieldLabel = (fieldName: string, userRole: string | undefined): string => {
  // CLIENT - keep original labels (or undefined/ADMIN/other roles)
  if (!userRole || userRole === "CLIENT" || userRole === "ADMIN") {
    const clientLabels: Record<string, string> = {
      workoutFrequency: "Workouts per week (1-7)",
      primaryGoal: "Primary Fitness Goal",
      workoutDuration: "Workout duration (minutes) (15-180)",
      healthConditions: "Health Conditions (if any)",
      medications: "Current Medications (if any)",
      preferredWorkoutDays: "Preferred Workout Days",
      dietaryRestrictions: "Dietary Restrictions (if any)",
      fitnessLevel: "Fitness Level",
    };
    return clientLabels[fieldName] || fieldName;
  }

  // TRAINER - custom labels
  if (userRole === "TRAINER") {
    const trainerLabels: Record<string, string> = {
      workoutFrequency: "Available workout per week",
      primaryGoal: "Primary Specialism",
      workoutDuration: "Coaching minutes per week",
      healthConditions: "Acceptable trainee conditions",
      medications: "Acceptable medications for trainee",
      preferredWorkoutDays: "Available workout days",
      dietaryRestrictions: "Acceptable trainee dietary restrictions",
      fitnessLevel: "Fitness Level",
    };
    return trainerLabels[fieldName] || fieldName;
  }

  // NUTRITIONIST - custom labels
  if (userRole === "NUTRITIONIST") {
    const nutritionistLabels: Record<string, string> = {
      fitnessLevel: "Nutrition level",
      workoutFrequency: "Meal plan per week",
      workoutDuration: "Therapy duration (minutes)",
      preferredWorkoutDays: "Preferred plan days",
      dietaryRestrictions: "Acceptable dietary restrictions",
      primaryGoal: "Primary Fitness Goal",
      healthConditions: "Health Conditions (if any)",
      medications: "Current Medications (if any)",
    };
    return nutritionistLabels[fieldName] || fieldName;
  }

  // Fallback
  return fieldName;
};

export function ProfileSetupForm() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("personal");
  const [setupProgress, setSetupProgress] = useState(0);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, setupProfile, uploadProfileImage } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    getValues,
    trigger,
  } = useForm<ProfileSetupFormValues>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: {
      firstName: user?.profile?.firstName || "",
      lastName: user?.profile?.lastName || "",
      phoneNumber: user?.profile?.phoneNumber || "",
      gender: undefined,
      dateOfBirth: "",
      timezone: "UTC",
      language: "en",
      fitnessLevel: "BEGINNER",
      primaryGoal: "GENERAL_FITNESS",
      healthConditions: [],
      medications: [],
      emergencyContactName: "",
      emergencyContactPhone: "",
      dietaryRestrictions: [],
      emailNotifications: true,
      pushNotifications: true,
      privacyLevel: "PRIVATE",
      preferredWorkoutDays: [],
      preferredWorkoutTimes: [],
      workoutFrequency: undefined,
      workoutDuration: undefined,
      heightCm: undefined,
      currentWeightKg: undefined,
      targetWeightKg: undefined,
    },
    mode: "onChange",
  });

  // Update progress bar
  const updateProgress = useCallback(() => {
    const values = getValues();
    let completedFields = 0;
    let totalFields = 0;

    const basicFields = ["firstName", "lastName"];
    basicFields.forEach((field) => {
      totalFields++;
      if (values[field as keyof ProfileSetupFormValues]) completedFields++;
    });

    const optionalFields = [
      "phoneNumber",
      "gender",
      "dateOfBirth",
      "heightCm",
      "currentWeightKg",
      "fitnessLevel",
      "primaryGoal",
      "timezone",
    ];
    optionalFields.forEach((field) => {
      totalFields++;
      if (values[field as keyof ProfileSetupFormValues]) completedFields++;
    });

    if (values.preferredWorkoutDays && values.preferredWorkoutDays.length > 0) {
      completedFields++;
    }
    totalFields++;

    if (values.dietaryRestrictions && values.dietaryRestrictions.length > 0) {
      completedFields++;
    }
    totalFields++;

    totalFields++;
    if (profileImage) completedFields++;

    const progress = Math.round((completedFields / totalFields) * 100);
    setSetupProgress(progress);
  }, [getValues, profileImage]);

  const watchedValues = watch();

  useEffect(() => {
    updateProgress();
  }, [watchedValues, updateProgress]);

 const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  // Validate file type
  if (!file.type.startsWith('image/')) {
    setError('Please select a valid image file');
    return;
  }

  // Validate file size (5MB limit)
  if (file.size > 5 * 1024 * 1024) {
    setError('Image file size must not exceed 5MB');
    return;
  }

  // Display preview immediately using FileReader
  const reader = new FileReader();
  reader.onload = (e) => {
    setProfileImage(e.target?.result as string);
  };
  reader.readAsDataURL(file);

  // Upload the image
  try {
    setIsLoading(true);
    
    // Upload the file to S3 and get the URL
    const imageUrl = await uploadProfileImage(file);
    
    console.log('Uploaded image URL:', imageUrl);
    
    // Replace preview with S3 URL
    setProfileImage(imageUrl);
    updateProgress();
    
    setSuccessMessage('Profile picture uploaded successfully!');
    setTimeout(() => setSuccessMessage(null), 3000);
  } catch (error) {
    console.error('Profile picture upload error:', error);
    setError('Failed to upload profile picture. Please try again.');
    setProfileImage(null);
  } finally {
    setIsLoading(false);
  }
};

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const nextTab = async () => {
    // Validate current tab before moving forward
    let isValid = true;
    
    if (activeTab === "personal") {
      isValid = await trigger(["firstName", "lastName"]);
      if (isValid) setActiveTab("fitness");
    } else if (activeTab === "fitness") {
      isValid = await trigger(["heightCm", "currentWeightKg", "targetWeightKg", "workoutFrequency", "workoutDuration"]);
      if (isValid) setActiveTab("health");
    } else if (activeTab === "health") {
      setActiveTab("preferences");
    }
  };

  const previousTab = () => {
    if (activeTab === "preferences") setActiveTab("health");
    else if (activeTab === "health") setActiveTab("fitness");
    else if (activeTab === "fitness") setActiveTab("personal");
  };

  const toggleWorkoutDay = (day: string) => {
    const currentDays = getValues("preferredWorkoutDays") || [];
    if (currentDays.includes(day)) {
      setValue(
        "preferredWorkoutDays",
        currentDays.filter((d) => d !== day)
      );
    } else {
      setValue("preferredWorkoutDays", [...currentDays, day]);
    }
    updateProgress();
  };

  const toggleDietaryRestriction = (restriction: string) => {
    const currentRestrictions = getValues("dietaryRestrictions") || [];
    if (currentRestrictions.includes(restriction)) {
      setValue(
        "dietaryRestrictions",
        currentRestrictions.filter((r) => r !== restriction)
      );
    } else {
      setValue("dietaryRestrictions", [...currentRestrictions, restriction]);
    }
    updateProgress();
  };

  const toggleHealthCondition = (condition: string) => {
    const currentConditions = getValues("healthConditions") || [];
    if (currentConditions.includes(condition)) {
      setValue(
        "healthConditions",
        currentConditions.filter((c) => c !== condition)
      );
    } else {
      setValue("healthConditions", [...currentConditions, condition]);
    }
    updateProgress();
  };

  const toggleMedication = (medication: string) => {
    const currentMedications = getValues("medications") || [];
    if (currentMedications.includes(medication)) {
      setValue(
        "medications",
        currentMedications.filter((m) => m !== medication)
      );
    } else {
      setValue("medications", [...currentMedications, medication]);
    }
    updateProgress();
  };

  const onSubmit = async (data: ProfileSetupFormValues) => {
    setError(null);
    setIsLoading(true);

    try {
      const profileData = {
        firstName: data.firstName,
        lastName: data.lastName,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        phoneNumber: data.phoneNumber,
        heightCm: data.heightCm,
        currentWeightKg: data.currentWeightKg,
        targetWeightKg: data.targetWeightKg,
        fitnessLevel: data.fitnessLevel,
        primaryGoal: data.primaryGoal,
        workoutFrequency: data.workoutFrequency,
        workoutDuration: data.workoutDuration,
        preferredWorkoutDays: data.preferredWorkoutDays,
        preferredWorkoutTimes: data.preferredWorkoutTimes,
        healthConditions: data.healthConditions || [],
        medications: data.medications || [],
        emergencyContactName: data.emergencyContactName,
        emergencyContactPhone: data.emergencyContactPhone,
        dietaryRestrictions: data.dietaryRestrictions || [],
        timezone: data.timezone,
        language: data.language || "en",
        emailNotifications: data.emailNotifications ?? true,
        pushNotifications: data.pushNotifications ?? true,
        privacyLevel: data.privacyLevel || "PRIVATE",
      };

      console.log("Sending profile data:", profileData);

      await setupProfile(profileData);

      setSuccessMessage("Profile setup completed successfully!");
    } catch (err) {
      console.error("Profile setup error:", err);
      setError("Profile setup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const firstName = watch("firstName");
  const lastName = watch("lastName");
  const isPersonalInfoComplete = firstName && lastName;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="space-y-2 text-center">
        <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
        <CardDescription>
          Let&apos;s personalize your experience to help you achieve your
          fitness goals
        </CardDescription>
        <div className="mt-4">
          <Progress value={setupProgress} className="h-2" />
          <p className="text-xs text-neutral-500 mt-1 text-right">
            {setupProgress}% Complete
          </p>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4 mr-2" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {successMessage && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
            <AlertDescription className="text-green-800">
              {successMessage}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4 mb-8">
              <TabsTrigger value="personal">Personal</TabsTrigger>
              <TabsTrigger value="fitness" disabled={!isPersonalInfoComplete}>
                Fitness
              </TabsTrigger>
              <TabsTrigger value="health" disabled={!isPersonalInfoComplete}>
                Health
              </TabsTrigger>
              <TabsTrigger
                value="preferences"
                disabled={!isPersonalInfoComplete}
              >
                Preferences
              </TabsTrigger>
            </TabsList>

           {/* Personal Information Tab */}
<TabsContent value="personal" className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstName">
                    First Name <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <Input
                      id="firstName"
                      className={`pl-10 ${
                        errors.firstName
                          ? "border-red-500 focus-visible:ring-red-500"
                          : ""
                      }`}
                      disabled={isLoading}
                      {...register("firstName")}
                    />
                  </div>
                  {errors.firstName && (
                    <p className="text-sm text-red-500">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName">
                    Last Name <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <Input
                      id="lastName"
                      className={`pl-10 ${
                        errors.lastName
                          ? "border-red-500 focus-visible:ring-red-500"
                          : ""
                      }`}
                      disabled={isLoading}
                      {...register("lastName")}
                    />
                  </div>
                  {errors.lastName && (
                    <p className="text-sm text-red-500">
                      {errors.lastName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <Input
                      id="dateOfBirth"
                      type="date"
                      className="pl-10"
                      disabled={isLoading}
                      {...register("dateOfBirth")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={getValues("gender")}
                    onValueChange={(value) => setValue("gender", value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MALE">Male</SelectItem>
                      <SelectItem value="FEMALE">Female</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                      <SelectItem value="PREFER_NOT_TO_SAY">
                        Prefer not to say
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <Input
                      id="phoneNumber"
                      placeholder="(123) 456-7890"
                      className="pl-10"
                      disabled={isLoading}
                      {...register("phoneNumber")}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-4">
                <Button
                  type="button"
                  onClick={nextTab}
                  disabled={!isPersonalInfoComplete}
                >
                  Next: Fitness Profile <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </TabsContent>

            {/* Fitness Information Tab - WITH ROLE-BASED LABELS */}
            <TabsContent value="fitness" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="heightCm">
                    Height (cm) <span className="text-neutral-500 text-xs">(100-250)</span>
                  </Label>
                  <div className="relative">
                    <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <Input
                      id="heightCm"
                      type="number"
                      min="100"
                      max="250"
                      placeholder="170"
                      className={`pl-10 ${
                        errors.heightCm
                          ? "border-red-500 focus-visible:ring-red-500"
                          : ""
                      }`}
                      disabled={isLoading}
                      {...register("heightCm", { valueAsNumber: true })}
                    />
                  </div>
                  {errors.heightCm && (
                    <p className="text-sm text-red-500">
                      {errors.heightCm.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currentWeightKg">
                    Current Weight (kg) <span className="text-neutral-500 text-xs">(30-300)</span>
                  </Label>
                  <div className="relative">
                    <Weight className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <Input
                      id="currentWeightKg"
                      type="number"
                      min="30"
                      max="300"
                      placeholder="70"
                      className={`pl-10 ${
                        errors.currentWeightKg
                          ? "border-red-500 focus-visible:ring-red-500"
                          : ""
                      }`}
                      disabled={isLoading}
                      {...register("currentWeightKg", { valueAsNumber: true })}
                    />
                  </div>
                  {errors.currentWeightKg && (
                    <p className="text-sm text-red-500">
                      {errors.currentWeightKg.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="targetWeightKg">
                    Target Weight (kg) <span className="text-neutral-500 text-xs">(30-300)</span>
                  </Label>
                  <div className="relative">
                    <Weight className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <Input
                      id="targetWeightKg"
                      type="number"
                      min="30"
                      max="300"
                      placeholder="65"
                      className={`pl-10 ${
                        errors.targetWeightKg
                          ? "border-red-500 focus-visible:ring-red-500"
                          : ""
                      }`}
                      disabled={isLoading}
                      {...register("targetWeightKg", { valueAsNumber: true })}
                    />
                  </div>
                  {errors.targetWeightKg && (
                    <p className="text-sm text-red-500">
                      {errors.targetWeightKg.message}
                    </p>
                  )}
                </div>

                {/* ROLE-BASED LABEL: Fitness Level */}
                <div className="space-y-2">
                  <Label htmlFor="fitnessLevel">{getFieldLabel("fitnessLevel", user?.role)}</Label>
                  <Select
                    value={getValues("fitnessLevel")}
                    onValueChange={(value) =>
                      setValue("fitnessLevel", value as any)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select fitness level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BEGINNER">Beginner</SelectItem>
                      <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                      <SelectItem value="ADVANCED">Advanced</SelectItem>
                      <SelectItem value="EXPERT">Expert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* ROLE-BASED LABEL: Primary Goal */}
                <div className="space-y-2 md:col-span-2">
                  <Label>{getFieldLabel("primaryGoal", user?.role)}</Label>
                  <RadioGroup
                    value={watch("primaryGoal")}
                    onValueChange={(value) =>
                      setValue("primaryGoal", value as any)
                    }
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="WEIGHT_LOSS" id="WEIGHT_LOSS" />
                        <Label htmlFor="WEIGHT_LOSS" className="cursor-pointer">
                          Weight Loss
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="MUSCLE_GAIN" id="MUSCLE_GAIN" />
                        <Label htmlFor="MUSCLE_GAIN" className="cursor-pointer">
                          Muscle Gain
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="STRENGTH_BUILDING"
                          id="STRENGTH_BUILDING"
                        />
                        <Label
                          htmlFor="STRENGTH_BUILDING"
                          className="cursor-pointer"
                        >
                          Strength Building
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="ENDURANCE" id="ENDURANCE" />
                        <Label htmlFor="ENDURANCE" className="cursor-pointer">
                          Endurance
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="FLEXIBILITY" id="FLEXIBILITY" />
                        <Label htmlFor="FLEXIBILITY" className="cursor-pointer">
                          Flexibility
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="GENERAL_FITNESS"
                          id="GENERAL_FITNESS"
                        />
                        <Label
                          htmlFor="GENERAL_FITNESS"
                          className="cursor-pointer"
                        >
                          General Fitness
                        </Label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                {/* ROLE-BASED LABEL: Workout Frequency */}
                <div className="space-y-2">
                  <Label htmlFor="workoutFrequency">
                    {getFieldLabel("workoutFrequency", user?.role)}
                  </Label>
                  <Input
                    id="workoutFrequency"
                    type="number"
                    min="1"
                    max="7"
                    placeholder="3"
                    className={
                      errors.workoutFrequency
                        ? "border-red-500 focus-visible:ring-red-500"
                        : ""
                    }
                    disabled={isLoading}
                    {...register("workoutFrequency", { valueAsNumber: true })}
                  />
                  {errors.workoutFrequency && (
                    <p className="text-sm text-red-500">
                      {errors.workoutFrequency.message}
                    </p>
                  )}
                </div>

                {/* ROLE-BASED LABEL: Workout Duration */}
                <div className="space-y-2">
                  <Label htmlFor="workoutDuration">
                    {getFieldLabel("workoutDuration", user?.role)}
                  </Label>
                  <Input
                    id="workoutDuration"
                    type="number"
                    min="15"
                    max="180"
                    placeholder="45"
                    className={
                      errors.workoutDuration
                        ? "border-red-500 focus-visible:ring-red-500"
                        : ""
                    }
                    disabled={isLoading}
                    {...register("workoutDuration", { valueAsNumber: true })}
                  />
                  {errors.workoutDuration && (
                    <p className="text-sm text-red-500">
                      {errors.workoutDuration.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-between mt-4">
                <Button type="button" variant="outline" onClick={previousTab}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button type="button" onClick={nextTab}>
                  Next: Health Info <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </TabsContent>

            {/* Health Information Tab - WITH ROLE-BASED LABELS */}
            <TabsContent value="health" className="space-y-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContactName">
                      <Shield className="inline h-4 w-4 mr-1" />
                      Emergency Contact Name
                    </Label>
                    <Input
                      id="emergencyContactName"
                      placeholder="John Doe"
                      className={
                        errors.emergencyContactName
                          ? "border-red-500 focus-visible:ring-red-500"
                          : ""
                      }
                      disabled={isLoading}
                      {...register("emergencyContactName")}
                    />
                    {errors.emergencyContactName && (
                      <p className="text-sm text-red-500">
                        {errors.emergencyContactName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emergencyContactPhone">
                      <Phone className="inline h-4 w-4 mr-1" />
                      Emergency Contact Phone
                    </Label>
                    <Input
                      id="emergencyContactPhone"
                      placeholder="+1234567890"
                      className={
                        errors.emergencyContactPhone
                          ? "border-red-500 focus-visible:ring-red-500"
                          : ""
                      }
                      disabled={isLoading}
                      {...register("emergencyContactPhone")}
                    />
                    {errors.emergencyContactPhone && (
                      <p className="text-sm text-red-500">
                        {errors.emergencyContactPhone.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* ROLE-BASED LABEL: Health Conditions */}
                <div>
                  <Label className="block mb-3">
                    <Heart className="inline h-4 w-4 mr-1" />
                    {getFieldLabel("healthConditions", user?.role)}
                  </Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {[
                      "None",
                      "Diabetes",
                      "Hypertension",
                      "Heart Disease",
                      "Asthma",
                      "Arthritis",
                      "Other",
                    ].map((condition) => {
                      const isSelected =
                        watch("healthConditions")?.includes(condition);
                      return (
                        <Button
                          key={condition}
                          type="button"
                          variant={isSelected ? "default" : "outline"}
                          className={`py-1 h-10 ${
                            isSelected ? "bg-primary" : ""
                          }`}
                          onClick={() => toggleHealthCondition(condition)}
                        >
                          {condition}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {/* ROLE-BASED LABEL: Medications */}
                <div>
                  <Label className="block mb-3">
                    {getFieldLabel("medications", user?.role)}
                  </Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {[
                      "None",
                      "Blood Pressure",
                      "Diabetes",
                      "Heart",
                      "Pain Relief",
                      "Vitamins",
                      "Other",
                    ].map((medication) => {
                      const isSelected =
                        watch("medications")?.includes(medication);
                      return (
                        <Button
                          key={medication}
                          type="button"
                          variant={isSelected ? "default" : "outline"}
                          className={`py-1 h-10 ${
                            isSelected ? "bg-primary" : ""
                          }`}
                          onClick={() => toggleMedication(medication)}
                        >
                          {medication}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-between mt-4">
                <Button type="button" variant="outline" onClick={previousTab}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button type="button" onClick={nextTab}>
                  Next: Preferences <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </TabsContent>

            {/* Preferences Tab - WITH ROLE-BASED LABELS */}
            <TabsContent value="preferences" className="space-y-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="timezone">
                      <Clock className="inline h-4 w-4 mr-1" />
                      Timezone
                    </Label>
                    <Select
                      value={getValues("timezone")}
                      onValueChange={(value) => setValue("timezone", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select timezone" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UTC">UTC</SelectItem>
                        <SelectItem value="America/New_York">
                          Eastern Time
                        </SelectItem>
                        <SelectItem value="America/Chicago">
                          Central Time
                        </SelectItem>
                        <SelectItem value="America/Denver">
                          Mountain Time
                        </SelectItem>
                        <SelectItem value="America/Los_Angeles">
                          Pacific Time
                        </SelectItem>
                        <SelectItem value="Europe/London">London</SelectItem>
                        <SelectItem value="Europe/Paris">Paris</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="language">Language</Label>
                    <Select
                      value={getValues("language")}
                      onValueChange={(value) => setValue("language", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="es">Spanish</SelectItem>
                        <SelectItem value="fr">French</SelectItem>
                        <SelectItem value="de">German</SelectItem>
                        <SelectItem value="it">Italian</SelectItem>
                        <SelectItem value="pt">Portuguese</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Privacy Level</Label>
                  <RadioGroup
                    value={watch("privacyLevel")}
                    onValueChange={(value) =>
                      setValue("privacyLevel", value as any)
                    }
                  >
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="PUBLIC" id="PUBLIC" />
                        <Label htmlFor="PUBLIC" className="cursor-pointer">
                          Public - Anyone can see your profile
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="FRIENDS" id="FRIENDS" />
                        <Label htmlFor="FRIENDS" className="cursor-pointer">
                          Friends Only - Only friends can see your profile
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="PRIVATE" id="PRIVATE" />
                        <Label htmlFor="PRIVATE" className="cursor-pointer">
                          Private - Only you can see your profile
                        </Label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                {/* ROLE-BASED LABEL: Preferred Workout Days */}
                <div>
                  <Label className="block mb-3">{getFieldLabel("preferredWorkoutDays", user?.role)}</Label>
                  <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
                    {[
                      "Monday",
                      "Tuesday",
                      "Wednesday",
                      "Thursday",
                      "Friday",
                      "Saturday",
                      "Sunday",
                    ].map((day) => {
                      const isSelected = watch(
                        "preferredWorkoutDays"
                      )?.includes(day);
                      return (
                        <Button
                          key={day}
                          type="button"
                          variant={isSelected ? "default" : "outline"}
                          className={`py-1 h-10 ${
                            isSelected ? "bg-primary" : ""
                          }`}
                          onClick={() => toggleWorkoutDay(day)}
                        >
                          {day.slice(0, 3)}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {/* ROLE-BASED LABEL: Dietary Restrictions */}
                <div>
                  <Label className="block mb-3">
                    {getFieldLabel("dietaryRestrictions", user?.role)}
                  </Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {[
                      "None",
                      "Vegetarian",
                      "Vegan",
                      "Gluten-Free",
                      "Dairy-Free",
                      "Nut-Free",
                      "Keto",
                      "Paleo",
                    ].map((restriction) => {
                      const isSelected = watch("dietaryRestrictions")?.includes(
                        restriction
                      );
                      return (
                        <Button
                          key={restriction}
                          type="button"
                          variant={isSelected ? "default" : "outline"}
                          className={`py-1 h-10 ${
                            isSelected ? "bg-primary" : ""
                          }`}
                          onClick={() => toggleDietaryRestriction(restriction)}
                        >
                          {restriction}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                  <Label className="text-base font-medium">
                    Notification Preferences
                  </Label>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-base">Email Notifications</Label>
                        <p className="text-sm text-gray-600">
                          Receive workout reminders and progress updates via
                          email
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="emailNotifications"
                          className="rounded border-gray-300"
                          {...register("emailNotifications")}
                        />
                        <Label
                          htmlFor="emailNotifications"
                          className="cursor-pointer"
                        >
                          {watch("emailNotifications") ? "Enabled" : "Disabled"}
                        </Label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-base">Push Notifications</Label>
                        <p className="text-sm text-gray-600">
                          Get instant notifications on your device
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="pushNotifications"
                          className="rounded border-gray-300"
                          {...register("pushNotifications")}
                        />
                        <Label
                          htmlFor="pushNotifications"
                          className="cursor-pointer"
                        >
                          {watch("pushNotifications") ? "Enabled" : "Disabled"}
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between mt-4">
                <Button type="button" variant="outline" onClick={previousTab}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <LoadingSpinner size="sm" className="mr-2" />
                  ) : null}
                  {isLoading ? "Saving Profile..." : "Complete Setup"}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </form>
      </CardContent>
      <CardFooter className="text-center text-sm text-neutral-500">
        You can always update your profile information later from your account
        settings.
      </CardFooter>
    </Card>
  );
}