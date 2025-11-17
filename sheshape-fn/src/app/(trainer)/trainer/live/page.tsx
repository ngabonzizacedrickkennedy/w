"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Video, VideoOff, Users } from "lucide-react";
import liveSessionService, { LiveSession } from "@/services/liveSessionService";
import { toast } from "sonner";

export default function TrainerLivePage() {
  const [isLive, setIsLive] = useState(false);
  const [sessionTitle, setSessionTitle] = useState("");
  const [currentSession, setCurrentSession] = useState<LiveSession | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkCurrentSession();
  }, []);

  const checkCurrentSession = async () => {
    try {
      const session = await liveSessionService.getCurrentTrainerSession();
      if (session) {
        setCurrentSession(session);
        setIsLive(true);
        setSessionTitle(session.sessionTitle);
      }
    } catch (error) {
      console.error("Error checking session:", error);
    }
  };

  const handleGoLive = async () => {
    if (!sessionTitle.trim()) {
      toast.error("Please enter a session title");
      return;
    }

    setLoading(true);
    try {
      const session = await liveSessionService.startLiveSession(sessionTitle);
      setCurrentSession(session);
      setIsLive(true);
      toast.success("You are now live!");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to start live session");
    } finally {
      setLoading(false);
    }
  };

  const handleEndLive = async () => {
    if (!currentSession) return;

    setLoading(true);
    try {
      await liveSessionService.endLiveSession(currentSession.id);
      setIsLive(false);
      setCurrentSession(null);
      setSessionTitle("");
      toast.success("Live session ended");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to end live session");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-4xl mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-6 w-6" />
            Live Streaming
          </CardTitle>
          <CardDescription>
            Start a live session for your clients
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!isLive ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="sessionTitle">Session Title</Label>
                <Input
                  id="sessionTitle"
                  placeholder="e.g., Morning Workout Session"
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                />
              </div>
              <Button 
                onClick={handleGoLive} 
                disabled={loading}
                className="w-full"
              >
                <Video className="h-4 w-4 mr-2" />
                Go Live
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2 p-4 bg-red-50 border-2 border-red-500 rounded-lg">
                <div className="h-3 w-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="font-semibold text-red-700">LIVE</span>
              </div>
              
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold">{currentSession?.sessionTitle}</h3>
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>{currentSession?.viewerCount} viewers</span>
                </div>
              </div>

              <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
                <p className="text-white">Camera feed placeholder</p>
              </div>

              <Button 
                onClick={handleEndLive} 
                disabled={loading}
                variant="destructive"
                className="w-full"
              >
                <VideoOff className="h-4 w-4 mr-2" />
                End Live Session
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}