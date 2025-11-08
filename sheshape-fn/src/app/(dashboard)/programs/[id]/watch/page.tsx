// src/app/(dashboard)/programs/[id]/watch/page.tsx
"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { VideoPlayer } from "@/components/programs/VideoPlayer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  PlayCircle,
  CheckCircle,
  Clock,
  ListVideo,
} from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "react-toastify";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";

interface GymSession {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  durationMinutes: number;
  sessionOrder: number;
}

interface GymProgram {
  id: number;
  title: string;
  description: string;
  difficultyLevel: string;
  durationDays: number;
  price: number;
  category: string;
  imageUrl: string;
  isActive: boolean;
}

interface UserProgramEnrollment {
  id: number;
  userId: number;
  programId: number;
  purchaseDate: string;
  expiryDate: string;
  lastWatchedSessionId?: number;
  status: string;
  program: GymProgram;
}

export default function ProgramWatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [program, setProgram] = useState<GymProgram | null>(null);
  const [sessions, setSessions] = useState<GymSession[]>([]);
  const [enrollment, setEnrollment] = useState<UserProgramEnrollment | null>(null);
  const [currentSession, setCurrentSession] = useState<GymSession | null>(null);
  const [completedSessions, setCompletedSessions] = useState<Set<number>>(new Set());
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch program, sessions, and enrollment data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Fetch program details
        const programRes = await api.get(`/api/gym/programs/${id}`);
        setProgram(programRes.data);

        // Fetch sessions
        const sessionsRes = await api.get(`/api/gym/programs/${id}/sessions`);
        const sortedSessions = sessionsRes.data.sort(
          (a: GymSession, b: GymSession) => a.sessionOrder - b.sessionOrder
        );
        setSessions(sortedSessions);

        // Fetch user enrollment
        const enrollmentRes = await api.get(`/api/gym/my-programs`);
        const userEnrollment = enrollmentRes.data.find(
          (e: UserProgramEnrollment) => e.programId === parseInt(id)
        );
        setEnrollment(userEnrollment);

        // Fetch completed sessions from backend
        const completedRes = await api.get(
          `/api/gym/programs/${id}/completed-sessions`
        );
        setCompletedSessions(new Set(completedRes.data));

        // Fetch progress percentage
        const progressRes = await api.get(`/api/gym/programs/${id}/progress`);
        setProgressPercentage(progressRes.data.progressPercentage);

        // Set current session based on lastWatchedSessionId or first uncompleted session
        if (completedRes.data.length > 0) {
          // Find first uncompleted session
          const firstUncompleted = sortedSessions.find(
            (s: GymSession) => !completedRes.data.includes(s.id)
          );
          setCurrentSession(firstUncompleted || sortedSessions[sortedSessions.length - 1]);
        } else if (userEnrollment?.lastWatchedSessionId) {
          const lastSession = sortedSessions.find(
            (s: GymSession) => s.id === userEnrollment.lastWatchedSessionId
          );
          setCurrentSession(lastSession || sortedSessions[0]);
        } else {
          setCurrentSession(sortedSessions[0]);
        }
      } catch (error) {
        console.error("Error fetching program data:", error);
        toast.error("Failed to load program data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Update last watched session in backend
  const updateLastWatchedSession = async (sessionId: number) => {
    try {
      await api.put(
        `/api/gym/programs/${id}/last-watched?sessionId=${sessionId}`
      );
    } catch (error) {
      console.error("Error updating last watched session:", error);
    }
  };

  // Mark session as completed in backend
  const markSessionAsCompleted = async (sessionId: number) => {
    try {
      const response = await api.post(
        `/api/gym/programs/${id}/sessions/${sessionId}/complete`
      );

      // Update local state with response data
      setCompletedSessions(new Set(response.data.completedSessionIds));
      setProgressPercentage(response.data.progressPercentage);

      toast.success("Session completed! Great work! 🎉");
    } catch (error) {
      console.error("Error marking session as completed:", error);
      toast.error("Failed to mark session as completed");
    }
  };

  // Handle session selection
  const handleSessionSelect = (session: GymSession) => {
    setCurrentSession(session);
    updateLastWatchedSession(session.id);
  };

  // Handle video completion - this marks it as watched permanently
  const handleMarkCompleted = async () => {
    if (!currentSession) return;
    await markSessionAsCompleted(currentSession.id);
  };

  // Handle next session navigation
  const handleNextSession = () => {
    if (!currentSession) return;

    const currentIndex = sessions.findIndex((s) => s.id === currentSession.id);

    if (currentIndex < sessions.length - 1) {
      const nextSession = sessions[currentIndex + 1];
      setCurrentSession(nextSession);
      updateLastWatchedSession(nextSession.id);
      toast.success("Moving to next session!");
    } else {
      toast.success("Congratulations! You've completed all sessions! 🎊");
    }
  };

  // Check if there's a next session
  const hasNextSession = () => {
    if (!currentSession) return false;
    const currentIndex = sessions.findIndex((s) => s.id === currentSession.id);
    return currentIndex < sessions.length - 1;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!program || !currentSession) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-lg text-neutral-600">
              Program or session not found
            </p>
            <Button onClick={() => router.push("/programs")} className="mt-4">
              Back to Programs
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Back Button */}
      <Button
        variant="outline"
        onClick={() => router.push(`/programs/${id}`)}
        className="mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Program
      </Button>

      {/* Program Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{program.title}</h1>
        <div className="flex items-center gap-4 text-sm text-neutral-600">
          <Badge>{program.difficultyLevel}</Badge>
          <span className="flex items-center gap-1">
            <ListVideo className="h-4 w-4" />
            {sessions.length} sessions
          </span>
          <span>•</span>
          <span>{completedSessions.size} completed</span>
        </div>
        <Progress value={progressPercentage} className="mt-4" />
        <p className="text-sm text-right mt-1 text-neutral-600">
          {progressPercentage}% Complete
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Player Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* Video Player */}
          <div className="bg-white rounded-lg overflow-hidden shadow-sm">
            <VideoPlayer
              videoUrl={currentSession.videoUrl}
              title={currentSession.title}
              onMarkCompleted={handleMarkCompleted}
              onNextSession={handleNextSession}
              hasNextSession={hasNextSession()}
              autoplay={false}
            />
          </div>

          {/* Video Info */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">
                      Session {currentSession.sessionOrder}
                    </Badge>
                    {completedSessions.has(currentSession.id) && (
                      <Badge className="bg-green-500">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Completed
                      </Badge>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold mb-2">
                    {currentSession.title}
                  </h1>
                  <div className="flex items-center gap-4 text-sm text-neutral-600">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {currentSession.durationMinutes} minutes
                    </span>
                    <span className="flex items-center gap-1">
                      <ListVideo className="h-4 w-4" />
                      {sessions.length} sessions
                    </span>
                  </div>
                </div>
              </div>

              {currentSession.description && (
                <div className="mt-4 pt-4 border-t">
                  <h3 className="font-semibold mb-2">About this session</h3>
                  <p className="text-neutral-600 text-sm">
                    {currentSession.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Playlist Section */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-lg">Sessions</h2>
                <Badge variant="secondary">
                  {completedSessions.size}/{sessions.length}
                </Badge>
              </div>

              <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto">
                {sessions.map((session) => {
                  const isActive = currentSession?.id === session.id;
                  const isCompleted = completedSessions.has(session.id);

                  return (
                    <button
                      key={session.id}
                      onClick={() => handleSessionSelect(session)}
                      className={cn(
                        "w-full text-left p-3 rounded-lg transition-all hover:bg-neutral-50",
                        isActive && "bg-primary/10 border border-primary"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          {isCompleted ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : isActive ? (
                            <PlayCircle className="h-5 w-5 text-primary" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-neutral-300" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p
                            className={cn(
                              "text-sm font-medium mb-1 line-clamp-2",
                              isActive && "text-primary"
                            )}
                          >
                            {session.sessionOrder}. {session.title}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {session.durationMinutes} min
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}