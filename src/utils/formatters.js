import { ethers } from 'ethers';
import { JOB_STATUS, SEPOLIA_EXPLORER_URL } from '../contract/escrowContract';

export function shortenAddress(address) {
  if (!address || address.length < 10) return address || '';
  return `${address.slice(0, 6)}...${address.slice(-4).toUpperCase()}`;
}

export function formatEth(weiAmount, decimals = 4) {
  try {
    const val = parseFloat(ethers.formatEther(weiAmount ?? 0n));
    return val.toFixed(decimals);
  } catch {
    return '0.0000';
  }
}

export function formatDate(timestampSeconds) {
  if (!timestampSeconds) return '—';
  const date = new Date(Number(timestampSeconds) * 1000);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getStatusMeta(status) {
  switch (Number(status)) {
    case JOB_STATUS.CREATED:
      return {
        label: 'Created • Locked',
        badgeClass:
          'bg-amber-500/10 text-amber-300 border border-amber-500/30',
        dotClass: 'bg-amber-400',
      };
    case JOB_STATUS.WORK_SUBMITTED:
      return {
        label: 'Work Submitted',
        badgeClass: 'bg-sky-500/10 text-sky-300 border border-sky-500/30',
        dotClass: 'bg-sky-400',
      };
    case JOB_STATUS.COMPLETED:
      return {
        label: 'Completed & Paid',
        badgeClass:
          'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35',
        dotClass: 'bg-emerald-400',
      };
    case JOB_STATUS.REFUNDED:
      return {
        label: 'Refunded',
        badgeClass: 'bg-rose-500/10 text-rose-300 border border-rose-500/30',
        dotClass: 'bg-rose-400',
      };
    default:
      return {
        label: 'Unknown',
        badgeClass: 'bg-slate-700/40 text-slate-300 border border-slate-600',
        dotClass: 'bg-slate-400',
      };
  }
}

export function getEtherscanAddressUrl(address) {
  return `${SEPOLIA_EXPLORER_URL}/address/${address}`;
}

export function getEtherscanTxUrl(txHash) {
  return `${SEPOLIA_EXPLORER_URL}/tx/${txHash}`;
}
