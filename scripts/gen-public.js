const fs = require('fs');
const path = require('path');
const BASE = '/home/z/my-project/src';

function w(fp, c) { fs.mkdirSync(path.dirname(fp), { recursive: true }); fs.writeFileSync(fp, c); console.log('+', fp.replace(BASE+'/', '')); }

const HERO = `    <section className="relative overflow-hidden">
      <div className="mesh-gradient absolute inset-0 opacity-60" />
      <div className="hero-vignette absolute inset-0" />
      <div className="relative section-padding py-16 sm:py-20 lg:py-28">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
            <Globe className="w-4 h-4" /><span>ZabanYar</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">TITLE</h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>SUB</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
            <Button size="lg" className="shadow-elevated press-effect">Get Started <ArrowRight className="ms-2 w-4 h-4" /></Button>
            <Button size="lg" variant="outline" className="press-effect">Learn More</Button>
          </div>
        </div>
      </div>
    </section>`;

const IMPORTS = `'use client';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/empty-state';
import { Search, Filter, ArrowRight, Globe, BookOpen, Users, Award, Star, MessageSquare, Phone, Mail, MapPin, ChevronRight, CheckCircle, Zap, Shield, Heart, TrendingUp, Briefcase, GraduationCap, User, Clock, Eye } from 'lucide-react';
`;

function page(compName, title, sub, contentId) {
  return IMPORTS + '\n\nexport default function ' + compName + 'Page() {\n' +
    '  const [loading, setLoading] = useState(true);\n' +
    '  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);\n\n' +
    '  return (\n    <div className="relative">\n' +
    HERO.replace('TITLE', title).replace('SUB', sub) + '\n' +
    '      <section className="section-padding"><div className="max-w-7xl mx-auto">\n' +
    '        {loading ? skeleton() : content("' + contentId + '")}\n' +
    '      </div></section>\n    </div>\n  );\n}\n\n' +
    'function skeleton() {\n' +
    '  return <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{Array.from({length:6}).map((_,i)=><div key={i} className="space-y-3"><Skeleton className="h-48 w-full rounded-xl" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>)}</div>;\n' +
    '}\n\n' + ALL_CONTENT +
    '\nfunction content(id: string) {\n' +
    '  const map: Record<string, React.ReactNode> = { tutors: tutorsContent, "find-tutor": searchContent, blog: blogContent, categories: categoriesContent, pricing: pricingContent, about: aboutContent, contact: contactContent, help: helpContent, faq: faqContent, careers: careersContent, "become-a-tutor": tutorOnboardingContent, organizations: orgContent, default: <div className="text-center py-16 text-muted-foreground"><p>Content coming soon.</p></div> };\n' +
    '  return map[id] || map.default;\n}\n';
}

const statCards = `            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Active Tutors', value: '500+', icon: Users },
                { label: 'Languages', value: '20+', icon: Globe },
                { label: 'Avg Rating', value: '4.8', icon: Star },
                { label: 'Lessons Given', value: '50K+', icon: BookOpen },
              ].map((stat) => (
                <Card key={stat.label} className="glass-card">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <stat.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div><p className="text-2xl font-bold">{stat.value}</p><p className="text-xs text-muted-foreground">{stat.label}</p></div>
                  </CardContent>
                </Card>
              ))}
            </div>`;

const tutorCard = `              <Card className="glass-card overflow-hidden hover-lift group">
                <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center"><Users className="w-10 h-10 text-primary/60" /></div>
                  </div>
                  <Badge className="absolute top-3 end-3">Featured</Badge>
                </div>
                <CardContent className="p-5">
                  <h3 className="font-semibold text-lg mb-1">Tutor Name</h3>
                  <p className="text-sm text-muted-foreground mb-3">English, German | Conversational Practice</p>
                  <div className="flex items-center gap-2 mb-4">
                    <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                    <span className="text-sm font-medium">4.9</span>
                    <span className="text-sm text-muted-foreground">(127 reviews)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div><span className="text-xl font-bold text-primary">$25</span><span className="text-muted-foreground text-sm">/hour</span></div>
                    <Button size="sm" className="press-effect">View Profile</Button>
                  </div>
                </CardContent>
              </Card>`;

