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
      
      if (result.verified && result.user) {
        toast.success('Verification successful!');
        
        const user = result.user;
        
        // Check if user needs to select a role (new signup flow)
        // New users will have CLIENT role and not have profile completed or authority request
        if (user.role === 'CLIENT' && !user.profileCompleted) {
          // Check if this is first login after signup - redirect to role selection
          router.push(`/select-role?email=${email}`);
        } else {
          // User has already selected role, redirect to appropriate dashboard
          switch (user.role) {
            case 'ADMIN':
              router.push('/admin');
              break;
            case 'TRAINER':
              if (user.profileCompleted) {
                router.push('/trainer/dashboard');
              } else {
                router.push('/profile-setup');
              }
              break;
            case 'NUTRITIONIST':
              if (user.profileCompleted) {
                router.push('/nutritionist/dashboard');
              } else {
                router.push('/profile-setup');
              }
              break;
            case 'CLIENT':
              if (user.profileCompleted) {
                router.push('/dashboard');
              } else {
                router.push('/profile-setup');
              }
              break;
            default:
              router.push('/login');
          }
        }
      } else {
        toast.error(result.message || 'Invalid code');
      }
    } catch (error: any) {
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
      toast.success('Verification code resent to your email');
      setCode('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to resend code');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center">
              <Shield className="h-6 w-6 text-pink-600" />
            </div>
          </div>
          <CardTitle className="text-2xl text-center">Two-Factor Authentication</CardTitle>
          <CardDescription className="text-center">
            Enter the 6-digit code sent to {email}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerify} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Verification Code</Label>
              <Input
                id="code"
                type="text"
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                className="text-center text-2xl tracking-widest"
                required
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