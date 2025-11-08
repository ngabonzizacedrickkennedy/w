// src/app/(dashboard)/favorites/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import {
  Heart,
  ArrowLeft,
  Dumbbell,
  Calendar,
  Users,
  TrendingUp,
  Eye,
  PlayCircle,
  Star,
  Sparkles,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

interface Program {
  id: number;
  title: string;
  description: string;
  difficultyLevel: string;
  durationDays: number;
  price: number;
  imageUrl?: string;
  isActive: boolean;
  enrolledCount?: number;
  createdAt?: string;
}

interface UserProgramEnrollment {
  id: number;
  userId: number;
  programId: number;
  purchaseDate: string;
  expiryDate: string;
  status: string;
  program: Program;
}

export default function FavoritesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [enrollments, setEnrollments] = useState<UserProgramEnrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const isTrainer = user?.role === "TRAINER" || user?.role === "ADMIN";

  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user]);

  const fetchFavorites = async () => {
    try {
      setIsLoading(true);

      if (isTrainer) {
        // Trainers see their created programs
        const response = await api.get<Program[]>(
          `/api/gym/trainer/${user?.id}/programs`
        );
        setPrograms(response.data);
      } else {
        // Regular users see their enrolled programs
        const response = await api.get<UserProgramEnrollment[]>(
          "/api/gym/my-programs"
        );
        setEnrollments(response.data);
        // Extract programs from enrollments
        setPrograms(response.data.map((e) => e.program));
      }
    } catch (error) {
      console.error("Error fetching favorites:", error);
      toast.error("Failed to load favorites");
    } finally {
      setIsLoading(false);
    }
  };

  const getDifficultyColor = (level: string) => {
    const colors = {
      BEGINNER: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
      INTERMEDIATE: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
      ADVANCED: "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300",
    };
    return colors[level as keyof typeof colors] || "bg-gray-100 text-gray-700";
  };

  const formatDuration = (days: number) => {
    if (days < 7) return `${days} days`;
    if (days < 30) return `${Math.floor(days / 7)} weeks`;
    return `${Math.floor(days / 30)} months`;
  };

  const handleViewProgram = (programId: number) => {
    if (isTrainer) {
      router.push(`/my-programs`);
    } else {
      router.push(`/continue-watching`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-rose-50/30 to-neutral-50 dark:from-neutral-950 dark:via-rose-950/10 dark:to-neutral-950">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="mb-4 hover:bg-rose-100 dark:hover:bg-rose-900/20"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-rose-500 to-pink-500 rounded-2xl shadow-lg">
                  <Heart className="h-8 w-8 text-white" fill="white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
                    My Favorites
                  </h1>
                  <p className="text-neutral-600 dark:text-neutral-400 mt-1">
                    {isTrainer
                      ? "Programs you've created recently"
                      : "Your recently enrolled programs"}
                  </p>
                </div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white dark:bg-neutral-900 rounded-full shadow-md">
              <Sparkles className="h-5 w-5 text-rose-500" />
              <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                {programs.length} {isTrainer ? "Created" : "Enrolled"}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Empty State */}
        {programs.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="border-2 border-dashed border-rose-200 dark:border-rose-800 bg-white/50 dark:bg-neutral-900/50 backdrop-blur">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="p-6 bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/20 dark:to-pink-900/20 rounded-full mb-6">
                  <Heart className="h-16 w-16 text-rose-500" />
                </div>
                <h3 className="text-2xl font-semibold mb-2 text-neutral-800 dark:text-neutral-200">
                  No favorites yet
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400 text-center max-w-md mb-6">
                  {isTrainer
                    ? "Start creating programs to see them here"
                    : "Enroll in programs to add them to your favorites"}
                </p>
                <Button
                  onClick={() =>
                    router.push(isTrainer ? "/create-program" : "/programs")
                  }
                  className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                >
                  {isTrainer ? "Create Program" : "Browse Programs"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Programs Grid */}
        {programs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map((program, index) => {
              const enrollment = enrollments.find(
                (e) => e.programId === program.id
              );

              return (
                <motion.div
                  key={program.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="group overflow-hidden hover:shadow-2xl transition-all duration-300 border-0 bg-white dark:bg-neutral-900">
                    {/* Image Section */}
                    <div className="relative h-48 overflow-hidden bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/20 dark:to-pink-900/20">
                      {program.imageUrl ? (
                        <img
                          src={program.imageUrl}
                          alt={program.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Dumbbell className="h-20 w-20 text-rose-300 dark:text-rose-700" />
                        </div>
                      )}

                      {/* Favorite Badge */}
                      <div className="absolute top-3 right-3">
                        <div className="p-2 bg-white/90 dark:bg-neutral-900/90 backdrop-blur rounded-full shadow-lg">
                          <Heart
                            className="h-5 w-5 text-rose-500"
                            fill="currentColor"
                          />
                        </div>
                      </div>

                      {/* Difficulty Badge */}
                      <div className="absolute top-3 left-3">
                        <Badge
                          className={cn(
                            "font-semibold",
                            getDifficultyColor(program.difficultyLevel)
                          )}
                        >
                          {program.difficultyLevel}
                        </Badge>
                      </div>
                    </div>

                    <CardHeader className="pb-3">
                      <CardTitle className="text-xl font-bold line-clamp-2 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                        {program.title}
                      </CardTitle>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 mt-2">
                        {program.description}
                      </p>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      {/* Stats Row */}
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
                          <Calendar className="h-4 w-4 text-rose-500" />
                          <span>{formatDuration(program.durationDays)}</span>
                        </div>

                        {isTrainer && program.enrolledCount !== undefined && (
                          <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
                            <Users className="h-4 w-4 text-rose-500" />
                            <span>{program.enrolledCount} enrolled</span>
                          </div>
                        )}

                        {!isTrainer && (
                          <div className="flex items-center gap-1.5 font-semibold text-rose-600 dark:text-rose-400">
                            <Star className="h-4 w-4" fill="currentColor" />
                            <span>{formatPrice(program.price)}</span>
                          </div>
                        )}
                      </div>

                      {/* Enrollment Date for Users */}
                      {!isTrainer && enrollment && (
                        <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400 bg-rose-50 dark:bg-rose-900/20 px-3 py-2 rounded-lg">
                          <Calendar className="h-4 w-4 text-rose-500" />
                          <span>
                            Enrolled on{" "}
                            {new Date(
                              enrollment.purchaseDate
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      )}

                      {/* Action Button */}
                      <Button
                        onClick={() => handleViewProgram(program.id)}
                        className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                      >
                        {isTrainer ? (
                          <>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </>
                        ) : (
                          <>
                            <PlayCircle className="mr-2 h-4 w-4" />
                            Continue Training
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Stats Card */}
        {programs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8"
          >
            <Card className="bg-gradient-to-br from-rose-500 to-pink-500 text-white border-0 shadow-2xl">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/20 backdrop-blur rounded-xl">
                      <Dumbbell className="h-8 w-8" />
                    </div>
                    <div>
                      <p className="text-white/80 text-sm">Total Programs</p>
                      <p className="text-3xl font-bold">{programs.length}</p>
                    </div>
                  </div>

                  {isTrainer && (
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-white/20 backdrop-blur rounded-xl">
                        <Users className="h-8 w-8" />
                      </div>
                      <div>
                        <p className="text-white/80 text-sm">Total Students</p>
                        <p className="text-3xl font-bold">
                          {programs.reduce(
                            (sum, p) => sum + (p.enrolledCount || 0),
                            0
                          )}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/20 backdrop-blur rounded-xl">
                      <TrendingUp className="h-8 w-8" />
                    </div>
                    <div>
                      <p className="text-white/80 text-sm">
                        {isTrainer ? "Active Programs" : "Active Enrollments"}
                      </p>
                      <p className="text-3xl font-bold">
                        {isTrainer
                          ? programs.filter((p) => p.isActive).length
                          : enrollments.filter((e) => e.status === "ACTIVE")
                              .length}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}