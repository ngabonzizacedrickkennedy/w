"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "react-toastify";
import { Save, Mail, Shield, Globe, Database } from "lucide-react";

export default function AdminSettingsPage() {
  const [isLoading, setIsLoading] = useState(false);
  
  // General settings
  const [generalSettings, setGeneralSettings] = useState({
    siteName: "SheShape",
    siteDescription: "Your fitness journey starts here",
    contactEmail: "contact@sheshape.com",
    supportEmail: "support@sheshape.com",
  });

  // Email settings
  const [emailSettings, setEmailSettings] = useState({
    smtpHost: "smtp.gmail.com",
    smtpPort: "587",
    smtpUser: "",
    smtpPassword: "",
    emailFrom: "noreply@sheshape.com",
  });

  // Feature flags
  const [features, setFeatures] = useState({
    userRegistration: true,
    emailVerification: true,
    socialLogin: false,
    maintenanceMode: false,
  });

  const handleSaveGeneral = async () => {
    setIsLoading(true);
    try {
      // TODO: Add API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success("General settings saved successfully");
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveEmail = async () => {
    setIsLoading(true);
    try {
      // TODO: Add API call to save email settings
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success("Email settings saved successfully");
    } catch (error) {
      toast.error("Failed to save email settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveFeatures = async () => {
    setIsLoading(true);
    try {
      // TODO: Add API call to save feature flags
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success("Feature flags updated successfully");
    } catch (error) {
      toast.error("Failed to update feature flags");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Settings</h1>
        <p className="text-neutral-600 mt-2">
          Configure system-wide settings and preferences
        </p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">
            <Globe className="w-4 h-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="email">
            <Mail className="w-4 h-4 mr-2" />
            Email
          </TabsTrigger>
          <TabsTrigger value="features">
            <Shield className="w-4 h-4 mr-2" />
            Features
          </TabsTrigger>
          <TabsTrigger value="database">
            <Database className="w-4 h-4 mr-2" />
            Database
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Configure basic site information and contact details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="siteName">Site Name</Label>
                <Input
                  id="siteName"
                  value={generalSettings.siteName}
                  onChange={(e) =>
                    setGeneralSettings({ ...generalSettings, siteName: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="siteDescription">Site Description</Label>
                <Textarea
                  id="siteDescription"
                  value={generalSettings.siteDescription}
                  onChange={(e) =>
                    setGeneralSettings({ ...generalSettings, siteDescription: e.target.value })
                  }
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={generalSettings.contactEmail}
                  onChange={(e) =>
                    setGeneralSettings({ ...generalSettings, contactEmail: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="supportEmail">Support Email</Label>
                <Input
                  id="supportEmail"
                  type="email"
                  value={generalSettings.supportEmail}
                  onChange={(e) =>
                    setGeneralSettings({ ...generalSettings, supportEmail: e.target.value })
                  }
                />
              </div>

              <Button onClick={handleSaveGeneral} disabled={isLoading}>
                <Save className="w-4 h-4 mr-2" />
                {isLoading ? "Saving..." : "Save General Settings"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle>Email Configuration</CardTitle>
              <CardDescription>
                Configure SMTP settings for sending emails
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smtpHost">SMTP Host</Label>
                  <Input
                    id="smtpHost"
                    value={emailSettings.smtpHost}
                    onChange={(e) =>
                      setEmailSettings({ ...emailSettings, smtpHost: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="smtpPort">SMTP Port</Label>
                  <Input
                    id="smtpPort"
                    value={emailSettings.smtpPort}
                    onChange={(e) =>
                      setEmailSettings({ ...emailSettings, smtpPort: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="smtpUser">SMTP Username</Label>
                <Input
                  id="smtpUser"
                  value={emailSettings.smtpUser}
                  onChange={(e) =>
                    setEmailSettings({ ...emailSettings, smtpUser: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="smtpPassword">SMTP Password</Label>
                <Input
                  id="smtpPassword"
                  type="password"
                  value={emailSettings.smtpPassword}
                  onChange={(e) =>
                    setEmailSettings({ ...emailSettings, smtpPassword: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emailFrom">Email From Address</Label>
                <Input
                  id="emailFrom"
                  type="email"
                  value={emailSettings.emailFrom}
                  onChange={(e) =>
                    setEmailSettings({ ...emailSettings, emailFrom: e.target.value })
                  }
                />
              </div>

              <Button onClick={handleSaveEmail} disabled={isLoading}>
                <Save className="w-4 h-4 mr-2" />
                {isLoading ? "Saving..." : "Save Email Settings"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Feature Flags */}
        <TabsContent value="features">
          <Card>
            <CardHeader>
              <CardTitle>Feature Flags</CardTitle>
              <CardDescription>
                Enable or disable system features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="userRegistration">User Registration</Label>
                  <p className="text-sm text-neutral-600">
                    Allow new users to register
                  </p>
                </div>
                <Switch
                  id="userRegistration"
                  checked={features.userRegistration}
                  onCheckedChange={(checked) =>
                    setFeatures({ ...features, userRegistration: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="emailVerification">Email Verification</Label>
                  <p className="text-sm text-neutral-600">
                    Require email verification for new accounts
                  </p>
                </div>
                <Switch
                  id="emailVerification"
                  checked={features.emailVerification}
                  onCheckedChange={(checked) =>
                    setFeatures({ ...features, emailVerification: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="socialLogin">Social Login</Label>
                  <p className="text-sm text-neutral-600">
                    Enable login with Google, Facebook, etc.
                  </p>
                </div>
                <Switch
                  id="socialLogin"
                  checked={features.socialLogin}
                  onCheckedChange={(checked) =>
                    setFeatures({ ...features, socialLogin: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="maintenanceMode" className="text-destructive">
                    Maintenance Mode
                  </Label>
                  <p className="text-sm text-neutral-600">
                    Put the site in maintenance mode (users cannot access)
                  </p>
                </div>
                <Switch
                  id="maintenanceMode"
                  checked={features.maintenanceMode}
                  onCheckedChange={(checked) =>
                    setFeatures({ ...features, maintenanceMode: checked })
                  }
                />
              </div>

              <Button onClick={handleSaveFeatures} disabled={isLoading}>
                <Save className="w-4 h-4 mr-2" />
                {isLoading ? "Saving..." : "Save Feature Flags"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Database Settings */}
        <TabsContent value="database">
          <Card>
            <CardHeader>
              <CardTitle>Database Information</CardTitle>
              <CardDescription>
                View database connection and statistics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-neutral-600">Database Type</Label>
                  <p className="font-medium">MySQL</p>
                </div>
                <div>
                  <Label className="text-neutral-600">Database Name</Label>
                  <p className="font-medium">she_shapedb</p>
                </div>
                <div>
                  <Label className="text-neutral-600">Connection Status</Label>
                  <p className="font-medium text-green-600">Connected</p>
                </div>
                <div>
                  <Label className="text-neutral-600">Port</Label>
                  <p className="font-medium">3306</p>
                </div>
              </div>

              <div className="pt-4">
                <p className="text-sm text-neutral-600">
                  For database configuration changes, please update your application.properties file.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}