const ALL_CONTENT =
'const tutorsContent = (\n' +
'  <>\n' +
'    <div className="flex flex-col sm:flex-row gap-4 mb-8">\n' +
'      <div className="relative flex-1"><Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><Input placeholder="Search tutors by name, language, or specialty..." className="ps-12 h-12 rounded-xl" /></div>\n' +
'      <Button variant="outline" className="h-12 gap-2 rounded-xl"><Filter className="w-4 h-4" /> Filters</Button>\n' +
'    </div>\n' +
statCards + '\n' +
'    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">\n' +
'      {Array.from({length: 6}).map((_, i) => (<div key={i}>' + tutorCard + '</div>))}\n' +
'    </div>\n' +
'    <div className="flex justify-center mt-10"><div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled>Previous</Button><Button size="sm">1</Button><Button size="sm" variant="outline">2</Button><Button size="sm" variant="outline">3</Button><Button size="sm" variant="outline">Next</Button></div></div>\n' +
'  </>\n' +
');\n\n' +

'searchContent = (\n' +
'  <Card className="glass-card max-w-3xl mx-auto mb-12"><CardContent className="p-6 sm:p-8 space-y-6">\n' +
'    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">\n' +
'      <div><label className="text-sm font-medium mb-1.5 block">Language</label><Input placeholder="e.g. English, German" /></div>\n' +
'      <div><label className="text-sm font-medium mb-1.5 block">Level</label><Input placeholder="Beginner, Intermediate, Advanced" /></div>\n' +
'      <div><label className="text-sm font-medium mb-1.5 block">Min Price</label><Input type="number" placeholder="$10" /></div>\n' +
'      <div><label className="text-sm font-medium mb-1.5 block">Max Price</label><Input type="number" placeholder="$50" /></div>\n' +
'    </div>\n' +
'    <div className="flex gap-3"><Button className="flex-1">Search Tutors</Button><Button variant="outline">Reset</Button></div>\n' +
'  </CardContent></Card>\n' +
'  <div className="text-center text-muted-foreground py-12"><Search className="w-12 h-12 mx-auto mb-4 opacity-30" /><p>Use the form above to find your ideal tutor</p></div>\n' +
');\n\n' +

'blogContent = (\n' +
'  <>\n' +
'    <div className="mb-12"><h2 className="text-2xl font-bold mb-6">Featured Articles</h2>\n' +
'      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">\n' +
'        {[1,2].map(i => (<Card key={i} className="glass-card overflow-hidden hover-lift group cursor-pointer"><div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5" /><CardContent className="p-6"><Badge variant="secondary" className="mb-3">Featured</Badge><h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">How to Learn Any Language in 90 Days</h3><p className="text-sm text-muted-foreground mb-4 line-clamp-2">A comprehensive guide to rapid language acquisition using proven techniques and modern tools.</p><div className="flex items-center gap-4 text-xs text-muted-foreground"><span>Jan 15, 2025</span><span>8 min read</span></div></CardContent></Card>))}\n' +
'      </div></div>\n' +
'    <div className="flex flex-wrap gap-2 mb-8">{["All","English","German","French","Spanish","IELTS","Grammar","Vocabulary","Speaking"].map((c,i) => (<Badge key={c} variant={i===0?"default":"outline"} className="cursor-pointer px-4 py-1.5">{c}</Badge>))}</div>\n' +
'    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">\n' +
'      {Array.from({length:9}).map((_,i) => (<Card key={i} className="glass-card overflow-hidden hover-lift group cursor-pointer"><div className="h-40 bg-gradient-to-br from-primary/15 to-primary/5" /><CardContent className="p-5"><Badge variant="secondary" className="mb-2 text-xs">English Learning</Badge><h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">10 Essential English Phrases for Everyday Conversations</h3><p className="text-sm text-muted-foreground line-clamp-2 mb-3">Master these common phrases to sound more natural.</p><div className="flex items-center gap-3 text-xs text-muted-foreground"><span>5 min read</span><span>Dec 20, 2024</span></div></CardContent></Card>))}\n' +
'    </div>\n' +
'    <div className="flex justify-center mt-10"><Button variant="outline" size="lg">Load More Articles</Button></div>\n' +
'  </>\n' +
');\n\n' +

