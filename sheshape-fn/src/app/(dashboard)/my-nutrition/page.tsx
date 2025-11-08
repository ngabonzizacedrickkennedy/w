// src/app/(dashboard)/my-nutrition/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  Utensils,
  Calendar,
  TrendingUp,
  Heart,
  Clock,
  CheckCircle,
  AlertCircle,
  Star,
  ArrowRight,
  Plus,
  Activity,
  Target,
  Flame,
} from "lucide-react";
import { nutritionService, UserNutritionPlan } from "@/services/nutritionService";
import { formatPrice, formatDate } from "@/lib/utils";
import { toast } from "react-toastify";
import Link from "next/link";

export default function MyNutritionPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [plans, setPlans] = useState<UserNutritionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("active");

  useEffect(() => {
    if (user) {
      fetchUserPlans();
    }
  }, [user]);

  const fetchUserPlans = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const userPlans = await nutritionService.getUserPlans(user.id);
      setPlans(userPlans);
    } catch (error) {
      console.error("Failed to fetch nutrition plans:", error);
      toast.error("Failed to load your nutrition plans");
    } finally {
      setIsLoading(false);
    }
  };

  const getDurationLabel = (days: number) => {
    if (days <= 7) return `${days} day${days > 1 ? "s" : ""}`;
    if (days <= 30)
      return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? "s" : ""}`;
    return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? "s" : ""}`;
  };

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case "ACTIVE":
        return (
          <Badge variant="default" className="bg-green-500">
            <CheckCircle className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case "EXPIRED":
        return (
          <Badge variant="secondary">
            <AlertCircle className="h-3 w-3 mr-1" />
            Expired
          </Badge>
        );
      case "PENDING":
        return (
          <Badge variant="outline">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const calculateDaysRemaining = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getProgressPercentage = (purchaseDate: string, expiryDate: string) => {
    const purchase = new Date(purchaseDate);
    const expiry = new Date(expiryDate);
    const today = new Date();
    
    const totalDuration = expiry.getTime() - purchase.getTime();
    const elapsed = today.getTime() - purchase.getTime();
    
    const percentage = (elapsed / totalDuration) * 100;
    return Math.min(Math.max(percentage, 0), 100);
  };

  const activePlans = plans.filter((p) => p.status === "ACTIVE");
  const expiredPlans = plans.filter((p) => p.status === "EXPIRED");

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2">My Nutrition Plans</h1>
        <p className="text-neutral-600">
          Track your nutrition journey and progress
        </p>
      </motion.div>

      {/* Stats Overview */}
      {activePlans.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-600">Active Plans</p>
                  <h3 className="text-2xl font-bold mt-1">{activePlans.length}</h3>
                </div>
                <div className="bg-primary/10 p-3 rounded-full">
                  <Utensils className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-600">Total Progress</p>
                  <h3 className="text-2xl font-bold mt-1">
                    {Math.round(
                      activePlans.reduce(
                        (acc, p) =>
                          acc + getProgressPercentage(p.purchaseDate, p.expiryDate),
                        0
                      ) / (activePlans.length || 1)
                    )}
                    %
                  </h3>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-neutral-600">Days Remaining</p>
                  <h3 className="text-2xl font-bold mt-1">
                    {Math.max(
                      ...activePlans.map((p) => calculateDaysRemaining(p.expiryDate))
                    )}
                  </h3>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* No Plans State */}
      {plans.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-2 border-dashed">
            <CardContent className="py-16 text-center">
              <div className="bg-primary/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Utensils className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                No Nutrition Plans Yet
              </h3>
              <p className="text-neutral-600 mb-6 max-w-md mx-auto">
                Start your nutrition journey today! Browse our expert-designed
                plans tailored to your goals.
              </p>
              <Button asChild size="lg">
                <Link href="/nutrition">
                  <Plus className="h-5 w-5 mr-2" />
                  Browse Nutrition Plans
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Plans Tabs */}
      {plans.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="active">
                Active Plans ({activePlans.length})
              </TabsTrigger>
              <TabsTrigger value="expired">
                Expired ({expiredPlans.length})
              </TabsTrigger>
            </TabsList>

            {/* Active Plans */}
            <TabsContent value="active" className="space-y-6">
              {activePlans.length === 0 ? (
                <Card className="border-2 border-dashed">
                  <CardContent className="py-12 text-center">
                    <AlertCircle className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                    <p className="text-neutral-600 mb-4">No active plans</p>
                    <Button asChild variant="outline">
                      <Link href="/nutrition">Browse Plans</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {activePlans.map((userPlan) => (
                    <motion.div
                      key={userPlan.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card className="border-2 border-primary/20 hover:border-primary/40 transition-colors h-full">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="text-xl mb-2">
                                {userPlan.plan?.title}
                              </CardTitle>
                              {getStatusBadge(userPlan.status)}
                            </div>
                            <div className="bg-primary/10 p-3 rounded-full">
                              <Heart className="h-6 w-6 text-primary" />
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <p className="text-sm text-neutral-600 line-clamp-2">
                            {userPlan.plan?.description}
                          </p>

                          {/* Progress Bar */}
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="font-medium">Progress</span>
                              <span className="text-neutral-600">
                                {Math.round(
                                  getProgressPercentage(
                                    userPlan.purchaseDate,
                                    userPlan.expiryDate
                                  )
                                )}
                                %
                              </span>
                            </div>
                            <Progress
                              value={getProgressPercentage(
                                userPlan.purchaseDate,
                                userPlan.expiryDate
                              )}
                              className="h-2"
                            />
                          </div>

                          {/* Plan Details */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="h-4 w-4 text-primary" />
                              <div>
                                <p className="text-xs text-neutral-500">Duration</p>
                                <p className="font-medium">
                                  {getDurationLabel(userPlan.plan?.durationDays || 0)}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Clock className="h-4 w-4 text-primary" />
                              <div>
                                <p className="text-xs text-neutral-500">Days Left</p>
                                <p className="font-medium">
                                  {calculateDaysRemaining(userPlan.expiryDate)} days
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Stats */}
                          <div className="grid grid-cols-3 gap-3 pt-4 border-t">
                            <div className="text-center">
                              <div className="flex items-center justify-center mb-1">
                                <Flame className="h-4 w-4 text-orange-500" />
                              </div>
                              <p className="text-xs text-neutral-500">Calories</p>
                              <p className="text-sm font-semibold">2,450</p>
                            </div>
                            <div className="text-center">
                              <div className="flex items-center justify-center mb-1">
                                <Activity className="h-4 w-4 text-green-500" />
                              </div>
                              <p className="text-xs text-neutral-500">Meals</p>
                              <p className="text-sm font-semibold">24</p>
                            </div>
                            <div className="text-center">
                              <div className="flex items-center justify-center mb-1">
                                <Star className="h-4 w-4 text-yellow-500" />
                              </div>
                              <p className="text-xs text-neutral-500">Rating</p>
                              <p className="text-sm font-semibold">4.8</p>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="grid grid-cols-2 gap-3 pt-2">
                            <Button variant="outline" asChild className="w-full">
                              <Link href={`/nutrition/${userPlan.planId}`}>
                                View Details
                              </Link>
                            </Button>
                            <Button asChild className="w-full">
                              <Link href="/meals">
                                <Utensils className="h-4 w-4 mr-2" />
                                View Meals
                              </Link>
                            </Button>
                          </div>

                          {/* Purchase Info */}
                          <div className="text-xs text-neutral-500 pt-2 border-t">
                            <p>Started: {formatDate(userPlan.purchaseDate)}</p>
                            <p>Expires: {formatDate(userPlan.expiryDate)}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Expired Plans */}
            <TabsContent value="expired" className="space-y-6">
              {expiredPlans.length === 0 ? (
                <Card className="border-2 border-dashed">
                  <CardContent className="py-12 text-center">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <p className="text-neutral-600">No expired plans</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {expiredPlans.map((userPlan) => (
                    <Card key={userPlan.id} className="opacity-75">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-xl mb-2">
                              {userPlan.plan?.title}
                            </CardTitle>
                            {getStatusBadge(userPlan.status)}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-neutral-600">
                          {userPlan.plan?.description}
                        </p>

                        <div className="text-xs text-neutral-500">
                          <p>Completed: {formatDate(userPlan.expiryDate)}</p>
                        </div>

                        <Button variant="outline" asChild className="w-full">
                          <Link href={`/nutrition/${userPlan.planId}`}>
                            View Plan Details
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </motion.div>
      )}

      {/* CTA Card */}
      {plans.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <Card className="bg-gradient-to-r from-primary to-secondary border-0">
            <CardContent className="py-8 text-center text-white">
              <Target className="h-12 w-12 mx-auto mb-4 opacity-90" />
              <h3 className="text-2xl font-bold mb-2">
                Ready for More?
              </h3>
              <p className="mb-6 opacity-90 max-w-2xl mx-auto">
                Continue your transformation with additional nutrition plans
                tailored to your evolving goals.
              </p>
              <Button asChild variant="secondary" size="lg">
                <Link href="/nutrition">
                  Explore More Plans
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}