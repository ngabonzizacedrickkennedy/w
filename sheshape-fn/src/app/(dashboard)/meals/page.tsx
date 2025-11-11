'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mealService } from '@/services/mealService';
import { DailyMealPlan } from '@/types/meal';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, ChefHat, Clock, Flame, CheckCircle2, Circle } from 'lucide-react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

export default function MealHistoryPage() {
  const { user } = useAuth();
  const [mealPlans, setMealPlans] = useState<DailyMealPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchAllMealPlans();
    }
  }, [user]);

  const fetchAllMealPlans = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Fetch from 6 months ago to 6 months in the future
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 6);
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 6);
      
      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];
      
      console.log('Fetching meal plans from', startDateStr, 'to', endDateStr);
      
      const plans = await mealService.getMealPlanRange(
        user.id,
        startDateStr,
        endDateStr
      );
      
      console.log('Received meal plans:', plans);
      
      // Sort by date descending (most recent first)
      const sortedPlans = plans.sort((a, b) => 
        new Date(b.planDate).getTime() - new Date(a.planDate).getTime()
      );
      
      setMealPlans(sortedPlans);
      
      if (sortedPlans.length === 0) {
        toast.info('No meal plans assigned yet');
      }
    } catch (error) {
      console.error('Failed to fetch meal plans:', error);
      toast.error('Failed to load meal plans');
      setMealPlans([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkComplete = async (planId: number) => {
    if (!user) return;
    
    try {
      await mealService.markMealAsCompleted(planId, user.id);
      toast.success('Meal marked as complete!');
      fetchAllMealPlans();
    } catch (error) {
      console.error('Failed to mark meal complete:', error);
      toast.error('Failed to mark meal as complete');
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
  };

  const getMealTypeIcon = (mealType: string) => {
    const icons: Record<string, any> = {
      BREAKFAST: '🌅',
      LUNCH: '☀️',
      DINNER: '🌙',
      SNACK: '🍎'
    };
    return icons[mealType] || '🍽️';
  };

  const getMealTypeTime = (mealType: string) => {
    const times: Record<string, string> = {
      BREAKFAST: '7:00 - 9:00 AM',
      LUNCH: '12:00 - 2:00 PM',
      DINNER: '6:00 - 8:00 PM',
      SNACK: 'Anytime'
    };
    return times[mealType] || '';
  };

  const groupByDate = (plans: DailyMealPlan[]) => {
    const grouped = plans.reduce((acc, plan) => {
      const date = plan.planDate;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(plan);
      return acc;
    }, {} as Record<string, DailyMealPlan[]>);
    
    return Object.entries(grouped).sort((a, b) => 
      new Date(b[0]).getTime() - new Date(a[0]).getTime()
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-8 w-48" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((j) => (
                  <Skeleton key={j} className="h-96" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mealPlans.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <ChefHat className="h-24 w-24 text-neutral-300 mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Meal Plans Found</h2>
        <p className="text-neutral-600 max-w-md">
          Your nutritionist hasn't assigned any meals to you yet. Once they assign meals, 
          you'll see your complete meal history here.
        </p>
      </div>
    );
  }

  const groupedPlans = groupByDate(mealPlans);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Calendar className="h-8 w-8 text-primary" />
          My Meal History
        </h1>
        <p className="text-neutral-600 mt-1">
          All meals assigned to you by your nutritionist
        </p>
        <div className="mt-4 flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Completed: {mealPlans.filter(p => p.isCompleted).length}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span>Pending: {mealPlans.filter(p => !p.isCompleted).length}</span>
          </div>
        </div>
      </div>

      {/* Grouped Meal Plans by Date */}
      <div className="space-y-8">
        {groupedPlans.map(([date, plans]) => (
          <div key={date} className="space-y-4">
            <h2 className="text-xl font-semibold border-b pb-2">
              {formatDate(date)}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan, index) => (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`overflow-hidden ${
                    plan.isCompleted 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-orange-500'
                  }`}>
                    <CardContent className="p-0">
                      {/* Meal Image */}
                      {plan.meal?.imageUrl && (
                        <div className="relative h-48 w-full">
                          <Image
                            src={plan.meal.imageUrl}
                            alt={plan.meal.name}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute top-2 right-2">
                            {plan.isCompleted ? (
                              <Badge className="bg-green-600">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Completed
                              </Badge>
                            ) : (
                              <Badge className="bg-orange-600">
                                <Circle className="h-3 w-3 mr-1" />
                                Pending
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="p-4 space-y-3">
                        {/* Meal Type Badge */}
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-base">
                            {getMealTypeIcon(plan.mealType)} {plan.mealType}
                          </Badge>
                          <span className="text-xs text-neutral-500">
                            <Clock className="h-3 w-3 inline mr-1" />
                            {getMealTypeTime(plan.mealType)}
                          </span>
                        </div>

                        {/* Meal Name */}
                        <h3 className="font-bold text-lg">
                          {plan.meal?.name || 'Meal Removed'}
                        </h3>

                        {/* Description */}
                        {plan.meal?.description && (
                          <p className="text-sm text-neutral-600 line-clamp-2">
                            {plan.meal.description}
                          </p>
                        )}

                        {/* Nutrition Info */}
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Flame className="h-4 w-4 text-orange-500" />
                            <span className="font-medium">{plan.caloriesTarget || plan.meal?.calories || 0} cal</span>
                          </div>
                          <div className="text-neutral-600">
                            P: {Math.round(plan.proteinTarget || plan.meal?.protein || 0)}g
                          </div>
                          <div className="text-neutral-600">
                            C: {Math.round(plan.carbsTarget || plan.meal?.carbs || 0)}g
                          </div>
                          <div className="text-neutral-600">
                            F: {Math.round(plan.fatsTarget || plan.meal?.fats || 0)}g
                          </div>
                        </div>

                        {/* Action Button */}
                        {!plan.isCompleted && (
                          <Button
                            className="w-full"
                            onClick={() => handleMarkComplete(plan.id)}
                            variant="outline"
                          >
                            Mark as Complete
                          </Button>
                        )}

                        {plan.isCompleted && plan.completedAt && (
                          <p className="text-xs text-green-600 text-center">
                            Completed on {new Date(plan.completedAt).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}