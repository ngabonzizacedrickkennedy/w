// sheshape-fn/src/app/(dashboard)/trainer-dashboard/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  Target,
  Calendar,
  Mail,
  Activity,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import { formatPrice, getInitials } from "@/lib/utils";

interface TrainerProgram {
  id: number;
  title: string;
  description: string;
  price: number;
  durationDays: number;
  difficultyLevel: string;
  isActive: boolean;
  enrolledCount: number;
}

interface EnrolledClient {
  userId: number;
  username: string;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    profilePictureUrl?: string;
  };
  fitnessProfile?: {
    fitnessLevel: string;
    primaryGoal: string;
    secondaryGoals?: string[];
    workoutFrequency?: number;
  };
  purchaseDate: string;
  status: string;
}

interface GymUser {
  id: number;
  username: string;
  email: string;
  profile?: {
    firstName: string;
    lastName: string;
    profilePictureUrl?: string;
    heightCm?: number;
    currentWeightKg?: number;
    targetWeightKg?: number;
  };
  fitnessProfile?: {
    fitnessLevel: string;
    primaryGoal: string;
    secondaryGoals?: string[];
    preferredActivityTypes?: string[];
    workoutFrequency?: number;
    workoutDuration?: number;
  };
}

export default function TrainerDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [programs, setPrograms] = useState<TrainerProgram[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<number | null>(null);
  const [enrolledClients, setEnrolledClients] = useState<EnrolledClient[]>([]);
  const [allGymUsers, setAllGymUsers] = useState<GymUser[]>([]);

  useEffect(() => {
    if (user?.role !== "TRAINER" && user?.role !== "ADMIN") {
      router.push("/dashboard");
      return;
    }
    fetchTrainerData();
  }, [user]);

  const fetchTrainerData = async () => {
    try {
      setLoading(true);

      // Fetch trainer's programs
      const programsRes = await api.get(
        `/api/gym/trainer/${user?.id}/programs`
      );
      setPrograms(programsRes.data);

      // Fetch all gym users with their fitness profiles
      const usersRes = await api.get("/api/users");
      const clientUsers = usersRes.data.filter((u: any) => u.role === "CLIENT");

      // Fetch fitness profiles for each client
      const usersWithProfiles = await Promise.all(
        clientUsers.map(async (client: any) => {
          try {
            const profileRes = await api.get(`/api/profile/user/${client.id}`);
            return {
              ...client,
              profile: profileRes.data.profile,
              fitnessProfile: profileRes.data.fitnessProfile,
            };
          } catch (error) {
            return client;
          }
        })
      );

      setAllGymUsers(usersWithProfiles);
    } catch (error) {
      console.error("Error fetching trainer data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const fetchProgramClients = async (programId: number) => {
    try {
      const response = await api.get(`/api/gym/programs/${programId}/users`);
      const clientsData = response.data;

      // Fetch full user details and fitness profiles for each enrolled user
      const enrichedClients = await Promise.all(
        clientsData.map(async (enrollment: any) => {
          try {
            const userRes = await api.get(`/api/users/${enrollment.user.id}`);
            const profileRes = await api.get(
              `/api/profile/user/${enrollment.user.id}`
            );

            return {
              userId: enrollment.user.id,
              username: userRes.data.username,
              email: userRes.data.email,
              profile: profileRes.data.profile || {},
              fitnessProfile: profileRes.data.fitnessProfile,
              purchaseDate: enrollment.purchaseDate,
              status: enrollment.status,
            };
          } catch (error) {
            return {
              userId: enrollment.user.id,
              username: enrollment.user.username,
              email: enrollment.user.email,
              profile: {},
              purchaseDate: enrollment.purchaseDate,
              status: enrollment.status,
            };
          }
        })
      );

      setEnrolledClients(enrichedClients);
    } catch (error) {
      console.error("Error fetching program clients:", error);
      toast.error("Failed to load program clients");
    }
  };

  const handleProgramSelect = (programId: number) => {
    setSelectedProgram(programId);
    fetchProgramClients(programId);
  };

  const getGoalLabel = (goal: string) => {
    const labels: Record<string, string> = {
      WEIGHT_LOSS: "Weight Loss",
      MUSCLE_GAIN: "Muscle Gain",
      STRENGTH_BUILDING: "Strength Building",
      ENDURANCE: "Endurance",
      FLEXIBILITY: "Flexibility",
      GENERAL_FITNESS: "General Fitness",
    };
    return labels[goal] || goal;
  };

  const getLevelBadgeColor = (level: string) => {
    const colors: Record<string, string> = {
      BEGINNER: "bg-green-100 text-green-800",
      INTERMEDIATE: "bg-yellow-100 text-yellow-800",
      ADVANCED: "bg-red-100 text-red-800",
      EXPERT: "bg-purple-100 text-purple-800",
    };
    return colors[level] || "bg-gray-100 text-gray-800";
  };

  const getRecommendedPrograms = (user: GymUser) => {
    if (!user.fitnessProfile) return [];

    return programs
      .filter((program) => {
        const levelMatch =
          program.difficultyLevel === user.fitnessProfile?.fitnessLevel;
        return levelMatch && program.isActive;
      })
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const totalRevenue = programs.reduce(
    (sum, p) => sum + p.price * (p.enrolledCount || 0),
    0
  );
  const totalClients = programs.reduce(
    (sum, p) => sum + (p.enrolledCount || 0),
    0
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Trainer Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage your programs and track client progress
          </p>
        </div>
        <Button onClick={() => router.push("/create-program")} size="lg">
          <Plus className="h-4 w-4 mr-2" />
          Create Program
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Programs
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{programs.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {programs.filter((p) => p.isActive).length} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClients}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all programs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From program sales
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="programs" className="space-y-6">
        <TabsList>
          <TabsTrigger value="programs">My Programs</TabsTrigger>
          <TabsTrigger value="clients">Program Clients</TabsTrigger>
          <TabsTrigger value="users">All Gym Users</TabsTrigger>
        </TabsList>

        {/* Programs Tab */}
        <TabsContent value="programs" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {programs.map((program) => (
              <Card
                key={program.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{program.title}</CardTitle>
                    <Badge variant={program.isActive ? "default" : "secondary"}>
                      {program.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {program.description}
                  </p>

                  <div className="flex items-center gap-2">
                    <Badge
                      className={getLevelBadgeColor(program.difficultyLevel)}
                    >
                      {program.difficultyLevel}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {program.durationDays} days
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t">
                    <div>
                      <div className="text-lg font-bold text-primary">
                        {formatPrice(program.price)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {program.enrolledCount || 0} enrolled
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleProgramSelect(program.id)}
                    >
                      View Clients
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {programs.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Programs Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first program to start training clients
                </p>
                <Button onClick={() => router.push("/create-program")}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Program
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Clients Tab */}
        <TabsContent value="clients" className="space-y-4">
          {selectedProgram ? (
            <>
              <Card className="mb-4">
                <CardHeader>
                  <CardTitle>
                    Clients Enrolled in:{" "}
                    {programs.find((p) => p.id === selectedProgram)?.title}
                  </CardTitle>
                </CardHeader>
              </Card>

              <div className="grid grid-cols-1 gap-4">
                {enrolledClients.map((client) => (
                  <Card key={client.userId}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage
                            src={client.profile?.profilePictureUrl}
                          />
                          <AvatarFallback>
                            {getInitials(
                              `${client.profile?.firstName || ""} ${
                                client.profile?.lastName || ""
                              }`
                            )}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 space-y-3">
                          <div>
                            <h3 className="font-semibold text-lg">
                              {client.profile?.firstName}{" "}
                              {client.profile?.lastName}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Mail className="h-3 w-3" />
                              {client.email}
                            </div>
                          </div>

                          {client.fitnessProfile && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="flex items-center gap-2">
                                <Target className="h-4 w-4 text-primary" />
                                <div>
                                  <p className="text-xs text-muted-foreground">
                                    Fitness Level
                                  </p>
                                  <Badge
                                    className={getLevelBadgeColor(
                                      client.fitnessProfile.fitnessLevel
                                    )}
                                  >
                                    {client.fitnessProfile.fitnessLevel}
                                  </Badge>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <TrendingUp className="h-4 w-4 text-primary" />
                                <div>
                                  <p className="text-xs text-muted-foreground">
                                    Primary Goal
                                  </p>
                                  <p className="text-sm font-medium">
                                    {getGoalLabel(
                                      client.fitnessProfile.primaryGoal
                                    )}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-primary" />
                                <div>
                                  <p className="text-xs text-muted-foreground">
                                    Workout Frequency
                                  </p>
                                  <p className="text-sm font-medium">
                                    {client.fitnessProfile.workoutFrequency ||
                                      "N/A"}{" "}
                                    times/week
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-4 text-sm">
                            <Badge variant="outline">
                              Status: {client.status}
                            </Badge>
                            <span className="text-muted-foreground">
                              Enrolled:{" "}
                              {new Date(
                                client.purchaseDate
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {enrolledClients.length === 0 && (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">
                        No Clients Yet
                      </h3>
                      <p className="text-muted-foreground">
                        No clients have enrolled in this program yet
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Select a Program</h3>
                <p className="text-muted-foreground">
                  Select a program from the Programs tab to view its enrolled
                  clients
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* All Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card className="mb-4">
            <CardHeader>
              <CardTitle>All Gym Users & Their Fitness Goals</CardTitle>
              <p className="text-sm text-muted-foreground">
                View all gym users with their fitness profiles to recommend
                suitable programs
              </p>
            </CardHeader>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {allGymUsers.map((user) => (
              <Card key={user.id}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={user.profile?.profilePictureUrl} />
                      <AvatarFallback>
                        {getInitials(
                          `${user.profile?.firstName || user.username} ${
                            user.profile?.lastName || ""
                          }`
                        )}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 space-y-3">
                      <div>
                        <h3 className="font-semibold text-lg">
                          {user.profile?.firstName} {user.profile?.lastName} (@
                          {user.username})
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </div>
                      </div>

                      {user.fitnessProfile ? (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Fitness Level
                              </p>
                              <Badge
                                className={getLevelBadgeColor(
                                  user.fitnessProfile.fitnessLevel
                                )}
                              >
                                {user.fitnessProfile.fitnessLevel}
                              </Badge>
                            </div>

                            <div>
                              <p className="text-xs text-muted-foreground">
                                Primary Goal
                              </p>
                              <p className="text-sm font-medium">
                                {getGoalLabel(user.fitnessProfile.primaryGoal)}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-muted-foreground">
                                Workout Frequency
                              </p>
                              <p className="text-sm font-medium">
                                {user.fitnessProfile.workoutFrequency || "N/A"}{" "}
                                times/week
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-muted-foreground">
                                Duration
                              </p>
                              <p className="text-sm font-medium">
                                {user.fitnessProfile.workoutDuration || "N/A"}{" "}
                                min
                              </p>
                            </div>
                          </div>

                          {user.fitnessProfile.secondaryGoals &&
                            user.fitnessProfile.secondaryGoals.length > 0 && (
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">
                                  Secondary Goals
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {user.fitnessProfile.secondaryGoals.map(
                                    (goal, idx) => (
                                      <Badge
                                        key={idx}
                                        variant="outline"
                                        className="text-xs"
                                      >
                                        {getGoalLabel(goal)}
                                      </Badge>
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                          {user.fitnessProfile.preferredActivityTypes &&
                            user.fitnessProfile.preferredActivityTypes.length >
                              0 && (
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">
                                  Preferred Activities
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {user.fitnessProfile.preferredActivityTypes.map(
                                    (activity, idx) => (
                                      <Badge
                                        key={idx}
                                        variant="secondary"
                                        className="text-xs"
                                      >
                                        {activity.replace(/_/g, " ")}
                                      </Badge>
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                          {/* Recommended Programs */}
                          <div className="pt-3 border-t">
                            <p className="text-xs text-muted-foreground mb-2">
                              Recommended Programs for This User:
                            </p>
                            {getRecommendedPrograms(user).length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {getRecommendedPrograms(user).map((program) => (
                                  <Badge
                                    key={program.id}
                                    className="bg-primary/10 text-primary"
                                  >
                                    {program.title} -{" "}
                                    {formatPrice(program.price)}
                                  </Badge>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-muted-foreground italic">
                                No matching programs available
                              </p>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-muted-foreground italic">
                          No fitness profile available
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {allGymUsers.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Users Found</h3>
                <p className="text-muted-foreground">
                  No gym users registered yet
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
