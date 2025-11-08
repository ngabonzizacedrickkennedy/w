"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  Mail,
  CheckCircle,
  AlertTriangle,
  Send,
} from "lucide-react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";
import { trainerService } from "@/services/trainerService";
import type { User } from "@/types/user";

// Form validation schema
const contactTrainerSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  subject: z
    .string()
    .min(5, { message: "Subject must be at least 5 characters" }),
  message: z
    .string()
    .min(20, { message: "Message must be at least 20 characters" }),
});

type ContactTrainerFormValues = z.infer<typeof contactTrainerSchema>;

export default function ContactTrainerPage() {
  const router = useRouter();
  const params = useParams();
  const trainerId = params?.id ? Number(params.id) : null;
  const { toast } = useToast();

  const [trainer, setTrainer] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactTrainerFormValues>({
    resolver: zodResolver(contactTrainerSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  // Fetch trainer details
  useEffect(() => {
    const fetchTrainer = async () => {
      if (!trainerId) return;

      try {
        setIsLoading(true);
        const trainerData = await trainerService.getTrainerById(trainerId);
        setTrainer(trainerData);
      } catch (error) {
        console.error("Error fetching trainer:", error);
        toast({
          title: "Error",
          description: "Failed to load trainer details",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchTrainer();
  }, [trainerId]);

  const onSubmit = async (data: ContactTrainerFormValues) => {
    if (!trainerId) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await trainerService.contactTrainer(trainerId, data);
      setIsSuccess(true);
      toast({
        title: "Message sent successfully!",
        description:
          "The trainer will receive your message and get back to you soon.",
      });
      reset();

      // Redirect back to trainer profile after 3 seconds
      setTimeout(() => {
        router.push(`/trainers/${trainerId}`);
      }, 3000);
    } catch (error: unknown) {
      console.error("Error sending message:", error);

      let errorMessage = "Failed to send message. Please try again later.";

      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };
        errorMessage = axiosError.response?.data?.message || errorMessage;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      setSubmitError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!trainer) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-12 text-center">
            <h2 className="text-2xl font-bold mb-4">Trainer Not Found</h2>
            <p className="text-muted-foreground mb-6">
              The trainer you&apos;re trying to contact doesn&apos;t exist.
            </p>
            <Button onClick={() => router.push("/trainers")}>
              View All Trainers
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const trainerName =
    trainer.profile?.firstName && trainer.profile?.lastName
      ? `${trainer.profile.firstName} ${trainer.profile.lastName}`
      : trainer.username;

  return (
    <div className="container mx-auto px-4 py-24">
      <div className="max-w-2xl mx-auto">
        {/* Back Button */}
        <Button variant="ghost" className="mb-6" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Profile
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-6 w-6" />
              Contact {trainerName}
            </CardTitle>
            <CardDescription>
              Send a message to {trainerName}. They&apos;ll receive your message
              via email and can respond directly.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {isSuccess ? (
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  <strong>Message sent successfully!</strong>
                  <br />
                  {trainerName} will receive your message and get back to you
                  soon.
                  <br />
                  <span className="text-sm">Redirecting to profile...</span>
                </AlertDescription>
              </Alert>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {submitError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{submitError}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="name">Your Name</Label>
                  <Input
                    id="name"
                    placeholder="Your full name"
                    {...register("name")}
                    className={errors.name ? "border-red-500" : ""}
                    disabled={isSubmitting}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Your Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    {...register("email")}
                    className={errors.email ? "border-red-500" : ""}
                    disabled={isSubmitting}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    placeholder="What would you like to discuss?"
                    {...register("subject")}
                    className={errors.subject ? "border-red-500" : ""}
                    disabled={isSubmitting}
                  />
                  {errors.subject && (
                    <p className="text-red-500 text-sm">
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    placeholder="Tell the trainer about your fitness goals, questions, or how they can help you..."
                    rows={6}
                    {...register("message")}
                    className={errors.message ? "border-red-500" : ""}
                    disabled={isSubmitting}
                  />
                  {errors.message && (
                    <p className="text-red-500 text-sm">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send Message
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-2">What happens next?</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>The trainer will receive your message via email</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>You&apos;ll receive a confirmation email</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowLeft className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>The trainer can reply directly to your email</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
