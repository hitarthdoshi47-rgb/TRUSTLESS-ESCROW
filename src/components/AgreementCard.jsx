import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Send,
  RotateCcw,
  FileCode2,
} from 'lucide-react';
import { JOB_STATUS } from '../contract/escrowContract';
import {
  formatDate,
  formatEth,
  getStatusMeta,
  shortenAddress,
} from '../utils/formatters';

export default function AgreementCard({
  job,
  currentAccount,
  isBusy,
  onOpenSubmitWork,
  onReleasePayment,
  onRefundClient,
}) {
  const [copiedField, setCopiedField] = useState(null);

  const normalizedAccount = currentAccount?.toLowerCase() || '';
  const isClient = normalizedAccount && job.client.toLowerCase() === normalizedAccount;
  const isFreelancer =
    normalizedAccount && job.freelancer.toLowerCase() === normalizedAccount;

  const statusNum = Number(job.status);
  const statusMeta = getStatusMeta(statusNum);

  // Exact rules from FreelanceEscrow.sol:
  // - submitWork: onlyFreelancer && status == Created
  // - releasePayment: onlyClient && (status == WorkSubmitted || status == Created)
  // - refundClient:
  //     if client -> status == Created
  //     if freelancer -> status == Created || status == WorkSubmitted
  const canSubmitWork = isFreelancer && statusNum === JOB_STATUS.CREATED;
  const canReleasePayment =
    isClient &&
    (statusNum === JOB_STATUS.WORK_SUBMITTED ||
      statusNum === JOB_STATUS.CREATED);
  const canClientRefund = isClient && statusNum === JOB_STATUS.CREATED;
  const canFreelancerRefund =
    isFreelancer &&
    (statusNum === JOB_STATUS.CREATED ||
      statusNum === JOB_STATUS.WORK_SUBMITTED);
  const canRefund = canClientRefund || canFreelancerRefund;

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const isProofLink =
    job.submissionWork &&
    (job.submissionWork.startsWith('http://') ||
      job.submissionWork.startsWith('https://'));

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#101726] p-5 shadow-xl shadow-black/25 transition hover:border-slate-700/90">
      <div>
        {/* Card Header matching Figure 4 */}
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            ESCROW #{String(job.id)} • {formatDate(job.createdAt)}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${statusMeta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold tracking-tight text-white">
          {job.title}
        </h3>

        {/* Deliverable Scope Box */}
        <div className="mt-3 rounded-xl border border-slate-800/90 bg-[#0b101b] p-3.5 text-sm leading-relaxed text-slate-300">
          {job.description}
        </div>

        {/* Escrow Value Box matching Figure 4 */}
        <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-800/90 bg-[#0d1422] px-4 py-3">
          <span className="text-xs font-medium text-slate-400">
            Escrow Value
          </span>
          <span className="text-lg font-extrabold tracking-tight text-indigo-300">
            {formatEth(job.amount, 4)} ETH
          </span>
        </div>

        {/* Submitted Proof of Work (if present) */}
        {job.submissionWork && (
          <div className="mt-3 rounded-xl border border-sky-500/20 bg-sky-500/5 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              <FileCode2 className="h-3.5 w-3.5" />
              Submitted Proof of Work
            </div>
            {isProofLink ? (
              <a
                href={job.submissionWork}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 break-all font-mono text-xs text-sky-300 underline decoration-sky-500/40 underline-offset-2 hover:text-sky-200"
              >
                {job.submissionWork}
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            ) : (
              <p className="break-all font-mono text-xs text-slate-200">
                {job.submissionWork}
              </p>
            )}
          </div>
        )}

        {/* Parties */}
        <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Client:</span>
            <div className="flex items-center gap-1.5">
              {isClient && (
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">
                  You
                </span>
              )}
              <span className="font-mono font-medium text-indigo-300">
                {shortenAddress(job.client)}
              </span>
              <button
                type="button"
                onClick={() => handleCopy('client', job.client)}
                className="text-slate-500 transition hover:text-slate-300"
                title="Copy client address"
              >
                {copiedField === 'client' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Freelancer:</span>
            <div className="flex items-center gap-1.5">
              {isFreelancer && (
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                  You
                </span>
              )}
              <span className="font-mono font-medium text-indigo-300">
                {shortenAddress(job.freelancer)}
              </span>
              <button
                type="button"
                onClick={() => handleCopy('freelancer', job.freelancer)}
                className="text-slate-500 transition hover:text-slate-300"
                title="Copy freelancer address"
              >
                {copiedField === 'freelancer' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Role-Aware Smart Contract Actions */}
      {(canSubmitWork || canReleasePayment || canRefund) && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800/80 pt-4">
          {canSubmitWork && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onOpenSubmitWork(job)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-500 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Work
            </button>
          )}

          {canReleasePayment && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onReleasePayment(job.id)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Release 100% Payment
            </button>
          )}

          {canRefund && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onRefundClient(job.id)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Refund Client
            </button>
          )}
        </div>
      )}
    </article>
  );
}
