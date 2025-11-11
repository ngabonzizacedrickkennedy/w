'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mealService } from '@/services/mealService';
import { DailyMealPlan } from '@/types/meal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Calendar,
  Clock,
  Flame,
  CheckCircle2,
  Eye,
  ChefHat
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { formatDate } from '@/lib/utils';

export default function DailyMealsPage() {
  const { user } = useAuth();
  const [todayPlan, setTodayPlan] = useState<DailyMealPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMeal, setSelectedMeal] = useState<DailyMealPlan | null>(null);

  useEffect(() => {
    if (user) {
      fetchTodayPlan();
    }
  }, [user]);

  const fetchTodayPlan = async () => {
    setIsLoading(true);
    try {
      const plans = await mealService.getTodaysMealPlan(user!.id);
      setTodayPlan(Array.isArray(plans) ? plans : []);
    } catch (error) {
      console.error('Failed to fetch today\'s meal plan:', error);
      toast.error('Failed to load today\'s meal plan');
      setTodayPlan([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkComplete = async (planId: number) => {
    try {
      await mealService.markMealAsCompleted(planId, user!.id);
      toast.success('Meal marked as complete!');
      fetchTodayPlan();
    } catch (error) {
      console.error('Failed to mark meal complete:', error);
      toast.error('Failed to mark meal as complete');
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    );
  }

  if (todayPlan.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <ChefHat className="h-24 w-24 text-neutral-300 mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Meals Planned Today</h2>
        <p className="text-neutral-600 max-w-md">
          Your nutritionist hasn't assigned any meals for today yet. Check back later or contact your nutritionist.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Calendar className="h-8 w-8 text-primary" />
          Today's Meal Plan
        </h1>
        <p className="text-neutral-600 mt-1">
          {formatDate(new Date().toISOString())}
        </p>
      </div>

      {/* Meal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {todayPlan.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={`overflow-hidden ${plan.isCompleted ? 'opacity-60' : ''}`}>
              <div className="h-48 relative bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                <span className="text-6xl">{getMealTypeIcon(plan.mealType)}</span>
                {plan.isCompleted && (
                  <div className="absolute top-4 right-4">
                    <CheckCircle2 className="h-8 w-8 text-green-500 fill-green-100" />
                  </div>
                )}
              </div>
              
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="mb-2">
                    {plan.mealType}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-neutral-500">
                    <Clock className="h-3 w-3" />
                    {getMealTypeTime(plan.mealType)}
                  </div>
                </div>
                <CardTitle className="text-xl">{plan.meal?.name || 'Unnamed Meal'}</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Nutrition Info */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <div>
                      <p className="text-xs text-neutral-500">Calories</p>
                      <p className="font-semibold">{plan.meal?.calories || 0}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500">Protein</p>
                    <p className="font-semibold">{plan.meal?.protein || 0}g</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500">Carbs</p>
                    <p className="font-semibold">{plan.meal?.carbs || 0}g</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500">Fats</p>
                    <p className="font-semibold">{plan.meal?.fats || 0}g</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setSelectedMeal(plan)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Meal
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="text-2xl">{plan.meal?.name || 'Unnamed Meal'}</DialogTitle>
                        <Badge variant="outline" className="w-fit">
                          {plan.mealType}
                        </Badge>
                        {plan.meal?.description && (
                          <DialogDescription>
                            {plan.meal.description}
                          </DialogDescription>
                        )}
                      </DialogHeader>

                      <div className="space-y-6 mt-4">
                        {/* Nutrition */}
                        <div>
                          <h3 className="font-semibold mb-3">Nutrition Facts</h3>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-orange-50 p-3 rounded-lg">
                              <p className="text-xs text-orange-600">Calories</p>
                              <p className="text-xl font-bold text-orange-700">{plan.meal?.calories || 0}</p>
                            </div>
                            <div className="bg-blue-50 p-3 rounded-lg">
                              <p className="text-xs text-blue-600">Protein</p>
                              <p className="text-xl font-bold text-blue-700">{plan.meal?.protein || 0}g</p>
                            </div>
                            <div className="bg-green-50 p-3 rounded-lg">
                              <p className="text-xs text-green-600">Carbs</p>
                              <p className="text-xl font-bold text-green-700">{plan.meal?.carbs || 0}g</p>
                            </div>
                            <div className="bg-yellow-50 p-3 rounded-lg">
                              <p className="text-xs text-yellow-600">Fats</p>
                              <p className="text-xl font-bold text-yellow-700">{plan.meal?.fats || 0}g</p>
                            </div>
                          </div>
                        </div>

                        {/* Diet Type */}
                        {plan.meal?.dietType && (
                          <div>
                            <h3 className="font-semibold mb-2">Diet Type</h3>
                            <Badge variant="secondary">{plan.meal.dietType}</Badge>
                          </div>
                        )}

                        {/* Ingredients */}
                        {plan.meal?.ingredients && (
                          <div>
                            <h3 className="font-semibold mb-2">Ingredients</h3>
                            <p className="text-neutral-600 whitespace-pre-wrap">{plan.meal.ingredients}</p>
                          </div>
                        )}

                        {/* Instructions */}
                        {plan.meal?.instructions && Array.isArray(plan.meal.instructions) && (
                          <div>
                            <h3 className="font-semibold mb-2">Instructions</h3>
                            <div className="space-y-2">
                             {plan.meal.instructions.map((step: string, idx: number) => (
                                step.trim() && (
                                  <div key={idx} className="flex gap-3">
                                    <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-semibold">
                                      {idx + 1}
                                    </div>
                                    <p className="text-neutral-600 flex-1">{step}</p>
                                  </div>
                                )
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Prep and Cook Time */}
                        <div className="grid grid-cols-2 gap-4 p-4 bg-neutral-50 rounded-lg">
                          <div>
                            <p className="text-xs text-neutral-500">Prep Time</p>
                            <p className="font-semibold">{plan.meal?.prepTime || 0} min</p>
                          </div>
                          <div>
                            <p className="text-xs text-neutral-500">Cook Time</p>
                            <p className="font-semibold">{plan.meal?.cookTime || 0} min</p>
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  {!plan.isCompleted && (
                    <Button
                      onClick={() => handleMarkComplete(plan.id)}
                      className="flex-1"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Finish
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}