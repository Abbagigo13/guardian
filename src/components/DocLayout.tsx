import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { jumpTo } from '../lib/router';

export interface NavItem { id: string; title: string }

export const DocLayout: React.FC<{
  eyebrow: string;
  title: string;
  subtitle: string;
  nav: NavItem[];
  children: React.ReactNode;
}> = ({ eyebrow, title, subtitle, nav, children }) => {
  const [active, setActive] = useState(nav[0]?.id);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-80px 0px -65% 0px' },
    );
    nav.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [nav]);

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-10">
      <aside className="hidden lg:block">
        <div className="sticky top-24">
          <div className="font-mono text-[11px] tracking-[0.18em] text-[#737373] mb-4">ON THIS PAGE</div>
          <ul className="space-y-1">
            {nav.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => jumpTo(n.id)}
                  className={`w-full text-left py-1.5 text-[15px] transition-colors ${active === n.id ? 'text-white' : 'text-[#A3A3A3] hover:text-white'}`}
                >
                  {n.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <article className="min-w-0 max-w-3xl">
        <div className="font-mono text-xs tracking-[0.18em] text-[#93C5FD]">[ {eyebrow} ]</div>
        <h1 className="mt-4 font-display font-semibold text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.04] tracking-[-0.03em] text-white">{title}</h1>
        <p className="mt-4 text-[18px] leading-relaxed text-[#A3A3A3]">{subtitle}</p>
        <div className="mt-10 space-y-14">{children}</div>
      </article>
    </div>
  );
};

export const H2: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <h2 id={id} className="scroll-mt-24 font-display font-semibold text-[28px] tracking-[-0.02em] text-white mb-4">{children}</h2>
);

export const P: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[16px] leading-[1.7] text-[#A3A3A3] mb-4">{children}</p>
);

export const B: React.FC<{ children: React.ReactNode }> = ({ children }) => <strong className="font-semibold text-white">{children}</strong>;

export const IC: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <code className="rounded bg-[#1F1F1F] border border-[#2E2E2E] px-1.5 py-0.5 font-mono text-[13px] text-[#EAE7E1]">{children}</code>
);

export const Code: React.FC<{ children: string; label?: string }> = ({ children, label }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="my-4 rounded-xl border border-[#262626] bg-[#0F0F0F] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#262626] text-xs text-[#737373] font-mono">
        <span>{label ?? 'code'}</span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(children).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="inline-flex items-center gap-1.5 hover:text-white"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-6 font-mono text-[#EAE7E1] tabular-nums"><code>{children}</code></pre>
    </div>
  );
};

export const Table: React.FC<{ head: string[]; rows: React.ReactNode[][] }> = ({ head, rows }) => (
  <div className="my-4 overflow-x-auto rounded-xl border border-[#262626]">
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-[#A3A3A3] border-b border-[#262626] bg-[#171717]">
          {head.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b border-[#262626] last:border-0 align-top">
            {r.map((c, j) => <td key={j} className="px-4 py-3 text-[#EAE7E1]">{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Callout: React.FC<{ tone?: 'info' | 'warn'; children: React.ReactNode }> = ({ tone = 'info', children }) => (
  <div className={`my-4 rounded-xl border px-4 py-3 text-[15px] leading-relaxed ${tone === 'warn' ? 'border-amber-500/30 bg-amber-500/5 text-amber-100' : 'border-[#1A3BFF]/40 bg-[#1A3BFF]/10 text-[#DCE6FF]'}`}>
    {children}
  </div>
);
