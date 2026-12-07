import { useState } from 'react';
import { X, Send } from 'lucide-react';

export default function SubmitWorkModal({
  job,
  onClose,
  onSubmitWork,
  isSubmitting,
}) {
  const [proof, setProof] = useState('');
  const [error, setError] = useState('');

  if (!job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = proof.trim();
    if (!trimmed) {
      setError(
        'Provide a GitHub PR link, IPFS CID, or live preview URL as proof of work.'
      );
      return;
    }
    setError('');
    const ok = await onSubmitWork(job.id, trimmed);
    if (ok) {
      setProof('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#101726] p-6 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="submit-work-title"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-400">
              ESCROW #{String(job.id)}
            </span>
            <h2
              id="submit-work-title"
              className="text-lg font-bold tracking-tight text-white"
            >
              Submit Deliverable Proof
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-xs text-slate-400">
          Submitting proof for <strong className="text-slate-200">{job.title}</strong> records the deliverable URI directly on-chain and transitions the agreement to{' '}
          <span className="text-sky-300">Work Submitted</span>.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Proof of Work (GitHub PR / IPFS CID / Preview URL)
            </label>
            <input
              type="text"
              value={proof}
              onChange={(e) => setProof(e.target.value)}
              placeholder="e.g. https://github.com/org/repo/pull/42 or ipfs://Qm..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#0b101b] px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-500 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {isSubmitting ? 'Submitting...' : 'Submit On-Chain'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
