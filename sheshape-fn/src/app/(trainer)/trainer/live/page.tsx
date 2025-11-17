"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Video, VideoOff, Users, Camera, CameraOff, User } from "lucide-react";
import liveSessionService, { LiveSession, LiveSessionViewer } from "@/services/liveSessionService";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function TrainerLivePage() {
  const [isLive, setIsLive] = useState(false);
  const [sessionTitle, setSessionTitle] = useState("");
  const [currentSession, setCurrentSession] = useState<LiveSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string>("");
  const [viewers, setViewers] = useState<LiveSessionViewer[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    checkCurrentSession();
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    if (isLive && currentSession) {
      loadViewers();
      const interval = setInterval(loadViewers, 5000); // Refresh every 5s
      return () => clearInterval(interval);
    }
  }, [isLive, currentSession]);

  const loadViewers = async () => {
    if (!currentSession) return;
    try {
      const viewerList = await liveSessionService.getSessionViewers(currentSession.id);
      setViewers(viewerList);
    } catch (error) {
      console.error("Error loading viewers:", error);
    }
  };

  const checkCurrentSession = async () => {
    try {
      const session = await liveSessionService.getCurrentTrainerSession();
      if (session) {
        setCurrentSession(session);
        setIsLive(true);
        setSessionTitle(session.sessionTitle);
        startCamera();
      }
    } catch (error) {
      console.error("Error checking session:", error);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }, 
        audio: true 
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      setIsCameraOn(true);
      setCameraError("");
    } catch (error: any) {
      console.error("Camera error:", error);
      setCameraError("Failed to access camera. Please check permissions.");
      toast.error("Camera access denied");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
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
      await startCamera();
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
      stopCamera();
      setIsLive(false);
      setCurrentSession(null);
      setSessionTitle("");
      setViewers([]);
      toast.success("Live session ended");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to end live session");
    } finally {
      setLoading(false);
    }
  };

  const toggleCamera = () => {
    if (isCameraOn) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  return (
    <div className="container max-w-7xl mx-auto py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Video Section */}
        <div className="lg:col-span-2">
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

                  <div className="aspect-video bg-black rounded-lg overflow-hidden relative">
                    {isCameraOn ? (
                      <video 
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                        style={{ transform: 'scaleX(-1)' }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center space-y-2">
                          <CameraOff className="h-12 w-12 text-gray-400 mx-auto" />
                          <p className="text-white">{cameraError || "Camera is off"}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      onClick={toggleCamera}
                      variant="outline"
                      className="flex-1"
                    >
                      {isCameraOn ? (
                        <>
                          <CameraOff className="h-4 w-4 mr-2" />
                          Turn Off Camera
                        </>
                      ) : (
                        <>
                          <Camera className="h-4 w-4 mr-2" />
                          Turn On Camera
                        </>
                      )}
                    </Button>

                    <Button 
                      onClick={handleEndLive} 
                      disabled={loading}
                      variant="destructive"
                      className="flex-1"
                    >
                      <VideoOff className="h-4 w-4 mr-2" />
                      End Live Session
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Viewers List */}
        {isLive && (
          <div className="lg:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Viewers ({viewers.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {viewers.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No viewers yet
                      </p>
                    ) : (
                      viewers.map((viewer) => (
                        <div key={viewer.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={viewer.profilePicture} />
                            <AvatarFallback>
                              {viewer.fullName.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {viewer.fullName}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {viewer.email}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}