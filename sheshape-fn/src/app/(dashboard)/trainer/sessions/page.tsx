// src/app/(dashboard)/trainer/sessions/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  Video,
  ArrowLeft,
  Clock,
  Edit,
  TrendingUp,
  Dumbbell,
  PlayCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

interface GymSession {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  durationMinutes: number;
  sessionOrder: number;
  programId: number;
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

interface ProgramWithSessions {
  program: Program;
  sessions: GymSession[];
  totalSessions: number;
}

export default function TrainerSessionsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [programsWithSessions, setProgramsWithSessions] = useState<ProgramWithSessions[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTrainerSessions();
  }, []);

  const fetchTrainerSessions = async () => {
    try {
      setIsLoading(true);

      // Fetch trainer's programs
      const programsRes = await api.get<Program[]>(
        `/api/gym/trainer/${user?.id}/programs`
      );
      const programs = programsRes.data;

      // Fetch sessions for each program
      const programsWithSessionsData = await Promise.all(
        programs.map(async (program) => {
          try {
            const sessionsRes = await api.get<GymSession[]>(
              `/api/gym/programs/${program.id}/sessions`
            );
            const sessions = sessionsRes.data.sort(
              (a, b) => a.sessionOrder - b.sessionOrder
            );

            return {
              program,
              sessions,
              totalSessions: sessions.length,
            };
          } catch (error) {
            console.error(
              `Error fetching sessions for program ${program.id}:`,
              error
            );
            return {
              program,
              sessions: [],
              totalSessions: 0,
            };
          }
        })
      );

      setProgramsWithSessions(programsWithSessionsData);
    } catch (error) {
      console.error("Error fetching trainer sessions:", error);
      toast.error("Failed to load your sessions");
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
            <Video className="h-8 w-8 text-primary" />
            My Sessions
          </h1>
          <p className="text-neutral-600 mt-2">
            View and manage all your created workout sessions
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Total Programs</p>
                <p className="text-2xl font-bold">{programsWithSessions.length}</p>
              </div>
              <Dumbbell className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Total Sessions</p>
                <p className="text-2xl font-bold">
                  {programsWithSessions.reduce((sum, p) => sum + p.totalSessions, 0)}
                </p>
              </div>
              <Video className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Avg Sessions/Program</p>
                <p className="text-2xl font-bold">
                  {programsWithSessions.length > 0
                    ? Math.round(
                        programsWithSessions.reduce((sum, p) => sum + p.totalSessions, 0) /
                          programsWithSessions.length
                      )
                    : 0}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sessions List */}
      {programsWithSessions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Video className="h-12 w-12 mx-auto text-neutral-300 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Sessions Yet</h3>
            <p className="text-neutral-600 mb-4">
              Create your first program and add sessions to see them here
            </p>
            <Button asChild>
              <Link href="/create-program">Create Program</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {programsWithSessions.map((programData) => (
            <div key={programData.program.id} className="space-y-4">
              {/* Program Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    {programData.program.title}
                    <Badge
                      className={cn(
                        "ml-2",
                        getDifficultyColor(programData.program.difficultyLevel)
                      )}
                    >
                      {programData.program.difficultyLevel}
                    </Badge>
                  </h2>
                  <p className="text-sm text-neutral-600">
                    {programData.totalSessions} Sessions
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                  >
                    <Link href={`/trainer/programs/${programData.program.id}/sessions/create`}>
                      <PlayCircle className="h-4 w-4 mr-2" />
                      Add Session
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                  >
                    <Link href={`/trainer/programs/view/${programData.program.id}`}>
                      <Edit className="h-4 w-4 mr-2" />
                      View Program
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Sessions Grid with VIDEO PREVIEWS */}
              {programData.sessions.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Video className="h-8 w-8 mx-auto text-neutral-300 mb-2" />
                    <p className="text-sm text-neutral-600">
                      No sessions yet for this program
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {programData.sessions.map((session) => (
                    <Card
                      key={session.id}
                      className="overflow-hidden hover:shadow-lg transition-shadow group"
                    >
                      {/* VIDEO PREVIEW */}
                      <div className="relative aspect-video bg-black">
                        {session.videoUrl ? (
                          <>
                            <video
                              src={session.videoUrl}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="w-full h-full object-cover"
                            />
                            {/* Overlay gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                            {/* Session info overlay */}
                            <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <Badge className="mb-2 bg-primary">
                                    Session {session.sessionOrder}
                                  </Badge>
                                  <h3 className="text-lg font-bold line-clamp-1">
                                    {session.title}
                                  </h3>
                                  <p className="text-xs text-neutral-200 line-clamp-2">
                                    {session.description}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 mb-3 text-xs text-neutral-300">
                                <Clock className="h-3 w-3" />
                                <span>{session.durationMinutes} minutes</span>
                              </div>

                              {/* EDIT BUTTON */}
                              <Button
                                asChild
                                size="sm"
                                className="w-full bg-primary hover:bg-primary/90"
                              >
                                <Link
                                  href={`/trainer/programs/${session.programId}/sessions/edit/${session.id}`}
                                >
                                  <Edit className="h-3 w-3 mr-2" />
                                  Edit Session
                                </Link>
                              </Button>
                            </div>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-neutral-900">
                            <Video className="h-12 w-12 text-neutral-600" />
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}