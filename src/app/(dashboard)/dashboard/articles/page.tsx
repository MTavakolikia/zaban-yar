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
import { FileText, Plus, Search, MoreHorizontal, Edit, Trash2, Eye } from 'lucide-react';

interface Article {
  id: string;
  title: string;
  categoryName: string;
  category: { id: string; name: string; slug: string } | null;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  viewCount: number;
}

const statusVariant: Record<string, 'default' | 'secondary' | 'outline'> = {
  PUBLISHED: 'default',
  DRAFT: 'secondary',
  PENDING: 'outline',
  ARCHIVED: 'outline',
};

export default function ArticlesDashboardPage() {
  const { t } = useTranslation();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/blog');
        if (!res.ok) throw new Error();
        const json = await res.json();
        const raw = Array.isArray(json) ? json : json.data ?? json.items ?? json.posts ?? [];
        setArticles(raw);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filtered = articles.filter((a) =>
    !search || JSON.stringify(a).toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <DashboardPageShell
      titleKey="articlesTitle"
      descriptionKey="articlesDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={articles.length === 0}
      emptyIcon={FileText}
      emptyTitleKey="noPosts"
      emptyDescriptionKey="noDataDesc"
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
                <TableHead>{t('dashPages', 'colName')}</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>{t('dashPages', 'colStatus')}</TableHead>
                <TableHead>{t('dashPages', 'colDate')}</TableHead>
                <TableHead>Views</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((article) => (
                <TableRow key={article.id}>
                  <TableCell className="font-medium">{article.title}</TableCell>
                  <TableCell>{article.categoryName || '-'}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[article.status] ?? 'secondary'}>
                      {article.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{article.publishedAt ? new Date(article.publishedAt).toLocaleDateString() : new Date(article.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>{article.viewCount?.toLocaleString()}</TableCell>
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
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="h-4 w-4 me-2" />Delete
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