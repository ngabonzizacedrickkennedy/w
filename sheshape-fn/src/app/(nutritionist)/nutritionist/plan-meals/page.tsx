'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { nutritionistService } from '@/services/nutritionistService';
import { mealService, Meal } from '@/services/mealService';
import { UserNutritionPlan } from '@/services/nutritionService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search,
  Calendar as CalendarIcon,
  User,
  CheckCircle2,
  CalendarPlus,
  Utensils,
  ChefHat
} from 'lucide-react';
import { toast } from 'react-toastify';
import { getInitials, formatDate } from '@/lib/utils';

export default function PlanMealsPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<UserNutritionPlan[]>([]);
  const [filteredClients, setFilteredClients] = useState<UserNutritionPlan[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<UserNutritionPlan | null>(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedMealType, setSelectedMealType] = useState<string>('');
  const [selectedMeal, setSelectedMeal] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      fetchClients();
      fetchMeals();
    }
  }, [user]);

  useEffect(() => {
    filterClients();
  }, [clients, searchQuery]);

  const fetchClients = async () => {
    setIsLoading(true);
    try {
      const clientsData = await nutritionistService.getMyClients(user!.id);
      const activeClients = clientsData.filter(c => c.status === 'ACTIVE');
      setClients(activeClients);
      setFilteredClients(activeClients);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMeals = async () => {
    try {
      const mealsData = await mealService.getMealsByNutritionist(user!.id);
      setMeals(mealsData);
    } catch (error) {
      console.error('Failed to fetch meals:', error);
    }
  };

  const filterClients = () => {
    if (!searchQuery) {
      setFilteredClients(clients);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = clients.filter(
      (client) =>
        client.user.username.toLowerCase().includes(query) ||
        client.user.email.toLowerCase().includes(query) ||
        client.user.profile?.firstName?.toLowerCase().includes(query) ||
        client.user.profile?.lastName?.toLowerCase().includes(query)
    );
    setFilteredClients(filtered);
  };

  const handleAssignMeal = async () => {
    if (!selectedClient || !selectedMeal || !selectedMealType) {
      toast.error('Please select a meal and meal type');
      return;
    }

    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      await nutritionistService.assignMealToClient(
        selectedClient.userId,
        selectedMeal,
        dateStr,
        selectedClient.planId
      );
      toast.success('Meal assigned successfully!');
      setShowAssignDialog(false);
      setSelectedMeal(null);
      setSelectedMealType('');
    } catch (error) {
      console.error('Failed to assign meal:', error);
      toast.error('Failed to assign meal');
    }
  };

  const getDaysArray = (client: UserNutritionPlan) => {
    const days = [];
    const purchaseDate = new Date(client.purchaseDate);
    for (let i = 0; i < client.plan.durationDays; i++) {
      const date = new Date(purchaseDate);
      date.setDate(date.getDate() + i);
      days.push(date);
    }
    return days;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <ChefHat className="h-24 w-24 text-neutral-300 mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Active Clients</h2>
        <p className="text-neutral-600 max-w-md">
          You don't have any active clients enrolled in your nutrition plans yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <CalendarPlus className="h-8 w-8 text-primary" />
          Plan Client Meals
        </h1>
        <p className="text-neutral-600 mt-1">
          Assign meals to your clients for their nutrition plans
        </p>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <Input
            placeholder="Search clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.map((client) => (
          <Card key={client.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={client.user.profile?.profileImage} />
                  <AvatarFallback>
                    {getInitials(
                      client.user.profile?.firstName,
                      client.user.profile?.lastName
                    )}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-lg">
                    {client.user.profile?.firstName} {client.user.profile?.lastName}
                  </CardTitle>
                  <p className="text-sm text-neutral-500">@{client.user.username}</p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Plan Info */}
              <div>
                <p className="text-sm font-semibold text-neutral-700">
                  {client.plan.title}
                </p>
                <p className="text-xs text-neutral-500">
                  {client.plan.durationDays} days plan
                </p>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-neutral-500">Started</p>
                  <p className="font-semibold">{formatDate(client.purchaseDate)}</p>
                </div>
                <div>
                  <p className="text-neutral-500">Expires</p>
                  <p className="font-semibold">{formatDate(client.expiryDate)}</p>
                </div>
              </div>

              {/* Action */}
              <Button
                onClick={() => {
                  setSelectedClient(client);
                  setShowAssignDialog(true);
                }}
                className="w-full"
              >
                <CalendarPlus className="h-4 w-4 mr-2" />
                Assign Meals
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Assign Meal Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Assign Meals to {selectedClient?.user.profile?.firstName}
            </DialogTitle>
            <DialogDescription>
              Select a date and meal to assign from your meal library
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Date Selection */}
            <div>
              <label className="text-sm font-semibold mb-2 block">
                Select Date (Day of Plan)
              </label>
              <div className="grid grid-cols-7 gap-2">
                {selectedClient &&
                  getDaysArray(selectedClient).map((date, index) => {
                    const isSelected =
                      selectedDate.toDateString() === date.toDateString();
                    const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));
                    
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedDate(date)}
                        disabled={isPast}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          isSelected
                            ? 'border-primary bg-primary/10'
                            : isPast
                            ? 'border-neutral-200 bg-neutral-50 opacity-50 cursor-not-allowed'
                            : 'border-neutral-200 hover:border-primary/50'
                        }`}
                      >
                        <div className="text-xs text-neutral-500">Day {index + 1}</div>
                        <div className="text-sm font-semibold">
                          {date.getDate()}/{date.getMonth() + 1}
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Meal Type Selection */}
            <div>
              <label className="text-sm font-semibold mb-2 block">Meal Type</label>
              <Select value={selectedMealType} onValueChange={setSelectedMealType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select meal type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BREAKFAST">Breakfast</SelectItem>
                  <SelectItem value="LUNCH">Lunch</SelectItem>
                  <SelectItem value="DINNER">Dinner</SelectItem>
                  <SelectItem value="SNACK">Snack</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Meal Selection */}
            {selectedMealType && (
              <div>
                <label className="text-sm font-semibold mb-2 block">
                  Select Meal from Library
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {meals
                    .filter((m) => m.mealType === selectedMealType)
                    .map((meal) => (
                      <button
                        key={meal.id}
                        onClick={() => setSelectedMeal(meal.id)}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          selectedMeal === meal.id
                            ? 'border-primary bg-primary/10'
                            : 'border-neutral-200 hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold">{meal.name}</h3>
                          {selectedMeal === meal.id && (
                            <CheckCircle2 className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-neutral-600">
                          <div>🔥 {meal.calories} cal</div>
                          <div>🥩 {meal.protein}g protein</div>
                        </div>
                        <Badge variant="outline" className="mt-2">
                          {meal.dietType}
                        </Badge>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAssignDialog(false);
                  setSelectedMeal(null);
                  setSelectedMealType('');
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssignMeal}
                disabled={!selectedMeal || !selectedMealType}
                className="flex-1"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Assign Meal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}