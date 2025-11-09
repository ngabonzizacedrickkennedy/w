'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { homeSettingsService } from '@/services/homeSettingsService';
import { toast } from 'react-toastify';
import Image from 'next/image';
import type { HomeSettings } from '@/types/feedback';

export default function HomeSettingsPage() {
  const [settings, setSettings] = useState<HomeSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await homeSettingsService.getHomeSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to fetch home settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const updated = await homeSettingsService.updateHeroImage(file);
      setSettings(updated);
      toast.success('Hero image updated successfully');
    } catch (error) {
      console.error('Failed to upload hero image:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCtaBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const updated = await homeSettingsService.updateCtaBackground(file);
      setSettings(updated);
      toast.success('CTA background updated successfully');
    } catch (error) {
      console.error('Failed to upload CTA background:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Home Page Settings</h1>
        <p className="text-neutral-600 mt-2">
          Manage hero section and CTA background images
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hero Image */}
        <Card>
          <CardHeader>
            <CardTitle>Hero Section Image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {settings?.heroImageUrl && (
              <div className="relative aspect-[4/5] rounded-lg overflow-hidden">
                <Image
                  src={settings.heroImageUrl}
                  alt="Hero section"
                  fill
                  className="object-cover"
                />
              </div>
            )}
            
            <div>
              <Label htmlFor="hero-upload" className="cursor-pointer">
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center hover:border-primary transition-colors">
                  <Upload className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
                  <p className="text-sm text-neutral-600 mb-2">
                    Click to upload new hero image
                  </p>
                  <p className="text-xs text-neutral-500">
                    Recommended: 800x1000px (4:5 ratio)
                  </p>
                </div>
                <input
                  id="hero-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleHeroImageUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* CTA Background */}
        <Card>
          <CardHeader>
            <CardTitle>CTA Section Background</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {settings?.ctaBackgroundUrl && (
              <div className="relative aspect-video rounded-lg overflow-hidden">
                <Image
                  src={settings.ctaBackgroundUrl}
                  alt="CTA background"
                  fill
                  className="object-cover"
                />
              </div>
            )}
            
            <div>
              <Label htmlFor="cta-upload" className="cursor-pointer">
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center hover:border-primary transition-colors">
                  <Upload className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
                  <p className="text-sm text-neutral-600 mb-2">
                    Click to upload new CTA background
                  </p>
                  <p className="text-xs text-neutral-500">
                    Recommended: 1920x1080px (16:9 ratio)
                  </p>
                </div>
                <input
                  id="cta-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleCtaBackgroundUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </Label>
            </div>
          </CardContent>
        </Card>
      </div>

      {isUploading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-6">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-center">Uploading image...</p>
          </Card>
        </div>
      )}
    </div>
  );
}