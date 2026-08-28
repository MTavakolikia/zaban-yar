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


export default function DashboardDashboardPage() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-64" /><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-24 rounded-xl" />)}</div><Skeleton className="h-64 w-full rounded-xl" /></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold flex items-center gap-3"><BarChart3 className="w-6 h-6" />Dashboard</h1><p className="text-muted-foreground text-sm mt-1">Overview of your activity and key metrics</p></div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><Card className="glass-card"><CardContent className="p-4 flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Users className="w-5 h-5 text-primary" /></div><div><p className="text-2xl font-bold">1,234</p><p className="text-xs text-muted-foreground">Total Students</p></div></CardContent></Card><Card className="glass-card"><CardContent className="p-4 flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><BookOpen className="w-5 h-5 text-primary" /></div><div><p className="text-2xl font-bold">56</p><p className="text-xs text-muted-foreground">Active Lessons</p></div></CardContent></Card><Card className="glass-card"><CardContent className="p-4 flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><DollarSign className="w-5 h-5 text-primary" /></div><div><p className="text-2xl font-bold">$12,450</p><p className="text-xs text-muted-foreground">Revenue</p></div></CardContent></Card><Card className="glass-card"><CardContent className="p-4 flex items-center gap-3"><div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Star className="w-5 h-5 text-primary" /></div><div><p className="text-2xl font-bold">4.8</p><p className="text-xs text-muted-foreground">Avg Rating</p></div></CardContent></Card></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><Card className="glass-card"><CardHeader><CardTitle className="text-lg">Recent Activity</CardTitle></CardHeader><CardContent className="space-y-3">{[{icon:User,text:"New student Alice signed up",time:"2 min ago"},{icon:BookOpen,text:"Lesson completed: English B2",time:"15 min ago"},{icon:DollarSign,text:"Payment received: $50",time:"1 hour ago"},{icon:Star,text:"New 5-star review from Bob",time:"2 hours ago"}].map((a,i)=><div key={i} className="flex items-center gap-3 text-sm"><div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><a.icon className="w-4 h-4 text-primary" /></div><div className="flex-1 min-w-0"><p className="truncate">{a.text}</p><p className="text-xs text-muted-foreground">{a.time}</p></div></div>)}</CardContent></Card><Card className="glass-card"><CardHeader><CardTitle className="text-lg">Upcoming Lessons</CardTitle></CardHeader><CardContent className="space-y-3">{[{tutor:"John Doe",lang:"English",time:"Today, 3:00 PM",status:"Confirmed"},{tutor:"Jane Smith",lang:"German",time:"Tomorrow, 5:00 PM",status:"Pending"}].map((l,i)=><div key={i} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"><User className="w-5 h-5 text-primary" /></div><div><p className="text-sm font-medium">{l.tutor}</p><p className="text-xs text-muted-foreground">{l.lang} · {l.time}</p></div></div><Badge variant={l.status==="Confirmed"?"default":"secondary"}>{l.status}</Badge></div>)}</CardContent></Card></div>    </div>
  );
}
