"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Calendar, Lock, Eye, Database, UserCheck } from "lucide-react";

export default function PrivacyPage() {
  const lastUpdated = "November 14, 2025";

  const sections = [
    {
      icon: Database,
      title: "1. Information We Collect",
      content: [
        {
          subtitle: "Personal Information",
          text: "When you create an account, we collect your name, email address, phone number, date of birth, and billing information. This information is necessary to provide you with our services and process payments.",
        },
        {
          subtitle: "Profile Information",
          text: "You may choose to provide additional information such as fitness goals, dietary preferences, medical conditions, body measurements, and progress photos. This information helps us personalize your experience.",
        },
        {
          subtitle: "Usage Data",
          text: "We automatically collect information about how you interact with our platform, including pages visited, features used, session duration, device information, IP address, and browser type.",
        },
        {
          subtitle: "Payment Information",
          text: "Payment details are processed securely through Stripe. We do not store your complete credit card information on our servers.",
        },
      ],
    },
    {
      icon: Eye,
      title: "2. How We Use Your Information",
      content: [
        {
          subtitle: "Service Delivery",
          text: "We use your information to provide, maintain, and improve our fitness and nutrition services, including personalizing your program recommendations and tracking your progress.",
        },
        {
          subtitle: "Communication",
          text: "We may send you service-related emails, program updates, newsletters, and promotional offers. You can opt out of marketing communications at any time.",
        },
        {
          subtitle: "Analytics and Improvement",
          text: "We analyze usage patterns to understand how our platform is used, identify areas for improvement, and develop new features.",
        },
        {
          subtitle: "Legal Compliance",
          text: "We may use your information to comply with legal obligations, enforce our Terms of Service, and protect the rights and safety of our users.",
        },
      ],
    },
    {
      icon: UserCheck,
      title: "3. Information Sharing",
      content: [
        {
          subtitle: "Service Providers",
          text: "We share information with trusted third-party service providers who help us operate our platform, including payment processors (Stripe), email services, cloud storage (AWS), and analytics tools.",
        },
        {
          subtitle: "Trainers and Nutritionists",
          text: "When you enroll in a program or nutrition plan, relevant information is shared with your assigned trainer or nutritionist to provide personalized guidance.",
        },
        {
          subtitle: "Legal Requirements",
          text: "We may disclose information if required by law, court order, or governmental regulation, or to protect the rights, property, or safety of SheShape or others.",
        },
        {
          subtitle: "Business Transfers",
          text: "In the event of a merger, acquisition, or sale of assets, your information may be transferred to the acquiring entity.",
        },
        {
          subtitle: "With Your Consent",
          text: "We will not share your information with third parties for their marketing purposes without your explicit consent.",
        },
      ],
    },
    {
      icon: Lock,
      title: "4. Data Security",
      content: [
        {
          subtitle: "Security Measures",
          text: "We implement industry-standard security measures to protect your information, including encryption (SSL/TLS), secure servers, regular security audits, and access controls.",
        },
        {
          subtitle: "Data Storage",
          text: "Your data is stored on secure servers provided by AWS with encryption at rest and in transit. We maintain regular backups to prevent data loss.",
        },
        {
          subtitle: "Employee Access",
          text: "Access to personal information is restricted to authorized employees and contractors who need it to perform their job functions. All personnel are bound by confidentiality agreements.",
        },
        {
          subtitle: "Your Responsibility",
          text: "You are responsible for maintaining the confidentiality of your account credentials. Never share your password with others and notify us immediately of any unauthorized access.",
        },
      ],
    },
    {
      icon: Shield,
      title: "5. Your Rights and Choices",
      content: [
        {
          subtitle: "Access and Correction",
          text: "You have the right to access, review, and update your personal information at any time through your account settings.",
        },
        {
          subtitle: "Data Deletion",
          text: "You can request deletion of your account and personal information by contacting support@sheshape.com. Some information may be retained for legal or legitimate business purposes.",
        },
        {
          subtitle: "Marketing Communications",
          text: "You can opt out of marketing emails by clicking the unsubscribe link in any promotional email or adjusting your notification preferences in your account settings.",
        },
        {
          subtitle: "Cookie Preferences",
          text: "You can control cookie settings through your browser. Note that disabling certain cookies may affect platform functionality.",
        },
        {
          subtitle: "Data Portability",
          text: "You have the right to request a copy of your data in a structured, commonly used format.",
        },
      ],
    },
    {
      icon: Database,
      title: "6. Cookies and Tracking Technologies",
      content: [
        {
          subtitle: "Essential Cookies",
          text: "We use essential cookies to enable core functionality like authentication, security, and session management. These cookies cannot be disabled.",
        },
        {
          subtitle: "Analytics Cookies",
          text: "We use analytics tools to understand how users interact with our platform. This helps us improve user experience and identify issues.",
        },
        {
          subtitle: "Marketing Cookies",
          text: "With your consent, we may use cookies to deliver personalized advertisements and measure campaign effectiveness.",
        },
        {
          subtitle: "Third-Party Cookies",
          text: "Some third-party services (like Stripe, YouTube) may set their own cookies when you use their features on our platform.",
        },
      ],
    },
    {
      icon: UserCheck,
      title: "7. Children's Privacy",
      content: [
        {
          subtitle: "Age Restriction",
          text: "SheShape is not intended for users under 18 years of age. We do not knowingly collect personal information from children.",
        },
        {
          subtitle: "Parental Rights",
          text: "If you believe we have inadvertently collected information from a minor, please contact us immediately so we can delete it.",
        },
      ],
    },
    {
      icon: Shield,
      title: "8. International Data Transfers",
      content: [
        {
          subtitle: "Global Operations",
          text: "Your information may be transferred to and processed in countries other than your country of residence. We ensure appropriate safeguards are in place for international data transfers.",
        },
        {
          subtitle: "EU/UK Users",
          text: "For users in the European Union or United Kingdom, we comply with GDPR requirements and use Standard Contractual Clauses for data transfers.",
        },
      ],
    },
    {
      icon: Lock,
      title: "9. Data Retention",
      content: [
        {
          subtitle: "Retention Period",
          text: "We retain your personal information for as long as your account is active or as needed to provide services. After account deletion, we may retain certain information for legal, tax, or audit purposes.",
        },
        {
          subtitle: "Backup Retention",
          text: "Data in backup systems may persist for up to 90 days after deletion before being permanently removed.",
        },
      ],
    },
    {
      icon: Database,
      title: "10. Changes to This Privacy Policy",
      content: [
        {
          subtitle: "Updates",
          text: "We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. We will notify you of material changes via email or prominent notice on our platform.",
        },
        {
          subtitle: "Your Acceptance",
          text: "Continued use of SheShape after changes to this policy constitutes acceptance of the updated terms.",
        },
      ],
    },
    {
      icon: Shield,
      title: "11. Contact Us",
      content: [
        {
          subtitle: "Privacy Questions",
          text: "If you have questions about this Privacy Policy or how we handle your information, please contact us at:",
        },
        {
          subtitle: "Contact Information",
          text: "Email: privacy@sheshape.com | Support: support@sheshape.com | Address: [Your Business Address]",
        },
        {
          subtitle: "Response Time",
          text: "We aim to respond to all privacy-related inquiries within 48 hours.",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-secondary to-accent1 text-white py-16">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="flex justify-center mb-6">
              <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm">
                <Shield className="h-12 w-12" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Privacy Policy
            </h1>
            <p className="text-xl opacity-90 mb-6">
              Your privacy matters. Learn how we collect, use, and protect your
              personal information.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm">
              <Calendar className="h-4 w-4" />
              <span>Last Updated: {lastUpdated}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Key Commitments */}
      <section className="py-8 bg-green-50 border-y border-green-200">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-4xl mx-auto"
          >
            <h3 className="font-semibold text-green-900 mb-4 text-center">
              Our Privacy Commitments
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <Lock className="h-6 w-6 text-green-600 mb-2" />
                <h4 className="font-semibold text-sm mb-1">
                  Secure & Encrypted
                </h4>
                <p className="text-xs text-neutral-600">
                  Your data is encrypted and protected with industry-standard
                  security
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <Eye className="h-6 w-6 text-green-600 mb-2" />
                <h4 className="font-semibold text-sm mb-1">Transparent</h4>
                <p className="text-xs text-neutral-600">
                  We're clear about what data we collect and how we use it
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <UserCheck className="h-6 w-6 text-green-600 mb-2" />
                <h4 className="font-semibold text-sm mb-1">Your Control</h4>
                <p className="text-xs text-neutral-600">
                  You have full control over your data with easy access and
                  deletion
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Privacy Content */}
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
                  transition={{ delay: 0.05 * index }}
                >
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="bg-primary/10 p-3 rounded-lg">
                          <section.icon className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h2 className="text-2xl font-bold text-neutral-900">
                            {section.title}
                          </h2>
                        </div>
                      </div>
                      <div className="space-y-4 ml-0 md:ml-16">
                        {section.content.map((item, itemIndex) => (
                          <div key={itemIndex}>
                            <h3 className="font-semibold text-neutral-800 mb-2">
                              {item.subtitle}
                            </h3>
                            <p className="text-neutral-700 leading-relaxed text-sm">
                              {item.text}
                            </p>
                          </div>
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
              <Card className="bg-secondary/5 border-secondary/20">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Shield className="h-6 w-6 text-secondary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-neutral-900 mb-2">
                        We Value Your Privacy
                      </h3>
                      <p className="text-sm text-neutral-700 mb-4">
                        At SheShape, protecting your personal information is a
                        top priority. We are committed to transparency,
                        security, and giving you control over your data. If you
                        have any questions or concerns, please don't hesitate to
                        contact us.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">GDPR Compliant</Badge>
                        <Badge variant="secondary">SSL Encrypted</Badge>
                        <Badge variant="secondary">Secure Payment</Badge>
                        <Badge variant="secondary">Data Protection</Badge>
                        <Badge variant="secondary">Your Rights Protected</Badge>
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