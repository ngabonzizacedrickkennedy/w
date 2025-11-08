// src/app/(dashboard)/my-programs/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import {
  Plus,
  Edit,
  Eye,
  Calendar,
  Dumbbell,
  TrendingUp,
  Users,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface Program {
  id: number;
  title: string;
  description: string;
  difficultyLevel: string;
  durationDays: number;
  price: number;
  isActive: boolean;
  trainerId?: number;
  enrolledCount?: number;
  createdAt: string;
}

interface UserProgramEnrollment {
  id: number;
  userId: number;
  programId: number;
  purchaseDate: string;
  expiryDate: string;
  status: string;
  lastWatchedSessionId?: number;
  program: Program;
}

export default function MyProgramsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [createdPrograms, setCreatedPrograms] = useState<Program[]>([]);
  const [enrolledPrograms, setEnrolledPrograms] = useState<
    UserProgramEnrollment[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  const isTrainer = user?.role === "TRAINER" || user?.role === "ADMIN";

  useEffect(() => {
    if (user) {
      fetchPrograms();
    }
  }, [user]);

  const fetchPrograms = async () => {
    try {
      setIsLoading(true);

      if (isTrainer) {
        const response = await api.get(`/api/gym/trainer/${user?.id}/programs`);
        setCreatedPrograms(response.data);
      } else {
        // Use the correct backend endpoint for getting current user's enrolled programs
        const response = await api.get("/api/gym/my-programs");
        setEnrolledPrograms(response.data);
      }
    } catch (error) {
      console.error("Error fetching programs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getDifficultyColor = (level: string) => {
    const colors = {
      BEGINNER: "bg-green-500",
      INTERMEDIATE: "bg-yellow-500",
      ADVANCED: "bg-red-500",
    };
    return colors[level as keyof typeof colors] || "bg-gray-500";
  };

  const getStatusConfig = (isActive: boolean) => {
    return {
      label: isActive ? "Active" : "Inactive",
      variant: isActive ? ("default" as const) : ("secondary" as const),
      icon: isActive ? TrendingUp : Calendar,
    };
  };

  const renderStatusBadge = (isActive: boolean) => {
    const config = getStatusConfig(isActive);
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const handleEditProgram = (programId: number) => {
    if (user?.role === "ADMIN") {
      router.push(`/admin/programs/edit/${programId}`);
    } else if (user?.role === "TRAINER") {
      router.push(`/trainer/programs/edit/${programId}`);
    }
  };

  // Route trainers to admin view page
  const handleViewProgram = (programId: number) => {
    if (user?.role === "TRAINER" || user?.role === "ADMIN") {
      // Trainers and admins go to admin view to add sessions
      router.push(`/admin/programs/view/${programId}`);
    } else {
      // Regular users go to public program view
      router.push(`/programs/${programId}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {isTrainer ? "My Programs" : "My Enrolled Programs"}
          </h1>
          <p className="text-muted-foreground">
            {isTrainer
              ? "Manage and track your created programs"
              : "View and continue your enrolled programs"}
          </p>
        </div>

        {isTrainer && (
          <Button asChild className="mt-4 md:mt-0">
            <Link href="/create-program">
              <Plus className="h-4 w-4 mr-2" />
              Create Program
            </Link>
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Programs
            </CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isTrainer ? createdPrograms.length : enrolledPrograms.length}
            </div>
          </CardContent>
        </Card>

        {isTrainer ? (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Programs
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {createdPrograms.filter((p) => p.isActive).length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Students
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {createdPrograms.reduce(
                    (sum, p) => sum + (p.enrolledCount || 0),
                    0
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Programs
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {enrolledPrograms.filter((p) => p.status === "ACTIVE").length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Completed Programs
                </CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {
                    enrolledPrograms.filter((p) => p.status === "COMPLETED")
                      .length
                  }
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Programs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isTrainer ? (
          // Trainer created programs
          createdPrograms.length > 0 ? (
            createdPrograms.map((program) => (
              <Card
                key={program.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-lg">{program.title}</CardTitle>
                    {renderStatusBadge(program.isActive)}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {program.description}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Difficulty:</span>
                    <Badge
                      className={getDifficultyColor(program.difficultyLevel)}
                    >
                      {program.difficultyLevel}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-medium">
                      {program.durationDays} days
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Price:</span>
                    <span className="font-medium">${program.price}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Enrolled:</span>
                    <span className="font-medium flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      {program.enrolledCount || 0}
                    </span>
                  </div>

                  <Separator />

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleViewProgram(program.id)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEditProgram(program.id)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <Dumbbell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No programs yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first program to start training clients
              </p>
              <Button asChild>
                <Link href="/create-program">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Program
                </Link>
              </Button>
            </div>
          )
        ) : // User enrolled programs
        enrolledPrograms.length > 0 ? (
          enrolledPrograms.map((enrollment) => (
            <Card
              key={enrollment.id}
              className="hover:shadow-lg transition-shadow"
            >
              <CardHeader>
                <CardTitle className="text-lg">
                  {enrollment.program.title}
                </CardTitle>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {enrollment.program.description}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge
                    variant={
                      enrollment.status === "ACTIVE" ? "default" : "secondary"
                    }
                  >
                    {enrollment.status}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Difficulty:</span>
                  <Badge
                    className={getDifficultyColor(
                      enrollment.program.difficultyLevel
                    )}
                  >
                    {enrollment.program.difficultyLevel}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="font-medium">
                    {enrollment.program.durationDays} days
                  </span>
                </div>

                <Separator />

                <Button
                  className="w-full"
                  onClick={() => handleViewProgram(enrollment.program.id)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Program
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <Dumbbell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              No enrolled programs yet
            </h3>
            <p className="text-muted-foreground mb-4">
              Browse our programs and start your fitness journey today
            </p>
            <Button asChild>
              <Link href="/programs">Browse Programs</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
