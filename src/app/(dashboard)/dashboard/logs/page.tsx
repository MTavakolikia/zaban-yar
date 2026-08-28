'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { ScrollText, Search, Download } from 'lucide-react';

interface LogEntry {
  id: string;
  action: string;
  resource: string;
  user: string;
  ip: string;
  timestamp: string;
}

export default function LogsDashboardPage() {
  const { t } = useTranslation();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/logs');
        if (!res.ok) throw new Error();
        const json = await res.json();
        setLogs(Array.isArray(json) ? json : json.data ?? json.items ?? []);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filtered = logs.filter((l) =>
    !search || JSON.stringify(l).toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <DashboardPageShell
      titleKey="logsTitle"
      descriptionKey="logsDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={logs.length === 0}
      emptyIcon={ScrollText}
      emptyTitleKey="noLogs"
      emptyDescriptionKey="noDataDesc"
      action={
        <Button size="sm" variant="outline">
          <Download className="h-4 w-4 me-2" />
          Export
        </Button>
      }
    >
      <div className="relative max-w-sm">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t('common', 'search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="ps-9"
        />
      </div>

      <Card className="glass-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('dashPages', 'action')}</TableHead>
                <TableHead>{t('dashPages', 'resource')}</TableHead>
                <TableHead>User</TableHead>
                <TableHead>IP</TableHead>
                <TableHead>{t('dashPages', 'timestamp')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">{log.action}</TableCell>
                  <TableCell className="text-muted-foreground">{log.resource}</TableCell>
                  <TableCell>{log.user}</TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">{log.ip}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{log.timestamp}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </DashboardPageShell>
  );
}