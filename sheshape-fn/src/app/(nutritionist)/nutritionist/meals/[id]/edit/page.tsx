// src/app/(nutritionist)/nutritionist/meals/[id]/edit/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { mealService } from '@/services/mealService';
import { api } from '@/lib/api';
import { MealFormData, MealType, DietType, Meal } from '@/types/meal';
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
import { Skeleton } from '@/components/ui/skeleton';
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
  Loader2,
  Image as ImageIcon
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

export default function EditMealPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const mealId = parseInt(params.id as string);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [currentIngredient, setCurrentIngredient] = useState('');
  const [currentInstruction, setCurrentInstruction] = useState('');
  const [currentAllergen, setCurrentAllergen] = useState('');
  const [currentTag, setCurrentTag] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  useEffect(() => {
    fetchMealDetails();
  }, [mealId]);

  const fetchMealDetails = async () => {
    setIsLoading(true);
    try {
      const meal = await mealService.getMealById(mealId);
      
      // Check if current user is the owner
      if (meal.createdById !== user?.id) {
  toast.error('You do not have permission to edit this meal');
  router.push('/nutritionist/meals');
  return;
}
      
      setFormData({
        name: meal.name,
        description: meal.description,
        imageUrl: meal.imageUrl || '',
        mealType: meal.mealType,
        dietType: meal.dietType,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fats: meal.fats,
        prepTime: meal.prepTime,
        cookTime: meal.cookTime,
        servings: meal.servings,
        ingredients: meal.ingredients || [],
        instructions: meal.instructions || [],
        allergens: meal.allergens || [],
        tags: meal.tags || []
      });
      
      setUploadedImageUrl(meal.imageUrl || '');
    } catch (error) {
      console.error('Failed to fetch meal details:', error);
      toast.error('Failed to load meal details');
      router.push('/nutritionist/meals');
    } finally {
      setIsLoading(false);
    }
  };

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

  // Handle image selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error('Image size must be less than 10MB');
        return;
      }
      setSelectedImage(file);
      uploadImage(file);
    }
  };

  // Upload image to S3
  const uploadImage = async (file: File) => {
  setIsUploadingImage(true);
  const uploadFormData = new FormData();
  uploadFormData.append('image', file); // Changed from 'file' to 'image'

  try {
    const response = await api.post('/api/uploads/meal-image', uploadFormData, { // Changed from '/api/upload' to '/api/uploads/meal-image'
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const imageUrl = response.data.imageUrl; // Changed to match backend response structure
    setUploadedImageUrl(imageUrl);
    setFormData(prev => ({ ...prev, imageUrl }));
    toast.success('Image uploaded successfully');
  } catch (error) {
    console.error('Image upload failed:', error);
    toast.error('Failed to upload image. Please try again.');
  } finally {
    setIsUploadingImage(false);
  }
};

  // Remove uploaded image
  const removeImage = () => {
    setUploadedImageUrl('');
    setFormData(prev => ({ ...prev, imageUrl: '' }));
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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
    if (currentAllergen.trim()) {
      setFormData(prev => ({
        ...prev,
        allergens: [...prev.allergens, currentAllergen.trim()]
      }));
      setCurrentAllergen('');
    }
  };

  const removeAllergen = (index: number) => {
    setFormData(prev => ({
      ...prev,
      allergens: prev.allergens.filter((_, i) => i !== index)
    }));
  };

  const addTag = () => {
    if (currentTag.trim()) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()]
      }));
      setCurrentTag('');
    }
  };

  const removeTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Meal name is required');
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

    setIsSubmitting(true);

    try {
      await mealService.updateMeal(mealId, formData);
      toast.success('Meal updated successfully!');
      router.push('/nutritionist/meals');
    } catch (error: any) {
      console.error('Failed to update meal:', error);
      toast.error(error.response?.data?.message || 'Failed to update meal');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-6" />
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent className="space-y-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/nutritionist/meals">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Meals
          </Link>
        </Button>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
            <ChefHat className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Edit Meal</h1>
            <p className="text-neutral-600">Update meal information</p>
          </div>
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
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>
              Update the essential details about your meal
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <motion.div variants={itemVariants} className="space-y-2">
              <Label htmlFor="name">Meal Name *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Grilled Chicken Salad"
                required
                disabled={isSubmitting}
              />
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your meal..."
                rows={4}
                required
                disabled={isSubmitting}
              />
            </motion.div>

            {/* Image Upload Section */}
            <motion.div variants={itemVariants} className="space-y-2">
              <Label>Meal Image</Label>
              <div className="border-2 border-dashed border-neutral-200 rounded-lg p-6">
                {uploadedImageUrl ? (
                  <div className="relative">
                    <div className="relative h-64 w-full rounded-lg overflow-hidden">
                      <Image
                        src={uploadedImageUrl}
                        alt="Meal preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={removeImage}
                      disabled={isUploadingImage || isSubmitting}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                      id="image-upload"
                      disabled={isUploadingImage || isSubmitting}
                    />
                    <label
                      htmlFor="image-upload"
                      className="cursor-pointer flex flex-col items-center"
                    >
                      {isUploadingImage ? (
                        <>
                          <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                          <p className="text-sm text-neutral-600">Uploading image...</p>
                        </>
                      ) : (
                        <>
                          <ImageIcon className="h-12 w-12 text-neutral-400 mb-4" />
                          <p className="text-sm font-medium text-neutral-700 mb-1">
                            Click to upload meal image
                          </p>
                          <p className="text-xs text-neutral-500">
                            PNG, JPG up to 10MB
                          </p>
                        </>
                      )}
                    </label>
                  </div>
                )}
              </div>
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
                  <SelectTrigger id="mealType">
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
                  <SelectTrigger id="dietType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={DietType.BALANCED}>Balanced</SelectItem>
                    <SelectItem value={DietType.LOW_CARB}>Low Carb</SelectItem>
                    <SelectItem value={DietType.HIGH_PROTEIN}>High Protein</SelectItem>
                    <SelectItem value={DietType.KETO}>Keto</SelectItem>
                    <SelectItem value={DietType.VEGETARIAN}>Vegetarian</SelectItem>
                    <SelectItem value={DietType.VEGAN}>Vegan</SelectItem>
                    <SelectItem value={DietType.PALEO}>Paleo</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>
            </div>
          </CardContent>
        </Card>

        {/* Nutrition Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              Nutrition Information
            </CardTitle>
            <CardDescription>
              Provide nutritional values per serving
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="calories">Calories (kcal) *</Label>
                <Input
                  id="calories"
                  name="calories"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.calories}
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
                  value={formData.protein}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="carbs">Carbohydrates (g) *</Label>
                <Input
                  id="carbs"
                  name="carbs"
                  type="number"
                  min="0"
                  step="0.1"
                  value={formData.carbs}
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
                  value={formData.fats}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>
            </div>
          </CardContent>
        </Card>

        {/* Meal Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              Meal Details
            </CardTitle>
            <CardDescription>
              Time and serving information
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="prepTime">Prep Time (min) *</Label>
                <Input
                  id="prepTime"
                  name="prepTime"
                  type="number"
                  min="0"
                  value={formData.prepTime}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="cookTime">Cook Time (min) *</Label>
                <Input
                  id="cookTime"
                  name="cookTime"
                  type="number"
                  min="0"
                  value={formData.cookTime}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                />
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="servings">Servings *</Label>
                <Input
                  id="servings"
                  name="servings"
                  type="number"
                  min="1"
                  value={formData.servings}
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
            <CardTitle>Ingredients</CardTitle>
            <CardDescription>
              List all ingredients needed for this meal
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Add an ingredient (e.g., 2 cups of rice)"
                value={currentIngredient}
                onChange={(e) => setCurrentIngredient(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
                disabled={isSubmitting}
              />
              <Button
                type="button"
                onClick={addIngredient}
                disabled={!currentIngredient.trim() || isSubmitting}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.ingredients.length > 0 && (
              <div className="space-y-2">
                {formData.ingredients.map((ingredient, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg group"
                  >
                    <span className="text-sm">{ingredient}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeIngredient(index)}
                      disabled={isSubmitting}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Cooking Instructions</CardTitle>
            <CardDescription>
              Step-by-step preparation instructions
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Textarea
                placeholder="Add a cooking step..."
                value={currentInstruction}
                onChange={(e) => setCurrentInstruction(e.target.value)}
                rows={2}
                disabled={isSubmitting}
              />
              <Button
                type="button"
                onClick={addInstruction}
                disabled={!currentInstruction.trim() || isSubmitting}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.instructions.length > 0 && (
              <div className="space-y-3">
                {formData.instructions.map((instruction, index) => (
                  <div
                    key={index}
                    className="flex gap-3 p-3 bg-neutral-50 rounded-lg group"
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <span className="text-sm flex-grow">{instruction}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeInstruction(index)}
                      disabled={isSubmitting}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Allergens */}
        <Card>
          <CardHeader>
            <CardTitle>Allergens & Dietary Tags</CardTitle>
            <CardDescription>
              Specify any allergens and add relevant tags
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Allergens */}
            <div className="space-y-4">
              <Label>Allergens</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add allergen (e.g., Nuts, Dairy)"
                  value={currentAllergen}
                  onChange={(e) => setCurrentAllergen(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergen())}
                  disabled={isSubmitting}
                />
                <Button
                  type="button"
                  onClick={addAllergen}
                  disabled={!currentAllergen.trim() || isSubmitting}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {formData.allergens.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.allergens.map((allergen, index) => (
                    <Badge key={index} variant="destructive" className="gap-1">
                      {allergen}
                      <button
                        type="button"
                        onClick={() => removeAllergen(index)}
                        disabled={isSubmitting}
                        className="ml-1 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="space-y-4">
              <Label>Tags</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add tag (e.g., Quick, Easy, Comfort Food)"
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  disabled={isSubmitting}
                />
                <Button
                  type="button"
                  onClick={addTag}
                  disabled={!currentTag.trim() || isSubmitting}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="gap-1">
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(index)}
                        disabled={isSubmitting}
                        className="ml-1"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex gap-4 justify-end">
          <Button
            type="button"
            variant="outline"
            asChild
            disabled={isSubmitting}
          >
            <Link href="/nutritionist/meals">
              Cancel
            </Link>
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || isUploadingImage}
            className="min-w-[150px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Update Meal
              </>
            )}
          </Button>
        </div>
      </motion.form>
    </div>
  );
}