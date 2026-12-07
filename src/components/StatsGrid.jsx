import { FileText, Gem, Hourglass, CheckSquare } from 'lucide-react';
import { JOB_STATUS } from '../contract/escrowContract';
import { formatEth } from '../utils/formatters';

export default function StatsGrid({ jobs }) {
  const totalEscrows = jobs.length;

  const totalLockedWei = jobs.reduce((acc, job) => {
    const status = Number(job.status);
    if (
      status === JOB_STATUS.CREATED ||
      status === JOB_STATUS.WORK_SUBMITTED
    ) {
      return acc + BigInt(job.amount);
    }
    return acc;
  }, 0n);

  const inProgressCount = jobs.filter((job) => {
    const status = Number(job.status);
    return (
      status === JOB_STATUS.CREATED || status === JOB_STATUS.WORK_SUBMITTED
    );
  }).length;

  const completedCount = jobs.filter(
    (job) => Number(job.status) === JOB_STATUS.COMPLETED
  ).length;

  const cards = [
    {
      label: 'TOTAL ESCROWS',
      value: String(totalEscrows),
      icon: FileText,
      iconBg: 'bg-rose-500/15 text-rose-400 border-rose-500/25',
    },
    {
      label: 'TOTAL ETH LOCKED',
      value: `${formatEth(totalLockedWei, 3)} ETH`,
      icon: Gem,
      iconBg: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
    },
    {
      label: 'IN PROGRESS / REVIEW',
      value: String(inProgressCount),
      icon: Hourglass,
      iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    },
    {
      label: 'COMPLETED & PAID',
      value: String(completedCount),
      icon: CheckSquare,
      iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="flex items-center gap-4 rounded-2xl border border-slate-800/90 bg-[#101726] p-5 shadow-lg shadow-black/20 transition hover:border-slate-700"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${card.iconBg}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {card.label}
              </p>
              <p className="mt-1 truncate text-2xl font-bold tracking-tight text-white">
                {card.value}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
