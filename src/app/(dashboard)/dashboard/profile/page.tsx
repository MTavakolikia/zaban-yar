'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { User, Mail, Shield, Calendar, BookOpen, Clock, Edit } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { easeOutExpo } from '@/lib/animations';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  displayName: string;
  bio: string;
  phone: string;
  avatar: string;
  role: string;
  joinDate: string;
  stats: {
    totalLessons: number;
    completedLessons: number;
    totalHours: number;
  };
}

export default function ProfileDashboardPage() {
  const { t } = useTranslation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/dashboard/profile');
        if (!res.ok) throw new Error();
        const json = await res.json();
        setProfile(json.data ?? json);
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
      titleKey="profileTitle"
      descriptionKey="profileDesc"
      loading={loading}
      error={error}
      onRetry={() => window.location.reload()}
      empty={false}
      action={
        <Link href="/dashboard/profile/edit">
          <Button size="sm">
            <Edit className="h-4 w-4 me-2" />
            {t('common', 'edit')}
          </Button>
        </Link>
      }
    >
      {profile && (
        <>
          {/* Profile Header */}
          <Card className="glass-card shadow-soft">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile.avatar} alt={profile.name} />
                  <AvatarFallback className="text-xl">
                    {profile.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 text-center sm:text-start">
                  <h2 className="text-xl font-bold">{profile.displayName || profile.name}</h2>
                  <p className="text-sm text-muted-foreground mt-0.5">{profile.bio || 'No bio yet'}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-3 justify-center sm:justify-start">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      {profile.email}
                    </div>
                    <Badge variant="secondary" className="capitalize">
                      <Shield className="h-3 w-3 me-1" />
                      {profile.role}
                    </Badge>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      Joined {profile.joinDate}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: easeOutExpo }}
            >
              <Card className="glass-card shadow-soft">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{profile.stats?.totalLessons ?? 0}</p>
                    <p className="text-xs text-muted-foreground">Total Lessons</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.16, ease: easeOutExpo }}
            >
              <Card className="glass-card shadow-soft">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <User className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{profile.stats?.completedLessons ?? 0}</p>
                    <p className="text-xs text-muted-foreground">Completed</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.22, ease: easeOutExpo }}
            >
              <Card className="glass-card shadow-soft">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{profile.stats?.totalHours ?? 0}h</p>
                    <p className="text-xs text-muted-foreground">Total Hours</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </>
      )}
    </DashboardPageShell>
  );
}