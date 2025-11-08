// src/app/onboarding/nutrition-quiz/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useMeals } from '@/hooks/useMeals';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Utensils, 
  Target, 
  Activity,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { DietType, NutritionGoal, ActivityLevel, Gender } from '@/types/meal';
import { toast } from 'react-toastify';

const commonAllergens = [
  'Dairy', 'Eggs', 'Fish', 'Shellfish', 'Tree Nuts', 
  'Peanuts', 'Wheat', 'Soy', 'Sesame'
];

const commonDislikes = [
  'Mushrooms', 'Onions', 'Garlic', 'Tomatoes', 'Bell Peppers',
  'Broccoli', 'Spinach', 'Avocado', 'Olives', 'Cilantro'
];

export default function NutritionQuizPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { createOrUpdateProfile, isLoading } = useMeals();
  
  const [step, setStep] = useState(1);
  const totalSteps = 5;
  
  const [formData, setFormData] = useState({
    // Step 1: Goals
    nutritionGoal: '' as NutritionGoal,
    dietType: '' as DietType,
    
    // Step 2: Physical Stats
    age: '',
    gender: '' as Gender,
    heightCm: '',
    currentWeightKg: '',
    targetWeightKg: '',
    activityLevel: '' as ActivityLevel,
    
    // Step 3: Dietary Restrictions
    allergens: [] as string[],
    foodDislikes: [] as string[],
    
    // Step 4: Meal Preferences
    mealsPerDay: 3,
    includeSnacks: false,
    
    // Step 5: Calculated Targets
    dailyCalorieTarget: 2000,
    dailyProteinTarget: 150,
    dailyCarbsTarget: 200,
    dailyFatsTarget: 65,
  });

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field: 'allergens' | 'foodDislikes', item: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  // Calculate daily calorie needs using Mifflin-St Jeor Equation
  const calculateCalories = () => {
    if (!formData.age || !formData.gender || !formData.heightCm || !formData.currentWeightKg || !formData.activityLevel) {
      return 2000; // Default
    }

    const age = parseInt(formData.age);
    const height = parseFloat(formData.heightCm);
    const weight = parseFloat(formData.currentWeightKg);

    // BMR calculation
    let bmr: number;
    if (formData.gender === Gender.MALE) {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    // Activity multiplier
    const activityMultipliers = {
      [ActivityLevel.SEDENTARY]: 1.2,
      [ActivityLevel.LIGHTLY_ACTIVE]: 1.375,
      [ActivityLevel.MODERATELY_ACTIVE]: 1.55,
      [ActivityLevel.VERY_ACTIVE]: 1.725,
      [ActivityLevel.EXTREMELY_ACTIVE]: 1.9,
    };

    let calories = bmr * activityMultipliers[formData.activityLevel];

    // Adjust based on goal
    if (formData.nutritionGoal === NutritionGoal.WEIGHT_LOSS) {
      calories -= 500; // 500 calorie deficit
    } else if (formData.nutritionGoal === NutritionGoal.MUSCLE_GAIN) {
      calories += 300; // 300 calorie surplus
    }

    return Math.round(calories);
  };

  const calculateMacros = (calories: number) => {
    let proteinPercent = 0.30;
    let carbsPercent = 0.40;
    let fatsPercent = 0.30;

    // Adjust based on diet type
    if (formData.dietType === DietType.HIGH_PROTEIN) {
      proteinPercent = 0.40;
      carbsPercent = 0.30;
      fatsPercent = 0.30;
    } else if (formData.dietType === DietType.LOW_CARB || formData.dietType === DietType.KETO) {
      proteinPercent = 0.30;
      carbsPercent = 0.20;
      fatsPercent = 0.50;
    }

    return {
      protein: Math.round((calories * proteinPercent) / 4), // 4 cal per gram
      carbs: Math.round((calories * carbsPercent) / 4),
      fats: Math.round((calories * fatsPercent) / 9), // 9 cal per gram
    };
  };

  const handleNext = () => {
    if (step === 2) {
      // Calculate calories and macros after physical stats
      const calories = calculateCalories();
      const macros = calculateMacros(calories);
      updateField('dailyCalorieTarget', calories);
      updateField('dailyProteinTarget', macros.protein);
      updateField('dailyCarbsTarget', macros.carbs);
      updateField('dailyFatsTarget', macros.fats);
    }
    
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error('Please log in to continue');
      router.push('/login');
      return;
    }

    const profile = await createOrUpdateProfile(user.id, {
      dietType: formData.dietType,
      nutritionGoal: formData.nutritionGoal,
      dailyCalorieTarget: formData.dailyCalorieTarget,
      dailyProteinTarget: formData.dailyProteinTarget,
      dailyCarbsTarget: formData.dailyCarbsTarget,
      dailyFatsTarget: formData.dailyFatsTarget,
      allergens: formData.allergens,
      foodDislikes: formData.foodDislikes,
      mealsPerDay: formData.mealsPerDay,
      includeSnacks: formData.includeSnacks,
      activityLevel: formData.activityLevel,
      heightCm: parseFloat(formData.heightCm),
      currentWeightKg: parseFloat(formData.currentWeightKg),
      targetWeightKg: formData.targetWeightKg ? parseFloat(formData.targetWeightKg) : undefined,
      age: parseInt(formData.age),
      gender: formData.gender,
    });

    if (profile) {
      router.push('/my-nutrition?welcome=true');
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.nutritionGoal && formData.dietType;
      case 2:
        return formData.age && formData.gender && formData.heightCm && 
               formData.currentWeightKg && formData.activityLevel;
      case 3:
        return true; // Optional step
      case 4:
        return formData.mealsPerDay > 0;
      case 5:
        return true;
      default:
        return false;
    }
  };

  const progress = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-white to-secondary/5 py-8 px-4">
      <div className="container mx-auto max-w-3xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Utensils className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Personalize Your Nutrition</h1>
          <p className="text-neutral-600">
            Answer a few questions to get a meal plan tailored just for you
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-neutral-600">Step {step} of {totalSteps}</span>
            <span className="text-sm font-medium text-primary">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Form Steps */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>
                  {step === 1 && "What are your goals?"}
                  {step === 2 && "Tell us about yourself"}
                  {step === 3 && "Any dietary restrictions?"}
                  {step === 4 && "Meal preferences"}
                  {step === 5 && "Your personalized plan"}
                </CardTitle>
                <CardDescription>
                  {step === 1 && "We'll customize your meal plan based on your goals"}
                  {step === 2 && "This helps us calculate your nutritional needs"}
                  {step === 3 && "We'll make sure your meals fit your needs"}
                  {step === 4 && "How many meals do you want per day?"}
                  {step === 5 && "Review your nutrition targets"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Step 1: Goals */}
                {step === 1 && (
                  <>
                    <div className="space-y-2">
                      <Label>What's your main nutrition goal?</Label>
                      <Select value={formData.nutritionGoal} onValueChange={(value) => updateField('nutritionGoal', value as NutritionGoal)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your goal" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NutritionGoal.WEIGHT_LOSS}>Weight Loss</SelectItem>
                          <SelectItem value={NutritionGoal.MUSCLE_GAIN}>Muscle Gain</SelectItem>
                          <SelectItem value={NutritionGoal.MAINTENANCE}>Maintenance</SelectItem>
                          <SelectItem value={NutritionGoal.ATHLETIC_PERFORMANCE}>Athletic Performance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>What diet type interests you?</Label>
                      <Select value={formData.dietType} onValueChange={(value) => updateField('dietType', value as DietType)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select diet type" />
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
                    </div>
                  </>
                )}

                {/* Step 2: Physical Stats */}
                {step === 2 && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Age</Label>
                        <Input
                          type="number"
                          placeholder="25"
                          value={formData.age}
                          onChange={(e) => updateField('age', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Gender</Label>
                        <Select value={formData.gender} onValueChange={(value) => updateField('gender', value as Gender)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={Gender.MALE}>Male</SelectItem>
                            <SelectItem value={Gender.FEMALE}>Female</SelectItem>
                            <SelectItem value={Gender.OTHER}>Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Height (cm)</Label>
                        <Input
                          type="number"
                          placeholder="170"
                          value={formData.heightCm}
                          onChange={(e) => updateField('heightCm', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Current Weight (kg)</Label>
                        <Input
                          type="number"
                          placeholder="70"
                          value={formData.currentWeightKg}
                          onChange={(e) => updateField('currentWeightKg', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Target Weight (kg) - Optional</Label>
                      <Input
                        type="number"
                        placeholder="65"
                        value={formData.targetWeightKg}
                        onChange={(e) => updateField('targetWeightKg', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Activity Level</Label>
                      <Select value={formData.activityLevel} onValueChange={(value) => updateField('activityLevel', value as ActivityLevel)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select activity level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={ActivityLevel.SEDENTARY}>Sedentary (little or no exercise)</SelectItem>
                          <SelectItem value={ActivityLevel.LIGHTLY_ACTIVE}>Lightly Active (1-3 days/week)</SelectItem>
                          <SelectItem value={ActivityLevel.MODERATELY_ACTIVE}>Moderately Active (3-5 days/week)</SelectItem>
                          <SelectItem value={ActivityLevel.VERY_ACTIVE}>Very Active (6-7 days/week)</SelectItem>
                          <SelectItem value={ActivityLevel.EXTREMELY_ACTIVE}>Extremely Active (athlete)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                {/* Step 3: Dietary Restrictions */}
                {step === 3 && (
                  <>
                    <div className="space-y-3">
                      <Label>Food Allergies</Label>
                      <div className="flex flex-wrap gap-2">
                        {commonAllergens.map((allergen) => (
                          <Badge
                            key={allergen}
                            variant={formData.allergens.includes(allergen) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => toggleArrayItem('allergens', allergen)}
                          >
                            {allergen}
                            {formData.allergens.includes(allergen) && <Check className="ml-1 h-3 w-3" />}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label>Foods You Dislike (Optional)</Label>
                      <div className="flex flex-wrap gap-2">
                        {commonDislikes.map((dislike) => (
                          <Badge
                            key={dislike}
                            variant={formData.foodDislikes.includes(dislike) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => toggleArrayItem('foodDislikes', dislike)}
                          >
                            {dislike}
                            {formData.foodDislikes.includes(dislike) && <Check className="ml-1 h-3 w-3" />}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Step 4: Meal Preferences */}
                {step === 4 && (
                  <>
                    <div className="space-y-2">
                      <Label>How many meals per day?</Label>
                      <Select 
                        value={formData.mealsPerDay.toString()} 
                        onValueChange={(value) => updateField('mealsPerDay', parseInt(value))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2">2 meals</SelectItem>
                          <SelectItem value="3">3 meals (recommended)</SelectItem>
                          <SelectItem value="4">4 meals</SelectItem>
                          <SelectItem value="5">5 meals</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="snacks"
                        checked={formData.includeSnacks}
                        onCheckedChange={(checked) => updateField('includeSnacks', checked)}
                      />
                      <label
                        htmlFor="snacks"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Include healthy snacks between meals
                      </label>
                    </div>
                  </>
                )}

                {/* Step 5: Summary */}
                {step === 5 && (
                  <div className="space-y-6">
                    <div className="bg-primary/5 rounded-lg p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">Your Daily Nutrition Targets</h3>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white rounded-lg p-4">
                          <div className="text-2xl font-bold text-primary">{formData.dailyCalorieTarget}</div>
                          <div className="text-sm text-neutral-600">Calories</div>
                        </div>
                        <div className="bg-white rounded-lg p-4">
                          <div className="text-2xl font-bold text-primary">{formData.dailyProteinTarget}g</div>
                          <div className="text-sm text-neutral-600">Protein</div>
                        </div>
                        <div className="bg-white rounded-lg p-4">
                          <div className="text-2xl font-bold text-primary">{formData.dailyCarbsTarget}g</div>
                          <div className="text-sm text-neutral-600">Carbs</div>
                        </div>
                        <div className="bg-white rounded-lg p-4">
                          <div className="text-2xl font-bold text-primary">{formData.dailyFatsTarget}g</div>
                          <div className="text-sm text-neutral-600">Fats</div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <Target className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <div className="font-medium">Your Goal</div>
                          <div className="text-sm text-neutral-600">
                            {formData.nutritionGoal.replace('_', ' ')} with {formData.dietType.replace('_', ' ')} diet
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Activity className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <div className="font-medium">Activity Level</div>
                          <div className="text-sm text-neutral-600">
                            {formData.activityLevel.replace('_', ' ')}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Utensils className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <div className="font-medium">Meal Schedule</div>
                          <div className="text-sm text-neutral-600">
                            {formData.mealsPerDay} meals per day
                            {formData.includeSnacks && ' + snacks'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {(formData.allergens.length > 0 || formData.foodDislikes.length > 0) && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                          <div>
                            <div className="font-medium text-yellow-900">Dietary Restrictions</div>
                            <div className="text-sm text-yellow-800">
                              We'll exclude: {[...formData.allergens, ...formData.foodDislikes].join(', ')}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 1 || isLoading}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          {step < totalSteps ? (
            <Button
              onClick={handleNext}
              disabled={!canProceed() || isLoading}
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!canProceed() || isLoading}
              className="min-w-[150px]"
            >
              {isLoading ? 'Creating...' : 'Complete Setup'}
              {!isLoading && <Check className="h-4 w-4 ml-2" />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}