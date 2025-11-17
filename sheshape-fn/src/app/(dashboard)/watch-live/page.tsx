"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Video, Users } from "lucide-react";
import liveSessionService, { LiveSession } from "@/services/liveSessionService";
import { toast } from "sonner";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export default function WatchLivePage() {
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [watchingSession, setWatchingSession] = useState<LiveSession | null>(null);

  useEffect(() => {
    loadLiveSessions();
    const interval = setInterval(loadLiveSessions, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const loadLiveSessions = async () => {
    try {
      const sessions = await liveSessionService.getAllLiveSessions();
      setLiveSessions(sessions);
    } catch (error) {
      console.error("Error loading live sessions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSession = async (session: LiveSession) => {
    try {
      await liveSessionService.joinSession(session.id);
      setWatchingSession(session);
      toast.success(`Joined ${session.trainerName}'s live session`);
    } catch (error: any) {
      toast.error("Failed to join session");
    }
  };

  const handleLeaveSession = async () => {
    if (!watchingSession) return;
    
    try {
      await liveSessionService.leaveSession(watchingSession.id);
      setWatchingSession(null);
      toast.success("Left live session");
    } catch (error: any) {
      toast.error("Failed to leave session");
    }
  };

  if (watchingSession) {
    return (
      <div className="container max-w-4xl mx-auto py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <div className="h-3 w-3 bg-red-500 rounded-full animate-pulse"></div>
                <span>LIVE: {watchingSession.sessionTitle}</span>
              </CardTitle>
              <Badge variant="destructive">{watchingSession.viewerCount} viewers</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
              <p className="text-white">Live stream placeholder</p>
            </div>
            
            <div className="flex items-center gap-3">
              {watchingSession.trainerProfilePicture && (
                <Image
                  src={watchingSession.trainerProfilePicture}
                  alt={watchingSession.trainerName}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              )}
              <div>
                <p className="font-semibold">{watchingSession.trainerName}</p>
                <p className="text-sm text-muted-foreground">Trainer</p>
              </div>
            </div>

            <Button onClick={handleLeaveSession} variant="outline" className="w-full">
              Leave Session
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Live Sessions</h1>

      {loading ? (
        <p>Loading...</p>
      ) : liveSessions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Video className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No Live Sessions</h3>
            <p className="text-muted-foreground">
              There are no trainers live right now. Check back later!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {liveSessions.map((session) => (
            <Card key={session.id} className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => handleJoinSession(session)}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <div className="h-3 w-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-lg">LIVE</span>
                  </CardTitle>
                  <Badge variant="secondary">
                    <Users className="h-3 w-3 mr-1" />
                    {session.viewerCount}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <h3 className="font-semibold text-lg">{session.sessionTitle}</h3>
                
                <div className="flex items-center gap-3">
                  {session.trainerProfilePicture && (
                    <Image
                      src={session.trainerProfilePicture}
                      alt={session.trainerName}
                      width={40}
                      height={40}
                      className="rounded-full"
                    />
                  )}
                  <div>
                    <p className="font-medium">{session.trainerName}</p>
                    <p className="text-sm text-muted-foreground">Trainer</p>
                  </div>
                </div>

                <Button className="w-full">
                  <Video className="h-4 w-4 mr-2" />
                  Join Session
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}