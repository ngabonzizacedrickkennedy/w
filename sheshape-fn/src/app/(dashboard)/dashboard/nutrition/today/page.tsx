// src/app/(dashboard)/dashboard/nutrition/today/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useMeals } from '@/hooks/useMeals';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { 
  Utensils, 
  Clock, 
  Flame, 
  ChefHat,
  CheckCircle2,
  Circle,
  Star,
  Calendar,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import Image from 'next/image';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { DailyMealPlan, MealType } from '@/types/meal';

export default function TodaysMealsPage() {
  const { user } = useAuth();
  const { 
    fetchTodaysPlan, 
    fetchNutritionProfile,
    fetchTodaysSummary,
    logMealFromPlan,
    dailyPlan,
    nutritionProfile,
    todaysSummary,
    isLoading 
  } = useMeals();

  const [selectedMeal, setSelectedMeal] = useState<DailyMealPlan | null>(null);
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRecipeDialog, setShowRecipeDialog] = useState(false);

  useEffect(() => {
    if (user) {
      fetchTodaysPlan(user.id);
      fetchNutritionProfile(user.id);
      fetchTodaysSummary(user.id);
    }
  }, [user]);

  const handleCompleteMeal = async (plan: DailyMealPlan) => {
    if (!user) return;
    
    setSelectedMeal(plan);
    setRating(0);
    setNotes('');
  };

  const submitMealLog = async () => {
    if (!user || !selectedMeal) return;

    setIsSubmitting(true);
    try {
      await logMealFromPlan(user.id, selectedMeal.id, rating || undefined, notes || undefined);
      setSelectedMeal(null);
      setRating(0);
      setNotes('');
      
      // Refresh data
      await fetchTodaysPlan(user.id);
      await fetchTodaysSummary(user.id);
    } catch (error) {
      console.error('Failed to log meal:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMealTypeIcon = (mealType: MealType) => {
    switch (mealType) {
      case MealType.BREAKFAST:
        return '🌅';
      case MealType.LUNCH:
        return '☀️';
      case MealType.DINNER:
        return '🌙';
      case MealType.SNACK:
        return '🍎';
      default:
        return '🍽️';
    }
  };

  const getMealTypeLabel = (mealType: MealType) => {
    return mealType.charAt(0) + mealType.slice(1).toLowerCase();
  };

  const calculateProgress = () => {
    if (!nutritionProfile || !todaysSummary) return 0;
    return Math.min((todaysSummary.totalCalories / nutritionProfile.dailyCalorieTarget) * 100, 100);
  };

  const remainingCalories = nutritionProfile && todaysSummary
    ? nutritionProfile.dailyCalorieTarget - todaysSummary.totalCalories
    : 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Today's Meals</h1>
        <p className="text-neutral-600">
          {format(new Date(), 'EEEE, MMMM do, yyyy')}
        </p>
      </div>

      {/* Nutrition Summary Card */}
      {nutritionProfile && (
        <Card className="bg-gradient-to-r from-primary/10 to-secondary/10">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="h-5 w-5 text-orange-500" />
                  <span className="text-sm font-medium text-neutral-600">Calories</span>
                </div>
                <div className="text-3xl font-bold">
                  {todaysSummary?.totalCalories || 0}
                  <span className="text-lg text-neutral-500">/{nutritionProfile.dailyCalorieTarget}</span>
                </div>
                <Progress value={calculateProgress()} className="mt-2" />
                <p className="text-xs text-neutral-600 mt-1">
                  {remainingCalories > 0 ? `${remainingCalories} cal remaining` : 'Target reached!'}
                </p>
              </div>

              <div>
                <div className="text-sm font-medium text-neutral-600 mb-2">Protein</div>
                <div className="text-2xl font-bold">
                  {todaysSummary?.totalProtein || 0}g
                  <span className="text-sm text-neutral-500">/{nutritionProfile.dailyProteinTarget}g</span>
                </div>
              </div>

              <div>
                <div className="text-sm font-medium text-neutral-600 mb-2">Carbs</div>
                <div className="text-2xl font-bold">
                  {todaysSummary?.totalCarbs || 0}g
                  <span className="text-sm text-neutral-500">/{nutritionProfile.dailyCarbsTarget}g</span>
                </div>
              </div>

              <div>
                <div className="text-sm font-medium text-neutral-600 mb-2">Fats</div>
                <div className="text-2xl font-bold">
                  {todaysSummary?.totalFats || 0}g
                  <span className="text-sm text-neutral-500">/{nutritionProfile.dailyFatsTarget}g</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Meal Cards */}
      {dailyPlan.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <Utensils className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Meal Plan for Today</h3>
            <p className="text-neutral-600 mb-4">
              Complete your nutrition quiz to get personalized meal recommendations
            </p>
            <Button>Complete Nutrition Quiz</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dailyPlan.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`overflow-hidden ${plan.isCompleted ? 'opacity-75' : ''}`}>
                <div className="relative h-48">
                  {plan.meal.imageUrl ? (
                    <Image
                      src={plan.meal.imageUrl}
                      alt={plan.meal.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                      <ChefHat className="h-16 w-16 text-primary/50" />
                    </div>
                  )}
                  {plan.isCompleted && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-2">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                  )}
                  <div className="absolute top-2 left-2">
                    <Badge variant="secondary" className="bg-white/90">
                      {getMealTypeIcon(plan.mealType)} {getMealTypeLabel(plan.mealType)}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                    {plan.meal.name}
                  </h3>
                  
                  <p className="text-sm text-neutral-600 mb-4 line-clamp-2">
                    {plan.meal.description}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-neutral-600 mb-4">
                    <div className="flex items-center gap-1">
                      <Flame className="h-4 w-4" />
                      {plan.meal.calories} cal
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {plan.meal.prepTime + plan.meal.cookTime} min
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="text-center p-2 bg-neutral-50 rounded">
                      <div className="text-xs text-neutral-600">Protein</div>
                      <div className="font-semibold">{plan.meal.protein}g</div>
                    </div>
                    <div className="text-center p-2 bg-neutral-50 rounded">
                      <div className="text-xs text-neutral-600">Carbs</div>
                      <div className="font-semibold">{plan.meal.carbs}g</div>
                    </div>
                    <div className="text-center p-2 bg-neutral-50 rounded">
                      <div className="text-xs text-neutral-600">Fats</div>
                      <div className="font-semibold">{plan.meal.fats}g</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Dialog open={showRecipeDialog} onOpenChange={setShowRecipeDialog}>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          className="flex-1"
                          onClick={() => setSelectedMeal(plan)}
                        >
                          View Recipe
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>{plan.meal.name}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          {plan.meal.imageUrl && (
                            <div className="relative h-64 rounded-lg overflow-hidden">
                              <Image
                                src={plan.meal.imageUrl}
                                alt={plan.meal.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                          
                          <div>
                            <h4 className="font-semibold mb-2">Ingredients</h4>
                            <ul className="list-disc list-inside space-y-1">
                              {plan.meal.ingredients.map((ingredient, idx) => (
                                <li key={idx} className="text-sm">{ingredient}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold mb-2">Instructions</h4>
                            <ol className="list-decimal list-inside space-y-2">
                              {plan.meal.instructions.map((instruction, idx) => (
                                <li key={idx} className="text-sm">{instruction}</li>
                              ))}
                            </ol>
                          </div>

                          {plan.meal.allergens.length > 0 && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                              <h4 className="font-semibold text-sm mb-1">Allergen Warning</h4>
                              <p className="text-sm">Contains: {plan.meal.allergens.join(', ')}</p>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>

                    {!plan.isCompleted && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            className="flex-1"
                            onClick={() => handleCompleteMeal(plan)}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Complete
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Mark Meal as Completed</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>Rate this meal (optional)</Label>
                              <div className="flex gap-2 mt-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    onClick={() => setRating(star)}
                                    className="focus:outline-none"
                                  >
                                    <Star
                                      className={`h-6 w-6 ${
                                        star <= rating
                                          ? 'fill-yellow-400 text-yellow-400'
                                          : 'text-neutral-300'
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <Label>Notes (optional)</Label>
                              <Textarea
                                placeholder="How did you like it? Any modifications?"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="mt-2"
                              />
                            </div>

                            <Button
                              className="w-full"
                              onClick={submitMealLog}
                              disabled={isSubmitting}
                            >
                              {isSubmitting ? 'Logging...' : 'Log Meal'}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Quick Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Today's Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p>• Drink at least 8 glasses of water throughout the day</p>
            <p>• Try to eat your meals at consistent times each day</p>
            <p>• Don't skip meals - it can affect your metabolism</p>
            <p>• Take 5-10 minutes to enjoy your meals mindfully</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}