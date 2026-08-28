'use client';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/empty-state';
import {
  User, Settings, Shield, Bell, Calendar, MessageSquare, BookOpen, Users, DollarSign,
  FileText, Tag, Image, MessageCircle, Layout, Navigation, Palette, Search, BarChart3,
  Receipt, Wallet, Gift, UserPlus, Lock, Server, FileDown, Plug, Mail, Bot, HeadphonesIcon,
  HelpCircle, TrendingUp, Eye, Star, Clock, AlertCircle, CheckCircle, ChevronRight, Plus, Filter, Download
} from 'lucide-react';


export default function SystemSettingsDashboardPage() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-64" /><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-24 rounded-xl" />)}</div><Skeleton className="h-64 w-full rounded-xl" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold flex items-center gap-3"><Server className="w-6 h-6" />System Settings</h1><p className="text-muted-foreground text-sm mt-1">Configure system settings</p></div>

      <Card className="glass-card max-w-2xl"><CardContent className="p-6 sm:p-8 space-y-6"><h2 className="text-xl font-bold mb-4">System Settings</h2><div className="space-y-4"><div><label className="text-sm font-medium mb-1.5 block">Platform Name</label><Input defaultValue="ZabanYar" /></div><div><label className="text-sm font-medium mb-1.5 block">Support Email</label><Input defaultValue="support@zabanyar.com" /></div><div><label className="text-sm font-medium mb-1.5 block">Default Language</label><Input defaultValue="fa" /></div><div className="flex items-center justify-between p-4 rounded-xl border"><div><p className="font-medium">Maintenance Mode</p><p className="text-sm text-muted-foreground">Temporarily disable public access</p></div><input type="checkbox" className="w-5 h-5" /></div></div><Button>Save Settings</Button></CardContent></Card>    </div>
  );
}
