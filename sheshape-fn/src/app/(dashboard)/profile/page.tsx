// sheshape-fn/src/app/(dashboard)/profile/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Edit,
  Camera,
  Activity,
  Target,
  TrendingUp,
  ArrowLeft,
} from "lucide-react";
import { formatDate, getInitials } from "@/lib/utils";
import { toast } from "react-toastify";

export default function ProfilePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      setProfileLoading(false);
    }
  }, [isLoading]);

  if (isLoading || profileLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    router.push("/login");
    return null;
  }

  const displayName = user.profile?.firstName
    ? `${user.profile.firstName} ${user.profile.lastName || ""}`
    : user.username;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => router.back()} className="mb-2">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
          <p className="text-muted-foreground">
            View and manage your profile information
          </p>
        </div>
        <Button onClick={() => router.push("/settings")}>
          <Edit className="h-4 w-4 mr-2" />
          Edit Profile
        </Button>
      </div>

      {/* Profile Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="relative">
              <Avatar className="h-32 w-32">
                <AvatarImage
                  src={user.profile?.profilePictureUrl}
                  alt={displayName}
                />
                <AvatarFallback className="text-3xl bg-primary/10 text-primary">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>
              <Button
                size="icon"
                className="absolute bottom-0 right-0 rounded-full"
                onClick={() => router.push("/settings")}
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 text-center md:text-left space-y-2">
              <div>
                <h2 className="text-2xl font-bold">{displayName}</h2>
                <p className="text-muted-foreground">@{user.username}</p>
              </div>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                <Badge variant="outline" className="capitalize">
                  {user.role.toLowerCase()}
                </Badge>
                <Badge
                  variant={user.profileCompleted ? "default" : "secondary"}
                  className={user.profileCompleted ? "bg-green-500" : ""}
                >
                  {user.profileCompleted ? "Active" : "Incomplete Profile"}
                </Badge>
              </div>

              {user.profile?.bio && (
                <p className="text-sm text-muted-foreground mt-4">
                  {user.profile.bio}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Email</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            {user.profile?.phoneNumber && (
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Phone</p>
                  <p className="text-sm text-muted-foreground">
                    {user.profile.phoneNumber}
                  </p>
                </div>
              </div>
            )}

            {user.profile?.timezone && (
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Timezone</p>
                  <p className="text-sm text-muted-foreground">
                    {user.profile.timezone}
                  </p>
                </div>
              </div>
            )}

            {user.profile?.dateOfBirth && (
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Date of Birth</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(user.profile.dateOfBirth)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {user.profile?.gender && (
            <>
              <Separator />
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Gender</p>
                  <p className="text-sm text-muted-foreground capitalize">
                    {user.profile.gender.toLowerCase()}
                  </p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Fitness Profile */}
      {(user.profile?.fitnessLevel ||
        user.profile?.primaryGoal ||
        user.profile?.heightCm ||
        user.profile?.currentWeightKg) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Fitness Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {user.profile.fitnessLevel && (
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium">Fitness Level</p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {user.profile.fitnessLevel.toLowerCase()}
                    </p>
                  </div>
                </div>
              )}

              {user.profile.primaryGoal && (
                <div className="flex items-center gap-3">
                  <Target className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium">Primary Goal</p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {user.profile.primaryGoal
                        .toLowerCase()
                        .replace(/_/g, " ")}
                    </p>
                  </div>
                </div>
              )}

              {user.profile.heightCm && (
                <div>
                  <p className="text-sm font-medium">Height</p>
                  <p className="text-sm text-muted-foreground">
                    {user.profile.heightCm} cm
                  </p>
                </div>
              )}

              {user.profile.currentWeightKg && (
                <div>
                  <p className="text-sm font-medium">Current Weight</p>
                  <p className="text-sm text-muted-foreground">
                    {user.profile.currentWeightKg} kg
                  </p>
                </div>
              )}

              {user.profile.targetWeightKg && (
                <div>
                  <p className="text-sm font-medium">Target Weight</p>
                  <p className="text-sm text-muted-foreground">
                    {user.profile.targetWeightKg} kg
                  </p>
                </div>
              )}

              {user.profile.workoutFrequency && (
                <div>
                  <p className="text-sm font-medium">Workout Frequency</p>
                  <p className="text-sm text-muted-foreground">
                    {user.profile.workoutFrequency}x per week
                  </p>
                </div>
              )}
            </div>

            {user.profile.secondaryGoals &&
              user.profile.secondaryGoals.length > 0 && (
                <>
                  <Separator className="my-4" />
                  <div>
                    <p className="text-sm font-medium mb-2">Secondary Goals</p>
                    <div className="flex flex-wrap gap-2">
                      {user.profile.secondaryGoals.map((goal, index) => (
                        <Badge key={index} variant="secondary">
                          {goal.toLowerCase().replace(/_/g, " ")}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
          </CardContent>
        </Card>
      )}

      {/* Account Details */}
      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium">Member Since</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(user.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Last Updated</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(user.updatedAt)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