'categoriesContent = (\n' +
'  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">\n' +
'    {["English","German","French","Spanish","Arabic","Persian","Japanese","Korean","Chinese","Italian","Portuguese","Russian","Turkish","Dutch","Swedish","Hindi","Urdu","Latin","Greek","Hebrew"].map(lang => (\n' +
'      <Card key={lang} className="glass-card hover-lift cursor-pointer group overflow-hidden"><CardContent className="p-6 text-center"><div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors"><Globe className="w-8 h-8 text-primary" /></div><h3 className="font-semibold text-lg mb-1">{lang}</h3><p className="text-sm text-muted-foreground">45 tutors</p><div className="mt-3 flex items-center justify-center gap-1 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">Explore <ChevronRight className="w-4 h-4" /></div></CardContent></Card>\n' +
'    ))}\n' +
'  </div>\n' +
');\n\n' +

'pricingContent = (\n' +
'  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">\n' +
'    {[\n' +
'      {name:"Basic",price:"Free",period:"",features:["Browse tutors","Book trial lessons","Basic messaging","Progress tracking"],cta:"Get Started",popular:false},\n' +
'      {name:"Pro",price:"$29",period:"/month",features:["Everything in Basic","Unlimited lessons","Priority matching","Advanced analytics","Recording access","Certificate"],cta:"Start Pro Trial",popular:true},\n' +
'      {name:"Organization",price:"Custom",period:"",features:["Everything in Pro","Team management","Custom reporting","Dedicated support","Bulk pricing","SLA guarantee"],cta:"Contact Sales",popular:false},\n' +
'    ].map(plan => (\n' +
'      <Card key={plan.name} className={\\`glass-card relative \\${plan.popular ? "border-primary shadow-glow scale-105" : ""}\\`}>\n' +
'        {plan.popular && <div className="absolute -top-3 inset-x-0 flex justify-center"><Badge className="bg-primary text-primary-foreground px-4">Most Popular</Badge></div>}\n' +
'        <CardHeader className="pb-4"><CardTitle className="text-xl">{plan.name}</CardTitle><div className="mt-4"><span className="text-4xl font-bold">{plan.price}</span><span className="text-muted-foreground">{plan.period}</span></div></CardHeader>\n' +
'        <CardContent className="space-y-4"><ul className="space-y-3">{plan.features.map(f => (<li key={f} className="flex items-center gap-3 text-sm"><CheckCircle className="w-4 h-4 text-primary shrink-0" /><span>{f}</span></li>))}</ul><Button className="w-full" size="lg" variant={plan.popular ? "default" : "outline"}>{plan.cta}</Button></CardContent>\n' +
'      </Card>\n' +
'    ))}\n' +
'  </div>\n' +
');\n\n' +

'aboutContent = (\n' +
'  <>\n' +
'    <div className="max-w-3xl mx-auto text-center mb-16"><h2 className="text-3xl font-bold mb-4">Our Mission</h2><p className="text-lg text-muted-foreground leading-7">ZabanYar is dedicated to making language learning accessible, effective, and enjoyable for everyone. We connect passionate tutors with motivated learners worldwide, creating a global community of language enthusiasts.</p></div>\n' +
'    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">\n' +
'      {[{value:"10,000+",label:"Active Learners"},{value:"500+",label:"Expert Tutors"},{value:"50,000+",label:"Lessons Completed"},{value:"30+",label:"Countries"}].map(s => (<div key={s.label} className="text-center"><p className="text-3xl sm:text-4xl font-bold text-primary">{s.value}</p><p className="text-sm text-muted-foreground mt-1">{s.label}</p></div>))}\n' +
'    </div>\n' +
'    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">\n' +
'      {[{icon:Heart,title:"Student-First",desc:"Every decision starts with what is best for our learners."},{icon:Shield,title:"Quality",desc:"We rigorously vet every tutor for the highest quality."},{icon:Zap,title:"Innovation",desc:"We leverage technology for immersive learning experiences."}].map(v => (\n' +
'        <Card key={v.title} className="glass-card"><CardContent className="p-6 text-center"><div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4"><v.icon className="w-6 h-6 text-primary" /></div><h3 className="font-semibold text-lg mb-2">{v.title}</h3><p className="text-sm text-muted-foreground">{v.desc}</p></CardContent></Card>\n' +
'      ))}\n' +
'    </div>\n' +
'  </>\n' +
');\n\n' +

