'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { profileService } from '@/services/profileService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { Loader2, Camera, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProfileSettingsPage() {
  const router = useRouter();
  const { user, updateProfile, uploadProfileImage } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    dateOfBirth: '',
    gender: '',
    heightCm: '',
    currentWeightKg: '',
    targetWeightKg: '',
    fitnessLevel: '',
    primaryGoal: '',
    workoutFrequency: '',
    timezone: '',
    language: 'en',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profileResponse = await profileService.getUserProfile();
        setProfileData({
          firstName: profileResponse.firstName || '',
          lastName: profileResponse.lastName || '',
          phoneNumber: profileResponse.phoneNumber || '',
          dateOfBirth: profileResponse.dateOfBirth || '',
          gender: profileResponse.gender || '',
          heightCm: profileResponse.heightCm?.toString() || '',
          currentWeightKg: profileResponse.currentWeightKg?.toString() || '',
          targetWeightKg: profileResponse.targetWeightKg?.toString() || '',
          fitnessLevel: profileResponse.fitnessLevel || '',
          primaryGoal: profileResponse.primaryGoal || '',
          workoutFrequency: profileResponse.workoutFrequency?.toString() || '',
          timezone: profileResponse.timezone || '',
          language: profileResponse.language || 'en',
        });
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast.error('Failed to load profile data');
      } finally {
        setDataLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (field: string, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setImageUploading(true);
    try {
      await uploadProfileImage(file);
      toast.success('Profile image updated');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setImageUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await updateProfile({
        firstName: profileData.firstName || undefined,
        lastName: profileData.lastName || undefined,
        phoneNumber: profileData.phoneNumber || undefined,
        dateOfBirth: profileData.dateOfBirth || undefined,
        gender: profileData.gender as any || undefined,
        heightCm: profileData.heightCm ? Number(profileData.heightCm) : undefined,
        currentWeightKg: profileData.currentWeightKg ? Number(profileData.currentWeightKg) : undefined,
        targetWeightKg: profileData.targetWeightKg ? Number(profileData.targetWeightKg) : undefined,
        fitnessLevel: profileData.fitnessLevel as any || undefined,
        primaryGoal: profileData.primaryGoal as any || undefined,
        workoutFrequency: profileData.workoutFrequency ? Number(profileData.workoutFrequency) : undefined,
        timezone: profileData.timezone || undefined,
        language: profileData.language || undefined,
      });
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const displayName = user?.profile?.firstName && user?.profile?.lastName 
    ? `${user.profile.firstName} ${user.profile.lastName}` 
    : user?.username || 'User';

  if (dataLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto p-6">
      <Button variant="ghost" className="mb-6" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4 mr-2" /> Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center mb-6">
            <div className="relative">
              <Avatar className="h-32 w-32">
                <AvatarImage src={user?.profile?.profilePictureUrl} alt={displayName} />
                <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
              </Avatar>
              <label htmlFor="profile-image" className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full p-2 cursor-pointer hover:bg-primary/90">
                {imageUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
              </label>
              <input id="profile-image" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={imageUploading} />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>First Name</Label>
                <Input value={profileData.firstName} onChange={(e) => handleChange('firstName', e.target.value)} />
              </div>
              <div>
                <Label>Last Name</Label>
                <Input value={profileData.lastName} onChange={(e) => handleChange('lastName', e.target.value)} />
              </div>
              <div>
                <Label>Phone Number</Label>
                <Input value={profileData.phoneNumber} onChange={(e) => handleChange('phoneNumber', e.target.value)} />
              </div>
              <div>
                <Label>Date of Birth</Label>
                <Input type="date" value={profileData.dateOfBirth} onChange={(e) => handleChange('dateOfBirth', e.target.value)} />
              </div>
              <div>
                <Label>Gender</Label>
                <Select value={profileData.gender} onValueChange={(value) => handleChange('gender', value)}>
                  <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                    <SelectItem value="PREFER_NOT_TO_SAY">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Height (cm)</Label>
                <Input type="number" value={profileData.heightCm} onChange={(e) => handleChange('heightCm', e.target.value)} />
              </div>
              <div>
                <Label>Current Weight (kg)</Label>
                <Input type="number" value={profileData.currentWeightKg} onChange={(e) => handleChange('currentWeightKg', e.target.value)} />
              </div>
              <div>
                <Label>Target Weight (kg)</Label>
                <Input type="number" value={profileData.targetWeightKg} onChange={(e) => handleChange('targetWeightKg', e.target.value)} />
              </div>
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Updating...</> : 'Update Profile'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}