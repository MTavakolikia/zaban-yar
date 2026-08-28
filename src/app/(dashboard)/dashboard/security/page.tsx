'use client';

import { useState } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Save, Loader2, Shield, Smartphone, Monitor, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Session {
  id: string;
  device: string;
  location: string;
  lastSeen: string;
  current: boolean;
}

export default function SecurityDashboardPage() {
  const { t } = useTranslation();
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirm: '' });
  const [twoFactor, setTwoFactor] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saving2fa, setSaving2fa] = useState(false);

  const sessions: Session[] = [
    { id: '1', device: 'Chrome on MacOS', location: 'Tehran, Iran', lastSeen: 'Now', current: true },
    { id: '2', device: 'Safari on iPhone', location: 'Tehran, Iran', lastSeen: '2 hours ago', current: false },
    { id: '3', device: 'Firefox on Windows', location: 'Istanbul, Turkey', lastSeen: '3 days ago', current: false },
  ];

  const handlePasswordChange = async () => {
    if (passwordForm.newPass !== passwordForm.confirm) return;
    setSaving(true);
    try {
      await fetch('/api/dashboard/profile/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'changePassword', ...passwordForm }),
      });
      setPasswordForm({ current: '', newPass: '', confirm: '' });
    } catch {
      // Error handled silently
    } finally {
      setSaving(false);
    }
  };

  const handleToggle2FA = async () => {
    setSaving2fa(true);
    try {
      await fetch('/api/dashboard/profile/security', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle2fa', enabled: !twoFactor }),
      });
      setTwoFactor(!twoFactor);
    } catch {
      // Error handled silently
    } finally {
      setSaving2fa(false);
    }
  };

  const getDeviceIcon = (device: string) => {
    if (device.includes('iPhone') || device.includes('Android')) return Smartphone;
    if (device.includes('Chrome') || device.includes('Firefox') || device.includes('Safari')) return Monitor;
    return Globe;
  };

  return (
    <DashboardPageShell
      titleKey="securityTitle"
      descriptionKey="securityDesc"
      loading={false}
      error={false}
      empty={false}
    >
      <div className="max-w-2xl space-y-6">
        {/* Change Password */}
        <Card className="glass-card shadow-soft">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              {t('dashPages', 'changePassword')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPass">{t('dashPages', 'currentPassword')}</Label>
              <Input
                id="currentPass"
                type="password"
                value={passwordForm.current}
                onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="newPass">{t('dashPages', 'newPassword')}</Label>
                <Input
                  id="newPass"
                  type="password"
                  value={passwordForm.newPass}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPass: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPass">{t('dashPages', 'confirmPassword')}</Label>
                <Input
                  id="confirmPass"
                  type="password"
                  value={passwordForm.confirm}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                />
              </div>
            </div>
            <Button onClick={handlePasswordChange} disabled={saving} size="sm">
              {saving ? <Loader2 className="h-4 w-4 me-2 animate-spin" /> : <Save className="h-4 w-4 me-2" />}
              {t('common', 'save')}
            </Button>
          </CardContent>
        </Card>

        {/* 2FA */}
        <Card className="glass-card shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">{t('dashPages', 'twoFactor')}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Add an extra layer of security to your account
                </p>
              </div>
              <Switch
                checked={twoFactor}
                onCheckedChange={handleToggle2FA}
                disabled={saving2fa}
              />
            </div>
          </CardContent>
        </Card>

        {/* Active Sessions */}
        <Card className="glass-card shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">{t('dashPages', 'activeSessions')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {sessions.map((session) => {
              const Icon = getDeviceIcon(session.device);
              return (
                <div key={session.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{session.device}</p>
                      {session.current && (
                        <Badge variant="default" className="text-[10px] px-1.5 py-0">Current</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {session.location} · {t('dashPages', 'lastSeen')} {session.lastSeen}
                    </p>
                  </div>
                  {!session.current && (
                    <Button variant="ghost" size="sm" className="text-destructive text-xs shrink-0">
                      Revoke
                    </Button>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </DashboardPageShell>
  );
}