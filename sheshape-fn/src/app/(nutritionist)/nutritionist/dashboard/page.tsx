// src/app/(dashboard)/nutritionist/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { nutritionService, NutritionPlan } from '@/services/nutritionService';
import { mealService } from '@/services/mealService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Users, 
  Utensils, 
  TrendingUp, 
  DollarSign,
  Plus,
  Eye,
  Calendar,
  CheckCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { formatPrice } from '@/lib/utils';
import { toast } from 'react-toastify';

interface DashboardStats {
  totalPlans: number;
  activePlans: number;
  totalSubscribers: number;
  totalMeals: number;
  monthlyRevenue: number;
}

export default function NutritionistDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalPlans: 0,
    activePlans: 0,
    totalSubscribers: 0,
    totalMeals: 0,
    monthlyRevenue: 0,
  });
  const [recentPlans, setRecentPlans] = useState<NutritionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch all plans
      const plans = await nutritionService.getAllPlans();
      const myPlans = plans.filter(p => p.nutritionistId === user?.id);
      
      // Fetch meals created by this nutritionist
      const meals = await mealService.getMealsByNutritionist(user!.id);
      
      // Calculate stats
      const activePlans = myPlans.filter(p => p.isActive);
      
      // Fetch subscriber counts for each plan
      let totalSubs = 0;
      let totalRevenue = 0;
      
      for (const plan of myPlans) {
        try {
          const subscribers = await nutritionService.getPlanUsers(plan.id);
          totalSubs += subscribers.filter(s => s.status === 'ACTIVE').length;
          totalRevenue += subscribers.filter(s => s.status === 'ACTIVE').length * plan.price;
        } catch (error) {
          console.error(`Error fetching subscribers for plan ${plan.id}:`, error);
        }
      }
      
      setStats({
        totalPlans: myPlans.length,
        activePlans: activePlans.length,
        totalSubscribers: totalSubs,
        totalMeals: meals.length,
        monthlyRevenue: totalRevenue,
      });
      
      // Get recent plans (last 3)
      setRecentPlans(myPlans.slice(0, 3));
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Nutritionist Dashboard</h1>
          <p className="text-neutral-600 mt-1">
            Welcome back, {user?.username}! Manage your nutrition plans and clients.
          </p>
        </div>
        <Button asChild>
          <Link href="/nutritionist/plans/create">
            <Plus className="h-4 w-4 mr-2" />
            Create Plan
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-600">
                Total Plans
              </CardTitle>
              <Utensils className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalPlans}</div>
              <p className="text-xs text-neutral-500 mt-1">
                {stats.activePlans} active
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-600">
                Active Subscribers
              </CardTitle>
              <Users className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalSubscribers}</div>
              <p className="text-xs text-neutral-500 mt-1">
                Across all plans
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-600">
                Meal Library
              </CardTitle>
              <CheckCircle className="h-5 w-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalMeals}</div>
              <p className="text-xs text-neutral-500 mt-1">
                Created by you
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-600">
                Monthly Revenue
              </CardTitle>
              <DollarSign className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{formatPrice(stats.monthlyRevenue)}</div>
              <p className="text-xs text-neutral-500 mt-1">
                From active subscriptions
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks to manage your nutrition services</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button asChild variant="outline" className="h-auto py-6">
            <Link href="/nutritionist/plans/create" className="flex flex-col items-center gap-2">
              <Plus className="h-6 w-6" />
              <span className="font-medium">Create New Plan</span>
              <span className="text-xs text-neutral-500">Build a nutrition program</span>
            </Link>
          </Button>
          
          <Button asChild variant="outline" className="h-auto py-6">
            <Link href="/nutritionist/meals/create" className="flex flex-col items-center gap-2">
              <Utensils className="h-6 w-6" />
              <span className="font-medium">Add Meal</span>
              <span className="text-xs text-neutral-500">Expand your meal library</span>
            </Link>
          </Button>
          
          <Button asChild variant="outline" className="h-auto py-6">
            <Link href="/nutritionist/clients" className="flex flex-col items-center gap-2">
              <Users className="h-6 w-6" />
              <span className="font-medium">View Clients</span>
              <span className="text-xs text-neutral-500">Monitor client progress</span>
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Recent Plans */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Recent Nutrition Plans</CardTitle>
              <CardDescription>Your latest nutrition programs</CardDescription>
            </div>
            <Button asChild variant="ghost">
              <Link href="/nutritionist/plans">
                View All
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {recentPlans.length === 0 ? (
            <div className="text-center py-12 border rounded-lg bg-neutral-50">
              <Utensils className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
              <p className="text-neutral-600 mb-4">You haven't created any nutrition plans yet.</p>
              <Button asChild>
                <Link href="/nutritionist/plans/create">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Plan
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentPlans.map((plan) => (
                <div 
                  key={plan.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-medium">{plan.title}</h3>
                      <Badge 
                        variant={plan.isActive ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {plan.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="text-sm text-neutral-600 line-clamp-1">
                      {plan.description}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-neutral-500">
                      <span className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {plan.durationDays} days
                      </span>
                      <span className="flex items-center">
                        <DollarSign className="h-3 w-3 mr-1" />
                        {formatPrice(plan.price)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/nutritionist/plans/${plan.id}`}>
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/nutritionist/plans/${plan.id}/clients`}>
                        <Users className="h-4 w-4 mr-1" />
                        Clients
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}