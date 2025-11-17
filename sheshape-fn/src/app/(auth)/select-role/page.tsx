'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'react-toastify';
import { authService } from '@/services/authService';
import { api } from '@/lib/api';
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
        // CLIENT: Assign role, redirect to profile setup
        const response = await authService.selectRole(email, role);
        
        // CRITICAL: Set token in BOTH localStorage AND axios headers immediately
        localStorage.setItem('token', response.token);
        api.defaults.headers.common['Authorization'] = `Bearer ${response.token}`;
        
        toast.success('Please Login again to complete your profile');
        
        // Add small delay to ensure token is set before redirect
        setTimeout(() => {
          router.push('/profile-setup');
        }, 100);
      } else {
        // TRAINER/NUTRITIONIST: Redirect to authority request page WITH ROLE PARAMETER
        const response = await authService.selectRole(email, role);
        
        // CRITICAL: Set token in BOTH localStorage AND axios headers immediately
        localStorage.setItem('token', response.token);
        api.defaults.headers.common['Authorization'] = `Bearer ${response.token}`;
        
        toast.success('Please submit your authority request.');
        
        // Add small delay to ensure token is set before redirect
        setTimeout(() => {
          router.push(`/request-authority?role=${role}`);
        }, 100);
      }
    } catch (error) {
      console.error('Role selection failed:', error);
      toast.error('Failed to select role. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Choose Your Role</CardTitle>
          <CardDescription className="text-lg">
            Select how you&apos;d like to use SheShape
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Client Role */}
            <div
              className="border-2 border-neutral-200 rounded-lg p-6 hover:border-primary-500 hover:shadow-lg transition-all cursor-pointer"
              onClick={() => handleRoleSelection('CLIENT')}
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold">I&apos;m a Client</h3>
                <p className="text-neutral-600 text-sm">
                  Start your fitness journey with personalized training and nutrition plans
                </p>
                <Button
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRoleSelection('CLIENT');
                  }}
                  disabled={isLoading}
                >
                  Select Client
                </Button>
              </div>
            </div>

            {/* Trainer Role */}
            <div
              className="border-2 border-neutral-200 rounded-lg p-6 hover:border-primary-500 hover:shadow-lg transition-all cursor-pointer"
              onClick={() => handleRoleSelection('TRAINER')}
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center">
                  <Dumbbell className="w-8 h-8 text-secondary-600" />
                </div>
                <h3 className="text-xl font-semibold">I&apos;m a Trainer</h3>
                <p className="text-neutral-600 text-sm">
                  Help clients achieve their fitness goals with expert training programs
                </p>
                <Button
                  className="w-full"
                  variant="secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRoleSelection('TRAINER');
                  }}
                  disabled={isLoading}
                >
                  Select Trainer
                </Button>
              </div>
            </div>

            {/* Nutritionist Role */}
            <div
              className="border-2 border-neutral-200 rounded-lg p-6 hover:border-primary-500 hover:shadow-lg transition-all cursor-pointer"
              onClick={() => handleRoleSelection('NUTRITIONIST')}
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <Salad className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold">I&apos;m a Nutritionist</h3>
                <p className="text-neutral-600 text-sm">
                  Guide clients to better health with customized nutrition plans
                </p>
                <Button
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRoleSelection('NUTRITIONIST');
                  }}
                  disabled={isLoading}
                >
                  Select Nutritionist
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}