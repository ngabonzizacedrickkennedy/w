'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'react-toastify';
import { authorityRequestService } from '@/services/authorityRequestService';
import { profileService } from '@/services/profileService';
import { Upload, FileText, Image as ImageIcon, Video } from 'lucide-react';

export default function RequestAuthorityPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const role = searchParams.get('role') as 'TRAINER' | 'NUTRITIONIST';

  const [isLoading, setIsLoading] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    experience: '',
    certificateUrl: '',
    fitnessImageUrl: '',
    workoutVideoUrl: '',
    workLinks: '',
  });

  useEffect(() => {
    if (!email || !role || !['TRAINER', 'NUTRITIONIST'].includes(role)) {
      toast.error('Invalid request');
      router.push('/login');
    }
  }, [email, role, router]);

  const handleFileUpload = async (file: File, field: string) => {
    setUploading(field);
    try {
      const uploadedUrl = await profileService.uploadProfilePicture(file);
      setFormData(prev => ({ ...prev, [field]: uploadedUrl }));
      toast.success('File uploaded successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.experience) {
      toast.error('Experience is required');
      return;
    }

    if (role === 'NUTRITIONIST' && !formData.certificateUrl) {
      toast.error('Certificate is mandatory for nutritionists');
      return;
    }

    setIsLoading(true);

    try {
      await authorityRequestService.submitRequest({
        requestedRole: role,
        ...formData,
      });
      
      toast.success('Request submitted successfully! Please wait for admin approval.');
      router.push('/login');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-12 px-4">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">
            Request {role === 'TRAINER' ? 'Trainer' : 'Nutritionist'} Authority
          </CardTitle>
          <CardDescription>
            Please provide the required information for verification
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Experience */}
            <div className="space-y-2">
              <Label htmlFor="experience">Professional Experience *</Label>
              <Textarea
                id="experience"
                placeholder="Describe your professional experience..."
                value={formData.experience}
                onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                rows={4}
                required
              />
            </div>

            {/* Certificate */}
            <div className="space-y-2">
              <Label htmlFor="certificate">
                Certificate {role === 'NUTRITIONIST' && '*'}
              </Label>
              <div className="flex gap-2">
                <Input
                  id="certificate"
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file, 'certificateUrl');
                  }}
                  disabled={uploading === 'certificateUrl'}
                />
                {formData.certificateUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => window.open(formData.certificateUrl, '_blank')}
                  >
                    <FileText className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {uploading === 'certificateUrl' && <p className="text-sm text-neutral-500">Uploading...</p>}
            </div>

            {/* Trainer specific fields */}
            {role === 'TRAINER' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fitnessImage">Fitness Image</Label>
                  <div className="flex gap-2">
                    <Input
                      id="fitnessImage"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, 'fitnessImageUrl');
                      }}
                      disabled={uploading === 'fitnessImageUrl'}
                    />
                    {formData.fitnessImageUrl && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => window.open(formData.fitnessImageUrl, '_blank')}
                      >
                        <ImageIcon className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  {uploading === 'fitnessImageUrl' && <p className="text-sm text-neutral-500">Uploading...</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="workoutVideo">Workout Video</Label>
                  <div className="flex gap-2">
                    <Input
                      id="workoutVideo"
                      type="file"
                      accept="video/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, 'workoutVideoUrl');
                      }}
                      disabled={uploading === 'workoutVideoUrl'}
                    />
                    {formData.workoutVideoUrl && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => window.open(formData.workoutVideoUrl, '_blank')}
                      >
                        <Video className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  {uploading === 'workoutVideoUrl' && <p className="text-sm text-neutral-500">Uploading...</p>}
                </div>
              </>
            )}

            {/* Nutritionist specific fields */}
            {role === 'NUTRITIONIST' && (
              <div className="space-y-2">
                <Label htmlFor="workLinks">Portfolio/Work Links</Label>
                <Textarea
                  id="workLinks"
                  placeholder="https://example.com/portfolio&#10;https://example.com/blog"
                  value={formData.workLinks}
                  onChange={(e) => setFormData(prev => ({ ...prev, workLinks: e.target.value }))}
                  rows={3}
                />
              </div>
            )}

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/login')}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-pink-600 hover:bg-pink-700"
                disabled={isLoading || !!uploading}
              >
                {isLoading ? 'Submitting...' : 'Submit Request'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}