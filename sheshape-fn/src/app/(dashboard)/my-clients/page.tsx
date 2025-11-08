// src/app/(dashboard)/my-clients/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import {
  Users,
  Search,
  Mail,
  Calendar,
  Activity,
  Dumbbell,
  TrendingUp,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials, formatDate } from "@/lib/utils";
import { toast } from "react-toastify";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Program {
  id: number;
  title: string;
  description: string;
  difficultyLevel: string;
  durationDays: number;
  price: number;
  isActive: boolean;
  enrolledCount?: number;
}

interface EnrolledClient {
  id: number;
  userId: number;
  programId: number;
  purchaseDate: string;
  expiryDate: string;
  status: string;
  lastWatchedSessionId?: number;
  user?: {
    id: number;
    username: string;
    email: string;
    profile?: {
      firstName?: string;
      lastName?: string;
      profileImage?: string;
    };
  };
  program?: Program;
}

export default function MyClientsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [allClients, setAllClients] = useState<EnrolledClient[]>([]);
  const [filteredClients, setFilteredClients] = useState<EnrolledClient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProgram, setSelectedProgram] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  useEffect(() => {
    if (user && (user.role === "TRAINER" || user.role === "ADMIN")) {
      fetchData();
    } else {
      router.push("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    filterClients();
  }, [allClients, searchQuery, selectedProgram, selectedStatus]);

  const fetchData = async () => {
    try {
      setIsLoading(true);

      // Fetch trainer's programs
      const programsResponse = await api.get(
        `/api/gym/trainer/${user?.id}/programs`
      );
      const programsData = programsResponse.data;
      setPrograms(programsData);

      // Fetch clients for each program
      const clientPromises = programsData.map(async (program: Program) => {
        try {
          const clientsResponse = await api.get(
            `/api/gym/programs/${program.id}/users`
          );
          return clientsResponse.data.map((client: EnrolledClient) => ({
            ...client,
            program: program,
          }));
        } catch (error) {
          console.error(
            `Error fetching clients for program ${program.id}:`,
            error
          );
          return [];
        }
      });

      const clientsArrays = await Promise.all(clientPromises);
      const allClientsData = clientsArrays.flat();
      setAllClients(allClientsData);
      setFilteredClients(allClientsData);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load clients data");
    } finally {
      setIsLoading(false);
    }
  };

  const filterClients = () => {
    let filtered = [...allClients];

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter((client) => {
        const name =
          client.user?.profile?.firstName && client.user?.profile?.lastName
            ? `${client.user.profile.firstName} ${client.user.profile.lastName}`
            : client.user?.username || "";
        const email = client.user?.email || "";
        return (
          name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          email.toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
    }

    // Filter by program
    if (selectedProgram !== "all") {
      filtered = filtered.filter(
        (client) => client.program?.id === parseInt(selectedProgram)
      );
    }

    // Filter by status
    if (selectedStatus !== "all") {
      filtered = filtered.filter((client) => client.status === selectedStatus);
    }

    setFilteredClients(filtered);
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "default";
      case "COMPLETED":
        return "secondary";
      case "EXPIRED":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getTotalClients = () => {
    const uniqueUsers = new Set(allClients.map((c) => c.userId));
    return uniqueUsers.size;
  };

  const getActiveClients = () => {
    const activeClients = allClients.filter((c) => c.status === "ACTIVE");
    const uniqueUsers = new Set(activeClients.map((c) => c.userId));
    return uniqueUsers.size;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Clients</h1>
        <p className="text-muted-foreground">
          Manage and track your enrolled clients across all programs
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalClients()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Unique clients across all programs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Active Clients
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getActiveClients()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Currently active enrollments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Programs
            </CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{programs.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Active training programs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Program Filter */}
            <Select value={selectedProgram} onValueChange={setSelectedProgram}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="All Programs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Programs</SelectItem>
                {programs.map((program) => (
                  <SelectItem key={program.id} value={program.id.toString()}>
                    {program.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="EXPIRED">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Clients List */}
      {filteredClients.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredClients.map((client) => (
            <Card key={client.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={client.user?.profile?.profileImage} />
                    <AvatarFallback>
                      {getInitials(
                        client.user?.profile?.firstName &&
                          client.user?.profile?.lastName
                          ? `${client.user.profile.firstName} ${client.user.profile.lastName}`
                          : client.user?.username || "U"
                      )}
                    </AvatarFallback>
                  </Avatar>

                  {/* Client Info */}
                  <div className="flex-1 space-y-3">
                    {/* Name and Status */}
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="font-semibold text-lg">
                          {client.user?.profile?.firstName &&
                          client.user?.profile?.lastName
                            ? `${client.user.profile.firstName} ${client.user.profile.lastName}`
                            : client.user?.username}
                        </h3>
                        <div className="flex items-center text-sm text-muted-foreground mt-1">
                          <Mail className="h-3 w-3 mr-1" />
                          {client.user?.email}
                        </div>
                      </div>
                      <Badge variant={getStatusBadgeVariant(client.status)}>
                        {client.status}
                      </Badge>
                    </div>

                    <Separator />

                    {/* Program and Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="flex items-center text-muted-foreground mb-1">
                          <Dumbbell className="h-3 w-3 mr-1" />
                          Program
                        </div>
                        <div className="font-medium">
                          {client.program?.title}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center text-muted-foreground mb-1">
                          <Calendar className="h-3 w-3 mr-1" />
                          Enrolled
                        </div>
                        <div className="font-medium">
                          {formatDate(client.purchaseDate)}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center text-muted-foreground mb-1">
                          <Activity className="h-3 w-3 mr-1" />
                          Expires
                        </div>
                        <div className="font-medium">
                          {formatDate(client.expiryDate)}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          router.push(
                            `/admin/programs/view/${client.program?.id}`
                          )
                        }
                      >
                        View Program
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery ||
              selectedProgram !== "all" ||
              selectedStatus !== "all"
                ? "No clients found"
                : "No clients yet"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery ||
              selectedProgram !== "all" ||
              selectedStatus !== "all"
                ? "Try adjusting your filters"
                : "Clients who enroll in your programs will appear here"}
            </p>
            {!searchQuery &&
              selectedProgram === "all" &&
              selectedStatus === "all" && (
                <Button onClick={() => router.push("/programs")}>
                  Browse Programs
                </Button>
              )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
