import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings as SettingsIcon, Globe, Image, Share2, Layout, Search, Shield, Mail, Lock } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import GeneralSettings from "@/components/admin/settings/GeneralSettings";
import LogoBrandingSettings from "@/components/admin/settings/LogoBrandingSettings";
import SocialMediaSettings from "@/components/admin/settings/SocialMediaSettings";
import HeaderFooterSettings from "@/components/admin/settings/HeaderFooterSettings";
import SeoSettings from "@/components/admin/settings/SeoSettings";
import SecuritySettings from "@/components/admin/settings/SecuritySettings";
import EmailNotificationSettings from "@/components/admin/settings/EmailNotificationSettings";
import PermissionSettings from "@/components/admin/settings/PermissionSettings";

export default function Settings() {
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "general";
  const { settings, loading, saveMultiple, refetch } = useSettings();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
        <SettingsIcon className="w-6 h-6" /> Settings
      </h1>

      <Tabs defaultValue={defaultTab} className="space-y-6">
        <TabsList className="flex flex-wrap h-auto gap-1 bg-muted/50 p-1 rounded-xl">
          <TabsTrigger value="general" className="gap-1.5 text-xs sm:text-sm"><Globe className="w-4 h-4" /> General</TabsTrigger>
          <TabsTrigger value="branding" className="gap-1.5 text-xs sm:text-sm"><Image className="w-4 h-4" /> Logo & Branding</TabsTrigger>
          <TabsTrigger value="social" className="gap-1.5 text-xs sm:text-sm"><Share2 className="w-4 h-4" /> Social Media</TabsTrigger>
          <TabsTrigger value="header-footer" className="gap-1.5 text-xs sm:text-sm"><Layout className="w-4 h-4" /> Header & Footer</TabsTrigger>
          <TabsTrigger value="seo" className="gap-1.5 text-xs sm:text-sm"><Search className="w-4 h-4" /> SEO</TabsTrigger>
          <TabsTrigger value="email" className="gap-1.5 text-xs sm:text-sm"><Mail className="w-4 h-4" /> Email Notifications</TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5 text-xs sm:text-sm"><Shield className="w-4 h-4" /> Security</TabsTrigger>
          <TabsTrigger value="permissions" className="gap-1.5 text-xs sm:text-sm"><Lock className="w-4 h-4" /> Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <GeneralSettings settings={settings} onSave={saveMultiple} />
        </TabsContent>
        <TabsContent value="branding">
          <LogoBrandingSettings settings={settings} onSave={saveMultiple} refetch={refetch} />
        </TabsContent>
        <TabsContent value="social">
          <SocialMediaSettings settings={settings} onSave={saveMultiple} />
        </TabsContent>
        <TabsContent value="header-footer">
          <HeaderFooterSettings settings={settings} onSave={saveMultiple} />
        </TabsContent>
        <TabsContent value="seo">
          <SeoSettings settings={settings} onSave={saveMultiple} refetch={refetch} />
        </TabsContent>
        <TabsContent value="email">
          <EmailNotificationSettings settings={settings} onSave={saveMultiple} />
        </TabsContent>
        <TabsContent value="security">
          <SecuritySettings />
        </TabsContent>
        <TabsContent value="permissions">
          <PermissionSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}
