'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MessageCircle, Search, MoreHorizontal, Check, X, Trash2, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Comment {
  id: string;
  author: string;
  post: string;
  content: string;
  status: 'approved' | 'pending' | 'rejected';
  date: string;
}

const statusColor: Record<string, string> = {
  approved: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function CommentsDashboardPage() {
  const { t } = useTranslation();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/blog?type=comments');
        if (!res.ok) throw new Error();
        const json = await res.json();
        setComments(Array.isArray(json) ? json : json.data ?? json.items ?? []);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filtered = comments.filter((c) =>
    !search || JSON.stringify(c).toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <DashboardPageShell
      titleKey="commentsTitle"
      descriptionKey="commentsDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={comments.length === 0}
      emptyIcon={MessageCircle}
      emptyTitleKey="noComments"
      emptyDescriptionKey="noDataDesc"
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
                <TableHead>Author</TableHead>
                <TableHead>Post</TableHead>
                <TableHead>Content</TableHead>
                <TableHead>{t('dashPages', 'colStatus')}</TableHead>
                <TableHead>{t('dashPages', 'colDate')}</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((comment) => (
                <TableRow key={comment.id}>
                  <TableCell className="font-medium">{comment.author}</TableCell>
                  <TableCell className="text-muted-foreground max-w-32 truncate">{comment.post}</TableCell>
                  <TableCell className="max-w-48 truncate text-sm">{comment.content}</TableCell>
                  <TableCell>
                    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', statusColor[comment.status] ?? 'bg-muted text-muted-foreground')}>
                      {comment.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{comment.date}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="h-4 w-4 me-2" />View
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Check className="h-4 w-4 me-2" />{t('dashPages', 'approve')}
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <X className="h-4 w-4 me-2" />{t('dashPages', 'reject')}
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="h-4 w-4 me-2" />{t('common', 'delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </DashboardPageShell>
  );
}