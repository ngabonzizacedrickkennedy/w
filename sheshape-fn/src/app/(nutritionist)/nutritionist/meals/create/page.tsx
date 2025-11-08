// src/app/(nutritionist)/nutritionist/meals/create/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { mealService } from '@/services/mealService';
import { MealFormData, MealType, DietType } from '@/types/meal';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  X, 
  ChefHat,
  Clock,
  Flame,
  Users,
  Upload,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

export default function CreateMealPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentIngredient, setCurrentIngredient] = useState('');
  const [currentInstruction, setCurrentInstruction] = useState('');
  const [currentAllergen, setCurrentAllergen] = useState('');
  const [currentTag, setCurrentTag] = useState('');

  const [formData, setFormData] = useState<MealFormData>({
    name: '',
    description: '',
    imageUrl: '',
    mealType: MealType.BREAKFAST,
    dietType: DietType.BALANCED,
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    prepTime: 0,
    cookTime: 0,
    servings: 1,
    ingredients: [],
    instructions: [],
    allergens: [],
    tags: []
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['calories', 'protein', 'carbs', 'fats', 'prepTime', 'cookTime', 'servings'].includes(name)
        ? parseFloat(value) || 0
        : value
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addIngredient = () => {
    if (currentIngredient.trim()) {
      setFormData(prev => ({
        ...prev,
        ingredients: [...prev.ingredients, currentIngredient.trim()]
      }));
      setCurrentIngredient('');
    }
  };

  const removeIngredient = (index: number) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index)
    }));
  };

  const addInstruction = () => {
    if (currentInstruction.trim()) {
      setFormData(prev => ({
        ...prev,
        instructions: [...prev.instructions, currentInstruction.trim()]
      }));
      setCurrentInstruction('');
    }
  };

  const removeInstruction = (index: number) => {
    setFormData(prev => ({
      ...prev,
      instructions: prev.instructions.filter((_, i) => i !== index)
    }));
  };

  const addAllergen = () => {
    if (currentAllergen.trim() && !formData.allergens.includes(currentAllergen.trim())) {
      setFormData(prev => ({
        ...prev,
        allergens: [...prev.allergens, currentAllergen.trim()]
      }));
      setCurrentAllergen('');
    }
  };

  const removeAllergen = (allergen: string) => {
    setFormData(prev => ({
      ...prev,
      allergens: prev.allergens.filter(a => a !== allergen)
    }));
  };

  const addTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()]
      }));
      setCurrentTag('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      toast.error('Please enter a meal name');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('Please enter a meal description');
      return;
    }

    if (formData.ingredients.length === 0) {
      toast.error('Please add at least one ingredient');
      return;
    }

    if (formData.instructions.length === 0) {
      toast.error('Please add at least one instruction');
      return;
    }

    if (formData.calories <= 0) {
      toast.error('Calories must be greater than 0');
      return;
    }

    if (formData.servings <= 0) {
      toast.error('Servings must be greater than 0');
      return;
    }

    setIsSubmitting(true);

    try {
      await mealService.createMeal(formData, user!.id);
      toast.success('Meal created successfully!');
      router.push('/nutritionist/meals');
    } catch (error: any) {
      console.error('Failed to create meal:', error);
      toast.error(error.response?.data?.message || 'Failed to create meal');
    } finally {
      setIsSubmitting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/nutritionist/meals">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Create New Meal</h1>
          <p className="text-neutral-600 mt-1">
            Add a nutritious meal to your library
          </p>
        </div>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ChefHat className="h-5 w-5" />
              Basic Information
            </CardTitle>
            <CardDescription>
              Essential details about your meal
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Meal Name */}
            <motion.div variants={itemVariants} className="space-y-2">
              <Label htmlFor="name">Meal Name *</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g., Grilled Chicken Salad"
                value={formData.name}
                onChange={handleInputChange}
                required
                disabled={isSubmitting}
              />
            </motion.div>

            {/* Description */}
            <motion.div variants={itemVariants} className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe your meal, its benefits, and what makes it special..."
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                required
                disabled={isSubmitting}
              />
            </motion.div>

            {/* Image URL */}
            <motion.div variants={itemVariants} className="space-y-2">
              <Label htmlFor="imageUrl" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Image URL (optional)
              </Label>
              <Input
                id="imageUrl"
                name="imageUrl"
                placeholder="https://example.com/meal-image.jpg"
                value={formData.imageUrl}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
            </motion.div>

            {/* Meal Type and Diet Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="mealType">Meal Type *</Label>
                <Select
                  value={formData.mealType}
                  onValueChange={(value) => handleSelectChange('mealType', value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={MealType.BREAKFAST}>🌅 Breakfast</SelectItem>
                    <SelectItem value={MealType.LUNCH}>☀️ Lunch</SelectItem>
                    <SelectItem value={MealType.DINNER}>🌙 Dinner</SelectItem>
                    <SelectItem value={MealType.SNACK}>🍎 Snack</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="dietType">Diet Type *</Label>
                <Select
                  value={formData.dietType}
                  onValueChange={(value) => handleSelectChange('dietType', value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={DietType.BALANCED}>Balanced</SelectItem>
                    <SelectItem value={DietType.LOW_CARB}>Low Carb</SelectItem>
                    <SelectItem value={DietType.HIGH_PROTEIN}>High Protein</SelectItem>
                    <SelectItem value={DietType.VEGAN}>Vegan</SelectItem>
                    <SelectItem value={DietType.VEGETARIAN}>Vegetarian</SelectItem>
                    <SelectItem value={DietType.KETO}>Keto</SelectItem>
                    <SelectItem value={DietType.PALEO}>Paleo</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>
            </div>
          </CardContent>
        </Card>

        {/* Nutritional Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-5 w-5" />
              Nutritional Information
            </CardTitle>
            <CardDescription>
              Provide accurate nutritional data per serving
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="calories">Calories (kcal) *</Label>
                <Input
                  id="calories"
                  name="calories"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={formData.calories || ''}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="protein">Protein (g) *</Label>
                <Input
                  id="protein"
                  name="protein"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="0"
                  value={formData.protein || ''}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="carbs">Carbs (g) *</Label>
                <Input
                  id="carbs"
                  name="carbs"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="0"
                  value={formData.carbs || ''}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="fats">Fats (g) *</Label>
                <Input
                  id="fats"
                  name="fats"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="0"
                  value={formData.fats || ''}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>
            </div>
          </CardContent>
        </Card>

        {/* Preparation Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Preparation Details
            </CardTitle>
            <CardDescription>
              Time and serving information
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="prepTime">Prep Time (minutes) *</Label>
                <Input
                  id="prepTime"
                  name="prepTime"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={formData.prepTime || ''}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="cookTime">Cook Time (minutes) *</Label>
                <Input
                  id="cookTime"
                  name="cookTime"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={formData.cookTime || ''}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="servings" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Servings *
                </Label>
                <Input
                  id="servings"
                  name="servings"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="1"
                  value={formData.servings || ''}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>
            </div>
          </CardContent>
        </Card>

        {/* Ingredients */}
        <Card>
          <CardHeader>
            <CardTitle>Ingredients *</CardTitle>
            <CardDescription>
              Add all ingredients needed for this meal
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="e.g., 2 cups of rice"
                value={currentIngredient}
                onChange={(e) => setCurrentIngredient(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
                disabled={isSubmitting}
              />
              <Button
                type="button"
                onClick={addIngredient}
                disabled={isSubmitting}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.ingredients.length > 0 && (
              <div className="space-y-2">
                {formData.ingredients.map((ingredient, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg"
                  >
                    <span className="text-sm">
                      <span className="font-semibold text-neutral-700 mr-2">
                        {index + 1}.
                      </span>
                      {ingredient}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeIngredient(index)}
                      disabled={isSubmitting}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Cooking Instructions *</CardTitle>
            <CardDescription>
              Step-by-step instructions for preparing the meal
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Textarea
                placeholder="e.g., Heat oil in a pan over medium heat"
                value={currentInstruction}
                onChange={(e) => setCurrentInstruction(e.target.value)}
                rows={2}
                disabled={isSubmitting}
              />
              <Button
                type="button"
                onClick={addInstruction}
                disabled={isSubmitting}
                className="shrink-0"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.instructions.length > 0 && (
              <div className="space-y-2">
                {formData.instructions.map((instruction, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-start justify-between p-3 bg-neutral-50 rounded-lg"
                  >
                    <span className="text-sm">
                      <span className="font-semibold text-neutral-700 mr-2">
                        Step {index + 1}:
                      </span>
                      {instruction}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeInstruction(index)}
                      disabled={isSubmitting}
                      className="shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Allergens */}
        <Card>
          <CardHeader>
            <CardTitle>Allergens (Optional)</CardTitle>
            <CardDescription>
              List any common allergens in this meal
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="e.g., Gluten, Nuts, Dairy"
                value={currentAllergen}
                onChange={(e) => setCurrentAllergen(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergen())}
                disabled={isSubmitting}
              />
              <Button
                type="button"
                onClick={addAllergen}
                disabled={isSubmitting}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.allergens.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.allergens.map((allergen) => (
                  <Badge
                    key={allergen}
                    variant="secondary"
                    className="px-3 py-1"
                  >
                    {allergen}
                    <button
                      type="button"
                      onClick={() => removeAllergen(allergen)}
                      disabled={isSubmitting}
                      className="ml-2 hover:text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tags */}
        <Card>
          <CardHeader>
            <CardTitle>Tags (Optional)</CardTitle>
            <CardDescription>
              Add tags to help categorize and find this meal
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="e.g., Quick, Easy, Budget-friendly"
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                disabled={isSubmitting}
              />
              <Button
                type="button"
                onClick={addTag}
                disabled={isSubmitting}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="px-3 py-1"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      disabled={isSubmitting}
                      className="ml-2 hover:text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit Button */}
        <motion.div variants={itemVariants} className="flex gap-4">
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating Meal...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Create Meal
              </>
            )}
          </Button>
          
          <Button
            type="button"
            variant="outline"
            size="lg"
            asChild
            disabled={isSubmitting}
          >
            <Link href="/nutritionist/meals">
              Cancel
            </Link>
          </Button>
        </motion.div>
      </motion.form>
    </div>
  );
}