'contactContent = (\n' +
'  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">\n' +
'    <Card className="glass-card"><CardContent className="p-6 sm:p-8 space-y-5">\n' +
'      <h2 className="text-2xl font-bold">Send us a Message</h2>\n' +
'      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label className="text-sm font-medium mb-1.5 block">Full Name</label><Input placeholder="Your name" /></div><div><label className="text-sm font-medium mb-1.5 block">Email</label><Input type="email" placeholder="you@example.com" /></div></div>\n' +
'      <div><label className="text-sm font-medium mb-1.5 block">Subject</label><Input placeholder="How can we help?" /></div>\n' +
'      <div><label className="text-sm font-medium mb-1.5 block">Message</label><textarea className="w-full min-h-[140px] rounded-xl border border-input bg-transparent px-4 py-3 text-sm" placeholder="Tell us more..." /></div>\n' +
'      <Button className="w-full" size="lg">Send Message</Button>\n' +
'    </CardContent></Card>\n' +
'    <div className="space-y-6">\n' +
'      {[{icon:Mail,title:"Email",detail:"support@zabanyar.com"},{icon:Phone,title:"Phone",detail:"+98 21 1234 5678"},{icon:MapPin,title:"Office",detail:"Tehran, Iran"}].map(c => (\n' +
'        <Card key={c.title} className="glass-card"><CardContent className="p-5 flex items-center gap-4"><div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0"><c.icon className="w-6 h-6 text-primary" /></div><div><p className="font-medium">{c.title}</p><p className="text-sm text-muted-foreground">{c.detail}</p></div></CardContent></Card>\n' +
'      ))}\n' +
'    </div>\n' +
'  </div>\n' +
');\n\n' +

'helpContent = (\n' +
'  <div className="max-w-3xl mx-auto">\n' +
'    <div className="relative mb-8"><Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><Input placeholder="Search help articles..." className="ps-12 h-14 rounded-xl text-lg" /></div>\n' +
'    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">\n' +
'      {["Getting Started","Account & Billing","Finding a Tutor","Booking Lessons","Technical Issues","For Tutors","Privacy & Security","Accessibility"].map(topic => (\n' +
'        <Card key={topic} className="glass-card hover-lift cursor-pointer"><CardContent className="p-5 flex items-center gap-4"><div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><BookOpen className="w-5 h-5 text-primary" /></div><div className="flex-1"><h3 className="font-medium">{topic}</h3><p className="text-sm text-muted-foreground">5 articles</p></div><ChevronRight className="w-5 h-5 text-muted-foreground" /></CardContent></Card>\n' +
'      ))}\n' +
'    </div>\n' +
'  </div>\n' +
');\n\n' +

'faqContent = (\n' +
'  <div className="max-w-3xl mx-auto space-y-4">\n' +
'    {[{q:"How do I find a language tutor?",a:"Browse our tutor directory, use filters for language, price, and availability, then book a trial lesson."},{q:"What languages can I learn?",a:"We offer tutoring in 20+ languages including English, German, French, Spanish, Arabic, Persian, Japanese, Korean, and more."},{q:"How much do lessons cost?",a:"Lesson prices vary by tutor, typically ranging from $10 to $50 per hour. Many tutors offer discounted trial lessons."},{q:"Can I get a refund?",a:"Yes, we offer a satisfaction guarantee. Contact support within 24 hours for a full refund."},{q:"How do I become a tutor?",a:"Sign up, complete your profile with qualifications, set your availability and rates, and start receiving students."},{q:"Is there a mobile app?",a:"Our platform is fully responsive and works great on mobile browsers. A native app is coming soon."}].map((faq,i) => (\n' +
'      <Card key={i} className="glass-card"><CardContent className="p-5"><h3 className="font-semibold text-lg mb-2">{faq.q}</h3><p className="text-muted-foreground leading-7">{faq.a}</p></CardContent></Card>\n' +
'    ))}\n' +
'  </div>\n' +
');\n\n' +

