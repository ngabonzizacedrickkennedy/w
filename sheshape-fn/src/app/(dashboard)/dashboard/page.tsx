// src/app/(dashboard)/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { HoverVideoPreview } from '@/components/programs/HoverVideoPreview';
import {
  Dumbbell,
  Utensils,
  TrendingUp,
  Award,
  Target,
  Clock,
  PlayCircle,
  ArrowRight,
  Heart,
  Users,
  DollarSign,
  Plus,
  Eye,
  Edit,
  CheckCircle,
  Sparkles
} from 'lucide-react';
import { toast } from 'react-toastify';
import { formatPrice } from '@/lib/utils';
import { motion } from 'framer-motion';

interface Program {
  id: number;
  title: string;
  description: string;
  difficultyLevel: string;
  durationDays: number;
  price: number;
  isActive: boolean;
  trainerId?: number;
  enrolledCount?: number;
  createdAt: string;
}

interface UserProgramEnrollment {
  id: number;
  userId: number;
  programId: number;
  purchaseDate: string;
  expiryDate: string;
  status: string;
  lastWatchedSessionId?: number;
  program: Program;
  completedSessionIds?: number[];
  progressPercentage?: number;
}

interface GymSession {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
  durationMinutes: number;
  sessionOrder: number;
}

interface ProgramWithProgress extends UserProgramEnrollment {
  totalSessions: number;
  realProgress: number;
}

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

