'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Upload } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { aboutService, AboutSettings } from '@/services/aboutService';

export default function AdminAboutPage() {
  const [settings, setSettings] = useState<AboutSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<AboutSettings>();

  useEffect(() => {
    fetchAboutSettings();
  }, []);

  const fetchAboutSettings = async () => {
    try {
      const data = await aboutService.getAboutSettings();
      setSettings(data);
      
      // Set all form values
      Object.keys(data).forEach((key) => {
        setValue(key as keyof AboutSettings, data[key as keyof AboutSettings]);
      });
    } catch (error) {
      console.error('Failed to fetch about settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (formData: AboutSettings) => {
    setIsSaving(true);
    try {
      // CRITICAL: Merge form data with current settings to preserve image fields
      const dataToSend = {
        ...formData,
        heroImageUrl: settings?.heroImageUrl,
        heroImageKey: settings?.heroImageKey,
        storyImageUrl: settings?.storyImageUrl,
        storyImageKey: settings?.storyImageKey,
        teamSectionTitle: formData.teamSectionTitle || formData.teamTitle,
        story: formData.story || ''
      };

      const updated = await aboutService.updateAboutSettings(dataToSend);
      setSettings(updated);
      toast.success('About settings updated successfully');
    } catch (error: any) {
      console.error('Failed to update settings:', error);
      toast.error(error.message || 'Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should not exceed 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const imageUrl = await aboutService.updateHeroImage(file);
      setValue('heroImageUrl', imageUrl);
      setSettings(prev => prev ? { ...prev, heroImageUrl: imageUrl } : null);
      toast.success('Hero image uploaded successfully');
    } catch (error: any) {
      console.error('Failed to upload hero image:', error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleStoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should not exceed 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const imageUrl = await aboutService.updateStoryImage(file);
      setValue('storyImageUrl', imageUrl);
      setSettings(prev => prev ? { ...prev, storyImageUrl: imageUrl } : null);
      toast.success('Story image uploaded successfully');
    } catch (error: any) {
      console.error('Failed to upload story image:', error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">About Page Settings</h1>
        <p className="text-neutral-600 mt-2">
          Manage all content displayed on the About page
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Main Title */}
        <Card>
          <CardHeader>
            <CardTitle>Main Title</CardTitle>
            <CardDescription>The main page title</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                {...register('title')}
                placeholder="About SheShape"
              />
            </div>
          </CardContent>
        </Card>

        {/* Hero Section */}
        <Card>
          <CardHeader>
            <CardTitle>Hero Section</CardTitle>
            <CardDescription>The main banner at the top of the About page</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="heroTitle">Hero Title *</Label>
              <Input
                id="heroTitle"
                {...register('heroTitle', { required: 'Title is required' })}
                placeholder="Welcome to SheShape"
              />
              {errors.heroTitle && <p className="text-sm text-red-500">{errors.heroTitle.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="heroDescription">Hero Description *</Label>
              <Textarea
                id="heroDescription"
                {...register('heroDescription', { required: 'Description is required' })}
                placeholder="Empowering women through fitness..."
                rows={4}
              />
              {errors.heroDescription && <p className="text-sm text-red-500">{errors.heroDescription.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="heroButtonText">Button Text</Label>
                <Input
                  id="heroButtonText"
                  {...register('heroButtonText')}
                  placeholder="Get Started"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="heroButtonLink">Button Link</Label>
                <Input
                  id="heroButtonLink"
                  {...register('heroButtonLink')}
                  placeholder="/programs"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Hero Image</Label>
              {settings?.heroImageUrl && (
                <div className="relative aspect-video w-full max-w-md rounded-lg overflow-hidden mb-2">
                  <Image
                    src={settings.heroImageUrl}
                    alt="Hero"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <Input
                type="file"
                accept="image/*"
                onChange={handleHeroImageUpload}
                disabled={isUploading}
              />
            </div>
          </CardContent>
        </Card>

        {/* Mission & Vision */}
        <Card>
          <CardHeader>
            <CardTitle>Mission & Vision</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mission">Mission</Label>
              <Textarea
                id="mission"
                {...register('mission')}
                placeholder="Our mission..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vision">Vision</Label>
              <Textarea
                id="vision"
                {...register('vision')}
                placeholder="Our vision..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Story Section */}
        <Card>
          <CardHeader>
            <CardTitle>Our Story Section</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="storyTitle">Story Title</Label>
              <Input
                id="storyTitle"
                {...register('storyTitle')}
                placeholder="Our Story"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="story">Story (Full Text)</Label>
              <Textarea
                id="story"
                {...register('story')}
                placeholder="The complete story..."
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storyParagraph1">Story Paragraph 1</Label>
              <Textarea
                id="storyParagraph1"
                {...register('storyParagraph1')}
                placeholder="First paragraph..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storyParagraph2">Story Paragraph 2</Label>
              <Textarea
                id="storyParagraph2"
                {...register('storyParagraph2')}
                placeholder="Second paragraph..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storyParagraph3">Story Paragraph 3</Label>
              <Textarea
                id="storyParagraph3"
                {...register('storyParagraph3')}
                placeholder="Third paragraph..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Story Image</Label>
              {settings?.storyImageUrl && (
                <div className="relative aspect-video w-full max-w-md rounded-lg overflow-hidden mb-2">
                  <Image
                    src={settings.storyImageUrl}
                    alt="Story"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <Input
                type="file"
                accept="image/*"
                onChange={handleStoryImageUpload}
                disabled={isUploading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storyBadgeTitle">Badge Title</Label>
                <Input
                  id="storyBadgeTitle"
                  {...register('storyBadgeTitle')}
                  placeholder="Since 2020"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storyBadgeSubtitle">Badge Subtitle</Label>
                <Input
                  id="storyBadgeSubtitle"
                  {...register('storyBadgeSubtitle')}
                  placeholder="Empowering Women"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Values Section */}
        <Card>
          <CardHeader>
            <CardTitle>Our Values</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="valuesTitle">Values Title</Label>
              <Input
                id="valuesTitle"
                {...register('valuesTitle')}
                placeholder="Our Values"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="valuesDescription">Values Description</Label>
              <Textarea
                id="valuesDescription"
                {...register('valuesDescription')}
                placeholder="We believe in..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Team Section */}
        <Card>
          <CardHeader>
            <CardTitle>Team Section</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="teamTitle">Team Title</Label>
              <Input
                id="teamTitle"
                {...register('teamTitle')}
                placeholder="Meet Our Team"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="teamSectionTitle">Team Section Title</Label>
              <Input
                id="teamSectionTitle"
                {...register('teamSectionTitle')}
                placeholder="The People Behind SheShape"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="teamDescription">Team Description</Label>
              <Textarea
                id="teamDescription"
                {...register('teamDescription')}
                placeholder="Our team consists of..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card>
          <CardHeader>
            <CardTitle>Call to Action</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ctaTitle">CTA Title</Label>
              <Input
                id="ctaTitle"
                {...register('ctaTitle')}
                placeholder="Ready to Start?"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ctaDescription">CTA Description</Label>
              <Textarea
                id="ctaDescription"
                {...register('ctaDescription')}
                placeholder="Join us today..."
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ctaButton1Text">Button 1 Text</Label>
                <Input
                  id="ctaButton1Text"
                  {...register('ctaButton1Text')}
                  placeholder="Get Started"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ctaButton1Link">Button 1 Link</Label>
                <Input
                  id="ctaButton1Link"
                  {...register('ctaButton1Link')}
                  placeholder="/programs"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ctaButton2Text">Button 2 Text</Label>
                <Input
                  id="ctaButton2Text"
                  {...register('ctaButton2Text')}
                  placeholder="Contact Us"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ctaButton2Link">Button 2 Link</Label>
                <Input
                  id="ctaButton2Link"
                  {...register('ctaButton2Link')}
                  placeholder="/contact"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSaving || isUploading}>
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}