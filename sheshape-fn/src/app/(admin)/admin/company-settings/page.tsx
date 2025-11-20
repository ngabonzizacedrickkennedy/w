'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { companySettingsService } from '@/services/companySettingsService';
import { CompanySettings } from '@/types/settings';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

const companySettingsSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  companyDescription: z.string().optional(),
  addressLine1: z.string().min(1, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  country: z.string().min(1, 'Country is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
  googleMapsApiKey: z.string().optional(),
  contactEmail: z.string().email('Invalid email'),
  supportEmail: z.string().email('Invalid email'),
  phone: z.string().min(1, 'Phone is required'),
  businessHours: z.string().optional(),
  instagramUrl: z.string().url().optional().or(z.literal('')),
  facebookUrl: z.string().url().optional().or(z.literal('')),
  twitterUrl: z.string().url().optional().or(z.literal('')),
  youtubeUrl: z.string().url().optional().or(z.literal('')),
});

type CompanySettingsFormData = z.infer<typeof companySettingsSchema>;

export default function AdminCompanySettingsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CompanySettingsFormData>({
    resolver: zodResolver(companySettingsSchema),
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await companySettingsService.getCompanySettings();
      reset({
        companyName: settings.companyName || '',
        companyDescription: settings.companyDescription || '',
        addressLine1: settings.addressLine1 || '',
        addressLine2: settings.addressLine2 || '',
        city: settings.city || '',
        state: settings.state || '',
        country: settings.country || '',
        postalCode: settings.postalCode || '',
        latitude: settings.latitude?.toString() || '',
        longitude: settings.longitude?.toString() || '',
        googleMapsApiKey: settings.googleMapsApiKey || '',
        contactEmail: settings.contactEmail || '',
        supportEmail: settings.supportEmail || '',
        phone: settings.phone || '',
        businessHours: settings.businessHours || '',
        instagramUrl: settings.instagramUrl || '',
        facebookUrl: settings.facebookUrl || '',
        twitterUrl: settings.twitterUrl || '',
        youtubeUrl: settings.youtubeUrl || '',
      });
    } catch (error) {
      toast.error('Failed to load company settings');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: CompanySettingsFormData) => {
  setIsSaving(true);
  try {
    const payload: CompanySettings = {
      companyName: data.companyName,
      companyDescription: data.companyDescription || '',
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2 || '',
      city: data.city,
      state: data.state,
      country: data.country,
      postalCode: data.postalCode,
      latitude: data.latitude ? parseFloat(data.latitude) : undefined,
      longitude: data.longitude ? parseFloat(data.longitude) : undefined,
      googleMapsApiKey: data.googleMapsApiKey || '',
      contactEmail: data.contactEmail,
      supportEmail: data.supportEmail,
      phone: data.phone,
      businessHours: data.businessHours || '',
      instagramUrl: data.instagramUrl || '',
      facebookUrl: data.facebookUrl || '',
      twitterUrl: data.twitterUrl || '',
      youtubeUrl: data.youtubeUrl || '',
    };
    
    await companySettingsService.updateCompanySettings(payload);
    toast.success('Company settings updated successfully');
  } catch (error) {
    toast.error('Failed to update company settings');
  } finally {
    setIsSaving(false);
  }
};
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Company Settings</h1>
        <p className="text-neutral-600 mt-2">
          Manage your company information and contact details
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Company Information */}
        <Card>
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
            <CardDescription>Basic company details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <Input id="companyName" {...register('companyName')} />
              {errors.companyName && (
                <p className="text-red-500 text-sm">{errors.companyName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="companyDescription">Company Description</Label>
              <Textarea id="companyDescription" {...register('companyDescription')} rows={3} />
            </div>
          </CardContent>
        </Card>

        {/* Address Information */}
        <Card>
          <CardHeader>
            <CardTitle>Address Information</CardTitle>
            <CardDescription>Physical location details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="addressLine1">Address Line 1 *</Label>
              <Input id="addressLine1" {...register('addressLine1')} />
              {errors.addressLine1 && (
                <p className="text-red-500 text-sm">{errors.addressLine1.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="addressLine2">Address Line 2</Label>
              <Input id="addressLine2" {...register('addressLine2')} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input id="city" {...register('city')} />
                {errors.city && (
                  <p className="text-red-500 text-sm">{errors.city.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State *</Label>
                <Input id="state" {...register('state')} />
                {errors.state && (
                  <p className="text-red-500 text-sm">{errors.state.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Input id="country" {...register('country')} />
                {errors.country && (
                  <p className="text-red-500 text-sm">{errors.country.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code *</Label>
                <Input id="postalCode" {...register('postalCode')} />
                {errors.postalCode && (
                  <p className="text-red-500 text-sm">{errors.postalCode.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Map Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Google Maps Configuration</CardTitle>
            <CardDescription>
              Configure Google Maps integration. Get your API key from{' '}
              <a 
                href="https://console.cloud.google.com/google/maps-apis" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Google Cloud Console
              </a>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="googleMapsApiKey">Google Maps API Key</Label>
              <Input 
                id="googleMapsApiKey" 
                type="password"
                {...register('googleMapsApiKey')} 
                placeholder="Enter your Google Maps API key"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude">Latitude</Label>
                <Input 
                  id="latitude" 
                  {...register('latitude')} 
                  placeholder="37.7749"
                  type="number"
                  step="any"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="longitude">Longitude</Label>
                <Input 
                  id="longitude" 
                  {...register('longitude')} 
                  placeholder="-122.4194"
                  type="number"
                  step="any"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>Contact details for customers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email *</Label>
                <Input id="contactEmail" type="email" {...register('contactEmail')} />
                {errors.contactEmail && (
                  <p className="text-red-500 text-sm">{errors.contactEmail.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="supportEmail">Support Email *</Label>
                <Input id="supportEmail" type="email" {...register('supportEmail')} />
                {errors.supportEmail && (
                  <p className="text-red-500 text-sm">{errors.supportEmail.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input id="phone" {...register('phone')} placeholder="+1 (800) 123-4567" />
              {errors.phone && (
                <p className="text-red-500 text-sm">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessHours">Business Hours</Label>
              <Textarea 
                id="businessHours" 
                {...register('businessHours')} 
                rows={4}
                placeholder="Monday - Friday: 9:00 AM - 6:00 PM (PST)&#10;Saturday: 10:00 AM - 4:00 PM (PST)&#10;Sunday: Closed"
              />
            </div>
          </CardContent>
        </Card>

        {/* Social Media */}
        <Card>
          <CardHeader>
            <CardTitle>Social Media Links</CardTitle>
            <CardDescription>Your social media profiles</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="instagramUrl">Instagram URL</Label>
              <Input id="instagramUrl" {...register('instagramUrl')} placeholder="https://instagram.com/sheshape" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="facebookUrl">Facebook URL</Label>
              <Input id="facebookUrl" {...register('facebookUrl')} placeholder="https://facebook.com/sheshape" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="twitterUrl">Twitter URL</Label>
              <Input id="twitterUrl" {...register('twitterUrl')} placeholder="https://twitter.com/sheshape" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="youtubeUrl">YouTube URL</Label>
              <Input id="youtubeUrl" {...register('youtubeUrl')} placeholder="https://youtube.com/sheshape" />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save Settings'}
        </Button>
      </form>
    </div>
  );
}