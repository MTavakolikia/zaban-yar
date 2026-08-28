'use client';

import { useState } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Save, Loader2, Globe, Bell, Mail, Smartphone, MessageSquare } from 'lucide-react';

export default function SettingsDashboardPage() {
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);

  const [language, setLanguage] = useState('fa');
  const [timezone, setTimezone] = useState('Asia/Tehran');
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    lessonReminder: true,
    bookingUpdate: true,
    newMessage: true,
    marketing: false,
  });

  const toggleNotif = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/dashboard/profile/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, timezone, notifications }),
      });
    } catch {
      // Error handled silently
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardPageShell
      titleKey="settingsTitle"
      descriptionKey="settingsDesc"
      loading={false}
      error={false}
      empty={false}
      action={
        <Button size="sm" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 me-2 animate-spin" /> : <Save className="h-4 w-4 me-2" />}
          {t('common', 'save')}
        </Button>
      }
    >
      <div className="max-w-2xl space-y-6">
        {/* Language & Timezone */}
        <Card className="glass-card shadow-soft">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t('dashPages', 'language')}</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fa">فارسی (Persian)</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ar">العربية (Arabic)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('dashPages', 'timezone')}</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Asia/Tehran">Asia/Tehran (UTC+3:30)</SelectItem>
                  <SelectItem value="Asia/Dubai">Asia/Dubai (UTC+4)</SelectItem>
                  <SelectItem value="Europe/London">Europe/London (UTC+0)</SelectItem>
                  <SelectItem value="America/New_York">America/New York (UTC-5)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="glass-card shadow-soft">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              {t('dashPages', 'notifications')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Notification Channels */}
            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Channels</p>
              {[
                { key: 'email' as const, label: t('dashPages', 'emailNotifications'), icon: Mail },
                { key: 'push' as const, label: t('dashPages', 'pushNotifications'), icon: Smartphone },
                { key: 'sms' as const, label: t('dashPages', 'smsNotifications'), icon: MessageSquare },
              ].map((channel) => (
                <div key={channel.key} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <channel.icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{channel.label}</span>
                  </div>
                  <Switch checked={notifications[channel.key]} onCheckedChange={() => toggleNotif(channel.key)} />
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-3">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Types</p>
              {[
                { key: 'lessonReminder' as const, label: 'Lesson reminders' },
                { key: 'bookingUpdate' as const, label: 'Booking updates' },
                { key: 'newMessage' as const, label: 'New messages' },
                { key: 'marketing' as const, label: 'Marketing emails' },
              ].map((type) => (
                <div key={type.key} className="flex items-center justify-between">
                  <span className="text-sm">{type.label}</span>
                  <Switch checked={notifications[type.key]} onCheckedChange={() => toggleNotif(type.key)} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardPageShell>
  );
}