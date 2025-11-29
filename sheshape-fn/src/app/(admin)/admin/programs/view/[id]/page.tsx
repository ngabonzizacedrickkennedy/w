// src/app/(admin)/admin/programs/view/[id]/page.tsx
"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  Edit,
  Plus,
  Calendar,
  Clock,
  Users,
  DollarSign,
} from "lucide-react";
import { api } from "@/lib/api";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { formatDate, formatPrice } from "@/lib/utils";
import { SessionsList } from "@/components/admin/programs/SessionList";
import { UsersList } from "@/components/admin/programs/UsersList";
import { useAuth } from "@/context/AuthContext";

// Program interface
interface GymProgram {
  id: number;
  title: string;
  description?: string;
  difficultyLevel: string;
  durationDays: number;
  price: number;
  isActive: boolean;
  trainerId: number;
  trainer?: {
    id: number;
    username: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function ViewProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [program, setProgram] = useState<GymProgram | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { user } = useAuth();

  // Fetch program details
  useEffect(() => {
    const fetchProgram = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/api/gym/programs/${id}`);
        setProgram(response.data);
      } catch (err) {
        console.error("Error fetching program details:", err);
        setError("Failed to load program details. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProgram();
  }, [id]);

  // FIXED: Dynamic back navigation based on user role
  const handleBackNavigation = () => {
    if (user?.role === "TRAINER") {
      router.push("/my-programs");
    } else if (user?.role === "ADMIN") {
      router.push("/admin/programs");
    } else {
      router.push("/my-programs");
    }
  };

  // FIXED: Dynamic edit navigation based on user role
  const handleEditProgram = () => {
    if (!program) return;

    if (user?.role === "TRAINER") {
      router.push(`/trainer/programs/edit/${program.id}`);
    } else if (user?.role === "ADMIN") {
      router.push(`/admin/programs/edit/${program.id}`);
    }
  };

  // FIXED: Dynamic session creation navigation based on user role
  const handleCreateSession = () => {
  if (!program) return;

  if (user?.role === "TRAINER") {
    router.push(`/trainer/programs/${program.id}/sessions/create`);
  } else {
    router.push(`/admin/programs/${program.id}/sessions/create`);
  }
};

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={handleBackNavigation}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        <Alert variant="destructive">
          <AlertDescription>{error || "Program not found"}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Button variant="outline" onClick={handleBackNavigation}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {user?.role === "TRAINER"
            ? "Back to My Programs"
            : "Back to Programs"}
        </Button>

        <div className="flex space-x-2">
          <Button onClick={handleEditProgram}>
            <Edit className="mr-2 h-4 w-4" /> Edit Program
          </Button>
        </div>
      </div>

      {/* Program Info Card */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">{program.title}</CardTitle>
              <CardDescription className="mt-2">
                Program ID: {program.id}
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <Badge
                variant={program.isActive ? "default" : "secondary"}
                className="text-sm px-3 py-1"
              >
                {program.isActive ? "Active" : "Inactive"}
              </Badge>
              <Badge
                variant="outline"
                className={
                  program.difficultyLevel === "BEGINNER"
                    ? "border-green-500 text-green-700 bg-green-50"
                    : program.difficultyLevel === "INTERMEDIATE"
                    ? "border-yellow-500 text-yellow-700 bg-yellow-50"
                    : program.difficultyLevel === "ADVANCED"
                    ? "border-orange-500 text-orange-700 bg-orange-50"
                    : "border-red-500 text-red-700 bg-red-50"
                }
              >
                {program.difficultyLevel}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Duration */}
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="text-lg font-semibold">
                  {program.durationDays} days
                </p>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-primary/10 rounded-lg">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Price</p>
                <p className="text-lg font-semibold">
                  {formatPrice(program.price)}
                </p>
              </div>
            </div>

            {/* Created Date */}
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="text-lg font-semibold">
                  {formatDate(program.createdAt)}
                </p>
              </div>
            </div>

            {/* Trainer */}
            {program.trainer && (
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Trainer</p>
                  <p className="text-lg font-semibold">
                    {program.trainer.username}
                  </p>
                </div>
              </div>
            )}
          </div>

          {program.description && (
            <>
              <Separator className="my-6" />
              <div>
                <h3 className="text-lg font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {program.description}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Tabs for Sessions and Users */}
      <Tabs defaultValue="sessions" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="users">Enrolled Users</TabsTrigger>
        </TabsList>

        {/* Sessions Tab */}
        <TabsContent value="sessions" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Program Sessions</h2>
            <Button onClick={handleCreateSession}>
              <Plus className="mr-2 h-4 w-4" /> Add Session
            </Button>
          </div>

          <SessionsList programId={parseInt(id)} />
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <h2 className="text-2xl font-bold">Enrolled Users</h2>
          <UsersList programId={parseInt(id)} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
