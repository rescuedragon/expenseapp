"use client";
import { tokens } from '@expenseapp/ui/tokens';
import { Button, Card } from '@expenseapp/ui';
import { useTheme } from '../components/ThemeProvider';
import { useEffect, useMemo, useState } from 'react';

export default function Page() {
  const { theme, setTheme } = useTheme();
  const [budgets, setBudgets] = useState<Array<{ id: string; limitAmount: number; periodType: string }>>([]);
  const [spentThisPeriod, setSpentThisPeriod] = useState<number>(0);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/budgets', { headers: { Authorization: 'Bearer dev' } });
        if (res.ok) {
          const data = await res.json();
          setBudgets(Array.isArray(data) ? data : []);
        }
      } catch {}

      // Try to compute spent from transactions for current month (demo; requires auth backend)
      try {
        const res2 = await fetch('/api/transactions', { headers: { Authorization: 'Bearer dev' } });
        if (res2.ok) {
          const txns = await res2.json();
          const now = new Date();
          const start = new Date(now.getFullYear(), now.getMonth(), 1);
          const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          const spent = (Array.isArray(txns) ? txns : [])
            .filter((t: any) => {
              const d = new Date(t.date);
              return d >= start && d <= end;
            })
            .reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0);
          setSpentThisPeriod(spent);
        }
      } catch {}
    }
    load();
  }, []);

  const usage = useMemo(() => {
    if (!budgets || budgets.length === 0) return 0;
    const first = budgets[0];
    const limit = Number((first && (first as any).limitAmount) || 0) || 0;
    if (limit <= 0) return 0;
    return Math.max(0, Math.min(1, spentThisPeriod / limit));
  }, [budgets, spentThisPeriod]);
  return (
    <main className="min-h-screen bg-surface text-white p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-semibold mb-4" style={{ fontFamily: tokens.typography.fontFamily }}>
          ExpenseApp
        </h1>
        <p className="mb-6">Design tokens loaded from @expenseapp/ui</p>
        <div className="flex items-center gap-3">
          <span>Theme:</span>
          <Button
            variant="secondary"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            Toggle to {theme === 'dark' ? 'light' : 'dark'}
          </Button>
        </div>
        <Card>
          <div className="flex items-center justify-between">
            <span>Sample Button</span>
            <Button>Click me</Button>
          </div>
        </Card>
        <Card>
          <div className="space-y-2">
            <div className="text-lg font-medium">Budgets (demo)</div>
            {budgets.length === 0 ? (
              <div className="text-sm opacity-80">No budgets yet.</div>
            ) : (
              <ul className="text-sm list-disc pl-5">
                {budgets.map((b) => (
                  <li key={b.id}>{b.periodType}: {String(b.limitAmount)}</li>
                ))}
              </ul>
            )}
          </div>
        </Card>
        <Card>
          <div className="space-y-4">
            <div className="text-lg font-medium">Budget usage (this month)</div>
            <div className="flex items-center gap-6">
              <div
                aria-label="Budget usage donut"
                className="relative h-24 w-24 rounded-full"
                style={{
                  background: `conic-gradient(var(--color-primary-500) ${usage * 360}deg, rgba(255,255,255,0.12) 0deg)`,
                }}
              >
                <div className="absolute inset-2 rounded-full bg-surface flex items-center justify-center text-sm">
                  {Math.round(usage * 100)}%
                </div>
              </div>
              <div className="text-sm opacity-90">
                <div>Spent: {spentThisPeriod.toFixed(2)}</div>
                <div>Limit: {budgets[0] ? String(budgets[0].limitAmount) : '—'}</div>
              </div>
            </div>
          </div>
        </Card>
        <div className="grid grid-cols-5 gap-2">
          {Object.entries(tokens.colors.primary).map(([k, v]) => (
            <div key={k} className="h-10 w-full rounded-md" style={{ background: String(v) }} />
          ))}
        </div>
      </div>
    </main>
  );
}
