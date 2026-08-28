'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageSquare, Search, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { fadeUpItem } from '@/lib/animations';

interface Conversation {
  id: string;
  user: string;
  avatar?: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
}

export default function MessagesDashboardPage() {
  const { t } = useTranslation();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/messages');
        if (!res.ok) throw new Error();
        const json = await res.json();
        setConversations(Array.isArray(json) ? json : json.data ?? json.items ?? []);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filtered = conversations.filter((c) =>
    !search || JSON.stringify(c).toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <DashboardPageShell
      titleKey="messagesTitle"
      descriptionKey="messagesDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={conversations.length === 0}
      emptyIcon={MessageSquare}
      emptyTitleKey="noMessages"
      emptyDescriptionKey="noMessagesDesc"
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
        <CardContent className="p-0 divide-y">
          {filtered.map((conv, i) => (
            <motion.div
              key={conv.id}
              {...fadeUpItem(i, { stagger: 0.04 })}
              className={cn(
                'flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors cursor-pointer',
                conv.unreadCount > 0 && 'bg-primary/5',
              )}
            >
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-sm font-medium text-primary">
                  {conv.user?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className={cn('text-sm', conv.unreadCount > 0 && 'font-semibold')}>
                    {conv.user}
                  </p>
                  <span className="text-xs text-muted-foreground shrink-0">{conv.time}</span>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-sm text-muted-foreground truncate">{conv.lastMessage}</p>
                  <div className="flex items-center gap-2 shrink-0 ms-2">
                    {conv.unreadCount > 0 && (
                      <Badge className="h-5 min-w-5 text-[10px] px-1.5 flex items-center justify-center">
                        {conv.unreadCount}
                      </Badge>
                    )}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </DashboardPageShell>
  );
}