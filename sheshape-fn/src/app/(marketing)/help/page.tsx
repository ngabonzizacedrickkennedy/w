'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  HelpCircle, 
  Mail, 
  Phone, 
  MessageSquare,
  Search,
  ChevronDown,
  ChevronUp,
  Book,
  Zap,
  Shield,
  CreditCard,
  Users,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface FAQ {
  id: number;
  category: string;
  question: string;
  answer: string;
  icon: React.ComponentType<{ className?: string }>;
}

const faqs: FAQ[] = [
  {
    id: 1,
    category: 'Getting Started',
    question: 'How do I create an account?',
    answer: 'Click the "Sign Up" button in the top right corner, fill in your details, and verify your email address. You can then customize your profile and start exploring programs.',
    icon: Users
  },
  {
    id: 2,
    category: 'Getting Started',
    question: 'What programs are available?',
    answer: 'We offer fitness programs, nutrition plans, and personalized coaching. Browse our programs page to find one that matches your goals, fitness level, and schedule.',
    icon: Book
  },
  {
    id: 3,
    category: 'Account & Billing',
    question: 'How do I update my payment method?',
    answer: 'Go to Settings > Billing in your dashboard. You can add, remove, or update your payment methods securely. We accept all major credit cards and PayPal.',
    icon: CreditCard
  },
  {
    id: 4,
    category: 'Account & Billing',
    question: 'Can I cancel my subscription?',
    answer: 'Yes, you can cancel anytime from your account settings. Your access will continue until the end of your current billing period.',
    icon: Settings
  },
  {
    id: 5,
    category: 'Programs & Training',
    question: 'Can I change my program after enrolling?',
    answer: 'Yes! You can switch programs or add new ones at any time. Your progress will be saved, and you can resume where you left off.',
    icon: Zap
  },
  {
    id: 6,
    category: 'Programs & Training',
    question: 'Do I need equipment for the workouts?',
    answer: 'It depends on the program. Each program page lists required equipment. We have programs for all levels, including equipment-free workouts.',
    icon: Shield
  },
  {
    id: 7,
    category: 'Support',
    question: 'How do I contact support?',
    answer: 'You can reach us via email at support@sheshape.com, use the live chat, or call us at +1 (800) 123-4567 during business hours.',
    icon: MessageSquare
  },
  {
    id: 8,
    category: 'Support',
    question: 'What are your support hours?',
    answer: 'Our support team is available Monday-Friday 9AM-6PM PST, and Saturday 10AM-4PM PST. We respond to all inquiries within 24 hours.',
    icon: Phone
  }
];

const categories = [
  { name: 'All', icon: HelpCircle },
  { name: 'Getting Started', icon: Users },
  { name: 'Account & Billing', icon: CreditCard },
  { name: 'Programs & Training', icon: Book },
  { name: 'Support', icon: MessageSquare }
];

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFAQ = (id: number) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-white">
      {/* Hero Section */}
      <section className="pt-24 pb-16 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="flex justify-center mb-6">
              <div className="bg-primary/10 p-4 rounded-full">
                <HelpCircle className="h-12 w-12 text-primary" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              How Can We Help You?
            </h1>
            <p className="text-xl text-neutral-600 mb-8">
              Find answers to common questions or get in touch with our support team
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search for help articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-6 text-lg"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Link href="/contact">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200 hover:border-primary transition-colors cursor-pointer"
              >
                <Mail className="h-8 w-8 text-primary mb-3" />
                <h3 className="font-semibold mb-2">Email Support</h3>
                <p className="text-sm text-neutral-600">
                  Get help via email within 24 hours
                </p>
              </motion.div>
            </Link>

            <Link href="/contact">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200 hover:border-primary transition-colors cursor-pointer"
              >
                <Phone className="h-8 w-8 text-primary mb-3" />
                <h3 className="font-semibold mb-2">Phone Support</h3>
                <p className="text-sm text-neutral-600">
                  Call us during business hours
                </p>
              </motion.div>
            </Link>

            <Link href="/contact">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-white p-6 rounded-xl shadow-sm border border-neutral-200 hover:border-primary transition-colors cursor-pointer"
              >
                <MessageSquare className="h-8 w-8 text-primary mb-3" />
                <h3 className="font-semibold mb-2">Live Chat</h3>
                <p className="text-sm text-neutral-600">
                  Chat with our team in real-time
                </p>
              </motion.div>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-8">
              Frequently Asked Questions
            </h2>

            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {categories.map((category) => (
                <Badge
                  key={category.name}
                  variant={selectedCategory === category.name ? 'default' : 'outline'}
                  className="cursor-pointer px-4 py-2 text-sm"
                  onClick={() => setSelectedCategory(category.name)}
                >
                  <category.icon className="h-4 w-4 mr-2" />
                  {category.name}
                </Badge>
              ))}
            </div>

            {/* FAQ List */}
            <div className="space-y-4">
              {filteredFAQs.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-neutral-600">
                    No results found. Try a different search term or category.
                  </p>
                </div>
              ) : (
                filteredFAQs.map((faq) => {
                  const Icon = faq.icon;
                  const isExpanded = expandedFAQ === faq.id;

                  return (
                    <motion.div
                      key={faq.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden"
                    >
                      <button
                        onClick={() => toggleFAQ(faq.id)}
                        className="w-full px-6 py-4 flex items-center justify-between hover:bg-neutral-50 transition-colors"
                      >
                        <div className="flex items-center gap-3 text-left">
                          <Icon className="h-5 w-5 text-primary flex-shrink-0" />
                          <div>
                            <div className="font-medium">{faq.question}</div>
                            <div className="text-xs text-neutral-500 mt-1">
                              {faq.category}
                            </div>
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5 text-neutral-400 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-neutral-400 flex-shrink-0" />
                        )}
                      </button>

                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="px-6 pb-4"
                        >
                          <div className="pl-8 text-neutral-600">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Still Need Help Section */}
      <section className="py-16 bg-gradient-to-br from-primary to-primary/80 text-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto"
          >
            <h2 className="text-3xl font-bold mb-4 text-white">
              Still Need Help?
            </h2>
            <p className="text-xl mb-8 text-white/90">
              Can't find what you're looking for? Our support team is here to help.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/contact">
                  Contact Support
                </Link>
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-transparent text-white border-white hover:bg-white hover:text-primary"
                asChild
              >
                <Link href="/about">
                  Learn More About Us
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}