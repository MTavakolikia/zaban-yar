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
import { BookOpen, Plus, Search, MoreHorizontal, Eye, Edit, XCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Lesson {
  id: string;
  student: string;
  tutor: string;
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  price: number;
}

const statusColor: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function LessonsDashboardPage() {
  const { t } = useTranslation();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/lessons');
        if (!res.ok) throw new Error();
        const json = await res.json();
        setLessons(Array.isArray(json) ? json : json.data ?? json.items ?? []);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filtered = lessons.filter((l) =>
    !search || JSON.stringify(l).toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <DashboardPageShell
      titleKey="lessonsTitle"
      descriptionKey="lessonsDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={lessons.length === 0}
      emptyIcon={BookOpen}
      emptyTitleKey="noLessons"
      emptyDescriptionKey="noLessonsDesc"
      action={
        <Button size="sm">
          <Plus className="h-4 w-4 me-2" />
          {t('common', 'create')}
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
                <TableHead>Student</TableHead>
                <TableHead>Tutor</TableHead>
                <TableHead>{t('dashPages', 'colDate')}</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>{t('dashPages', 'colStatus')}</TableHead>
                <TableHead>{t('dashPages', 'colAmount')}</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((lesson) => (
                <TableRow key={lesson.id}>
                  <TableCell className="font-medium">{lesson.student}</TableCell>
                  <TableCell>{lesson.tutor}</TableCell>
                  <TableCell className="text-muted-foreground">{lesson.date}</TableCell>
                  <TableCell>{lesson.time}</TableCell>
                  <TableCell>{lesson.duration} min</TableCell>
                  <TableCell>
                    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', statusColor[lesson.status] ?? 'bg-muted text-muted-foreground')}>
                      {lesson.status}
                    </span>
                  </TableCell>
                  <TableCell>${lesson.price?.toFixed(2)}</TableCell>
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
                          <Edit className="h-4 w-4 me-2" />Edit
                        </DropdownMenuItem>
                        {lesson.status === 'scheduled' && (
                          <DropdownMenuItem>
                            <CheckCircle className="h-4 w-4 me-2" />Complete
                          </DropdownMenuItem>
                        )}
                        {lesson.status === 'scheduled' && (
                          <DropdownMenuItem className="text-destructive">
                            <XCircle className="h-4 w-4 me-2" />Cancel
                          </DropdownMenuItem>
                        )}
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