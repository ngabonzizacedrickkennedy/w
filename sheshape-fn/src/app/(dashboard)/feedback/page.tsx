'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Star, Upload, Check, Dumbbell, Clock, User } from 'lucide-react';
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

            {/* Select Program - Advanced Version */}
            <div className="space-y-3">
              <Label>Select Program (Optional)</Label>
              {programs.length === 0 ? (
                <div className="p-6 border border-dashed rounded-lg text-center">
                  <Dumbbell className="h-10 w-10 text-neutral-300 mx-auto mb-2" />
                  <p className="text-sm text-neutral-600">
                    You haven&apos;t enrolled in any programs yet
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-2">
                  {programs.map((userProgram) => {
                    const program = userProgram.program;
                    if (!program) return null;

                    return (
                      <div
                        key={userProgram.id}
                        onClick={() => setSelectedProgram(
                          selectedProgram === userProgram.programId ? null : userProgram.programId
                        )}
                        className={`
                          relative p-4 border-2 rounded-lg cursor-pointer transition-all
                          ${selectedProgram === userProgram.programId
                            ? 'border-primary bg-primary/5 shadow-md'
                            : 'border-neutral-200 hover:border-primary/50 hover:shadow-sm'
                          }
                        `}
                      >
                        <div className="flex items-start gap-4">
                          {/* Program Image */}
                          {program.imageUrl && (
                            <div className="relative w-20 h-20 flex-shrink-0 rounded-md overflow-hidden">
                              <Image
                                src={program.imageUrl}
                                alt={program.title}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                          
                          {/* Program Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <h4 className="font-semibold text-base line-clamp-1">
                                  {program.title}
                                </h4>
                                {program.description && (
                                  <p className="text-sm text-neutral-600 line-clamp-2 mt-1">
                                    {program.description}
                                  </p>
                                )}
                              </div>
                              {selectedProgram === userProgram.programId && (
                                <div className="flex-shrink-0">
                                  <Check className="h-6 w-6 text-primary" />
                                </div>
                              )}
                            </div>

                            {/* Program Meta Info */}
                            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-neutral-500">
                              {program.trainer?.username && (
                                <div className="flex items-center gap-1">
                                  <User className="h-3.5 w-3.5" />
                                  <span>{program.trainer.username}</span>
                                </div>
                              )}
                              {program.durationDays && (
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  <span>{program.durationDays} days</span>
                                </div>
                              )}
                              {program.difficultyLevel && (
                                <div className="flex items-center gap-1">
                                  <Dumbbell className="h-3.5 w-3.5" />
                                  <span className="capitalize">{program.difficultyLevel.toLowerCase()}</span>
                                </div>
                              )}
                            </div>

                            {/* Enrollment Status */}
                            <div className="mt-2 flex items-center gap-2">
                              <span className={`
                                inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                                ${userProgram.status === 'ACTIVE' 
                                  ? 'bg-green-100 text-green-700' 
                                  : userProgram.status === 'COMPLETED'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-neutral-100 text-neutral-700'
                                }
                              `}>
                                {userProgram.status}
                              </span>
                              {userProgram.progress !== undefined && (
                                <span className="text-xs text-neutral-500">
                                  {userProgram.progress}% complete
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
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
                    className="focus:outline-none transition-transform hover:scale-110"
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
              {rating > 0 && (
                <p className="text-sm text-neutral-600">
                  You rated: {rating} star{rating > 1 ? 's' : ''}
                </p>
              )}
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
                className="resize-none"
              />
            </div>

            {/* Before/After Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="before">Before Image (Optional)</Label>
                <div className="border-2 border-dashed border-neutral-300 rounded-lg p-4 text-center">
                  {beforePreview ? (
                    <div className="relative">
                      <Image
                        src={beforePreview}
                        alt="Before"
                        width={200}
                        height={200}
                        className="mx-auto rounded-lg object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setBeforeImage(null);
                          setBeforePreview('');
                        }}
                        className="mt-2"
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <label htmlFor="before" className="cursor-pointer block">
                      <Upload className="h-10 w-10 text-neutral-400 mx-auto mb-2" />
                      <span className="text-sm text-neutral-600">
                        Click to upload
                      </span>
                      <Input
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
                    <div className="relative">
                      <Image
                        src={afterPreview}
                        alt="After"
                        width={200}
                        height={200}
                        className="mx-auto rounded-lg object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setAfterImage(null);
                          setAfterPreview('');
                        }}
                        className="mt-2"
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <label htmlFor="after" className="cursor-pointer block">
                      <Upload className="h-10 w-10 text-neutral-400 mx-auto mb-2" />
                      <span className="text-sm text-neutral-600">
                        Click to upload
                      </span>
                      <Input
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

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner className="mr-2" />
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