import {
  Shield,
  Lock,
  UploadCloud,
  CheckCircle2,
  RotateCcw,
  Activity,
  ExternalLink,
} from 'lucide-react';
import { formatDate, getEtherscanTxUrl } from '../utils/formatters';

const LIFECYCLE_STEPS = [
  {
    step: '01',
    title: 'Job Creation & Deposit',
    desc: 'Client specifies freelancer address & scope, locking ETH inside FreelanceEscrow.sol.',
    icon: Lock,
    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/25',
  },
  {
    step: '02',
    title: 'Deliverable Submission',
    desc: 'Freelancer submits GitHub PR, IPFS CID, or live preview URL directly on-chain.',
    icon: UploadCloud,
    color: 'text-sky-400 bg-sky-500/10 border-sky-500/25',
  },
  {
    step: '03',
    title: 'Verification & Release',
    desc: 'Client inspects deliverables and atomically releases 100% of locked ETH to freelancer.',
    icon: CheckCircle2,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
  },
  {
    step: '04',
    title: 'Refund Protection',
    desc: 'Peer-to-peer cancellation returns locked funds directly to client with zero admin intervention.',
    icon: RotateCcw,
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/25',
  },
];

export default function ProtocolInsights({ events }) {
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Escrow Lifecycle & Fee Advantage */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#101726] p-5 shadow-xl shadow-black/20 lg:col-span-2">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-indigo-400" />
            <h2 className="text-sm font-bold tracking-tight text-white">
              Smart Contract Lifecycle & Trustless Guarantees
            </h2>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            0% Platform Fee vs 10–20% Legacy Platforms
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {LIFECYCLE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-xl border border-slate-800/90 bg-[#0b101b] p-3.5"
              >
                <div className="mb-2 flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border ${item.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-semibold text-slate-500">
                      STAGE {item.step}
                    </span>
                    <h3 className="text-xs font-bold text-slate-100">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Contract Events */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#101726] p-5 shadow-xl shadow-black/20">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-bold tracking-tight text-white">
              Contract Event Stream
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Sepolia EVM
          </span>
        </div>

        {events.length === 0 ? (
          <p className="rounded-xl border border-slate-800 bg-[#0b101b] p-4 text-xs text-slate-400">
            No contract events recorded yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {events.slice(0, 5).map((evt) => (
              <div
                key={evt.id}
                className="rounded-xl border border-slate-800/90 bg-[#0b101b] p-3 text-xs"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-indigo-300">
                    {evt.type} • #{evt.jobId}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {formatDate(evt.timestamp)}
                  </span>
                </div>
                <p className="text-slate-300">{evt.summary}</p>
                {evt.txHash && (
                  <a
                    href={getEtherscanTxUrl(evt.txHash)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 hover:text-indigo-300"
                  >
                    View tx on Etherscan
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