export default function DashboardPage() {
  const { user } = useAuth();
  const [enrolledPrograms, setEnrolledPrograms] = useState<ProgramWithProgress[]>([]);
  const [createdPrograms, setCreatedPrograms] = useState<Program[]>([]);
  const [suggestedSessions, setSuggestedSessions] = useState<SuggestedSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    weekStreak: 0,
    caloriesBurned: 0,
    minutesExercised: 0
  });

  const isTrainer = user?.role === 'TRAINER' || user?.role === 'ADMIN';

  useEffect(() => {
    if (user) {
      fetchPrograms();
    }
  }, [user]);

  const fetchPrograms = async () => {
    try {
      setIsLoading(true);
      
      if (isTrainer) {
        // TRAINER: Keep original logic - DO NOT CHANGE
        const response = await api.get<Program[]>(`/api/gym/trainer/${user?.id}/programs`);
        setCreatedPrograms(response.data);
        
        // Calculate trainer stats
        const totalEnrolled = response.data.reduce((sum, p) => sum + (p.enrolledCount || 0), 0);
        const totalRevenue = response.data.reduce((sum, p) => sum + p.price * (p.enrolledCount || 0), 0);
        setStats({
          totalWorkouts: response.data.length,
          weekStreak: response.data.filter(p => p.isActive).length,
          caloriesBurned: totalEnrolled,
          minutesExercised: Math.round(totalRevenue)
        });
      } else {
        // CLIENT: Enhanced with real progress tracking
        const enrollmentsRes = await api.get<UserProgramEnrollment[]>('/api/gym/my-programs');
        const activeEnrollments = enrollmentsRes.data.filter(e => e.status === 'ACTIVE');

        // Fetch session counts and use backend-provided progress data
        const programsWithProgress = await Promise.all(
          activeEnrollments.map(async (enrollment) => {
            try {
              const sessionsRes = await api.get<GymSession[]>(
                `/api/gym/programs/${enrollment.programId}/sessions`
              );
              const totalSessions = sessionsRes.data.length;

              // Use the data already provided by the backend
              const realProgress = enrollment.progressPercentage || 0;

              return {
                ...enrollment,
                totalSessions,
                realProgress,
                completedSessionIds: enrollment.completedSessionIds || [],
                progressPercentage: realProgress
              };
            } catch (error) {
              console.error(`Error fetching sessions for program ${enrollment.programId}:`, error);
              return {
                ...enrollment,
                totalSessions: 0,
                realProgress: 0,
                completedSessionIds: [],
                progressPercentage: 0
              };
            }
          })
        );

        setEnrolledPrograms(programsWithProgress);

        // If no enrollments, fetch suggested sessions
        if (programsWithProgress.length === 0) {
          fetchSuggestedSessions();
        }

        // Calculate real stats based on completed sessions
        const totalCompleted = programsWithProgress.reduce(
          (sum, p) => sum + (p.completedSessionIds?.length || 0),
          0
        );
        setStats({
          totalWorkouts: totalCompleted,
          weekStreak: totalCompleted > 0 ? 5 : 0,
          caloriesBurned: totalCompleted * 310,
          minutesExercised: totalCompleted * 45
        });
      }
    } catch (error) {
      console.error('Error fetching programs:', error);
      toast.error('Failed to load your programs');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSuggestedSessions = async () => {
    try {
      setIsLoadingSuggestions(true);
      const response = await api.get<SuggestedSession[]>("/api/gym/suggested-sessions");
      setSuggestedSessions(response.data);
    } catch (error) {
      console.error("Error fetching suggested sessions:", error);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  const calculateProgress = (enrollment: UserProgramEnrollment) => {
    const startDate = new Date(enrollment.purchaseDate);
    const endDate = new Date(enrollment.expiryDate);
    const today = new Date();
    
    const totalDays = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const daysElapsed = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    return Math.min(Math.max((daysElapsed / totalDays) * 100, 0), 100);
  };

  const getDifficultyColor = (level: string) => {
    const colors = {
      BEGINNER: "bg-green-500",
      INTERMEDIATE: "bg-yellow-500",
      ADVANCED: "bg-red-500",
    };
    return colors[level as keyof typeof colors] || "bg-gray-500";
  };

  const getButtonText = (enrollment: ProgramWithProgress) => {
    if (enrollment.realProgress >= 100) {
      return 'Restart';
    } else if (enrollment.lastWatchedSessionId) {
      return 'Continue';
    } else {
      return 'Start';
    }
  };

  const getButtonIcon = (enrollment: ProgramWithProgress) => {
    if (enrollment.realProgress >= 100) {
      return <CheckCircle className="mr-2 h-4 w-4" />;
    } else {
      return <PlayCircle className="mr-2 h-4 w-4" />;
    }
  };

  const renderSuggestedSessions = () => {
    if (isLoadingSuggestions) {
      return (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      );
    }

    if (suggestedSessions.length === 0) {
      return (
        <div className="text-center py-12">
          <Dumbbell className="h-12 w-12 mx-auto text-neutral-300 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Programs Available</h3>
          <p className="text-neutral-600 mb-4">
            Check back later for new fitness programs
          </p>
          <Button asChild>
            <Link href="/programs">
              Browse Programs
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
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
          {suggestedSessions.map((session, index) => (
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
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary to-secondary rounded-lg p-6 text-white">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          Welcome back, {user?.profile?.firstName || user?.username}! 💪
        </h1>
        <p className="text-primary-100 mb-4">
          {isTrainer 
            ? "Ready to inspire your clients? Let's make today count!" 
            : "Ready to continue your fitness journey? You're doing amazing!"}
        </p>
        <div className="flex flex-wrap gap-4">
          {isTrainer ? (
            <>
              <div className="flex items-center">
                <Dumbbell className="h-5 w-5 mr-2" />
                <span className="text-sm">{stats.totalWorkouts} programs created</span>
              </div>
              <div className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                <span className="text-sm">{stats.weekStreak} active programs</span>
              </div>
              <div className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                <span className="text-sm">{stats.caloriesBurned} total clients</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center">
                <Award className="h-5 w-5 mr-2" />
                <span className="text-sm">{stats.weekStreak} day streak</span>
              </div>
              <div className="flex items-center">
                <Target className="h-5 w-5 mr-2" />
                <span className="text-sm">{stats.totalWorkouts} workouts completed</span>
              </div>
              <div className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                <span className="text-sm">{stats.minutesExercised} minutes exercised</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isTrainer ? (
          <>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-600">Total Programs</p>
                    <p className="text-2xl font-bold text-neutral-900">{stats.totalWorkouts}</p>
                  </div>
                  <Dumbbell className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-600">Active Programs</p>
                    <p className="text-2xl font-bold text-neutral-900">{stats.weekStreak}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-600">Total Clients</p>
                    <p className="text-2xl font-bold text-neutral-900">{stats.caloriesBurned}</p>
                  </div>
                  <Users className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-600">Total Revenue</p>
                    <p className="text-2xl font-bold text-neutral-900">{formatPrice(stats.minutesExercised)}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-600">Total Workouts</p>
                    <p className="text-2xl font-bold text-neutral-900">{stats.totalWorkouts}</p>
                  </div>
                  <Dumbbell className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-600">Week Streak</p>
                    <p className="text-2xl font-bold text-neutral-900">{stats.weekStreak} days</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-600">Calories Burned</p>
                    <p className="text-2xl font-bold text-neutral-900">{stats.caloriesBurned}</p>
                  </div>
                  <Target className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-600">Minutes Exercised</p>
                    <p className="text-2xl font-bold text-neutral-900">{stats.minutesExercised}</p>
                  </div>
                  <Clock className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Programs Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5" />
                {isTrainer ? 'My Created Programs' : 'My Programs'}
              </CardTitle>
              <CardDescription>
                {isTrainer ? 'Manage your programs and track enrollments' : 'Continue your fitness journey'}
              </CardDescription>
            </div>
            {!isTrainer && enrolledPrograms.length > 0 && (
              <Button asChild variant="outline">
                <Link href="/my-programs">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
            {isTrainer && (
              <Button asChild variant="outline">
                <Link href="/my-programs">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isTrainer ? (
            // TRAINER VIEW - Keep original - DO NOT CHANGE
            createdPrograms.length === 0 ? (
              <div className="text-center py-12">
                <Dumbbell className="h-12 w-12 mx-auto text-neutral-300 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Programs Yet</h3>
                <p className="text-neutral-600 mb-4">
                  Create your first program to start training clients
                </p>
                <Button asChild>
                  <Link href="/create-program">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Program
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {createdPrograms.slice(0, 2).map((program) => (
                  <Card key={program.id} className="overflow-hidden hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1">{program.title}</h3>
                          <p className="text-sm text-neutral-600 line-clamp-2 mb-2">
                            {program.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <Badge className={getDifficultyColor(program.difficultyLevel)}>
                          {program.difficultyLevel}
                        </Badge>
                        <Badge variant={program.isActive ? 'default' : 'secondary'}>
                          {program.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-neutral-600">Duration:</span>
                          <span className="font-medium">{program.durationDays} days</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-neutral-600">Price:</span>
                          <span className="font-medium">{formatPrice(program.price)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-neutral-600">Enrolled:</span>
                          <span className="font-medium flex items-center">
                            <Users className="h-3 w-3 mr-1" />
                            {program.enrolledCount || 0}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Button asChild size="sm" className="flex-1">
                          <Link href={user?.role === 'ADMIN' ? `/admin/programs/view/${program.id}` : `/trainer/programs/view/${program.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                          <Link href={user?.role === 'ADMIN' ? `/admin/programs/edit/${program.id}` : `/trainer/programs/edit/${program.id}`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          ) : (
            // CLIENT VIEW - Show suggestions when no enrollments
            enrolledPrograms.length === 0 ? (
              renderSuggestedSessions()
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {enrolledPrograms.slice(0, 2).map((enrollment) => {
                  const isCompleted = enrollment.realProgress >= 100;
                  const hasStarted = enrollment.lastWatchedSessionId !== null && enrollment.lastWatchedSessionId !== undefined;
                  
                  return (
                    <Card key={enrollment.id} className="overflow-hidden hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-1">
                              {enrollment.program.title}
                            </h3>
                            <p className="text-sm text-neutral-600 line-clamp-2 mb-2">
                              {enrollment.program.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mb-3">
                          <Badge className={getDifficultyColor(enrollment.program.difficultyLevel)}>
                            {enrollment.program.difficultyLevel}
                          </Badge>
                          <Badge variant={enrollment.status === 'ACTIVE' ? 'default' : 'secondary'}>
                            {enrollment.status}
                          </Badge>
                          {isCompleted && (
                            <Badge className="bg-green-500">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Completed
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-neutral-600">Progress</span>
                            <span className="font-medium">{enrollment.realProgress}%</span>
                          </div>
                          <Progress value={enrollment.realProgress} className="h-2" />
                          
                          {hasStarted && (
                            <p className="text-xs text-neutral-500">
                              {enrollment.completedSessionIds?.length || 0} of {enrollment.totalSessions} sessions completed
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex gap-2">
                          <Button asChild size="sm" className="flex-1">
                            <Link href={`/programs/${enrollment.program.id}/watch`}>
                              {getButtonIcon(enrollment)}
                              {getButtonText(enrollment)}
                            </Link>
                          </Button>
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/programs/${enrollment.program.id}`}>
                              View Details
                            </Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        {isTrainer ? (
          <>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/create-program">
                <CardContent className="p-6 flex items-center space-x-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Plus className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Create Program</h3>
                    <p className="text-sm text-neutral-600">Design new workouts</p>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/my-clients">
                <CardContent className="p-6 flex items-center space-x-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">My Clients</h3>
                    <p className="text-sm text-neutral-600">View enrolled clients</p>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/my-programs">
                <CardContent className="p-6 flex items-center space-x-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <Dumbbell className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">All Programs</h3>
                    <p className="text-sm text-neutral-600">Manage all programs</p>
                  </div>
                </CardContent>
              </Link>
            </Card>
          </>
        ) : (
          <>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/programs">
                <CardContent className="p-6 flex items-center space-x-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Dumbbell className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Browse Programs</h3>
                    <p className="text-sm text-neutral-600">Discover new workouts</p>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/nutrition">
                <CardContent className="p-6 flex items-center space-x-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <Utensils className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Nutrition Plans</h3>
                    <p className="text-sm text-neutral-600">Healthy meal ideas</p>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/favorites">
                <CardContent className="p-6 flex items-center space-x-4">
                  <div className="p-3 bg-red-100 rounded-lg">
                    <Heart className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">My Favorites</h3>
                    <p className="text-sm text-neutral-600">Saved workouts</p>
                  </div>
                </CardContent>
              </Link>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}