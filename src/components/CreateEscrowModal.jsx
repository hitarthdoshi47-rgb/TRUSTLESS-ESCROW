import { useState } from 'react';
import { X, Lock } from 'lucide-react';
import { ethers } from 'ethers';

export default function CreateEscrowModal({
  isOpen,
  onClose,
  onCreateJob,
  currentAccount,
  isSubmitting,
  isDemoMode,
}) {
  const [freelancer, setFreelancer] = useState(
    isDemoMode ? '0x63B841c2f9910e58c29901A4Be771d8a102138B6' : ''
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amountEth, setAmountEth] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedAddr = freelancer.trim();
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const trimmedAmt = amountEth.trim();

    if (!ethers.isAddress(trimmedAddr)) {
      setError('Please enter a valid Ethereum freelancer wallet address.');
      return;
    }
    if (trimmedAddr === ethers.ZeroAddress) {
      setError('Freelancer address cannot be the zero address.');
      return;
    }
    if (
      currentAccount &&
      trimmedAddr.toLowerCase() === currentAccount.toLowerCase()
    ) {
      setError('Freelancer address cannot match your own client address.');
      return;
    }
    if (!trimmedTitle) {
      setError('Please enter a project title.');
      return;
    }
    if (!trimmedDesc) {
      setError('Please describe the deliverable scope.');
      return;
    }
    const numericAmt = Number(trimmedAmt);
    if (!trimmedAmt || Number.isNaN(numericAmt) || numericAmt <= 0) {
      setError('Deposit amount must be greater than 0 ETH.');
      return;
    }

    const ok = await onCreateJob({
      freelancer: trimmedAddr,
      title: trimmedTitle,
      description: trimmedDesc,
      amountEth: trimmedAmt,
    });

    if (ok) {
      setTitle('');
      setDescription('');
      setAmountEth('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#101726] p-6 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-escrow-title"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="create-escrow-title"
            className="text-lg font-bold tracking-tight text-white"
          >
            Create Escrow Agreement
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Freelancer Wallet Address
            </label>
            <input
              type="text"
              value={freelancer}
              onChange={(e) => setFreelancer(e.target.value)}
              placeholder="0x..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#0b101b] px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Project Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Build Web3 Portfolio Frontend"
              className="w-full rounded-xl border border-slate-700/80 bg-[#0b101b] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Scope / Deliverable Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail the deliverables required before payment release..."
              className="w-full resize-y rounded-xl border border-slate-700/80 bg-[#0b101b] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Escrow Deposit Amount (ETH)
            </label>
            <input
              type="number"
              step="any"
              min="0"
              value={amountEth}
              onChange={(e) => setAmountEth(e.target.value)}
              placeholder="e.g. 0.05"
              className="w-full rounded-xl border border-slate-700/80 bg-[#0b101b] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
              <Lock className="h-3 w-3 text-emerald-400" />
              100% of deposited ETH is locked in the smart contract with 0% platform commission.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-[#1a2438] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-[#22304a]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {isSubmitting ? 'Confirming...' : 'Deposit ETH & Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
