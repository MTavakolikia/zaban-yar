'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2 } from 'lucide-react';

interface ProfileData {
  firstName: string;
  lastName: string;
  displayName: string;
  bio: string;
  phone: string;
  avatar: string;
}

export default function ProfileEditDashboardPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState<ProfileData>({
    firstName: '',
    lastName: '',
    displayName: '',
    bio: '',
    phone: '',
    avatar: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/profile');
        if (!res.ok) throw new Error();
        const json = await res.json();
        const data = json.data ?? json;
        setForm({
          firstName: data.firstName ?? '',
          lastName: data.lastName ?? '',
          displayName: data.displayName ?? '',
          bio: data.bio ?? '',
          phone: data.phone ?? '',
          avatar: data.avatar ?? '',
        });
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/dashboard/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } catch {
      // Error handled silently
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardPageShell
      titleKey="profileEditTitle"
      descriptionKey="profileEditDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={false}
      action={
        <Button size="sm" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 me-2 animate-spin" /> : <Save className="h-4 w-4 me-2" />}
          {t('common', 'save')}
        </Button>
      }
    >
      <Card className="glass-card shadow-soft max-w-2xl">
        <CardContent className="p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstName">{t('dashPages', 'firstName')}</Label>
              <Input
                id="firstName"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">{t('dashPages', 'lastName')}</Label>
              <Input
                id="lastName"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="displayName">{t('dashPages', 'displayName')}</Label>
            <Input
              id="displayName"
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">{t('dashPages', 'bio')}</Label>
            <Textarea
              id="bio"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">{t('dashPages', 'phone')}</Label>
            <Input
              id="phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              type="tel"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="avatar">{t('dashPages', 'avatar')}</Label>
            <Input
              id="avatar"
              value={form.avatar}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              placeholder="https://..."
            />
          </div>
        </CardContent>
      </Card>
    </DashboardPageShell>
  );
}