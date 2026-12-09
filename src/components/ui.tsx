import React from 'react';
import { EXPLORER } from '../lib/chain';

export const short = (a: string, n = 6) => `${a.slice(0, n)}…${a.slice(-4)}`;

export const phrs = (wei: bigint | string, digits = 6) => {
  const v = typeof wei === 'bigint' ? wei : BigInt(wei);
  return (Number(v) / 1e18).toFixed(digits);
};

export const Section: React.FC<{ id: string; title: string; intro?: string; children: React.ReactNode }> = ({
  id,
  title,
  intro,
  children,
}) => (
  <section id={id} className="border-b border-[#262626] py-12">
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
      <h2 className="font-display font-semibold text-2xl text-white tracking-tight">{title}</h2>
      {intro && <p className="mt-2 text-[15px] leading-relaxed text-[#A3A3A3] max-w-3xl">{intro}</p>}
      <div className="mt-6">{children}</div>
    </div>
  </section>
);

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`rounded-xl border border-[#262626] bg-[#1A1A1A] p-5 ${className}`}>{children}</div>
);

export const Badge: React.FC<{ tone: 'ok' | 'bad' | 'info' | 'warn'; children: React.ReactNode }> = ({ tone, children }) => {
  const tones = {
    ok: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    bad: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    info: 'bg-[#1A3BFF]/15 text-[#93C5FD] border-[#1A3BFF]/40',
    warn: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  } as const;
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-mono ${tones[tone]}`}>{children}</span>;
};

export const AddrLink: React.FC<{ address: string; full?: boolean }> = ({ address, full }) => (
  <a
    href={`${EXPLORER}/address/${address}`}
    target="_blank"
    rel="noreferrer"
    className="font-mono text-[13px] text-[#93C5FD] hover:underline break-all"
  >
    {full ? address : short(address)}
  </a>
);

export const TxLink: React.FC<{ hash: string }> = ({ hash }) => (
  <a
    href={`${EXPLORER}/tx/${hash}`}
    target="_blank"
    rel="noreferrer"
    className="font-mono text-[13px] text-[#93C5FD] hover:underline"
  >
    {short(hash, 10)}
  </a>
);
