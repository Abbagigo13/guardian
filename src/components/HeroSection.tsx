import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { HeroIsometricCube } from './IsometricDiagrams';

interface HeroSectionProps {
  pulseActive: boolean;
  lastOutcome: 'approved' | 'blocked';
  onJumpToConsole: () => void;
  onJumpToDocs: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  pulseActive,
  lastOutcome,
  onJumpToConsole,
  onJumpToDocs,
}) => {
  return (
    <section
      id="overview"
      className="relative bg-[#141414] bg-grid-dark text-[#EAE7E1] pt-14 pb-44 sm:pt-20 sm:pb-52 border-b border-[#262626]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono tracking-wide text-[#93C5FD]">
              <span>PHAROS TYPE 0x53</span>
              <span aria-hidden="true">·</span>
              <span>X402 SESSION GUARD</span>
            </div>

            <h1 className="font-display font-semibold text-[clamp(2.25rem,4.2vw,3.75rem)] leading-[1.06] tracking-[-0.03em] text-white [text-wrap:balance]">
              Protect sponsor quotas. Run gasless agents safely on Pharos.
            </h1>

            <p className="text-[15px] sm:text-[16px] leading-[1.65] text-[#A3A3A3] max-w-xl">
              Guardian enforces per-selector <code className="text-[#EAE7E1] font-mono text-[14px]">gas_limit</code>{' '}
              ceilings against Pharos inclusion-time gas charging, while bounding x402 autonomous agents with rolling rate limits and TTL session budgets—without altering target ABIs or masking <code className="text-[#EAE7E1] font-mono text-[14px]">msg.sender</code>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onJumpToConsole}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A3BFF] hover:bg-[#254EDB] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Launch Quota Console</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onJumpToDocs}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#333333] bg-[#1A1A1A] hover:border-[#525252] text-[#EAE7E1] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 text-[#A3A3A3]" />
                <span>Read Integration Guide</span>
              </button>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-6">
            <HeroIsometricCube pulseActive={pulseActive} lastOutcome={lastOutcome} />
          </div>
        </div>
      </div>
    </section>
  );
};
