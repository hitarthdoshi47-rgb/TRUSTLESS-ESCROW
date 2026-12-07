import { Wallet, ShieldCheck, FlaskConical, ArrowLeftRight } from 'lucide-react';
import { shortenAddress } from '../utils/formatters';
import { DEMO_ACCOUNTS } from '../data/demoData';

export default function Navbar({
  mode,
  onToggleMode,
  account,
  balance,
  isSepolia,
  hasMetaMask,
  onConnectWallet,
  onSwitchNetwork,
  onSelectDemoAccount,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b101b]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        {/* Brand matching Figure 2 */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg shadow-indigo-600/25">
            <span className="text-xl font-extrabold tracking-tight text-white">
              Ξ
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                Trustless Escrow
              </h1>
              <span className="hidden rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300 sm:inline-flex">
                0% Fee Protocol
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Decentralized Freelance Agreements
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Toggle: Live Sepolia vs Demo Sandbox */}
          <div className="flex items-center rounded-xl border border-slate-800 bg-[#0f1626] p-1">
            <button
              type="button"
              onClick={() => onToggleMode('live')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                mode === 'live'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Interact directly with Sepolia via MetaMask"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Sepolia Web3
            </button>
            <button
              type="button"
              onClick={() => onToggleMode('demo')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                mode === 'demo'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Test full escrow lifecycle locally without gas or MetaMask"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Demo Sandbox
            </button>
          </div>

          {mode === 'demo' ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#131c2e] px-3 py-1.5 text-xs">
                <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-400" />
                <select
                  aria-label="Select demo wallet role"
                  value={account}
                  onChange={(e) => onSelectDemoAccount(e.target.value)}
                  className="bg-transparent font-medium text-slate-200 focus:outline-none"
                >
                  {DEMO_ACCOUNTS.map((acc) => (
                    <option
                      key={acc.address}
                      value={acc.address}
                      className="bg-[#111827] text-slate-100"
                    >
                      {acc.role}: {shortenAddress(acc.address)} ({acc.balanceEth} ETH)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <>
              {account && !isSepolia && (
                <button
                  type="button"
                  onClick={onSwitchNetwork}
                  className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25"
                >
                  Switch to Sepolia
                </button>
              )}

              {account ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/80 bg-[#131c2e] px-3.5 py-2 text-xs">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isSepolia ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  <span className="font-mono font-semibold text-white">
                    {shortenAddress(account)}
                  </span>
                  <span className="border-l border-slate-700 pl-2.5 font-semibold text-indigo-300">
                    {balance} ETH
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onConnectWallet}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98]"
                >
                  <Wallet className="h-4 w-4" />
                  {hasMetaMask ? 'Connect MetaMask' : 'Connect MetaMask'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
