// src/app/(dashboard)/continue-watching/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  PlayCircle,
  ArrowLeft,
  CheckCircle,
  Video,
  TrendingUp,
  Dumbbell,
} from "lucide-react";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";
import { HoverVideoPreview } from "@/components/programs/HoverVideoPreview";

interface GymSession {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  durationMinutes: number;
  sessionOrder: number;
}

interface Program {
  id: number;
  title: string;
  description: string;
  difficultyLevel: string;
  durationDays: number;
  price: number;
  imageUrl: string;
  isActive: boolean;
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

interface ProgramWithProgress extends UserProgramEnrollment {
  sessions: GymSession[];
  lastWatchedSession?: GymSession;
  totalSessions: number;
  completedSessionsCount: number;
  progressPercentage: number;
}

export default function ContinueWatchingPage() {
  const router = useRouter();
  const [programs, setPrograms] = useState<ProgramWithProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "in-progress" | "not-started" | "completed">("all");

  useEffect(() => {
    fetchProgramsWithProgress();
  }, []);

  const fetchProgramsWithProgress = async () => {
    try {
      setIsLoading(true);

      // Fetch user enrollments
      const enrollmentsRes = await api.get<UserProgramEnrollment[]>(
        "/api/gym/my-programs"
      );
      const enrollments = enrollmentsRes.data.filter(
        (e) => e.status === "ACTIVE"
      );

      // Fetch sessions and progress for each program
      const programsWithProgress = await Promise.all(
        enrollments.map(async (enrollment) => {
          try {
            // Fetch sessions
            const sessionsRes = await api.get<GymSession[]>(
              `/api/gym/programs/${enrollment.programId}/sessions`
            );
            const sessions = sessionsRes.data.sort(
              (a, b) => a.sessionOrder - b.sessionOrder
            );

            // Fetch completed sessions from backend
            const completedRes = await api.get<number[]>(
              `/api/gym/programs/${enrollment.programId}/completed-sessions`
            );
            const completedSessionIds = completedRes.data;

            // Fetch progress percentage from backend
            const progressRes = await api.get<{ progressPercentage: number }>(
              `/api/gym/programs/${enrollment.programId}/progress`
            );
            const progressPercentage = progressRes.data.progressPercentage;

            // Find the last watched session
            const lastWatchedSession = enrollment.lastWatchedSessionId
              ? sessions.find((s) => s.id === enrollment.lastWatchedSessionId)
              : undefined;

            return {
              ...enrollment,
              sessions,
              lastWatchedSession,
              totalSessions: sessions.length,
              completedSessionsCount: completedSessionIds.length,
              progressPercentage,
            };
          } catch (error) {
            console.error(
              `Error fetching data for program ${enrollment.programId}:`,
              error
            );
            return {
              ...enrollment,
              sessions: [],
              totalSessions: 0,
              completedSessionsCount: 0,
              progressPercentage: 0,
            };
          }
        })
      );

      setPrograms(programsWithProgress);
    } catch (error) {
      console.error("Error fetching programs:", error);
      toast.error("Failed to load your programs");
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

  const getFilteredPrograms = () => {
    switch (filter) {
      case "in-progress":
        return programs.filter(
          (p) => p.completedSessionsCount > 0 && p.progressPercentage < 100
        );
      case "not-started":
        return programs.filter((p) => p.completedSessionsCount === 0);
      case "completed":
        return programs.filter((p) => p.progressPercentage === 100);
      default:
        return programs;
    }
  };

  const filteredPrograms = getFilteredPrograms();

  const inProgressCount = programs.filter(
    (p) => p.completedSessionsCount > 0 && p.progressPercentage < 100
  ).length;
  const notStartedCount = programs.filter((p) => p.completedSessionsCount === 0).length;
  const completedCount = programs.filter((p) => p.progressPercentage === 100).length;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/dashboard")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <PlayCircle className="h-8 w-8 text-primary" />
            Continue Watching
          </h1>
          <p className="text-neutral-600 mt-2">
            Pick up where you left off in your fitness journey
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Active Programs</p>
                <p className="text-2xl font-bold">{programs.length}</p>
              </div>
              <Dumbbell className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">In Progress</p>
                <p className="text-2xl font-bold">{inProgressCount}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Completed</p>
                <p className="text-2xl font-bold">{completedCount}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Total Sessions</p>
                <p className="text-2xl font-bold">
                  {programs.reduce((sum, p) => sum + p.totalSessions, 0)}
                </p>
              </div>
              <Video className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          onClick={() => setFilter("all")}
        >
          All Programs ({programs.length})
        </Button>
        <Button
          variant={filter === "in-progress" ? "default" : "outline"}
          onClick={() => setFilter("in-progress")}
        >
          In Progress ({inProgressCount})
        </Button>
        <Button
          variant={filter === "not-started" ? "default" : "outline"}
          onClick={() => setFilter("not-started")}
        >
          Not Started ({notStartedCount})
        </Button>
        <Button
          variant={filter === "completed" ? "default" : "outline"}
          onClick={() => setFilter("completed")}
        >
          Completed ({completedCount})
        </Button>
      </div>

      {/* Programs List WITH HOVER VIDEO PREVIEWS */}
      {filteredPrograms.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <PlayCircle className="h-12 w-12 mx-auto text-neutral-300 mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {filter === "all"
                ? "No Active Programs"
                : filter === "in-progress"
                ? "No Programs In Progress"
                : filter === "completed"
                ? "No Completed Programs Yet"
                : "All Programs Started"}
            </h3>
            <p className="text-neutral-600 mb-4">
              {filter === "all"
                ? "Start your fitness journey by enrolling in a program"
                : filter === "in-progress"
                ? "Start watching your enrolled programs to see them here"
                : filter === "completed"
                ? "Complete programs to see them here"
                : "Great job! You've started all your programs"}
            </p>
            {filter === "all" && (
              <Button asChild>
                <Link href="/programs">Browse Programs</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPrograms.map((program) => {
            // Get the session to display video from
            const videoSession = program.lastWatchedSession || program.sessions[0];
            const hasVideo = videoSession && videoSession.videoUrl && videoSession.videoUrl.trim() !== "";
            
            return (
              <Card
                key={program.id}
                className="overflow-hidden hover:shadow-lg transition-shadow group"
              >
                {/* HOVER VIDEO PREVIEW - YouTube Style */}
                {hasVideo ? (
                  <HoverVideoPreview
                    videoUrl={videoSession.videoUrl}
                    className="aspect-video bg-black"
                  >
                    {/* Overlay gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    
                    {/* Play icon overlay (shows when NOT hovering) */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-100 group-hover:opacity-0 transition-opacity duration-300">
                      <div className="bg-black/60 rounded-full p-4">
                        <PlayCircle className="h-12 w-12 text-white" />
                      </div>
                    </div>

                    {/* Program info overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold line-clamp-1">
                            {program.program.title}
                          </h3>
                          <p className="text-xs text-neutral-200 line-clamp-1">
                            {program.program.difficultyLevel} • {program.totalSessions} Sessions
                          </p>
                        </div>
                        <Badge
                          className={cn(
                            "ml-2",
                            getDifficultyColor(program.program.difficultyLevel)
                          )}
                        >
                          {program.program.difficultyLevel}
                        </Badge>
                      </div>

                      {/* Progress bar */}
                      <div className="mb-3">
                        <Progress value={program.progressPercentage} className="h-1.5" />
                        <p className="text-xs text-neutral-300 mt-1">
                          {program.completedSessionsCount}/{program.totalSessions} completed • {program.progressPercentage}%
                        </p>
                      </div>

                      {/* Last watched info */}
                      {program.lastWatchedSession && (
                        <p className="text-xs text-neutral-300 mb-2">
                          Last: Session {program.lastWatchedSession.sessionOrder} - {program.lastWatchedSession.title}
                        </p>
                      )}

                      {/* START BUTTON */}
                      <Button 
                        asChild 
                        className="w-full bg-primary hover:bg-primary/90"
                      >
                        <Link href={`/programs/${program.programId}/watch`}>
                          <PlayCircle className="h-4 w-4 mr-2" />
                          {program.completedSessionsCount > 0 ? "Continue" : "Start"}
                        </Link>
                      </Button>
                    </div>
                  </HoverVideoPreview>
                ) : (
                  <div className="relative aspect-video bg-neutral-900 flex items-center justify-center">
                    <Video className="h-12 w-12 text-neutral-600" />
                    {/* Program info overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white bg-gradient-to-t from-black/80 to-transparent">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold line-clamp-1">
                            {program.program.title}
                          </h3>
                          <p className="text-xs text-neutral-200 line-clamp-1">
                            {program.program.difficultyLevel} • {program.totalSessions} Sessions
                          </p>
                        </div>
                        <Badge
                          className={cn(
                            "ml-2",
                            getDifficultyColor(program.program.difficultyLevel)
                          )}
                        >
                          {program.program.difficultyLevel}
                        </Badge>
                      </div>

                      {/* Progress bar */}
                      <div className="mb-3">
                        <Progress value={program.progressPercentage} className="h-1.5" />
                        <p className="text-xs text-neutral-300 mt-1">
                          {program.completedSessionsCount}/{program.totalSessions} completed • {program.progressPercentage}%
                        </p>
                      </div>

                      {/* START BUTTON */}
                      <Button 
                        asChild 
                        className="w-full bg-primary hover:bg-primary/90"
                      >
                        <Link href={`/programs/${program.programId}/watch`}>
                          <PlayCircle className="h-4 w-4 mr-2" />
                          {program.completedSessionsCount > 0 ? "Continue" : "Start"}
                        </Link>
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}