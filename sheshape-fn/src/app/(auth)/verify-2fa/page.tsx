'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'react-toastify';
import { twoFactorService } from '@/services/twoFactorService';
import { Shield, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function Verify2FAPage() {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');

  useEffect(() => {
    if (!email) {
      toast.error('Email not found');
      router.push('/login');
    }
  }, [email, router]);

  const handleVerify = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (!email) return;

  if (code.length !== 6) {
    toast.error('Please enter a 6-digit code');
    return;
  }

  setIsLoading(true);

  try {
    const result = await twoFactorService.verifyCode(email, code);
    
    if (result.verified && result.user && result.token) {
      // Store JWT token in localStorage
      localStorage.setItem('token', result.token);
      
      toast.success('Verification successful!');
      
      const user = result.user;
      
      // PRIORITY 1: Existing users with role + completed profile → Dashboard
      if (user.role && user.profileCompleted) {
        switch (user.role) {
          case 'ADMIN':
            router.push('/admin');
            return;
          case 'TRAINER':
            router.push('/trainer/dashboard');
            return;
          case 'NUTRITIONIST':
            router.push('/nutritionist/dashboard');
            return;
          case 'CLIENT':
            router.push('/dashboard');
            return;
          default:
            router.push('/dashboard');
            return;
        }
      }

      // PRIORITY 2: Role assigned but profile NOT completed → Profile setup
      if (user.role && !user.profileCompleted) {
        // Check if pending authority approval
        if ((user.role === 'TRAINER' || user.role === 'NUTRITIONIST') && user.authorityRequestSubmitted) {
          toast.info('Your authority request is pending admin approval. You will be notified once approved.');
          localStorage.removeItem('token');
          router.push('/login');
          return;
        }
        
        // Otherwise go to profile setup
        router.push('/profile-setup');
        return;
      }

      // PRIORITY 3: Brand new CLIENT (no role assigned yet, no profile) → Role selection
      if (user.role === 'CLIENT' && !user.profileCompleted && !user.authorityRequestSubmitted) {
        router.push(`/select-role?email=${email}`);
        return;
      }

      // PRIORITY 4: Selected TRAINER/NUTRITIONIST but no authority request yet
      if ((user.role === 'TRAINER' || user.role === 'NUTRITIONIST') && !user.authorityRequestSubmitted) {
        router.push(`/request-authority?role=${user.role}`);
        return;
      }

      // Fallback
      router.push('/dashboard');
    } else {
      toast.error('Invalid verification code');
    }
  } catch (error: any) {
    console.error('Verification failed:', error);
    toast.error(error.response?.data?.message || 'Verification failed');
  } finally {
    setIsLoading(false);
  }
};
  const handleResendCode = async () => {
    if (!email) return;

    setIsResending(true);

    try {
      await twoFactorService.sendCode(email);
      toast.success('New code sent to your email');
    } catch (error: any) {
      console.error('Resend failed:', error);
      toast.error('Failed to resend code');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
            <Shield className="h-6 w-6 text-pink-600" />
          </div>
          <CardTitle className="text-2xl">Verify Your Email</CardTitle>
          <CardDescription>
            We've sent a 6-digit code to <strong>{email}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerify} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Verification Code</Label>
              <Input
                id="code"
                type="text"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                className="text-center text-2xl tracking-widest"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-pink-600 hover:bg-pink-700"
              disabled={isLoading || code.length !== 6}
            >
              {isLoading ? 'Verifying...' : 'Verify Code'}
            </Button>

            <div className="text-center space-y-2">
              <Button
                type="button"
                variant="ghost"
                onClick={handleResendCode}
                disabled={isResending}
                className="text-sm"
              >
                {isResending ? 'Sending...' : "Didn't receive the code? Resend"}
              </Button>
            </div>

            <div className="text-center">
              <Link href="/login" className="inline-flex items-center text-sm text-neutral-600 hover:text-pink-600">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to login
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}