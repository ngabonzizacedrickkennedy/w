'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Star, Upload, Check } from 'lucide-react';
import { feedbackService } from '@/services/feedbackService';
import { programService } from '@/services/programService';
import { toast } from 'react-toastify';
import type { UserGymProgram } from '@/types/models';
import Image from 'next/image';

export default function FeedbackPage() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [programs, setPrograms] = useState<UserGymProgram[]>([]);
  const [isTransformed, setIsTransformed] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<number | null>(null);
  const [rating, setRating] = useState(0);
  const [story, setStory] = useState('');
  const [beforeImage, setBeforeImage] = useState<File | null>(null);
  const [afterImage, setAfterImage] = useState<File | null>(null);
  const [beforePreview, setBeforePreview] = useState<string>('');
  const [afterPreview, setAfterPreview] = useState<string>('');

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const userPrograms = await programService.getUserPrograms();
        setPrograms(userPrograms);
      } catch (error) {
        console.error('Failed to fetch programs:', error);
      }
    };

    fetchPrograms();
  }, []);

  const handleBeforeImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBeforeImage(file);
      setBeforePreview(URL.createObjectURL(file));
    }
  };

  const handleAfterImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAfterImage(file);
      setAfterPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isTransformed && !rating && !story) {
      toast.error('Please fill at least one field');
      return;
    }

    setIsLoading(true);

    try {
      await feedbackService.createFeedback({
        programId: selectedProgram || undefined,
        isTransformed,
        rating: rating > 0 ? rating : undefined,
        story: story.trim() || undefined,
        beforeImage: beforeImage || undefined,
        afterImage: afterImage || undefined
      });

      toast.success('Feedback submitted successfully!');
      
      // Reset form
      setIsTransformed(false);
      setSelectedProgram(null);
      setRating(0);
      setStory('');
      setBeforeImage(null);
      setAfterImage(null);
      setBeforePreview('');
      setAfterPreview('');
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      toast.error('Failed to submit feedback');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Share Your Feedback</h1>
        <p className="text-neutral-600 mt-2">
          Help us improve and inspire others by sharing your experience
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mark as Transformed */}
            <div className="flex items-center space-x-3 p-4 border rounded-lg">
              <input
                type="checkbox"
                id="transformed"
                checked={isTransformed}
                onChange={(e) => setIsTransformed(e.target.checked)}
                className="h-5 w-5 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="transformed" className="flex-1 cursor-pointer">
                <div className="font-medium">I&apos;ve been transformed!</div>
                <div className="text-sm text-neutral-600">
                  Check this if you&apos;ve achieved significant results
                </div>
              </label>
              {isTransformed && (
                <Check className="h-6 w-6 text-green-500" />
              )}
            </div>

            {/* Select Program */}
            <div className="space-y-2">
              <Label htmlFor="program">Program (Optional)</Label>
              <select
                id="program"
                value={selectedProgram || ''}
                onChange={(e) => setSelectedProgram(Number(e.target.value) || null)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select a program</option>
                {programs.map((program) => (
                  <option key={program.id} value={program.programId}>
                    {program.programId}
                  </option>
                ))}
              </select>
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <Label>Rating (Optional)</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`h-8 w-8 ${
                        star <= rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Success Story */}
            <div className="space-y-2">
              <Label htmlFor="story">Your Success Story (Optional)</Label>
              <Textarea
                id="story"
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Share your transformation journey..."
                rows={5}
              />
            </div>

            {/* Before/After Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="before">Before Image (Optional)</Label>
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-4 text-center">
                  {beforePreview ? (
                    <div className="relative aspect-square">
                      <Image
                        src={beforePreview}
                        alt="Before"
                        fill
                        className="object-cover rounded-lg"
                      />
                    </div>
                  ) : (
                    <label htmlFor="before" className="cursor-pointer block">
                      <Upload className="h-12 w-12 mx-auto text-neutral-400 mb-2" />
                      <span className="text-sm text-neutral-600">
                        Click to upload before image
                      </span>
                      <input
                        id="before"
                        type="file"
                        accept="image/*"
                        onChange={handleBeforeImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="after">After Image (Optional)</Label>
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-4 text-center">
                  {afterPreview ? (
                    <div className="relative aspect-square">
                      <Image
                        src={afterPreview}
                        alt="After"
                        fill
                        className="object-cover rounded-lg"
                      />
                    </div>
                  ) : (
                    <label htmlFor="after" className="cursor-pointer block">
                      <Upload className="h-12 w-12 mx-auto text-neutral-400 mb-2" />
                      <span className="text-sm text-neutral-600">
                        Click to upload after image
                      </span>
                      <input
                        id="after"
                        type="file"
                        accept="image/*"
                        onChange={handleAfterImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Submitting...
                </>
              ) : (
                'Submit Feedback'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}