'careersContent = (\n' +
'  <>\n' +
'    <div className="text-center mb-12"><h2 className="text-3xl font-bold mb-4">Why Work at ZabanYar?</h2><p className="text-lg text-muted-foreground max-w-2xl mx-auto">Join a passionate team building the future of language education.</p></div>\n' +
'    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">\n' +
'      {[{icon:Zap,title:"Innovation",desc:"Work on cutting-edge EdTech that impacts millions."},{icon:Heart,title:"Mission-Driven",desc:"Help break language barriers worldwide."},{icon:TrendingUp,title:"Growth",desc:"Grow your career with mentorship and advancement paths."}].map(b => (\n' +
'        <Card key={b.title} className="glass-card text-center"><CardContent className="p-6"><div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4"><b.icon className="w-6 h-6 text-primary" /></div><h3 className="font-semibold mb-2">{b.title}</h3><p className="text-sm text-muted-foreground">{b.desc}</p></CardContent></Card>\n' +
'      ))}\n' +
'    </div>\n' +
'    <h3 className="text-2xl font-bold mb-6">Open Positions</h3>\n' +
'    <div className="space-y-4">\n' +
'      {[{title:"Senior Full-Stack Engineer",dept:"Engineering",loc:"Remote"},{title:"Product Designer",dept:"Design",loc:"Remote"},{title:"Content Marketing Manager",dept:"Marketing",loc:"Tehran / Remote"},{title:"Customer Success Manager",dept:"Support",loc:"Remote"}].map(job => (\n' +
'        <Card key={job.title} className="glass-card hover-lift cursor-pointer"><CardContent className="p-5 flex items-center justify-between flex-wrap gap-3"><div><h4 className="font-semibold">{job.title}</h4><p className="text-sm text-muted-foreground">{job.dept} · {job.loc}</p></div><Button variant="outline" size="sm">Apply <ArrowRight className="ms-1 w-4 h-4" /></Button></CardContent></Card>\n' +
'      ))}\n' +
'    </div>\n' +
'  </>\n' +
');\n\n' +

'tutorOnboardingContent = (\n' +
'  <div className="max-w-4xl mx-auto">\n' +
'    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">\n' +
'      {[{step:"01",title:"Sign Up",desc:"Create your tutor account"},{step:"02",title:"Profile",desc:"Add qualifications and experience"},{step:"03",title:"Availability",desc:"Set schedule and rates"},{step:"04",title:"Teach",desc:"Start receiving students"}].map(s => (\n' +
'        <div key={s.step} className="text-center"><div className="w-14 h-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">{s.step}</div><h3 className="font-semibold mb-1">{s.title}</h3><p className="text-sm text-muted-foreground">{s.desc}</p></div>\n' +
'      ))}\n' +
'    </div>\n' +
'    <h2 className="text-2xl font-bold text-center mb-8">Why Tutor on ZabanYar?</h2>\n' +
'    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">\n' +
'      {[{icon:Award,title:"Competitive Earnings",desc:"Set your own rates, keep up to 85%."},{icon:Users,title:"Global Students",desc:"Access learners from 30+ countries."},{icon:BookOpen,title:"Flexible Schedule",desc:"Teach when you want, from anywhere."},{icon:MessageSquare,title:"Built-in Tools",desc:"Video, messaging, scheduling, payments."},{icon:Shield,title:"Payment Protection",desc:"Guaranteed payment for every lesson."},{icon:TrendingUp,title:"Growth Support",desc:"Training, analytics, and marketing."}].map(b => (\n' +
'        <Card key={b.title} className="glass-card"><CardContent className="p-6"><div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4"><b.icon className="w-5 h-5 text-primary" /></div><h3 className="font-semibold mb-2">{b.title}</h3><p className="text-sm text-muted-foreground">{b.desc}</p></CardContent></Card>\n' +
'      ))}\n' +
'    </div>\n' +
'    <div className="text-center mt-12"><Button size="lg" className="shadow-elevated press-effect">Apply to Become a Tutor <ArrowRight className="ms-2 w-4 h-4" /></Button></div>\n' +
'  </div>\n' +
');\n\n' +

