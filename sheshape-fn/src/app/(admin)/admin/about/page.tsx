'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Upload, Save } from 'lucide-react';
import { aboutService, AboutSettings } from '@/services/aboutService';
import { toast } from 'react-toastify';
import Image from 'next/image';
import { useForm } from 'react-hook-form';

export default function AboutSettingsPage() {
  const [settings, setSettings] = useState<AboutSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<AboutSettings>();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await aboutService.getAboutSettings();
      setSettings(data);
      reset(data);
    } catch (error) {
      console.error('Failed to fetch about settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: AboutSettings) => {
    setIsSaving(true);
    try {
      const updated = await aboutService.updateAboutSettings(data);
      setSettings(updated);
      toast.success('About settings updated successfully');
    } catch (error) {
      console.error('Failed to update about settings:', error);
      toast.error('Failed to update settings');
    } finally {
      setIsSaving(false);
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
                placeholder="Our Mission"
              />
              {errors.heroTitle && (
                <p className="text-red-500 text-sm">{errors.heroTitle.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="heroDescription">Hero Description *</Label>
              <Textarea
                id="heroDescription"
                {...register('heroDescription', { required: 'Description is required' })}
                placeholder="Tell your mission..."
                rows={4}
              />
              {errors.heroDescription && (
                <p className="text-red-500 text-sm">{errors.heroDescription.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="heroButtonText">Button Text</Label>
                <Input
                  id="heroButtonText"
                  {...register('heroButtonText')}
                  placeholder="Discover Our Programs"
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
          </CardContent>
        </Card>

        {/* Mission & Vision Section */}
        <Card>
          <CardHeader>
            <CardTitle>Mission & Vision</CardTitle>
            <CardDescription>Your company mission and vision statements</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mission">Mission Statement</Label>
              <Textarea
                id="mission"
                {...register('mission')}
                placeholder="Empowering women to achieve their fitness goals..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vision">Vision Statement</Label>
              <Textarea
                id="vision"
                {...register('vision')}
                placeholder="To create a world where every woman..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Story Section */}
        <Card>
          <CardHeader>
            <CardTitle>Our Story Section</CardTitle>
            <CardDescription>Tell your company&apos;s story</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {settings?.storyImageUrl && (
              <div className="mb-4 relative w-full h-64">
                <Image
                  src={settings.storyImageUrl}
                  alt="Story"
                  fill
                  className="object-cover rounded-lg"
                />
              </div>
            )}
            
            <div className="flex items-center gap-4 mb-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleStoryImageUpload}
                className="hidden"
                id="story-upload"
                disabled={isUploading}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById('story-upload')?.click()}
                disabled={isUploading}
              >
                <Upload className="h-4 w-4 mr-2" />
                {isUploading ? 'Uploading...' : 'Upload Story Image'}
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="storyTitle">Story Title</Label>
              <Input
                id="storyTitle"
                {...register('storyTitle')}
                placeholder="Our Story"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storyParagraph1">Story Paragraph 1</Label>
              <Textarea
                id="storyParagraph1"
                {...register('storyParagraph1')}
                placeholder="First paragraph of your story..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storyParagraph2">Story Paragraph 2</Label>
              <Textarea
                id="storyParagraph2"
                {...register('storyParagraph2')}
                placeholder="Second paragraph of your story..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storyParagraph3">Story Paragraph 3</Label>
              <Textarea
                id="storyParagraph3"
                {...register('storyParagraph3')}
                placeholder="Third paragraph of your story..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storyBadgeTitle">Badge Title</Label>
                <Input
                  id="storyBadgeTitle"
                  {...register('storyBadgeTitle')}
                  placeholder="5+"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="storyBadgeSubtitle">Badge Subtitle</Label>
                <Input
                  id="storyBadgeSubtitle"
                  {...register('storyBadgeSubtitle')}
                  placeholder="Years of Excellence"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Values Section */}
        <Card>
          <CardHeader>
            <CardTitle>Values Section</CardTitle>
            <CardDescription>Showcase your company values</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="valuesTitle">Values Title</Label>
              <Input
                id="valuesTitle"
                {...register('valuesTitle')}
                placeholder="Our Core Values"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="valuesDescription">Values Description</Label>
              <Textarea
                id="valuesDescription"
                {...register('valuesDescription')}
                placeholder="We are guided by principles that..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Team Section */}
        <Card>
          <CardHeader>
            <CardTitle>Team Section</CardTitle>
            <CardDescription>Introduce your team</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="teamTitle">Team Title</Label>
              <Input
                id="teamTitle"
                {...register('teamTitle')}
                placeholder="Meet Our Expert Team"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="teamDescription">Team Description</Label>
              <Textarea
                id="teamDescription"
                {...register('teamDescription')}
                placeholder="Our diverse team of certified professionals..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card>
          <CardHeader>
            <CardTitle>Call to Action Section</CardTitle>
            <CardDescription>Final call to action at the bottom</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ctaTitle">CTA Title</Label>
              <Input
                id="ctaTitle"
                {...register('ctaTitle')}
                placeholder="Ready to Transform Your Life?"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ctaDescription">CTA Description</Label>
              <Textarea
                id="ctaDescription"
                {...register('ctaDescription')}
                placeholder="Join thousands of women..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ctaButton1Text">Button 1 Text</Label>
                <Input
                  id="ctaButton1Text"
                  {...register('ctaButton1Text')}
                  placeholder="Browse Programs"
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
          <Button type="submit" size="lg" disabled={isSaving}>
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save All Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}