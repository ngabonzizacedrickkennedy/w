"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { HoverVideoPreview } from "@/components/programs/HoverVideoPreview";
import { PlayCircle, Clock, Dumbbell, ArrowRight, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

interface SuggestedSession {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  durationMinutes: number;
  sessionOrder: number;
  programId: number;
  programTitle: string;
}

export default function SuggestedSessions() {
  const [sessions, setSessions] = useState<SuggestedSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSuggestedSessions();
  }, []);

  const fetchSuggestedSessions = async () => {
    try {
      setIsLoading(true);
      const response = await api.get<SuggestedSession[]>("/api/gym/suggested-sessions");
      setSessions(response.data);
    } catch (error) {
      console.error("Error fetching suggested sessions:", error);
      toast.error("Failed to load suggested sessions");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="text-center py-12">
        <Dumbbell className="h-12 w-12 mx-auto text-neutral-300 mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Programs Available</h3>
        <p className="text-neutral-600 mb-4">
          Check back later for new fitness programs
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-bold">Suggested For You</h2>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/programs">
            Browse All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <p className="text-neutral-600">
        Based on your fitness goals and level, start with these sessions
      </p>

      {/* Sessions Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sessions.map((session, index) => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
              <div className="relative aspect-video bg-neutral-900">
                {session.videoUrl && (
                  <HoverVideoPreview videoUrl={session.videoUrl}>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <PlayCircle className="h-8 w-8 text-white" />
                      </div>
                    </div>
                  </HoverVideoPreview>
                )}
              </div>

              <CardContent className="p-4 space-y-3">
                <div>
                  <Link
                    href={`/programs/${session.programId}`}
                    className="text-xs text-primary hover:underline"
                  >
                    {session.programTitle}
                  </Link>
                  <h3 className="font-semibold line-clamp-2 mt-1">
                    {session.title}
                  </h3>
                </div>

                {session.description && (
                  <p className="text-sm text-neutral-600 line-clamp-2">
                    {session.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-sm text-neutral-600">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{session.durationMinutes} min</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Session {session.sessionOrder}
                  </Badge>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button asChild size="sm" className="flex-1">
                    <Link href={`/programs/${session.programId}`}>
                      View Program
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-6 text-center">
          <h3 className="text-lg font-semibold mb-2">
            Ready to Start Your Fitness Journey?
          </h3>
          <p className="text-neutral-600 mb-4">
            Enroll in a program to unlock personalized tracking and progress monitoring
          </p>
          <Button asChild>
            <Link href="/programs">
              Explore All Programs
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}