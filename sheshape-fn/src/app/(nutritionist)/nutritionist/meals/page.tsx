// src/app/(dashboard)/nutritionist/meals/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mealService } from '@/services/mealService';
import { Meal, DietType, MealType } from '@/types/meal';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, 
  Plus, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Flame,
  Clock,
  ChefHat,
  Filter
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'react-toastify';

export default function NutritionistMealsPage() {
  const { user } = useAuth();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [filteredMeals, setFilteredMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dietTypeFilter, setDietTypeFilter] = useState<string>('all');
  const [mealTypeFilter, setMealTypeFilter] = useState<string>('all');

  useEffect(() => {
    if (user) {
      fetchMeals();
    }
  }, [user]);

  useEffect(() => {
    filterMeals();
  }, [meals, searchQuery, dietTypeFilter, mealTypeFilter]);

  const fetchMeals = async () => {
    setIsLoading(true);
    try {
      console.log('Fetching meals for nutritionist:', user?.id);
      
      const mealsData = await mealService.getMealsByNutritionist(user!.id);
      
      console.log('Raw API response:', mealsData);
      console.log('Response type:', typeof mealsData);
      console.log('Is array:', Array.isArray(mealsData));
      
      // Ensure mealsData is always an array
      const mealsArray = Array.isArray(mealsData) ? mealsData : [];
      
      console.log('Processed meals array:', mealsArray);
      console.log('Number of meals:', mealsArray.length);
      
      setMeals(mealsArray);
      setFilteredMeals(mealsArray);
      
      if (mealsArray.length === 0) {
        console.warn('No meals found for this nutritionist');
        toast.info('No meals found. Create your first meal!');
      } else {
        toast.success(`Loaded ${mealsArray.length} meal(s)`);
      }
    } catch (error: any) {
      console.error('Failed to fetch meals - Full error:', error);
      console.error('Error response:', error.response);
      console.error('Error message:', error.message);
      
      toast.error(error.response?.data?.message || 'Failed to load meals');
      setMeals([]);
      setFilteredMeals([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filterMeals = () => {
    let result = [...meals];
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (meal) => 
          meal.name?.toLowerCase().includes(query) || 
          meal.description?.toLowerCase().includes(query)
      );
    }
    
    // Filter by diet type
    if (dietTypeFilter !== 'all') {
      result = result.filter(meal => meal.dietType === dietTypeFilter);
    }
    
    // Filter by meal type
    if (mealTypeFilter !== 'all') {
      result = result.filter(meal => meal.mealType === mealTypeFilter);
    }
    
    setFilteredMeals(result);
  };

  const deleteMeal = async (mealId: number) => {
    if (!window.confirm('Are you sure you want to delete this meal? This action cannot be undone.')) {
      return;
    }
    
    try {
      await mealService.deleteMeal(mealId);
      setMeals(meals.filter(meal => meal.id !== mealId));
      toast.success('Meal deleted successfully');
    } catch (error: any) {
      console.error('Failed to delete meal:', error);
      toast.error(error.response?.data?.message || 'Failed to delete meal');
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

  const getDietTypeColor = (dietType: DietType) => {
    const colors: Record<DietType, string> = {
      [DietType.BALANCED]: 'bg-blue-100 text-blue-800',
      [DietType.LOW_CARB]: 'bg-purple-100 text-purple-800',
      [DietType.HIGH_PROTEIN]: 'bg-red-100 text-red-800',
      [DietType.VEGAN]: 'bg-green-100 text-green-800',
      [DietType.VEGETARIAN]: 'bg-green-100 text-green-800',
      [DietType.KETO]: 'bg-orange-100 text-orange-800',
      [DietType.PALEO]: 'bg-yellow-100 text-yellow-800',
    };
    return colors[dietType] || 'bg-neutral-100 text-neutral-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">My Meal Library</h1>
          <p className="text-neutral-600 mt-1">
            Manage your collection of nutritious meals
          </p>
        </div>
        <Button asChild>
          <Link href="/nutritionist/meals/create">
            <Plus className="h-4 w-4 mr-2" />
            Add Meal
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Total Meals</p>
                <p className="text-2xl font-bold">{meals.length}</p>
              </div>
              <ChefHat className="h-8 w-8 text-neutral-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Breakfast</p>
                <p className="text-2xl font-bold">
                  {meals.filter(m => m.mealType === MealType.BREAKFAST).length}
                </p>
              </div>
              <span className="text-3xl">🌅</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Lunch</p>
                <p className="text-2xl font-bold">
                  {meals.filter(m => m.mealType === MealType.LUNCH).length}
                </p>
              </div>
              <span className="text-3xl">☀️</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Dinner</p>
                <p className="text-2xl font-bold">
                  {meals.filter(m => m.mealType === MealType.DINNER).length}
                </p>
              </div>
              <span className="text-3xl">🌙</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <Input
                placeholder="Search meals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Diet Type Filter */}
            <Select value={dietTypeFilter} onValueChange={setDietTypeFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Diet Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Diet Types</SelectItem>
                <SelectItem value={DietType.BALANCED}>Balanced</SelectItem>
                <SelectItem value={DietType.LOW_CARB}>Low Carb</SelectItem>
                <SelectItem value={DietType.HIGH_PROTEIN}>High Protein</SelectItem>
                <SelectItem value={DietType.VEGAN}>Vegan</SelectItem>
                <SelectItem value={DietType.VEGETARIAN}>Vegetarian</SelectItem>
                <SelectItem value={DietType.KETO}>Keto</SelectItem>
                <SelectItem value={DietType.PALEO}>Paleo</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Meal Type Filter */}
            <Select value={mealTypeFilter} onValueChange={setMealTypeFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Meal Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Meal Types</SelectItem>
                <SelectItem value={MealType.BREAKFAST}>Breakfast</SelectItem>
                <SelectItem value={MealType.LUNCH}>Lunch</SelectItem>
                <SelectItem value={MealType.DINNER}>Dinner</SelectItem>
                <SelectItem value={MealType.SNACK}>Snack</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Meals Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-48 w-full rounded-t-lg" />
              <CardContent className="pt-4">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredMeals.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <ChefHat className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No meals found</h3>
            <p className="text-neutral-600 mb-4">
              {meals.length === 0
                ? "Start building your meal library by creating your first meal."
                : "Try adjusting your search or filters."}
            </p>
            {meals.length === 0 && (
              <Button asChild>
                <Link href="/nutritionist/meals/create">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Meal
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMeals.map((meal) => (
            <Card key={meal.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              {/* Meal Image */}
              <div className="relative h-48 bg-neutral-100">
                {meal.imageUrl ? (
                  <Image
                    src={meal.imageUrl}
                    alt={meal.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <ChefHat className="h-16 w-16 text-neutral-300" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href={`/nutritionist/meals/${meal.id}/edit`}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => deleteMeal(meal.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="absolute top-2 left-2">
                  <span className="text-2xl">{getMealTypeIcon(meal.mealType)}</span>
                </div>
              </div>

              {/* Meal Info */}
              <CardHeader>
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-lg line-clamp-1">{meal.name}</h3>
                  </div>
                  <p className="text-sm text-neutral-600 line-clamp-2">
                    {meal.description}
                  </p>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Badges */}
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className={getDietTypeColor(meal.dietType)}>
                    {meal.dietType.replace('_', ' ')}
                  </Badge>
                  <Badge variant="outline">
                    {meal.servings} {meal.servings === 1 ? 'serving' : 'servings'}
                  </Badge>
                </div>

                {/* Nutrition Info */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <div className="text-sm">
                      <p className="font-semibold">{meal.calories}</p>
                      <p className="text-neutral-600 text-xs">calories</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <div className="text-sm">
                      <p className="font-semibold">{meal.prepTime + meal.cookTime}</p>
                      <p className="text-neutral-600 text-xs">minutes</p>
                    </div>
                  </div>
                </div>

                {/* Macros */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t">
                  <div className="text-center">
                    <p className="text-sm font-semibold text-red-600">{meal.protein}g</p>
                    <p className="text-xs text-neutral-600">Protein</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-blue-600">{meal.carbs}g</p>
                    <p className="text-xs text-neutral-600">Carbs</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-yellow-600">{meal.fats}g</p>
                    <p className="text-xs text-neutral-600">Fats</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}