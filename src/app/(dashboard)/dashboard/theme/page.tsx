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


export default function ThemeDashboardPage() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-64" /><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-24 rounded-xl" />)}</div><Skeleton className="h-64 w-full rounded-xl" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold flex items-center gap-3"><Palette className="w-6 h-6" />Theme</h1><p className="text-muted-foreground text-sm mt-1">Customize the appearance</p></div>

      <Card className="glass-card max-w-2xl"><CardContent className="p-6 sm:p-8 space-y-6"><h2 className="text-xl font-bold mb-4">Theme Settings</h2><div><label className="text-sm font-medium mb-1.5 block">Primary Color</label><div className="flex gap-3">{["#10b981","#3b82f6","#8b5cf6","#f59e0b","#ef4444","#06b6d4"].map(c=><div key={c} className="w-10 h-10 rounded-lg cursor-pointer border-2 border-transparent hover:border-foreground transition-colors" style={{backgroundColor:c}} />).join("")}</div></div><div><label className="text-sm font-medium mb-1.5 block">Border Radius</label><Input type="range" min="0" max="24" defaultValue="12" className="w-full" /></div><Button>Save Theme</Button></CardContent></Card>    </div>
  );
}
