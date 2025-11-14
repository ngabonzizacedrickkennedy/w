"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar, Shield, AlertCircle } from "lucide-react";

export default function TermsPage() {
  const lastUpdated = "November 14, 2025";

  const sections = [
    {
      title: "1. Acceptance of Terms",
      content: [
        "By accessing and using the SheShape platform, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service and our Privacy Policy.",
        "If you do not agree to these terms, please do not use our services.",
        "We reserve the right to modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the modified terms.",
      ],
    },
    {
      title: "2. Account Registration",
      content: [
        "You must be at least 18 years old to create an account on SheShape.",
        "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.",
        "You agree to provide accurate, current, and complete information during registration and to update such information to keep it accurate.",
        "SheShape reserves the right to suspend or terminate accounts that violate these terms or engage in fraudulent activity.",
      ],
    },
    {
      title: "3. Services and Content",
      content: [
        "SheShape provides access to fitness programs, nutrition plans, and wellness content created by certified trainers and nutritionists.",
        "All content is provided for informational and educational purposes only and should not replace professional medical advice.",
        "You acknowledge that results may vary based on individual factors, and SheShape makes no guarantees regarding specific outcomes.",
        "Content access is granted on a per-program or per-plan basis and is non-transferable.",
      ],
    },
    {
      title: "4. Payment and Subscriptions",
      content: [
        "Program and nutrition plan prices are listed in USD and are subject to change without notice.",
        "Payments are processed securely through Stripe. We do not store your complete payment information.",
        "One-time payments grant lifetime access to the purchased program or plan duration.",
        "All sales are final unless otherwise stated in our Refund Policy.",
      ],
    },
    {
      title: "5. User Conduct",
      content: [
        "You agree not to use the platform for any unlawful purpose or in any way that could damage, disable, or impair the service.",
        "You may not share your account credentials with others or allow unauthorized access to your account.",
        "You agree not to reproduce, duplicate, copy, sell, or exploit any portion of the service without express written permission.",
        "Harassment, abusive behavior, or inappropriate content sharing will result in immediate account termination.",
      ],
    },
    {
      title: "6. Intellectual Property",
      content: [
        "All content, trademarks, logos, and intellectual property on SheShape are owned by or licensed to us.",
        "You are granted a limited, non-exclusive, non-transferable license to access and use the content for personal, non-commercial purposes.",
        "You may not download, modify, reproduce, or distribute content without prior written consent.",
        "User-generated content remains your property, but you grant SheShape a license to use it for platform improvements and marketing.",
      ],
    },
    {
      title: "7. Health and Safety Disclaimers",
      content: [
        "Consult with a healthcare professional before starting any fitness or nutrition program, especially if you have pre-existing health conditions.",
        "SheShape and its trainers/nutritionists are not liable for any injuries or health issues resulting from program participation.",
        "You acknowledge that physical exercise carries inherent risks, and you participate at your own risk.",
        "Stop any exercise immediately if you experience pain, dizziness, or discomfort.",
      ],
    },
    {
      title: "8. Limitation of Liability",
      content: [
        "SheShape is provided 'as is' without warranties of any kind, either express or implied.",
        "We are not liable for any indirect, incidental, special, or consequential damages arising from your use of the platform.",
        "Our total liability shall not exceed the amount you paid for the specific service in question.",
        "Some jurisdictions do not allow the exclusion of certain warranties or limitations of liability, so these limitations may not apply to you.",
      ],
    },
    {
      title: "9. Privacy and Data Protection",
      content: [
        "Your privacy is important to us. Please review our Privacy Policy to understand how we collect, use, and protect your information.",
        "We use cookies and similar technologies to enhance your experience and analyze platform usage.",
        "You have the right to access, correct, or delete your personal information at any time.",
        "We implement industry-standard security measures to protect your data.",
      ],
    },
    {
      title: "10. Termination",
      content: [
        "You may terminate your account at any time by contacting our support team.",
        "We reserve the right to suspend or terminate your account for violations of these terms without prior notice.",
        "Upon termination, your right to access the platform and its content will immediately cease.",
        "Provisions regarding intellectual property, disclaimers, and limitations of liability survive termination.",
      ],
    },
    {
      title: "11. Dispute Resolution",
      content: [
        "Any disputes arising from these terms or your use of SheShape shall be governed by the laws of [Your Jurisdiction].",
        "You agree to first attempt to resolve disputes informally by contacting us at support@sheshape.com.",
        "If informal resolution fails, disputes shall be resolved through binding arbitration in accordance with [Arbitration Rules].",
        "You waive any right to participate in class-action lawsuits or class-wide arbitration.",
      ],
    },
    {
      title: "12. Contact Information",
      content: [
        "For questions about these Terms of Service, please contact us:",
        "Email: support@sheshape.com",
        "Address: [Your Business Address]",
        "We aim to respond to all inquiries within 48 hours.",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="flex justify-center mb-6">
              <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm">
                <FileText className="h-12 w-12" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Terms of Service
            </h1>
            <p className="text-xl opacity-90 mb-6">
              Please read these terms carefully before using SheShape
            </p>
            <div className="flex items-center justify-center gap-2 text-sm">
              <Calendar className="h-4 w-4" />
              <span>Last Updated: {lastUpdated}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Important Notice */}
      <section className="py-8 bg-amber-50 border-y border-amber-200">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-start gap-4 max-w-4xl mx-auto"
          >
            <AlertCircle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-amber-900 mb-2">
                Important Notice
              </h3>
              <p className="text-sm text-amber-800">
                By using SheShape, you agree to these Terms of Service. These
                terms constitute a legally binding agreement between you and
                SheShape. Please consult with a legal professional if you have
                questions about these terms.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Terms Content */}
      <section className="py-12">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              {sections.map((section, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card>
                    <CardContent className="pt-6">
                      <h2 className="text-2xl font-bold text-neutral-900 mb-4">
                        {section.title}
                      </h2>
                      <div className="space-y-3">
                        {section.content.map((paragraph, pIndex) => (
                          <p
                            key={pIndex}
                            className="text-neutral-700 leading-relaxed"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            {/* Bottom Notice */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-8"
            >
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Shield className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-neutral-900 mb-2">
                        Your Rights and Protections
                      </h3>
                      <p className="text-sm text-neutral-700 mb-4">
                        We are committed to protecting your rights and ensuring
                        a safe, transparent platform. If you have concerns about
                        these terms or how we handle your data, please contact
                        us at support@sheshape.com.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">
                          30-Day Money-Back Guarantee
                        </Badge>
                        <Badge variant="secondary">
                          Secure Payment Processing
                        </Badge>
                        <Badge variant="secondary">Data Protection</Badge>
                        <Badge variant="secondary">
                          Professional Support
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}