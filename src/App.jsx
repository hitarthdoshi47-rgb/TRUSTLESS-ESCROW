import { useState, useEffect, useCallback, useMemo } from 'react';
import { ethers } from 'ethers';
import {
  Plus,
  Search,
  AlertTriangle,
  CheckCircle2,
  X,
  ExternalLink,
} from 'lucide-react';
import {
  ESCROW_CONTRACT_ADDRESS,
  ESCROW_ABI,
  JOB_STATUS,
  SEPOLIA_CHAIN_ID,
  SEPOLIA_CHAIN_HEX,
} from './contract/escrowContract';
import {
  DEMO_ACCOUNTS,
  INITIAL_DEMO_JOBS,
  INITIAL_DEMO_EVENTS,
} from './data/demoData';
import { formatEth, getEtherscanTxUrl, shortenAddress } from './utils/formatters';
import Navbar from './components/Navbar';
import ContractBar from './components/ContractBar';
import StatsGrid from './components/StatsGrid';
import AgreementCard from './components/AgreementCard';
import CreateEscrowModal from './components/CreateEscrowModal';
import SubmitWorkModal from './components/SubmitWorkModal';
import ProtocolInsights from './components/ProtocolInsights';

export default function App() {
  const hasMetaMask =
    typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';

  // Default to Demo Sandbox when MetaMask isn't installed so the dashboard is immediately interactive,
  // or allow switching to Live Sepolia Web3 anytime.
  const [mode, setMode] = useState(hasMetaMask ? 'live' : 'demo');
  const [contractAddress, setContractAddress] = useState(
    ESCROW_CONTRACT_ADDRESS
  );

  // Live Web3 State
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('0.0000');
  const [chainId, setChainId] = useState(null);
  const [liveJobs, setLiveJobs] = useState([]);
  const [liveEvents, setLiveEvents] = useState([]);

  // Demo Sandbox State
  const [demoAccount, setDemoAccount] = useState(DEMO_ACCOUNTS[0].address);
  const [demoJobs, setDemoJobs] = useState(INITIAL_DEMO_JOBS);
  const [demoEvents, setDemoEvents] = useState(INITIAL_DEMO_EVENTS);

  // UI State
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'client' | 'freelancer'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | '0' | '1' | '2' | '3'
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [submitTargetJob, setSubmitTargetJob] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message, txHash = null) => {
    setToast({ type, message, txHash });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const activeAccount = mode === 'demo' ? demoAccount : account;
  const activeJobs = mode === 'demo' ? demoJobs : liveJobs;
  const activeEvents = mode === 'demo' ? demoEvents : liveEvents;
  const isSepolia = chainId === SEPOLIA_CHAIN_ID;

  // Fetch jobs from FreelanceEscrow.sol via Ethers.js v6
  const loadLiveJobs = useCallback(
    async (targetAddr = contractAddress) => {
      if (!hasMetaMask || !ethers.isAddress(targetAddr)) return;
      setIsRefreshing(true);
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const network = await provider.getNetwork();
        setChainId(Number(network.chainId));

        const contract = new ethers.Contract(targetAddr, ESCROW_ABI, provider);
        const rawJobs = await contract.getAllJobs();

        const normalized = rawJobs
          .map((j) => ({
            id: Number(j.id),
            client: j.client,
            freelancer: j.freelancer,
            title: j.title,
            description: j.description,
            amount: j.amount,
            status: Number(j.status),
            submissionWork: j.submissionWork,
            createdAt: Number(j.createdAt),
          }))
          .sort((a, b) => b.id - a.id);

        setLiveJobs(normalized);
      } catch (err) {
        console.error('Failed to load jobs:', err);
        showToast(
          'error',
          err?.shortMessage ||
            err?.message ||
            'Could not read jobs from this contract address on the current network.'
        );
      } finally {
        setIsRefreshing(false);
      }
    },
    [contractAddress, hasMetaMask, showToast]
  );

  const refreshAccountBalance = useCallback(
    async (addr) => {
      if (!hasMetaMask || !addr) return;
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const bal = await provider.getBalance(addr);
        setBalance(parseFloat(ethers.formatEther(bal)).toFixed(4));
        const net = await provider.getNetwork();
        setChainId(Number(net.chainId));
      } catch {
        // Ignore silent refresh error
      }
    },
    [hasMetaMask]
  );

  // Connect MetaMask Wallet (matches PDF Core Web3 Logic)
  const connectWallet = async () => {
    if (!hasMetaMask) {
      showToast(
        'error',
        'MetaMask not detected. Switching to Demo Sandbox so you can test the full UI.'
      );
      setMode('demo');
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        await refreshAccountBalance(accounts[0]);
        await loadLiveJobs();
        showToast(
          'success',
          `Connected wallet ${shortenAddress(accounts[0])}`
        );
      }
    } catch (err) {
      showToast(
        'error',
        err?.shortMessage || err?.message || 'MetaMask connection rejected.'
      );
    }
  };

  const switchToSepolia = async () => {
    if (!hasMetaMask) return;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_HEX }],
      });
      await refreshAccountBalance(account);
      await loadLiveJobs();
    } catch (err) {
      showToast(
        'error',
        err?.message || 'Failed to switch network to Sepolia.'
      );
    }
  };

  // Listen for MetaMask account & chain changes
  useEffect(() => {
    if (!hasMetaMask || mode !== 'live') return;

    const handleAccountsChanged = (accounts) => {
      const next = accounts[0] || '';
      setAccount(next);
      if (next) {
        refreshAccountBalance(next);
      } else {
        setBalance('0.0000');
      }
    };

    const handleChainChanged = () => {
      if (account) refreshAccountBalance(account);
      loadLiveJobs();
    };

    window.ethereum.on?.('accountsChanged', handleAccountsChanged);
    window.ethereum.on?.('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener?.(
        'accountsChanged',
        handleAccountsChanged
      );
      window.ethereum.removeListener?.('chainChanged', handleChainChanged);
    };
  }, [hasMetaMask, mode, account, refreshAccountBalance, loadLiveJobs]);

  // Load live jobs when switching into live mode if MetaMask is present
  useEffect(() => {
    if (mode === 'live' && hasMetaMask) {
      loadLiveJobs();
    }
  }, [mode, hasMetaMask, loadLiveJobs]);

  const handleSaveAddress = (newAddr) => {
    setContractAddress(newAddr);
    if (mode === 'live' && hasMetaMask) {
      loadLiveJobs(newAddr);
    }
    showToast('success', `Contract address updated to ${shortenAddress(newAddr)}`);
  };

  const handleRefresh = () => {
    if (mode === 'demo') {
      setIsRefreshing(true);
      setTimeout(() => {
        setIsRefreshing(false);
        showToast('success', 'Demo agreement ledger synchronized.');
      }, 350);
    } else {
      loadLiveJobs();
      if (account) refreshAccountBalance(account);
    }
  };

  // Create Escrow Job & Lock ETH
  const handleCreateJob = async ({
    freelancer,
    title,
    description,
    amountEth,
  }) => {
    if (mode === 'demo') {
      const newId =
        demoJobs.reduce((max, j) => Math.max(max, j.id), 0) + 1;
      const amountWei = ethers.parseEther(amountEth);
      const nowSec = Math.floor(Date.now() / 1000);
      const newJob = {
        id: newId,
        client: demoAccount,
        freelancer,
        title,
        description,
        amount: amountWei,
        status: JOB_STATUS.CREATED,
        submissionWork: '',
        createdAt: nowSec,
      };
      setDemoJobs((prev) => [newJob, ...prev]);
      setDemoEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          type: 'JobCreated',
          jobId: newId,
          summary: `${amountEth} ETH locked in FreelanceEscrow for Escrow #${newId}`,
          timestamp: nowSec,
        },
        ...prev,
      ]);
      showToast(
        'success',
        `Escrow #${newId} created and ${amountEth} ETH locked.`
      );
      return true;
    }

    if (!account) {
      showToast('error', 'Please connect MetaMask before creating an escrow.');
      return false;
    }

    setIsBusy(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        contractAddress,
        ESCROW_ABI,
        signer
      );

      const tx = await contract.createJob(freelancer, title, description, {
        value: ethers.parseEther(amountEth),
      });
      showToast('info', 'Transaction submitted. Waiting for Sepolia confirmation...', tx.hash);
      await tx.wait();

      setLiveEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          type: 'JobCreated',
          jobId: liveJobs.length + 1,
          summary: `${amountEth} ETH locked for "${title}"`,
          timestamp: Math.floor(Date.now() / 1000),
          txHash: tx.hash,
        },
        ...prev,
      ]);

      await loadLiveJobs();
      await refreshAccountBalance(account);
      showToast('success', 'Escrow agreement created on-chain!', tx.hash);
      return true;
    } catch (err) {
      showToast(
        'error',
        err?.reason || err?.shortMessage || err?.message || 'Transaction failed.'
      );
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  // Freelancer Submits Deliverable Proof
  const handleSubmitWork = async (jobId, submissionWork) => {
    if (mode === 'demo') {
      const nowSec = Math.floor(Date.now() / 1000);
      setDemoJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? {
                ...j,
                status: JOB_STATUS.WORK_SUBMITTED,
                submissionWork,
              }
            : j
        )
      );
      setDemoEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          type: 'WorkSubmitted',
          jobId,
          summary: `Proof of work submitted for Escrow #${jobId}`,
          timestamp: nowSec,
        },
        ...prev,
      ]);
      showToast('success', `Deliverable proof recorded for Escrow #${jobId}.`);
      return true;
    }

    setIsBusy(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        contractAddress,
        ESCROW_ABI,
        signer
      );

      const tx = await contract.submitWork(jobId, submissionWork);
      showToast('info', 'Submitting work proof to Sepolia...', tx.hash);
      await tx.wait();

      setLiveEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          type: 'WorkSubmitted',
          jobId,
          summary: `Deliverable submitted for Escrow #${jobId}`,
          timestamp: Math.floor(Date.now() / 1000),
          txHash: tx.hash,
        },
        ...prev,
      ]);

      await loadLiveJobs();
      showToast('success', `Work submitted for Escrow #${jobId}!`, tx.hash);
      return true;
    } catch (err) {
      showToast(
        'error',
        err?.reason || err?.shortMessage || err?.message || 'Submit work failed.'
      );
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  // Client Releases 100% of Locked ETH to Freelancer
  const handleReleasePayment = async (jobId) => {
    if (mode === 'demo') {
      const target = demoJobs.find((j) => j.id === jobId);
      const nowSec = Math.floor(Date.now() / 1000);
      setDemoJobs((prev) =>
        prev.map((j) =>
          j.id === jobId ? { ...j, status: JOB_STATUS.COMPLETED } : j
        )
      );
      setDemoEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          type: 'PaymentReleased',
          jobId,
          summary: `${formatEth(target?.amount, 4)} ETH released atomically to ${shortenAddress(target?.freelancer)}`,
          timestamp: nowSec,
        },
        ...prev,
      ]);
      showToast(
        'success',
        `100% payment released to ${shortenAddress(target?.freelancer)}!`
      );
      return;
    }

    setIsBusy(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        contractAddress,
        ESCROW_ABI,
        signer
      );

      const tx = await contract.releasePayment(jobId);
      showToast('info', 'Releasing escrow payment on Sepolia...', tx.hash);
      await tx.wait();

      setLiveEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          type: 'PaymentReleased',
          jobId,
          summary: `Payment released for Escrow #${jobId}`,
          timestamp: Math.floor(Date.now() / 1000),
          txHash: tx.hash,
        },
        ...prev,
      ]);

      await loadLiveJobs();
      await refreshAccountBalance(account);
      showToast('success', `Payment released for Escrow #${jobId}!`, tx.hash);
    } catch (err) {
      showToast(
        'error',
        err?.reason || err?.shortMessage || err?.message || 'Release failed.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  // Client or Freelancer Refunds Locked ETH to Client
  const handleRefundClient = async (jobId) => {
    if (mode === 'demo') {
      const target = demoJobs.find((j) => j.id === jobId);
      const nowSec = Math.floor(Date.now() / 1000);
      setDemoJobs((prev) =>
        prev.map((j) =>
          j.id === jobId ? { ...j, status: JOB_STATUS.REFUNDED } : j
        )
      );
      setDemoEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          type: 'JobRefunded',
          jobId,
          summary: `${formatEth(target?.amount, 4)} ETH refunded to ${shortenAddress(target?.client)}`,
          timestamp: nowSec,
        },
        ...prev,
      ]);
      showToast(
        'success',
        `Escrow #${jobId} refunded to ${shortenAddress(target?.client)}.`
      );
      return;
    }

    setIsBusy(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        contractAddress,
        ESCROW_ABI,
        signer
      );

      const tx = await contract.refundClient(jobId);
      showToast('info', 'Processing refund on Sepolia...', tx.hash);
      await tx.wait();

      setLiveEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          type: 'JobRefunded',
          jobId,
          summary: `Escrow #${jobId} refunded to client`,
          timestamp: Math.floor(Date.now() / 1000),
          txHash: tx.hash,
        },
        ...prev,
      ]);

      await loadLiveJobs();
      await refreshAccountBalance(account);
      showToast('success', `Escrow #${jobId} refunded!`, tx.hash);
    } catch (err) {
      showToast(
        'error',
        err?.reason || err?.shortMessage || err?.message || 'Refund failed.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  // Counts & Filtering
  const normalizedAcct = activeAccount?.toLowerCase() || '';

  const clientCount = useMemo(
    () =>
      normalizedAcct
        ? activeJobs.filter((j) => j.client.toLowerCase() === normalizedAcct)
            .length
        : 0,
    [activeJobs, normalizedAcct]
  );

  const freelancerCount = useMemo(
    () =>
      normalizedAcct
        ? activeJobs.filter(
            (j) => j.freelancer.toLowerCase() === normalizedAcct
          ).length
        : 0,
    [activeJobs, normalizedAcct]
  );

  const filteredJobs = useMemo(() => {
    return activeJobs.filter((job) => {
      if (activeTab === 'client') {
        if (!normalizedAcct || job.client.toLowerCase() !== normalizedAcct) {
          return false;
        }
      } else if (activeTab === 'freelancer') {
        if (
          !normalizedAcct ||
          job.freelancer.toLowerCase() !== normalizedAcct
        ) {
          return false;
        }
      }

      if (statusFilter !== 'all' && Number(job.status) !== Number(statusFilter)) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          job.title.toLowerCase().includes(q) ||
          job.description.toLowerCase().includes(q) ||
          job.client.toLowerCase().includes(q) ||
          job.freelancer.toLowerCase().includes(q) ||
          String(job.id).includes(q);
        if (!hit) return false;
      }

      return true;
    });
  }, [activeJobs, activeTab, normalizedAcct, statusFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <Navbar
        mode={mode}
        onToggleMode={(nextMode) => setMode(nextMode)}
        account={activeAccount}
        balance={balance}
        isSepolia={isSepolia}
        hasMetaMask={hasMetaMask}
        onConnectWallet={connectWallet}
        onSwitchNetwork={switchToSepolia}
        onSelectDemoAccount={(addr) => setDemoAccount(addr)}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6">
        {/* Sandbox Info Banner */}
        {mode === 'demo' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-3 text-xs text-emerald-200">
            <div>
              <strong className="font-semibold text-emerald-300">
                Interactive Demo Sandbox Active:
              </strong>{' '}
              Switch between the Client and Freelancer wallets in the top bar to test creating agreements, submitting deliverable proofs, releasing 100% ETH, and refunding.
            </div>
            {hasMetaMask && (
              <button
                type="button"
                onClick={() => setMode('live')}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                Switch to Live Sepolia
              </button>
            )}
          </div>
        )}

        {/* Smart Contract Bar matching Figure 2 */}
        <ContractBar
          contractAddress={contractAddress}
          onSaveAddress={handleSaveAddress}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          mode={mode}
        />

        {/* 4 KPI Stat Cards matching Figure 2 */}
        <StatsGrid jobs={activeJobs} />

        {/* Filter Tabs + Search + Primary Create CTA matching Figure 2 */}
        <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'all'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20'
                  : 'border border-slate-800 bg-[#101726] text-slate-300 hover:border-slate-700'
              }`}
            >
              All Agreements ({activeJobs.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('client')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'client'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20'
                  : 'border border-slate-800 bg-[#101726] text-slate-300 hover:border-slate-700'
              }`}
            >
              As Client ({clientCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('freelancer')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'freelancer'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20'
                  : 'border border-slate-800 bg-[#101726] text-slate-300 hover:border-slate-700'
              }`}
            >
              As Freelancer ({freelancerCount})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search agreements..."
                className="w-44 rounded-xl border border-slate-800 bg-[#101726] py-2 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none sm:w-52"
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-800 bg-[#101726] px-3 py-2 text-xs font-medium text-slate-300 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="0">Created • Locked</option>
              <option value="1">Work Submitted</option>
              <option value="2">Completed & Paid</option>
              <option value="3">Refunded</option>
            </select>

            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Create New Escrow
            </button>
          </div>
        </section>

        {/* Active Escrow Cards Grid matching Figure 2 & Figure 4 */}
        {filteredJobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-[#101726]/60 p-10 text-center">
            <p className="text-sm font-semibold text-slate-200">
              No escrow agreements match your current filter.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {mode === 'live' && !account
                ? 'Connect your MetaMask wallet on Sepolia or create a new escrow agreement.'
                : 'Try clearing your filters or create a new trustless escrow agreement.'}
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job) => (
              <AgreementCard
                key={job.id}
                job={job}
                currentAccount={activeAccount}
                isBusy={isBusy}
                onOpenSubmitWork={(j) => setSubmitTargetJob(j)}
                onReleasePayment={handleReleasePayment}
                onRefundClient={handleRefundClient}
              />
            ))}
          </section>
        )}

        {/* Lifecycle Diagram & Contract Event Stream */}
        <ProtocolInsights events={activeEvents} />

        {/* Footer referencing the Mini Project */}
        <footer className="border-t border-slate-800/80 pt-5 text-center text-xs text-slate-500">
          Trustless Escrow • Decentralized Freelance Agreement &amp; Escrow System (Solidity ^0.8.20, Ethers.js v6, React + Vite, Sepolia Testnet) — Dept. of CSE (IoT, Cyber Security with Blockchain Technology), DJSCE
        </footer>
      </main>

      {/* Create Escrow Modal (Figure 3) */}
      <CreateEscrowModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreateJob={handleCreateJob}
        currentAccount={activeAccount}
        isSubmitting={isBusy}
        isDemoMode={mode === 'demo'}
      />

      {/* Submit Work Modal */}
      <SubmitWorkModal
        job={submitTargetJob}
        onClose={() => setSubmitTargetJob(null)}
        onSubmitWork={handleSubmitWork}
        isSubmitting={isBusy}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-slate-700/80 bg-[#131c2e] p-4 shadow-2xl">
          {toast.type === 'error' ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <div className="flex-1 text-xs">
            <p className="font-medium text-slate-100">{toast.message}</p>
            {toast.txHash && (
              <a
                href={getEtherscanTxUrl(toast.txHash)}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-indigo-300 hover:underline"
              >
                View on Sepolia Etherscan
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
