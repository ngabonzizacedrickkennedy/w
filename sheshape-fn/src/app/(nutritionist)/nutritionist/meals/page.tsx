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
    const mealsData = await mealService.getMealsByNutritionist(user!.id);
    // Ensure mealsData is always an array
    const mealsArray = Array.isArray(mealsData) ? mealsData : [];
    setMeals(mealsArray);
    setFilteredMeals(mealsArray);
  } catch (error) {
    console.error('Failed to fetch meals:', error);
    toast.error('Failed to load meals');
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
          meal.name.toLowerCase().includes(query) || 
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm font-medium text-neutral-600">Total Meals</p>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{meals.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm font-medium text-neutral-600">Breakfast</p>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {meals.filter(m => m.mealType === MealType.BREAKFAST).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm font-medium text-neutral-600">Lunch</p>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {meals.filter(m => m.mealType === MealType.LUNCH).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm font-medium text-neutral-600">Dinner</p>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {meals.filter(m => m.mealType === MealType.DINNER).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-500" />
              <Input
                type="text"
                placeholder="Search meals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={dietTypeFilter} onValueChange={setDietTypeFilter}>
              <SelectTrigger className="w-full lg:w-48">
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

            <Select value={mealTypeFilter} onValueChange={setMealTypeFilter}>
              <SelectTrigger className="w-full lg:w-48">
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
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-96" />
              ))}
            </div>
          ) : filteredMeals.length === 0 ? (
            <div className="text-center py-12">
              <ChefHat className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
              <p className="text-neutral-600 mb-4">
                {searchQuery || dietTypeFilter !== 'all' || mealTypeFilter !== 'all'
                  ? 'No meals match your filters.' 
                  : 'You haven\'t created any meals yet.'}
              </p>
              {!searchQuery && dietTypeFilter === 'all' && mealTypeFilter === 'all' && (
                <Button asChild>
                  <Link href="/nutritionist/meals/create">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Meal
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMeals.map((meal) => (
                <Card key={meal.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative h-48 bg-neutral-100">
                    {meal.imageUrl ? (
                      <Image 
                        src={meal.imageUrl} 
                        alt={meal.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-6xl">
                        {getMealTypeIcon(meal.mealType)}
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
                          <DropdownMenuItem asChild>
                            <Link href={`/nutritionist/meals/edit/${meal.id}`}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => deleteMeal(meal.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <CardContent className="p-4">
                    <div className="mb-2">
                      <h3 className="font-semibold text-lg line-clamp-1">{meal.name}</h3>
                      <p className="text-sm text-neutral-600 line-clamp-2">
                        {meal.description}
                      </p>
                    </div>

                    <div className="flex gap-2 mb-3">
                      <Badge className={getDietTypeColor(meal.dietType)}>
                        {meal.dietType.replace('_', ' ')}
                      </Badge>
                      <Badge variant="outline">
                        {meal.mealType}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center text-neutral-600">
                        <Flame className="h-4 w-4 mr-1 text-orange-500" />
                        {meal.calories} cal
                      </div>
                      <div className="flex items-center text-neutral-600">
                        <Clock className="h-4 w-4 mr-1 text-blue-500" />
                        {(meal.prepTime || 0) + (meal.cookTime || 0)} min
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t text-xs text-neutral-500">
                      <span className="font-medium">Macros:</span> P: {meal.protein}g | C: {meal.carbs}g | F: {meal.fats}g
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}