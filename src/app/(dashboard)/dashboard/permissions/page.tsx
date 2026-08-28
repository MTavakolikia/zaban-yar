'use client';

import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Shield } from 'lucide-react';
import { PERMISSIONS } from '@/lib/permissions';
import { useState } from 'react';

// Group permissions by module
function groupPermissions() {
  const groups: Record<string, { key: string; label: string }[]> = {};
  for (const [key, label] of Object.entries(PERMISSIONS)) {
    const mod = key.split('.')[0];
    if (!groups[mod]) groups[mod] = [];
    groups[mod].push({ key, label });
  }
  return groups;
}

const permissionGroups = groupPermissions();

export default function PermissionsDashboardPage() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const togglePermission = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleModule = (module: string, keys: string[]) => {
    const allSelected = keys.every((k) => selected.has(k));
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        keys.forEach((k) => next.delete(k));
      } else {
        keys.forEach((k) => next.add(k));
      }
      return next;
    });
  };

  return (
    <DashboardPageShell
      titleKey="permissionsTitle"
      descriptionKey="permissionsDesc"
      loading={false}
      error={false}
      empty={false}
    >
      <div className="space-y-6">
        {Object.entries(permissionGroups).map(([module, perms]) => {
          const allSelected = perms.every((p) => selected.has(p.key));
          return (
            <Card key={module} className="glass-card shadow-soft">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold capitalize flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    {module}
                  </CardTitle>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={() => toggleModule(module, perms.map((p) => p.key))}
                    />
                    <span className="text-muted-foreground">Select all</span>
                  </label>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {perms.map((perm) => (
                    <label
                      key={perm.key}
                      className="flex items-center gap-2 text-sm cursor-pointer rounded-lg p-2 hover:bg-muted/50 transition-colors"
                    >
                      <Checkbox
                        checked={selected.has(perm.key)}
                        onCheckedChange={() => togglePermission(perm.key)}
                      />
                      <span>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </DashboardPageShell>
  );
}