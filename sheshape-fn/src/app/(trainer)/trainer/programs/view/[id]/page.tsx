"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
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

export default function TrainerViewProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [program, setProgram] = useState<GymProgram | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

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
        <Button variant="outline" onClick={() => router.push("/my-programs")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to My Programs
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
        <Button variant="outline" onClick={() => router.push("/my-programs")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to My Programs
        </Button>

        <div className="flex space-x-2">
          <Button onClick={() => router.push(`/trainer/programs/edit/${program.id}`)}>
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
                    ? "bg-green-50 text-green-700 border-green-200"
                    : program.difficultyLevel === "INTERMEDIATE"
                    ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                    : program.difficultyLevel === "ADVANCED"
                    ? "bg-orange-50 text-orange-700 border-orange-200"
                    : "bg-red-50 text-red-700 border-red-200"
                }
              >
                {program.difficultyLevel}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="font-semibold">{program.durationDays} days</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
              <DollarSign className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Price</p>
                <p className="font-semibold">{formatPrice(program.price)}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-semibold">{formatDate(program.createdAt)}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Updated</p>
                <p className="font-semibold">{formatDate(program.updatedAt)}</p>
              </div>
            </div>
          </div>

          {program.description && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground">{program.description}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Tabs for Sessions and Users */}
      <Tabs defaultValue="sessions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="users">Enrolled Users</TabsTrigger>
        </TabsList>

        <TabsContent value="sessions" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Program Sessions</h2>
            <Button onClick={() => router.push(`/admin/programs/${program.id}/sessions/create`)}>
              <Plus className="mr-2 h-4 w-4" /> Add Session
            </Button>
          </div>
          <SessionsList programId={Number(id)} />
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <h2 className="text-xl font-semibold">Enrolled Users</h2>
          <UsersList programId={Number(id)} />
        </TabsContent>
      </Tabs>
    </div>
  );
}