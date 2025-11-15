'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'react-toastify';
import { authService } from '@/services/authService';
import { User, Dumbbell, Salad } from 'lucide-react';

export default function SelectRolePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!email) {
      toast.error('Email not found');
      router.push('/login');
    }
  }, [email, router]);

  const handleRoleSelection = async (role: 'CLIENT' | 'TRAINER' | 'NUTRITIONIST') => {
    if (!email) return;

    setIsLoading(true);

    try {
      if (role === 'CLIENT') {
        // For TRAINEE: select role, get JWT, redirect to profile setup
        const response = await authService.selectRole(email, role);
        localStorage.setItem('token', response.token);
        toast.success('Welcome! Please complete your profile.');
        router.push('/profile-setup');
      } else {
        // For TRAINER/NUTRITIONIST: select role, get JWT, redirect to authority request
        const response = await authService.selectRole(email, role);
        localStorage.setItem('token', response.token);
        toast.success('Please submit your authority request.');
        router.push(`/request-authority?role=${role}`);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to select role');
    } finally {
      setIsLoading(false);
    }
  };

  const roles = [
    {
      id: 'CLIENT',
      title: 'Trainee',
      description: 'I want to join fitness programs and track my progress',
      icon: User,
      color: 'bg-blue-100 text-blue-600',
      hoverColor: 'hover:bg-blue-50',
    },
    {
      id: 'TRAINER',
      title: 'Trainer',
      description: 'I want to create workout programs and train clients',
      icon: Dumbbell,
      color: 'bg-pink-100 text-pink-600',
      hoverColor: 'hover:bg-pink-50',
    },
    {
      id: 'NUTRITIONIST',
      title: 'Nutritionist',
      description: 'I want to create meal plans and guide clients',
      icon: Salad,
      color: 'bg-green-100 text-green-600',
      hoverColor: 'hover:bg-green-50',
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Choose Your Role</h1>
          <p className="text-neutral-600">Select how you want to use SheShape</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Card
                key={role.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${role.hoverColor}`}
                onClick={() => !isLoading && handleRoleSelection(role.id as any)}
              >
                <CardHeader>
                  <div className={`w-16 h-16 rounded-full ${role.color} flex items-center justify-center mb-4 mx-auto`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <CardTitle className="text-center">{role.title}</CardTitle>
                  <CardDescription className="text-center">{role.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    className="w-full bg-pink-600 hover:bg-pink-700"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Processing...' : `Select ${role.title}`}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}