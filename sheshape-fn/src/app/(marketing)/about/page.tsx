'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  Heart, 
  Users, 
  Award, 
  ArrowRight,
  Target,
  Smile
} from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { aboutService, AboutSettings } from '@/services/aboutService';

export default function AboutPage() {
  const [settings, setSettings] = useState<AboutSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAboutSettings();
  }, []);

  const fetchAboutSettings = async () => {
    try {
      const data = await aboutService.getAboutSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to fetch about settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!settings) {
    return <div>Failed to load content</div>;
  }

  return (
    <div className="pt-24 pb-16">
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-primary-50 to-white">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="mb-6">{settings.heroTitle}</h1>
            <p className="text-xl md:text-2xl text-neutral-700 leading-relaxed mb-8">
              {settings.heroDescription}
            </p>
            {settings.heroButtonText && settings.heroButtonLink && (
              <Button size="lg" asChild>
                <Link href={settings.heroButtonLink}>
                  {settings.heroButtonText} <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-16 md:py-24">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <h2 className="mb-6">{settings.storyTitle}</h2>
              {settings.storyParagraph1 && (
                <p className="text-neutral-600 mb-4">
                  {settings.storyParagraph1}
                </p>
              )}
              {settings.storyParagraph2 && (
                <p className="text-neutral-600 mb-4">
                  {settings.storyParagraph2}
                </p>
              )}
              {settings.storyParagraph3 && (
                <p className="text-neutral-600 mb-4">
                  {settings.storyParagraph3}
                </p>
              )}
              
              {/* Badge */}
              {(settings.storyBadgeTitle || settings.storyBadgeSubtitle) && (
                <div className="mt-8 inline-flex items-center gap-3 bg-primary-50 px-6 py-4 rounded-lg">
                  <Award className="h-8 w-8 text-primary" />
                  <div>
                    {settings.storyBadgeTitle && (
                      <div className="font-bold text-primary">{settings.storyBadgeTitle}</div>
                    )}
                    {settings.storyBadgeSubtitle && (
                      <div className="text-sm text-neutral-600">{settings.storyBadgeSubtitle}</div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="order-1 lg:order-2 relative">
              {settings.storyImageUrl ? (
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
                  <Image
                    src={settings.storyImageUrl}
                    alt={settings.storyTitle || "Our Story"}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              ) : (
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                  <Heart className="h-24 w-24 text-primary-300" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="mb-4">{settings.valuesTitle}</h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              {settings.valuesDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Value 1 */}
            <div className="bg-white p-8 rounded-xl shadow-sm text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-50 mb-6">
                <Heart className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">Empowerment</h3>
              <p className="text-neutral-600">
                We believe every woman deserves to feel strong, confident, and capable of achieving her fitness goals.
              </p>
            </div>

            {/* Value 2 */}
            <div className="bg-white p-8 rounded-xl shadow-sm text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-50 mb-6">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">Community</h3>
              <p className="text-neutral-600">
                Building a supportive community where women uplift and inspire each other on their fitness journey.
              </p>
            </div>

            {/* Value 3 */}
            <div className="bg-white p-8 rounded-xl shadow-sm text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-50 mb-6">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">Results</h3>
              <p className="text-neutral-600">
                Committed to delivering evidence-based programs that produce real, sustainable results for our clients.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 md:py-24">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="mb-4">{settings.teamTitle}</h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              {settings.teamDescription}
            </p>
          </div>

          <div className="flex items-center justify-center">
            <div className="inline-flex items-center gap-3 bg-primary-50 px-8 py-4 rounded-full">
              <Smile className="h-6 w-6 text-primary" />
              <span className="text-lg font-medium text-primary">Meet our amazing team of experts</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-primary-500 to-primary-600 text-white">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="mb-6 text-white">{settings.ctaTitle}</h2>
            <p className="text-xl mb-8 text-white/90">
              {settings.ctaDescription}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {settings.ctaButton1Text && settings.ctaButton1Link && (
                <Button size="lg" variant="secondary" asChild>
                  <Link href={settings.ctaButton1Link}>
                    {settings.ctaButton1Text}
                  </Link>
                </Button>
              )}
              {settings.ctaButton2Text && settings.ctaButton2Link && (
                <Button size="lg" variant="outline" className="bg-white text-primary hover:bg-white/90" asChild>
                  <Link href={settings.ctaButton2Link}>
                    {settings.ctaButton2Text}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}