'orgContent = (\n' +
'  <div className="max-w-5xl mx-auto">\n' +
'    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">\n' +
'      <div><h2 className="text-3xl font-bold mb-4">Language Training That Scales</h2><p className="text-muted-foreground leading-7 mb-6">ZabanYar for Organizations provides comprehensive language training for companies, schools, and government agencies.</p>\n' +
'        <ul className="space-y-3">{["Custom learning paths","Team analytics","Dedicated account manager","Bulk pricing","Progress reports","API integration"].map(f => (<li key={f} className="flex items-center gap-3 text-sm"><CheckCircle className="w-4 h-4 text-primary shrink-0" /><span>{f}</span></li>))}</ul></div>\n' +
'      <Card className="glass-card overflow-hidden"><div className="h-64 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center"><div className="text-center"><Users className="w-16 h-16 text-primary/40 mx-auto mb-3" /><p className="text-muted-foreground">Enterprise Dashboard</p></div></div></Card>\n' +
'    </div>\n' +
'    <div className="text-center"><Button size="lg" className="shadow-elevated press-effect">Contact Sales <ArrowRight className="ms-2 w-4 h-4" /></Button></div>\n' +
'  </div>\n' +
');\n';

const pages = [
  { route: 'tutors', name: 'Tutors', hero: 'Find Your Perfect Language Tutor', sub: 'Expert tutors for every language, every level, every budget', id: 'tutors' },
  { route: 'find-tutor', name: 'FindTutor', hero: 'Discover Expert Tutors', sub: 'Use powerful filters to find your ideal language partner', id: 'find-tutor' },
  { route: 'blog', name: 'Blog', hero: 'Language Learning Blog', sub: 'Expert tips, guides, and inspiration for your language journey', id: 'blog' },
  { route: 'categories', name: 'Categories', hero: 'Explore Languages', sub: 'Choose from 20+ languages with expert tutors', id: 'categories' },
  { route: 'pricing', name: 'Pricing', hero: 'Simple, Transparent Pricing', sub: 'Choose the plan that fits your learning goals', id: 'pricing' },
  { route: 'about', name: 'About', hero: 'About ZabanYar', sub: 'Making language learning accessible to everyone', id: 'about' },
  { route: 'contact', name: 'Contact', hero: 'Get In Touch', sub: 'We would love to hear from you', id: 'contact' },
  { route: 'help', name: 'Help', hero: 'How Can We Help?', sub: 'Browse our help topics or search for answers', id: 'help' },
  { route: 'faq', name: 'FAQ', hero: 'Frequently Asked Questions', sub: 'Everything you need to know about ZabanYar', id: 'faq' },
  { route: 'careers', name: 'Careers', hero: 'Join Our Team', sub: 'Help us shape the future of language education', id: 'careers' },
  { route: 'become-a-tutor', name: 'BecomeATutor', hero: 'Share Your Language Expertise', sub: 'Join thousands of tutors earning on their own terms', id: 'become-a-tutor' },
  { route: 'organizations', name: 'Organizations', hero: 'Language Training for Organizations', sub: 'Empower your team with language skills', id: 'organizations' },
];

for (const p of pages) {
  w(path.join(BASE, 'app/(public)/' + p.route + '/page.tsx'), page(p.name, p.hero, p.sub, p.id));
}

console.log('\nAll public pages created successfully!');