'use client';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wallet as WalletIcon } from 'lucide-react';

const fallbackTransactions = [
  { desc: 'Lesson payment received', amount: '+$50.00', date: '2025-01-15', type: 'credit' },
  { desc: 'Withdrawal to bank', amount: '-$200.00', date: '2025-01-10', type: 'debit' },
];

export default function WalletDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [wallet, setWallet] = useState<{ balance: number; currency: string } | null>(null);
  const [transactions, setTransactions] = useState<typeof fallbackTransactions>(fallbackTransactions);
  const [totalEarned, setTotalEarned] = useState(1250);
  const [pending, setPending] = useState(50);
  const [withdrawn, setWithdrawn] = useState(950);

  useEffect(() => {
    let cancelled = false;
    async function fetchWallet() {
      try {
        const res = await fetch('/api/dashboard/wallet');
        if (!res.ok) throw new Error('no auth');
        const data = await res.json() as { wallet: { balance: number; currency: string }; transactions: Array<{ amount: number; currency: string; type: string; status: string; description?: string; createdAt: string }> };
        if (cancelled) return;
        if (data.wallet) setWallet({ balance: Number(data.wallet.balance) || 0, currency: data.wallet.currency || 'USD' });
        if (data.transactions?.length) {
          const mapped = data.transactions.slice(0, 10).map(t => ({
            desc: t.description || t.type,
            amount: `${t.amount >= 0 ? '+' : ''}${t.currency === 'USD' ? '$' : ''}${t.amount.toFixed(2)}`,
            date: new Date(t.createdAt).toLocaleDateString(),
            type: t.amount >= 0 ? 'credit' as const : 'debit' as const,
          }));
          setTransactions(mapped);
          // Derive stats from transactions
          const earned = data.transactions.filter(t => t.status === 'COMPLETED' && t.amount > 0).reduce((s, t) => s + t.amount, 0);
          const pend = data.transactions.filter(t => t.status === 'PENDING').reduce((s, t) => s + Math.abs(t.amount), 0);
          const withd = data.transactions.filter(t => t.type === 'withdrawal' || t.description?.toLowerCase().includes('withdrawal')).reduce((s, t) => s + Math.abs(t.amount), 0);
          if (earned) setTotalEarned(earned);
          if (pend) setPending(pend);
          if (withd) setWithdrawn(withd);
        }
      } catch {
        // fallback remains
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchWallet();
    const t = setTimeout(() => { if (!cancelled) setLoading(false); }, 1500);
    return () => { cancelled = true; clearTimeout(t); };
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
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <WalletIcon className="w-6 h-6" />Wallet
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your wallet balance and transactions</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="glass-card">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Available Balance</p>
            <p className="text-3xl font-bold text-primary mt-1">{wallet ? `${wallet.currency === 'USD' ? '$' : ''}${wallet.balance.toFixed(2)}` : '$250.00'}</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Total Earned</p>
            <p className="text-3xl font-bold mt-1">${totalEarned.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-3xl font-bold mt-1">${pending.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Withdrawn</p>
            <p className="text-3xl font-bold mt-1">${withdrawn.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {transactions.map((tx, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                <div>
                  <p className="text-sm font-medium">{tx.desc}</p>
                  <p className="text-xs text-muted-foreground">{tx.date}</p>
                </div>
                <span className={`text-sm font-medium ${tx.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                  {tx.amount}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}