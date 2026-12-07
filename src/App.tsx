import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LiveConsole } from './components/LiveConsole';
import { ProblemSection } from './components/ProblemSection';
import { WorkflowSection } from './components/WorkflowSection';
import { ArchitectureSection } from './components/ArchitectureSection';
import { FeaturesSection } from './components/FeaturesSection';
import { DocsSection, DocsTab } from './components/DocsSection';
import { FaqAndFooter } from './components/FaqAndFooter';
import { WalletModal } from './components/WalletModal';
import { BoundaryTestModal } from './components/BoundaryTestModal';
import { ContextInspectorDrawer } from './components/ContextInspectorDrawer';
import {
  DEMO_ACCOUNTS,
  INITIAL_SIMULATIONS,
  evaluateBoundarySimulation,
} from './data/guardianData';
import {
  PHAROS_ATLANTIC_CHAIN_ID,
  checkAddressActivation,
  fetchPharosTelemetry,
} from './lib/pharosRpc';
import {
  AccountProfile,
  AccountRoleId,
  RpcTelemetry,
  SelectorPolicy,
  SimulationCategory,
  SimulationRecord,
} from './types/guardian';

export default function App() {
  const [simulationMode, setSimulationMode] = useState<boolean>(true);
  const [activeAccountId, setActiveAccountId] = useState<AccountRoleId>('account_a');
  const [eip1193Address, setEip1193Address] = useState<string | null>(null);
  const [eip1193Activated, setEip1193Activated] = useState<boolean>(true);
  const [eip1193Nonce, setEip1193Nonce] = useState<number>(1);

  const [walletModalOpen, setWalletModalOpen] = useState<boolean>(false);
  const [boundaryModalOpen, setBoundaryModalOpen] = useState<boolean>(false);
  const [inspectedRecord, setInspectedRecord] = useState<SimulationRecord | null>(null);

  const [simulations, setSimulations] = useState<SimulationRecord[]>(INITIAL_SIMULATIONS);
  const [activeFilter, setActiveFilter] = useState<SimulationCategory>('all');
  const [docsTab, setDocsTab] = useState<DocsTab>('getting-started');

  const [sponsorBalancePhrs, setSponsorBalancePhrs] = useState<number>(2.0 - 0.000243);
  const [blockedGasSaved, setBlockedGasSaved] = useState<number>(450000);
  const [pulseActive, setPulseActive] = useState<boolean>(false);
  const [lastOutcome, setLastOutcome] = useState<'approved' | 'blocked'>('approved');
  const [lastBanner, setLastBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [loadingTelemetry, setLoadingTelemetry] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<RpcTelemetry>({
    blockNumber: 14829410,
    gasPriceGwei: 1.25,
    chainId: PHAROS_ATLANTIC_CHAIN_ID,
    source: 'deterministic-sim',
    latencyMs: 14,
    lastUpdated: '04:13:00',
  });

  const refreshTelemetry = useCallback(async (simMode: boolean) => {
    setLoadingTelemetry(true);
    const next = await fetchPharosTelemetry(simMode);
    setTelemetry(next);
    setLoadingTelemetry(false);
  }, []);

  useEffect(() => {
    refreshTelemetry(simulationMode);
  }, [simulationMode, refreshTelemetry]);

  const activeAccount: AccountProfile =
    eip1193Address && activeAccountId === 'eip1193'
      ? {
          id: 'eip1193',
          label: 'Connected Wallet (EIP-1193)',
          shortRole: 'Connected Wallet',
          address: eip1193Address,
          activated: eip1193Activated,
          nonce: eip1193Nonce,
          sessionBudgetPhrs: 0.5,
          sessionSpentPhrs: 0.012,
          windowTxCount: 2,
          windowTxLimit: 60,
          sessionExpiresAt: '2026-12-08 04:00 UTC',
          description: 'Live EIP-1193 signer connected on Pharos Atlantic Testnet.',
        }
      : DEMO_ACCOUNTS[
          (activeAccountId === 'eip1193' ? 'account_a' : activeAccountId) as Exclude<
            AccountRoleId,
            'eip1193'
          >
        ];

  const handleConnectEip1193 = async (address: string) => {
    setEip1193Address(address);
    setActiveAccountId('eip1193');
    const status = await checkAddressActivation(address, simulationMode);
    setEip1193Activated(status.activated);
    setEip1193Nonce(status.nonce);
    setLastBanner({
      type: 'success',
      message: `Connected ${address.slice(0, 8)}... on Pharos Atlantic (Chain 688689, nonce ${status.nonce}).`,
    });
  };

  const handleExecuteBoundaryTest = (params: {
    accountId: AccountRoleId;
    address: string;
    accountRole: string;
    activated: boolean;
    windowTxCount: number;
    windowTxLimit: number;
    sessionExpired: boolean;
    policy: SelectorPolicy;
    submittedGasLimit: number;
  }) => {
    const nextRecord = evaluateBoundarySimulation({
      ...params,
      gasPriceGwei: telemetry.gasPriceGwei,
      blockNumber: telemetry.blockNumber,
      simIndex: simulations.length - INITIAL_SIMULATIONS.length + 1,
    });

    setSimulations((prev) => [nextRecord, ...prev]);

    if (nextRecord.verdict === 'APPROVED 0x53') {
      setSponsorBalancePhrs((prev) => Math.max(0, prev - nextRecord.quotaDeductedPhrs));
      setLastOutcome('approved');
      setLastBanner({
        type: 'success',
        message: `SPONSORED (0x53) · ${nextRecord.id} approved for ${nextRecord.signature} (${nextRecord.submittedGasLimit.toLocaleString()} gas · ${nextRecord.quotaDeductedPhrs.toFixed(6)} PHRS).`,
      });
    } else {
      if (nextRecord.verdict === 'REJECTED: GAS_CEILING') {
        setBlockedGasSaved((prev) => prev + nextRecord.submittedGasLimit);
      }
      setLastOutcome('blocked');
      setLastBanner({
        type: 'error',
        message: `${nextRecord.verdict} · ${nextRecord.revertReason}`,
      });
    }

    setPulseActive(true);
    setTimeout(() => setPulseActive(false), 3200);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const jumpToDocsTab = (tab: DocsTab) => {
    setDocsTab(tab);
    setTimeout(() => {
      scrollToSection('docs');
    }, 30);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#141414]">
      <Header
        simulationMode={simulationMode}
        onToggleSimulationMode={() => setSimulationMode((prev) => !prev)}
        activeAccount={activeAccount}
        eip1193Address={eip1193Address}
        onOpenWalletModal={() => setWalletModalOpen(true)}
        onJumpToDocsTab={jumpToDocsTab}
      />

      <main className="flex-1">
        <HeroSection
          pulseActive={pulseActive}
          lastOutcome={lastOutcome}
          onJumpToConsole={() => scrollToSection('live-console')}
          onJumpToDocs={() => jumpToDocsTab('documentation')}
        />

        <LiveConsole
          simulations={simulations}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          telemetry={telemetry}
          loadingTelemetry={loadingTelemetry}
          onRefreshTelemetry={() => refreshTelemetry(simulationMode)}
          onOpenBoundaryModal={() => setBoundaryModalOpen(true)}
          onSelectSimulation={(sim) => setInspectedRecord(sim)}
          sponsorBalancePhrs={sponsorBalancePhrs}
          blockedGasSaved={blockedGasSaved}
          lastBanner={lastBanner}
          onDismissBanner={() => setLastBanner(null)}
        />

        <ProblemSection />

        <WorkflowSection />

        <ArchitectureSection />

        <FeaturesSection />

        <DocsSection activeTab={docsTab} onTabChange={setDocsTab} />
      </main>

      <FaqAndFooter onJumpToDocsTab={jumpToDocsTab} />

      <WalletModal
        isOpen={walletModalOpen}
        onClose={() => setWalletModalOpen(false)}
        activeAccountId={activeAccountId}
        eip1193Address={eip1193Address}
        onSelectDemoAccount={(id) => {
          setEip1193Address(null);
          setActiveAccountId(id);
        }}
        onConnectEip1193={handleConnectEip1193}
        onDisconnectEip1193={() => {
          setEip1193Address(null);
          setActiveAccountId('account_a');
        }}
      />

      <BoundaryTestModal
        isOpen={boundaryModalOpen}
        onClose={() => setBoundaryModalOpen(false)}
        activeAccount={activeAccount}
        eip1193Address={eip1193Address}
        onExecuteTest={handleExecuteBoundaryTest}
      />

      <ContextInspectorDrawer
        record={inspectedRecord}
        onClose={() => setInspectedRecord(null)}
      />
    </div>
  );
}
