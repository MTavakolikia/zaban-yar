'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plug, Settings, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { fadeUpItem } from '@/lib/animations';

interface Integration {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'pending';
  description: string;
  logo?: string;
}

const statusColor: Record<string, string> = {
  connected: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  disconnected: 'bg-muted text-muted-foreground',
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
};

export default function IntegrationsDashboardPage() {
  const { t } = useTranslation();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/integrations');
        if (!res.ok) throw new Error();
        const json = await res.json();
        setIntegrations(Array.isArray(json) ? json : json.data ?? json.items ?? []);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <DashboardPageShell
      titleKey="integrationsTitle"
      descriptionKey="integrationsDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={integrations.length === 0}
      emptyIcon={Plug}
      emptyTitleKey="noIntegrations"
      emptyDescriptionKey="noDataDesc"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {integrations.map((integration, i) => (
          <motion.div key={integration.id} {...fadeUpItem(i)}>
            <Card className="glass-card shadow-soft hover:shadow-elevated transition-shadow duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Plug className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-base font-semibold">{integration.name}</CardTitle>
                  </div>
                  <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', statusColor[integration.status] ?? 'bg-muted text-muted-foreground')}>
                    {integration.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{integration.description}</p>
                <div className="flex gap-2">
                  {integration.status === 'connected' ? (
                    <>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Settings className="h-4 w-4 me-2" />Configure
                      </Button>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" className="flex-1">
                      <ExternalLink className="h-4 w-4 me-2" />Connect
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </DashboardPageShell>
  );
}