import { useEffect, useRef, useState } from 'react';
import { useFinance } from './lib/useFinance';
import { currentMonth } from './lib/dates';
import { onAndroidBack } from './lib/platform';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import CreditPanel from './components/CreditPanel';
import Settings from './components/Settings';
import { DialogHost } from './components/Dialog';

const TABS = [
  { id: 'painel', label: 'Painel', short: 'Painel', icon: '◧' },
  { id: 'lancamentos', label: 'Lançamentos', short: 'Lançamentos', icon: '☰' },
  { id: 'credito', label: 'Crédito', short: 'Crédito', icon: '▭' },
  { id: 'config', label: 'Configurações', short: 'Ajustes', icon: '⚙' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export default function App() {
  const [tab, setTab] = useState<Tab>('painel');
  const [month, setMonth] = useState(currentMonth());
  const data = useFinance();

  // Android: "voltar" leva para o Painel antes de sair do app.
  const tabRef = useRef(tab);
  tabRef.current = tab;
  useEffect(
    () =>
      onAndroidBack(() => {
        if (tabRef.current === 'painel') return false;
        setTab('painel');
        return true;
      }),
    [],
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h1 className="text-xl font-extrabold tracking-tight">
            Crimson<span className="text-rose-500">Finance</span>
          </h1>
          {(tab === 'painel' || tab === 'lancamentos') && (
            <input
              type="month"
              value={month}
              onChange={(e) => e.target.value && setMonth(e.target.value)}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm"
              aria-label="Mês de referência"
            />
          )}
        </div>
        {/* Telas largas: abas no topo */}
        <nav className="mx-auto hidden max-w-6xl gap-1 px-4 sm:flex" aria-label="Seções">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition ${
                tab === t.id ? 'border-rose-500 text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {!data ? (
          <p className="py-20 text-center text-zinc-500">Carregando dados locais…</p>
        ) : tab === 'painel' ? (
          <Dashboard data={data} month={month} />
        ) : tab === 'lancamentos' ? (
          <Transactions data={data} month={month} />
        ) : tab === 'credito' ? (
          <CreditPanel data={data} />
        ) : (
          <Settings data={data} />
        )}
      </main>

      {/* Celular: barra de navegação embaixo, ao alcance do polegar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur sm:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        aria-label="Seções"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? 'page' : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
              tab === t.id ? 'text-rose-400' : 'text-zinc-500 active:text-zinc-300'
            }`}
          >
            <span aria-hidden="true" className="text-lg leading-none">{t.icon}</span>
            {t.short}
          </button>
        ))}
      </nav>

      <footer className="border-t border-zinc-900 py-6 pb-24 text-center text-xs text-zinc-600 sm:pb-6">
        CrimsonFinance · por Wagner Marques · Crimson Genesis Studio · offline-first, nuvem opcional
      </footer>
      <DialogHost />
    </div>
  );
}
