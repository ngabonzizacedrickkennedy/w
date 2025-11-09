'use client';

import { useState, useEffect } from 'react';
import { mealService } from '@/services/mealService';
import { Meal, DietType, MealType } from '@/types/meal';
import { Card, CardContent } from '@/components/ui/card';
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
  Search, 
  Flame,
  Clock,
  ChefHat,
  Utensils,
  Leaf,
  Heart,
  Star,
  TrendingUp
} from 'lucide-react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

export default function PublicMealsPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [filteredMeals, setFilteredMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dietTypeFilter, setDietTypeFilter] = useState<string>('all');
  const [mealTypeFilter, setMealTypeFilter] = useState<string>('all');
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);

  useEffect(() => {
    fetchMeals();
  }, []);

  useEffect(() => {
    filterMeals();
  }, [meals, searchQuery, dietTypeFilter, mealTypeFilter]);

  const fetchMeals = async () => {
    setIsLoading(true);
    try {
      const mealsData = await mealService.getAllMeals();
      setMeals(mealsData);
      setFilteredMeals(mealsData);
    } catch (error) {
      console.error('Failed to fetch meals:', error);
      toast.error('Failed to load meals');
    } finally {
      setIsLoading(false);
    }
  };

  const filterMeals = () => {
    if (!Array.isArray(meals)) {
      setFilteredMeals([]);
      return;
    }

    let filtered = [...meals];

    if (searchQuery) {
      filtered = filtered.filter(meal =>
        meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        meal.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (dietTypeFilter !== 'all') {
      filtered = filtered.filter(meal => meal.dietType === dietTypeFilter);
    }

    if (mealTypeFilter !== 'all') {
      filtered = filtered.filter(meal => meal.mealType === mealTypeFilter);
    }

    setFilteredMeals(filtered);
  };

  const getDietTypeColor = (dietType: string) => {
    switch (dietType) {
      case 'KETO': return 'bg-purple-500/10 text-purple-600 border-purple-500/20';
      case 'VEGAN': return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'PALEO': return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      case 'LOW_CARB': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'HIGH_PROTEIN': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'BALANCED': return 'bg-teal-500/10 text-teal-600 border-teal-500/20';
      case 'MEDITERRANEAN': return 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  const getMealTypeIcon = (mealType: string) => {
    switch (mealType) {
      case 'BREAKFAST': return <Utensils className="w-4 h-4" />;
      case 'LUNCH': return <ChefHat className="w-4 h-4" />;
      case 'DINNER': return <Flame className="w-4 h-4" />;
      case 'SNACK': return <Heart className="w-4 h-4" />;
      default: return <Utensils className="w-4 h-4" />;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
   <div className="space-y-6">
      {/* Simple Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Meal Library</h1>
        <p className="text-gray-600">
          Explore our expertly crafted meal library designed to fuel your fitness journey
        </p>
      </div>

      {/* Search & Filters */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search meals by name or ingredient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12"
              />
            </div>

            <div className="flex flex-wrap gap-4">
             <Select value={dietTypeFilter} onValueChange={setDietTypeFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Diet Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Diet Types</SelectItem>
                  <SelectItem value="BALANCED">Balanced</SelectItem>
                  <SelectItem value="KETO">Keto</SelectItem>
                  <SelectItem value="VEGAN">Vegan</SelectItem>
                  <SelectItem value="PALEO">Paleo</SelectItem>
                  <SelectItem value="LOW_CARB">Low Carb</SelectItem>
                  <SelectItem value="HIGH_PROTEIN">High Protein</SelectItem>
                  <SelectItem value="MEDITERRANEAN">Mediterranean</SelectItem>
                </SelectContent>
              </Select>

              <Select value={mealTypeFilter} onValueChange={setMealTypeFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Meal Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Meal Types</SelectItem>
                  <SelectItem value="BREAKFAST">Breakfast</SelectItem>
                  <SelectItem value="LUNCH">Lunch</SelectItem>
                  <SelectItem value="DINNER">Dinner</SelectItem>
                  <SelectItem value="SNACK">Snack</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Meals Grid */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-7xl">
          {/* Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl p-6 text-white"
            >
              <ChefHat className="w-8 h-8 mb-2 opacity-80" />
              <p className="text-3xl font-bold">{Array.isArray(meals) ? meals.length : 0}</p>
              <p className="text-teal-100">Total Meals</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-2xl p-6 text-white"
            >
              <Leaf className="w-8 h-8 mb-2 opacity-80" />
              <p className="text-3xl font-bold">{Array.isArray(filteredMeals) ? filteredMeals.length : 0}</p>
              <p className="text-cyan-100">Filtered Results</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white"
            >
              <Heart className="w-8 h-8 mb-2 opacity-80" />
              <p className="text-3xl font-bold">
                {Array.isArray(meals) && meals.length > 0
                  ? Math.round(meals.reduce((sum, m) => sum + m.calories, 0) / meals.length)
                  : 0}
              </p>
              <p className="text-blue-100">Avg Calories</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white"
            >
              <Star className="w-8 h-8 mb-2 opacity-80" />
              <p className="text-3xl font-bold">4.8</p>
              <p className="text-purple-100">Avg Rating</p>
            </motion.div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-64 w-full" />
                  <CardContent className="p-6 space-y-3">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Meals Grid */}
          {!isLoading && Array.isArray(filteredMeals) && filteredMeals.length > 0 && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {filteredMeals.map((meal) => (
                <motion.div key={meal.id} variants={itemVariants}>
                  <Card className="group overflow-hidden hover:shadow-2xl transition-all duration-500 border-2 border-transparent hover:border-teal-200 bg-white">
                    {/* Image */}
                    <div className="relative h-64 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                      {meal.imageUrl ? (
                        <Image
                          src={meal.imageUrl}
                          alt={meal.name}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ChefHat className="w-16 h-16 text-gray-300" />
                        </div>
                      )}
                      
                      {/* Overlay Badges */}
                      <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                        <Badge className={`${getDietTypeColor(meal.dietType)} border`}>
                          {meal.dietType.replace(/_/g, ' ')}
                        </Badge>
                      </div>

                      <div className="absolute top-4 right-4">
                        <div className="bg-white/95 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1.5">
                          {getMealTypeIcon(meal.mealType)}
                          <span className="text-xs font-medium">
                            {meal.mealType}
                          </span>
                        </div>
                      </div>
                    </div>

                    <CardContent className="p-6">
                      {/* Title */}
                      <h3 className="text-xl font-bold mb-2 line-clamp-1 group-hover:text-teal-600 transition-colors">
                        {meal.name}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {meal.description}
                      </p>

                      {/* Nutrition Info */}
                      <div className="grid grid-cols-4 gap-3 mb-4 p-4 bg-gray-50 rounded-xl">
                        <div className="text-center">
                          <Flame className="w-5 h-5 mx-auto mb-1 text-orange-500" />
                          <p className="text-lg font-bold text-gray-900">{meal.calories}</p>
                          <p className="text-xs text-gray-500">cal</p>
                        </div>
                        <div className="text-center">
                          <TrendingUp className="w-5 h-5 mx-auto mb-1 text-red-500" />
                          <p className="text-lg font-bold text-gray-900">{meal.protein}g</p>
                          <p className="text-xs text-gray-500">protein</p>
                        </div>
                        <div className="text-center">
                          <Utensils className="w-5 h-5 mx-auto mb-1 text-yellow-500" />
                          <p className="text-lg font-bold text-gray-900">{meal.carbs}g</p>
                          <p className="text-xs text-gray-500">carbs</p>
                        </div>
                        <div className="text-center">
                          <Heart className="w-5 h-5 mx-auto mb-1 text-pink-500" />
                          <p className="text-lg font-bold text-gray-900">{meal.fats}g</p>
                          <p className="text-xs text-gray-500">fats</p>
                        </div>
                      </div>

                      {/* Time & Servings */}
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          <span>{meal.prepTime + meal.cookTime} min</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Utensils className="w-4 h-4" />
                          <span>{meal.servings} servings</span>
                        </div>
                      </div>

                      {/* Tags */}
                      {meal.tags && meal.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {meal.tags.slice(0, 3).map((tag, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {/* View Details Button */}
                      <Button
                        onClick={() => setSelectedMeal(meal)}
                        className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white"
                      >
                        View Recipe
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Empty State */}
          {!isLoading && filteredMeals.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20"
            >
              <ChefHat className="w-24 h-24 mx-auto mb-6 text-gray-300" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                No meals found
              </h3>
              <p className="text-gray-600 mb-8">
                Try adjusting your filters or search query
              </p>
              <Button
                onClick={() => {
                  setSearchQuery('');
                  setDietTypeFilter('all');
                  setMealTypeFilter('all');
                }}
                variant="outline"
              >
                Clear Filters
              </Button>
            </motion.div>
          )}
        </div>
      </section>

      {/* Meal Details Modal */}
      {selectedMeal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          onClick={() => setSelectedMeal(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header Image */}
            <div className="relative h-80 bg-gradient-to-br from-gray-100 to-gray-200">
              {selectedMeal.imageUrl ? (
                <Image
                  src={selectedMeal.imageUrl}
                  alt={selectedMeal.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ChefHat className="w-24 h-24 text-gray-300" />
                </div>
              )}
              <Button
                onClick={() => setSelectedMeal(null)}
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm hover:bg-white"
              >
                ×
              </Button>
            </div>

            <div className="p-8">
              {/* Title & Badges */}
              <div className="mb-6">
                <h2 className="text-4xl font-bold mb-3">{selectedMeal.name}</h2>
                <div className="flex flex-wrap gap-2">
                  <Badge className={`${getDietTypeColor(selectedMeal.dietType)} border`}>
                    {selectedMeal.dietType.replace(/_/g, ' ')}
                  </Badge>
                  <Badge variant="outline">
                    {selectedMeal.mealType}
                  </Badge>
                </div>
              </div>

              {/* Description */}
              <p className="text-gray-600 mb-6">{selectedMeal.description}</p>

              {/* Nutrition Grid */}
              <div className="grid grid-cols-4 gap-4 mb-8 p-6 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl">
                <div className="text-center">
                  <Flame className="w-6 h-6 mx-auto mb-2 text-orange-500" />
                  <p className="text-2xl font-bold text-gray-900">{selectedMeal.calories}</p>
                  <p className="text-sm text-gray-600">Calories</p>
                </div>
                <div className="text-center">
                  <TrendingUp className="w-6 h-6 mx-auto mb-2 text-red-500" />
                  <p className="text-2xl font-bold text-gray-900">{selectedMeal.protein}g</p>
                  <p className="text-sm text-gray-600">Protein</p>
                </div>
                <div className="text-center">
                  <Utensils className="w-6 h-6 mx-auto mb-2 text-yellow-500" />
                  <p className="text-2xl font-bold text-gray-900">{selectedMeal.carbs}g</p>
                  <p className="text-sm text-gray-600">Carbs</p>
                </div>
                <div className="text-center">
                  <Heart className="w-6 h-6 mx-auto mb-2 text-pink-500" />
                  <p className="text-2xl font-bold text-gray-900">{selectedMeal.fats}g</p>
                  <p className="text-sm text-gray-600">Fats</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8 mb-8">
                {/* Ingredients */}
                <div>
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Utensils className="w-5 h-5 text-teal-600" />
                    Ingredients
                  </h3>
                  <ul className="space-y-2">
                    {selectedMeal.ingredients?.map((ingredient, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-teal-600 mt-1">•</span>
                        <span className="text-gray-700">{ingredient}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Instructions */}
                <div>
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <ChefHat className="w-5 h-5 text-teal-600" />
                    Instructions
                  </h3>
                  <ol className="space-y-3">
                    {selectedMeal.instructions?.map((instruction, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 bg-teal-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                          {idx + 1}
                        </span>
                        <span className="text-gray-700">{instruction}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Allergens & Tags */}
              {(selectedMeal.allergens?.length > 0 || selectedMeal.tags?.length > 0) && (
                <div className="border-t pt-6">
                  {selectedMeal.allergens && selectedMeal.allergens.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-semibold mb-2">Allergens:</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedMeal.allergens.map((allergen, idx) => (
                          <Badge key={idx} variant="destructive">
                            {allergen}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {selectedMeal.tags && selectedMeal.tags.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Tags:</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedMeal.tags.map((tag, idx) => (
                          <Badge key={idx} variant="outline">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}