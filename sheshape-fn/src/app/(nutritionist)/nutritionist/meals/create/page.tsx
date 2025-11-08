// src/app/(nutritionist)/nutritionist/meals/create/page.tsx
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { mealService } from '@/services/mealService';
import { api } from '@/lib/api';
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
  Loader2,
  Image as ImageIcon
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

export default function CreateMealPage() {
  const router = useRouter();
  const { user } = useAuth();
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
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle image file selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Image file size must not exceed 5MB');
      return;
    }

    setSelectedImage(file);
  };

  // Upload image to S3
  const uploadImage = async () => {
    if (!selectedImage) {
      toast.error('Please select an image file first');
      return;
    }

    setIsUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append('image', selectedImage);

      const response = await api.post('/api/uploads/meal-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const imageUrl = response.data.imageUrl;
      setUploadedImageUrl(imageUrl);
      setFormData(prev => ({ ...prev, imageUrl }));
      setSelectedImage(null);

      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      toast.success('Image uploaded successfully');
    } catch (err) {
      console.error('Error uploading image:', err);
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

    if (!user) {
      toast.error('You must be logged in to create a meal');
      return;
    }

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
      await mealService.createMeal(formData, user.id);
      toast.success('Meal created successfully!');
      router.push('/nutritionist/meals');
    } catch (error: any) {
      console.error('Failed to create meal:', error);
      toast.error(error.response?.data?.message || 'Failed to create meal');
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <h1 className="text-3xl font-bold">Create New Meal</h1>
            <p className="text-neutral-600">Add a new meal to your library</p>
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
              Provide the essential details about your meal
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
                  <div className="space-y-4">
                    <div className="relative w-full h-48 rounded-lg overflow-hidden">
                      <Image
                        src={uploadedImageUrl}
                        alt="Meal preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={removeImage}
                      disabled={isSubmitting}
                      className="w-full"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Remove Image
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-col items-center justify-center text-center">
                      <ImageIcon className="h-12 w-12 text-neutral-400 mb-2" />
                      <p className="text-sm text-neutral-600 mb-1">
                        {selectedImage ? selectedImage.name : 'No image selected'}
                      </p>
                      <p className="text-xs text-neutral-500">
                        PNG, JPG, JPEG up to 5MB
                      </p>
                    </div>
                    
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      disabled={isSubmitting || isUploadingImage}
                      className="cursor-pointer"
                    />
                    
                    {selectedImage && (
                      <Button
                        type="button"
                        onClick={uploadImage}
                        disabled={isSubmitting || isUploadingImage}
                        className="w-full"
                      >
                        {isUploadingImage ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4 mr-2" />
                            Upload Image
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <Label htmlFor="calories">Calories *</Label>
                <Input
                  id="calories"
                  name="calories"
                  type="number"
                  min="0"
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
                <Label htmlFor="carbs">Carbs (g) *</Label>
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

        {/* Time & Servings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Preparation Details
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                value={currentIngredient}
                onChange={(e) => setCurrentIngredient(e.target.value)}
                placeholder="e.g., 2 cups of rice"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
                disabled={isSubmitting}
              />
              <Button type="button" onClick={addIngredient} disabled={isSubmitting}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.ingredients.length > 0 && (
              <div className="space-y-2">
                {formData.ingredients.map((ingredient, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                    <span className="text-sm">{ingredient}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeIngredient(index)}
                      disabled={isSubmitting}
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
            <CardTitle>Instructions</CardTitle>
            <CardDescription>
              Step-by-step cooking instructions
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Textarea
                value={currentInstruction}
                onChange={(e) => setCurrentInstruction(e.target.value)}
                placeholder="e.g., Heat oil in a pan..."
                rows={2}
                disabled={isSubmitting}
              />
              <Button type="button" onClick={addInstruction} disabled={isSubmitting}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.instructions.length > 0 && (
              <div className="space-y-2">
                {formData.instructions.map((instruction, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-neutral-50 rounded-lg">
                    <Badge variant="secondary" className="mt-0.5">{index + 1}</Badge>
                    <span className="text-sm flex-1">{instruction}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeInstruction(index)}
                      disabled={isSubmitting}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Allergens & Tags */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
            <CardDescription>
              Allergen information and meal tags (optional)
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <Label>Allergens</Label>
              <div className="flex gap-2">
                <Input
                  value={currentAllergen}
                  onChange={(e) => setCurrentAllergen(e.target.value)}
                  placeholder="e.g., Nuts, Dairy"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergen())}
                  disabled={isSubmitting}
                />
                <Button type="button" onClick={addAllergen} disabled={isSubmitting}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {formData.allergens.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.allergens.map((allergen, index) => (
                    <Badge key={index} variant="destructive" className="gap-1">
                      {allergen}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeAllergen(index)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <Label>Tags</Label>
              <div className="flex gap-2">
                <Input
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  placeholder="e.g., Quick, Healthy"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  disabled={isSubmitting}
                />
                <Button type="button" onClick={addTag} disabled={isSubmitting}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="gap-1">
                      {tag}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeTag(index)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex gap-4">
          <Button
            type="submit"
            disabled={isSubmitting || isUploadingImage}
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
            onClick={() => router.push('/nutritionist/meals')}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </motion.form>
    </div>
  );
}