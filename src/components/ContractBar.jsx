import { useState, useEffect } from 'react';
import { CheckSquare, RefreshCw, ExternalLink, AlertCircle } from 'lucide-react';
import { ethers } from 'ethers';
import { getEtherscanAddressUrl } from '../utils/formatters';

export default function ContractBar({
  contractAddress,
  onSaveAddress,
  onRefresh,
  isRefreshing,
  mode,
}) {
  const [draftAddress, setDraftAddress] = useState(contractAddress);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    setDraftAddress(contractAddress);
  }, [contractAddress]);

  const isValid = ethers.isAddress(contractAddress);

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = draftAddress.trim();
    if (!ethers.isAddress(trimmed)) {
      setValidationError('Enter a valid 42-character Ethereum contract address.');
      return;
    }
    setValidationError('');
    onSaveAddress(trimmed);
  };

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#101726] p-4 shadow-xl shadow-black/20 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-300">
            Smart Contract Address
          </span>
          <a
            href={getEtherscanAddressUrl(contractAddress)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/60 px-2 py-0.5 text-[11px] font-medium text-slate-300 transition hover:border-indigo-500/50 hover:text-indigo-300"
          >
            Sepolia Etherscan
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-medium">
          {isValid ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <CheckSquare className="h-3.5 w-3.5" />
              {mode === 'demo'
                ? 'Active contract loaded (Demo Sandbox)'
                : 'Active contract loaded'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-rose-400">
              <AlertCircle className="h-3.5 w-3.5" />
              Invalid contract address
            </span>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          value={draftAddress}
          onChange={(e) => {
            setDraftAddress(e.target.value);
            if (validationError) setValidationError('');
          }}
          placeholder="0x..."
          className="w-full flex-1 rounded-xl border border-slate-700/80 bg-[#0b101b] px-3.5 py-2.5 font-mono text-xs text-slate-200 placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
        />

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="rounded-xl border border-slate-700 bg-[#1a2438] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-[#22304a]"
          >
            Save Address
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#1a2438] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-[#22304a] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>
      </form>

      {validationError && (
        <p className="mt-2 text-xs text-rose-400">{validationError}</p>
      )}
    </section>
  );
}
