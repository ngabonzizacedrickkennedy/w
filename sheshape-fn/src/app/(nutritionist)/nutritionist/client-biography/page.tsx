"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { nutritionistService } from "@/services/nutritionistService";
import { UserNutritionPlan } from "@/services/nutritionService";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import {
  Search,
  User as UserIcon,
  Mail,
  Phone,
  Calendar,
  Ruler,
  Weight,
  Target,
  Activity,
  Heart,
  AlertCircle,
  Pill,
  Utensils,
  Dumbbell,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { getInitials, formatDate } from "@/lib/utils";

interface EnrolledPrograms {
  nutritionPlans: any[];
  gymPrograms: any[];
}

interface ClientWithBiography extends UserNutritionPlan {
  fullProfile?: any;
  allEnrolledPrograms?: EnrolledPrograms;
}

export default function ClientBiographyPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<ClientWithBiography[]>([]);
  const [filteredClients, setFilteredClients] = useState<ClientWithBiography[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [expandedClients, setExpandedClients] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (user?.id) {
      fetchClients();
    }
  }, [user]);

  useEffect(() => {
    filterClients();
  }, [searchQuery, clients]);

  const fetchClients = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      const clientsData = await nutritionistService.getMyClients(user.id);
      
      // Fetch full profile data for each client
      const enrichedClients = await Promise.all(
        clientsData.map(async (client) => {
          try {
            // Get complete profile with health info and physical attributes
            const profileResponse = await api.get(`/api/profile/user/${client.userId}`);
            const fullProfile = profileResponse.data.data || profileResponse.data;

            // Get all nutrition plans the user is enrolled in
            const nutritionPlansResponse = await api.get(`/api/nutrition/users/${client.userId}/plans`);
            const allNutritionPlans = nutritionPlansResponse.data;

            // Get gym programs the user is enrolled in
            let allGymPrograms: any[] = [];
            try {
              const gymProgramsResponse = await api.get(`/api/gym/users/${client.userId}/programs`);
              allGymPrograms = gymProgramsResponse.data;
            } catch (error) {
              console.log('No gym programs for user:', client.userId);
            }

            const enrolledPrograms: EnrolledPrograms = {
              nutritionPlans: allNutritionPlans || [],
              gymPrograms: allGymPrograms || [],
            };

            return {
              ...client,
              fullProfile,
              allEnrolledPrograms: enrolledPrograms,
            };
          } catch (error) {
            console.error(`Failed to fetch profile for user ${client.userId}:`, error);
            return {
              ...client,
              allEnrolledPrograms: {
                nutritionPlans: [],
                gymPrograms: [],
              },
            };
          }
        })
      );

      setClients(enrichedClients);
      setFilteredClients(enrichedClients);
    } catch (error) {
      console.error("Failed to fetch clients:", error);
      toast.error("Failed to load clients");
    } finally {
      setIsLoading(false);
    }
  };

  const filterClients = () => {
    if (!searchQuery) {
      setFilteredClients(clients);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = clients.filter(
      (client) =>
        client.user?.username.toLowerCase().includes(query) ||
        client.user?.email.toLowerCase().includes(query) ||
        client.fullProfile?.firstName?.toLowerCase().includes(query) ||
        client.fullProfile?.lastName?.toLowerCase().includes(query)
    );
    setFilteredClients(filtered);
  };

  const toggleClientExpanded = (clientId: number) => {
    const newExpanded = new Set(expandedClients);
    if (newExpanded.has(clientId)) {
      newExpanded.delete(clientId);
    } else {
      newExpanded.add(clientId);
    }
    setExpandedClients(newExpanded);
  };

  const getClientDisplayName = (client: ClientWithBiography): string => {
    if (client.fullProfile?.firstName && client.fullProfile?.lastName) {
      return `${client.fullProfile.firstName} ${client.fullProfile.lastName}`;
    }
    if (client.fullProfile?.firstName) return client.fullProfile.firstName;
    if (client.user?.username) return client.user.username;
    return "Unknown";
  };

  const getGenderDisplay = (gender?: string): string => {
    if (!gender) return "Not specified";
    const genderMap: Record<string, string> = {
      MALE: "Male",
      FEMALE: "Female",
      OTHER: "Other",
      PREFER_NOT_TO_SAY: "Prefer not to say",
    };
    return genderMap[gender] || gender;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <FileText className="h-24 w-24 text-neutral-300 mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Active Clients</h2>
        <p className="text-neutral-600 max-w-md">
          You don't have any active clients enrolled in your nutrition plans yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Client Biography</h1>
          <p className="text-neutral-600 mt-1">
            View detailed health and fitness information for your clients
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
        <Input
          type="text"
          placeholder="Search clients by name, email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Clients List */}
      <div className="space-y-4">
        {filteredClients.map((client) => {
          const isExpanded = expandedClients.has(client.id);
          const profile = client.fullProfile || {};

          return (
            <Card key={client.id} className="overflow-hidden">
              {/* Client Header */}
              <CardHeader
                className="cursor-pointer hover:bg-neutral-50 transition-colors"
                onClick={() => toggleClientExpanded(client.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={profile.profilePictureUrl} />
                      <AvatarFallback className="text-lg">
                        {getInitials(getClientDisplayName(client))}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-xl">
                        {getClientDisplayName(client)}
                      </CardTitle>
                      <div className="flex items-center gap-4 mt-2 text-sm text-neutral-600">
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          <span>{client.user?.email}</span>
                        </div>
                        {profile.phoneNumber && (
                          <div className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            <span>{profile.phoneNumber}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge
                      variant={client.status === "ACTIVE" ? "default" : "secondary"}
                    >
                      {client.status}
                    </Badge>
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-neutral-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-neutral-400" />
                    )}
                  </div>
                </div>
              </CardHeader>

              {/* Expanded Content */}
              {isExpanded && (
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Basic Information */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <UserIcon className="h-5 w-5" />
                        Basic Information
                      </h3>
                      <div className="space-y-3 pl-7">
                        <div className="flex justify-between">
                          <span className="text-neutral-600">Gender:</span>
                          <span className="font-medium">
                            {getGenderDisplay(profile.gender)}
                          </span>
                        </div>
                        {profile.dateOfBirth && (
                          <div className="flex justify-between">
                            <span className="text-neutral-600">Date of Birth:</span>
                            <span className="font-medium">
                              {formatDate(profile.dateOfBirth)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-neutral-600">Member Since:</span>
                          <span className="font-medium">
                            {formatDate(client.purchaseDate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Physical Attributes */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <Activity className="h-5 w-5" />
                        Physical Attributes
                      </h3>
                      <div className="space-y-3 pl-7">
                        {profile.heightCm ? (
                          <div className="flex justify-between">
                            <span className="text-neutral-600 flex items-center gap-1">
                              <Ruler className="h-4 w-4" />
                              Height:
                            </span>
                            <span className="font-medium">{profile.heightCm} cm</span>
                          </div>
                        ) : (
                          <div className="flex justify-between text-neutral-400">
                            <span>Height:</span>
                            <span>Not provided</span>
                          </div>
                        )}
                        {profile.currentWeightKg ? (
                          <div className="flex justify-between">
                            <span className="text-neutral-600 flex items-center gap-1">
                              <Weight className="h-4 w-4" />
                              Current Weight:
                            </span>
                            <span className="font-medium">
                              {profile.currentWeightKg} kg
                            </span>
                          </div>
                        ) : (
                          <div className="flex justify-between text-neutral-400">
                            <span>Current Weight:</span>
                            <span>Not provided</span>
                          </div>
                        )}
                        {profile.targetWeightKg ? (
                          <div className="flex justify-between">
                            <span className="text-neutral-600 flex items-center gap-1">
                              <Target className="h-4 w-4" />
                              Target Weight:
                            </span>
                            <span className="font-medium">
                              {profile.targetWeightKg} kg
                            </span>
                          </div>
                        ) : (
                          <div className="flex justify-between text-neutral-400">
                            <span>Target Weight:</span>
                            <span>Not provided</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Health Information */}
                    <div className="space-y-4 md:col-span-2">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <Heart className="h-5 w-5" />
                        Health Information
                      </h3>
                      <div className="space-y-4 pl-7">
                        {/* Health Conditions */}
                        <div>
                          <span className="text-neutral-600 flex items-center gap-1 mb-2">
                            <AlertCircle className="h-4 w-4" />
                            Health Conditions:
                          </span>
                          {profile.healthConditions && profile.healthConditions.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {profile.healthConditions.map(
                                (condition: string, idx: number) => (
                                  <Badge key={idx} variant="outline" className="bg-red-50">
                                    {condition}
                                  </Badge>
                                )
                              )}
                            </div>
                          ) : (
                            <p className="text-neutral-400 text-sm">None reported</p>
                          )}
                        </div>

                        {/* Medications */}
                        <div>
                          <span className="text-neutral-600 flex items-center gap-1 mb-2">
                            <Pill className="h-4 w-4" />
                            Medications:
                          </span>
                          {profile.medications && profile.medications.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {profile.medications.map(
                                (medication: string, idx: number) => (
                                  <Badge key={idx} variant="outline" className="bg-blue-50">
                                    {medication}
                                  </Badge>
                                )
                              )}
                            </div>
                          ) : (
                            <p className="text-neutral-400 text-sm">None reported</p>
                          )}
                        </div>

                        {/* Dietary Restrictions */}
                        <div>
                          <span className="text-neutral-600 flex items-center gap-1 mb-2">
                            <Utensils className="h-4 w-4" />
                            Dietary Restrictions:
                          </span>
                          {profile.dietaryRestrictions && profile.dietaryRestrictions.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {profile.dietaryRestrictions.map(
                                (restriction: string, idx: number) => (
                                  <Badge key={idx} variant="outline" className="bg-green-50">
                                    {restriction}
                                  </Badge>
                                )
                              )}
                            </div>
                          ) : (
                            <p className="text-neutral-400 text-sm">None reported</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Fitness Information */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <Dumbbell className="h-5 w-5" />
                        Fitness Profile
                      </h3>
                      <div className="space-y-3 pl-7">
                        {profile.fitnessLevel ? (
                          <div className="flex justify-between">
                            <span className="text-neutral-600">Fitness Level:</span>
                            <Badge variant="secondary">{profile.fitnessLevel}</Badge>
                          </div>
                        ) : (
                          <div className="flex justify-between text-neutral-400">
                            <span>Fitness Level:</span>
                            <span>Not set</span>
                          </div>
                        )}
                        {profile.primaryGoal ? (
                          <div className="flex justify-between">
                            <span className="text-neutral-600">Primary Goal:</span>
                            <span className="font-medium">
                              {profile.primaryGoal.replace(/_/g, " ")}
                            </span>
                          </div>
                        ) : (
                          <div className="flex justify-between text-neutral-400">
                            <span>Primary Goal:</span>
                            <span>Not set</span>
                          </div>
                        )}
                        {profile.workoutFrequency ? (
                          <div className="flex justify-between">
                            <span className="text-neutral-600">Workout Frequency:</span>
                            <span className="font-medium">
                              {profile.workoutFrequency}x per week
                            </span>
                          </div>
                        ) : (
                          <div className="flex justify-between text-neutral-400">
                            <span>Workout Frequency:</span>
                            <span>Not set</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Enrolled Programs */}
                    <div className="space-y-4 md:col-span-2">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <Utensils className="h-5 w-5" />
                        Enrolled Programs
                      </h3>

                      {/* Nutrition Plans */}
                      {client.allEnrolledPrograms?.nutritionPlans && 
                       client.allEnrolledPrograms.nutritionPlans.length > 0 ? (
                        <div className="space-y-3">
                          <h4 className="font-medium text-sm text-neutral-600">
                            Nutrition Plans ({client.allEnrolledPrograms.nutritionPlans.length})
                          </h4>
                          <div className="grid grid-cols-1 gap-3">
                            {client.allEnrolledPrograms.nutritionPlans.map((plan: any) => (
                              <Card key={plan.id} className="bg-green-50 border-green-200">
                                <CardContent className="pt-4">
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h5 className="font-semibold">
                                        {plan.plan?.title || "Unknown Plan"}
                                      </h5>
                                      <p className="text-sm text-neutral-600 mt-1">
                                        {plan.plan?.durationDays || 0} days plan
                                      </p>
                                    </div>
                                    <Badge variant={plan.status === "ACTIVE" ? "default" : "secondary"}>
                                      {plan.status}
                                    </Badge>
                                  </div>
                                  <div className="mt-3 text-xs text-neutral-600">
                                    Started: {formatDate(plan.purchaseDate)}
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {/* Gym Programs */}
                      {client.allEnrolledPrograms?.gymPrograms && 
                       client.allEnrolledPrograms.gymPrograms.length > 0 ? (
                        <div className="space-y-3">
                          <h4 className="font-medium text-sm text-neutral-600">
                            Gym Programs ({client.allEnrolledPrograms.gymPrograms.length})
                          </h4>
                          <div className="grid grid-cols-1 gap-3">
                            {client.allEnrolledPrograms.gymPrograms.map((program: any) => (
                              <Card key={program.id} className="bg-blue-50 border-blue-200">
                                <CardContent className="pt-4">
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h5 className="font-semibold">
                                        {program.program?.title || "Unknown Program"}
                                      </h5>
                                      <p className="text-sm text-neutral-600 mt-1">
                                        {program.program?.difficultyLevel} • {program.program?.durationDays || 0} days
                                      </p>
                                    </div>
                                    <Badge variant={program.status === "ACTIVE" ? "default" : "secondary"}>
                                      {program.status}
                                    </Badge>
                                  </div>
                                  <div className="mt-3 text-xs text-neutral-600">
                                    Started: {formatDate(program.purchaseDate)}
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {(!client.allEnrolledPrograms?.nutritionPlans?.length && 
                        !client.allEnrolledPrograms?.gymPrograms?.length) && (
                        <p className="text-neutral-400 text-sm pl-7">
                          No enrolled programs found
                        </p>
                      )}
                    </div>

                    {/* Emergency Contact */}
                    {(profile.emergencyContactName || profile.emergencyContactPhone) && (
                      <div className="space-y-4 md:col-span-2">
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                          <AlertCircle className="h-5 w-5" />
                          Emergency Contact
                        </h3>
                        <Card className="bg-red-50 border-red-200">
                          <CardContent className="pt-6">
                            <div className="grid grid-cols-2 gap-4">
                              {profile.emergencyContactName && (
                                <div>
                                  <span className="text-neutral-600 text-sm">Name:</span>
                                  <p className="font-medium">{profile.emergencyContactName}</p>
                                </div>
                              )}
                              {profile.emergencyContactPhone && (
                                <div>
                                  <span className="text-neutral-600 text-sm">Phone:</span>
                                  <p className="font-medium">{profile.emergencyContactPhone}</p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    )}
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}