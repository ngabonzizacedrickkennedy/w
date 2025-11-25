'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'react-toastify';
import { Upload, Save, CheckCircle } from 'lucide-react';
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
      // Merge form data with current settings to preserve image fields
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
      
      // Show success message
      toast.success('About settings updated successfully!');
    } catch (error: any) {
      console.error('Failed to update settings:', error);
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to update settings';
      toast.error(errorMessage);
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

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10MB');
      return;
    }

    setIsUploading(true);
    try {
      const imageUrl = await aboutService.updateHeroImage(file);
      setSettings(prev => prev ? { ...prev, heroImageUrl: imageUrl } : null);
      setValue('heroImageUrl', imageUrl);
      toast.success('Hero image uploaded successfully!');
    } catch (error: any) {
      console.error('Failed to upload hero image:', error);
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to upload image';
      toast.error(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const handleStoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10MB');
      return;
    }

    setIsUploading(true);
    try {
      const imageUrl = await aboutService.updateStoryImage(file);
      setSettings(prev => prev ? { ...prev, storyImageUrl: imageUrl } : null);
      setValue('storyImageUrl', imageUrl);
      toast.success('Story image uploaded successfully!');
    } catch (error: any) {
      console.error('Failed to upload story image:', error);
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to upload image';
      toast.error(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">About Page Settings</h1>
        <p className="text-neutral-600 mt-2">
          Manage the content displayed on your About page
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Hero Section */}
        <Card>
          <CardHeader>
            <CardTitle>Hero Section</CardTitle>
            <CardDescription>Main banner at the top of the About page</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="heroTitle">Hero Title</Label>
              <Input
                id="heroTitle"
                {...register('heroTitle', { required: true })}
                placeholder="About SheShape"
              />
            </div>

            <div>
              <Label htmlFor="heroDescription">Hero Description</Label>
              <Textarea
                id="heroDescription"
                {...register('heroDescription', { required: true })}
                placeholder="We are dedicated to empowering women through fitness..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="heroButtonText">Button Text</Label>
                <Input
                  id="heroButtonText"
                  {...register('heroButtonText')}
                  placeholder="Get Started"
                />
              </div>
              <div>
                <Label htmlFor="heroButtonLink">Button Link</Label>
                <Input
                  id="heroButtonLink"
                  {...register('heroButtonLink')}
                  placeholder="/programs"
                />
              </div>
            </div>

            <div>
              <Label>Hero Image</Label>
              {settings?.heroImageUrl && (
                <div className="mb-4 relative w-full h-64">
                  <Image
                    src={settings.heroImageUrl}
                    alt="Hero"
                    fill
                    className="object-cover rounded-lg"
                  />
                </div>
              )}
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleHeroImageUpload}
                  disabled={isUploading}
                  className="cursor-pointer"
                />
                {isUploading && <LoadingSpinner size="sm" />}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mission & Vision */}
        <Card>
          <CardHeader>
            <CardTitle>Mission & Vision</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="mission">Mission Statement</Label>
              <Textarea
                id="mission"
                {...register('mission')}
                placeholder="Our mission is to..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="vision">Vision Statement</Label>
              <Textarea
                id="vision"
                {...register('vision')}
                placeholder="Our vision is to..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Story Section */}
        <Card>
          <CardHeader>
            <CardTitle>Our Story</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="storyTitle">Story Title</Label>
              <Input
                id="storyTitle"
                {...register('storyTitle', { required: true })}
                placeholder="Our Journey"
              />
            </div>

            <div>
              <Label htmlFor="storyParagraph1">First Paragraph</Label>
              <Textarea
                id="storyParagraph1"
                {...register('storyParagraph1', { required: true })}
                placeholder="It all started when..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="storyParagraph2">Second Paragraph</Label>
              <Textarea
                id="storyParagraph2"
                {...register('storyParagraph2', { required: true })}
                placeholder="As we grew..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="storyParagraph3">Third Paragraph</Label>
              <Textarea
                id="storyParagraph3"
                {...register('storyParagraph3', { required: true })}
                placeholder="Today, we continue..."
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="storyBadgeTitle">Badge Title</Label>
                <Input
                  id="storyBadgeTitle"
                  {...register('storyBadgeTitle')}
                  placeholder="10+"
                />
              </div>
              <div>
                <Label htmlFor="storyBadgeSubtitle">Badge Subtitle</Label>
                <Input
                  id="storyBadgeSubtitle"
                  {...register('storyBadgeSubtitle')}
                  placeholder="Years Experience"
                />
              </div>
            </div>

            <div>
              <Label>Story Image</Label>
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
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleStoryImageUpload}
                  disabled={isUploading}
                  className="cursor-pointer"
                />
                {isUploading && <LoadingSpinner size="sm" />}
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
            <div>
              <Label htmlFor="valuesTitle">Values Title</Label>
              <Input
                id="valuesTitle"
                {...register('valuesTitle', { required: true })}
                placeholder="Our Core Values"
              />
            </div>

            <div>
              <Label htmlFor="valuesDescription">Values Description</Label>
              <Textarea
                id="valuesDescription"
                {...register('valuesDescription', { required: true })}
                placeholder="We believe in..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Team Section */}
        <Card>
          <CardHeader>
            <CardTitle>Our Team</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="teamTitle">Team Title</Label>
              <Input
                id="teamTitle"
                {...register('teamTitle', { required: true })}
                placeholder="Meet Our Team"
              />
            </div>

            <div>
              <Label htmlFor="teamDescription">Team Description</Label>
              <Textarea
                id="teamDescription"
                {...register('teamDescription', { required: true })}
                placeholder="Our dedicated team of professionals..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card>
          <CardHeader>
            <CardTitle>Call to Action</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="ctaTitle">CTA Title</Label>
              <Input
                id="ctaTitle"
                {...register('ctaTitle', { required: true })}
                placeholder="Ready to Start Your Journey?"
              />
            </div>

            <div>
              <Label htmlFor="ctaDescription">CTA Description</Label>
              <Textarea
                id="ctaDescription"
                {...register('ctaDescription', { required: true })}
                placeholder="Join thousands of women who have transformed..."
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ctaButton1Text">Button 1 Text</Label>
                <Input
                  id="ctaButton1Text"
                  {...register('ctaButton1Text')}
                  placeholder="Browse Programs"
                />
              </div>
              <div>
                <Label htmlFor="ctaButton1Link">Button 1 Link</Label>
                <Input
                  id="ctaButton1Link"
                  {...register('ctaButton1Link')}
                  placeholder="/programs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ctaButton2Text">Button 2 Text</Label>
                <Input
                  id="ctaButton2Text"
                  {...register('ctaButton2Text')}
                  placeholder="Contact Us"
                />
              </div>
              <div>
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

        {/* Submit Button */}
        <div className="flex justify-end gap-4">
          <Button
            type="submit"
            disabled={isSaving || isUploading}
            size="lg"
            className="min-w-[200px]"
          >
            {isSaving ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}