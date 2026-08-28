'use client';

import { useState } from 'react';
import { useTranslation } from '@/i18n';
import { DashboardPageShell } from '@/components/dashboard/dashboard-page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Bot, MessageSquare, BookOpen, Mic, Sparkles, Brain } from 'lucide-react';

interface AIFeature {
  key: string;
  name: string;
  description: string;
  icon: React.ElementType;
  enabled: boolean;
}

const defaultFeatures: AIFeature[] = [
  { key: 'chat', name: 'AI Chat', description: 'Enable AI-powered chat assistant for students', icon: MessageSquare, enabled: true },
  { key: 'quiz', name: 'AI Quiz Generator', description: 'Auto-generate quizzes from lesson content', icon: BookOpen, enabled: true },
  { key: 'pronunciation', name: 'Pronunciation Feedback', description: 'Real-time pronunciation analysis and feedback', icon: Mic, enabled: false },
  { key: 'translation', name: 'Smart Translation', description: 'Context-aware translation for learning materials', icon: Sparkles, enabled: true },
  { key: 'recommendations', name: 'Content Recommendations', description: 'AI-powered lesson and content suggestions', icon: Brain, enabled: false },
  { key: 'tutoring', name: 'AI Tutoring', description: 'Virtual AI tutor for practice sessions', icon: Bot, enabled: false },
];

export default function AIDashboardPage() {
  const { t } = useTranslation();
  const [features, setFeatures] = useState<AIFeature[]>(defaultFeatures);

  const toggle = (key: string) => {
    setFeatures((prev) =>
      prev.map((f) => (f.key === key ? { ...f, enabled: !f.enabled } : f)),
    );
  };

  return (
    <DashboardPageShell
      titleKey="aiTitle"
      descriptionKey="aiDesc"
      loading={false}
      error={false}
      empty={false}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card key={feature.key} className="glass-card shadow-soft hover:shadow-elevated transition-shadow duration-300">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{feature.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={feature.enabled}
                    onCheckedChange={() => toggle(feature.key)}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </DashboardPageShell>
  );
}