import { useCallback, useEffect, useState } from 'react';
import { Header, Hero, ContractPanel, AccountsPanel, ReceiptsPanel, DecisionsPanel, Limitations } from './components/Panels';
import { Preflight } from './components/Preflight';
import { fetchLiveState, type LiveState } from './lib/chain';

export default function App() {
  const [live, setLive] = useState<LiveState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setLive(await fetchLiveState());
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="min-h-screen bg-[#141414] text-[#EAE7E1]">
      <Header />
      <main>
        <Hero />
        <ContractPanel live={live} error={error} loading={loading} onRefresh={refresh} />
        <AccountsPanel live={live} />
        <ReceiptsPanel />
        <DecisionsPanel />
        <Preflight />
        <Limitations />
      </main>
      <footer className="py-8 text-center text-xs text-[#737373]">
        Guardian · Build Gasless on Pharos · Pharos Atlantic Testnet (chain ID 688689)
      </footer>
    </div>
  );
}
