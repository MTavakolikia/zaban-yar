'use client';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/empty-state';
import { Users, Plus, Filter, Download } from 'lucide-react';

export default function UsersDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<unknown[]>([]);
  useEffect(() => {
    const t = setTimeout(() => {
      setData([]);
      setLoading(false);
    }, 600);
    return () => clearTimeout(t);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Users className="w-6 h-6" />Users
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Manage user accounts</p>
        </div>
        <Button size="sm" className="gap-2 press-effect">
          <Plus className="w-4 h-4" /> Add New
        </Button>
      </div>

      <Card className="glass-card overflow-hidden">
        <CardContent className="p-0">
          <div className="flex items-center gap-4 p-4 border-b">
            <Input placeholder="Search..." className="max-w-xs h-9" />
            <Button variant="outline" size="sm" className="gap-2">
              <Filter className="w-4 h-4" /> Filter
            </Button>
            <div className="flex-1" />
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" /> Export
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-start text-xs font-medium text-muted-foreground px-4 py-3">Name</th>
                  <th className="text-start text-xs font-medium text-muted-foreground px-4 py-3">Email</th>
                  <th className="text-start text-xs font-medium text-muted-foreground px-4 py-3">Role</th>
                  <th className="text-start text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                  <th className="text-start text-xs font-medium text-muted-foreground px-4 py-3">Joined</th>
                  <th className="text-end text-xs font-medium text-muted-foreground px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-16 text-muted-foreground">
                      <EmptyState icon={Users} title="No data yet" description="Items will appear here once created." />
                    </td>
                  </tr>
                ) : (
                  <>
                    <tr key="1" className="border-b hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 text-sm">Admin User</td>
                      <td className="px-4 py-3 text-sm">admin@zabanyar.com</td>
                      <td className="px-4 py-3 text-sm">ADMIN</td>
                      <td className="px-4 py-3 text-sm">Active</td>
                      <td className="px-4 py-3 text-sm">2024-01-01</td>
                      <td className="px-4 py-3 text-end">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm">Edit</Button>
                          <Button variant="ghost" size="sm" className="text-destructive">Delete</Button>
                        </div>
                      </td>
                    </tr>
                    <tr key="2" className="border-b hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 text-sm">John Tutor</td>
                      <td className="px-4 py-3 text-sm">john@example.com</td>
                      <td className="px-4 py-3 text-sm">TUTOR</td>
                      <td className="px-4 py-3 text-sm">Active</td>
                      <td className="px-4 py-3 text-sm">2024-06-15</td>
                      <td className="px-4 py-3 text-end">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm">Edit</Button>
                          <Button variant="ghost" size="sm" className="text-destructive">Delete</Button>
                        </div>
                      </td>
                    </tr>
                    <tr key="3" className="border-b hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 text-sm">Jane Student</td>
                      <td className="px-4 py-3 text-sm">jane@example.com</td>
                      <td className="px-4 py-3 text-sm">STUDENT</td>
                      <td className="px-4 py-3 text-sm">Active</td>
                      <td className="px-4 py-3 text-sm">2024-09-20</td>
                      <td className="px-4 py-3 text-end">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm">Edit</Button>
                          <Button variant="ghost" size="sm" className="text-destructive">Delete</Button>
                        </div>
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}