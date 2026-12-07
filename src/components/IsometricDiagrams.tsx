import React from 'react';

interface HeroCubeProps {
  pulseActive: boolean;
  lastOutcome: 'approved' | 'blocked';
}

export const HeroIsometricCube: React.FC<HeroCubeProps> = ({ pulseActive, lastOutcome }) => {
  const accentStroke = lastOutcome === 'blocked' && pulseActive ? '#EF4444' : '#1A3BFF';

  return (
    <div className="relative w-full max-w-[520px] mx-auto select-none">
      <svg
        viewBox="0 0 520 410"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        role="img"
        aria-label="Isometric diagram showing a type 0x53 transaction entering Guardian's 8-field PaymentContext firewall before reaching the target contract"
      >
        <defs>
          <linearGradient id="cubeTopGrad" x1="150" y1="88" x2="370" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#254EDB" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#1A3BFF" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id="cubeLeftGrad" x1="150" y1="152" x2="260" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1A3BFF" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#0E2299" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="cubeRightGrad" x1="260" y1="152" x2="370" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#142CC4" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#091566" stopOpacity="0.92" />
          </linearGradient>
        </defs>

        {/* Outer Isometric Grid Frame */}
        <g stroke="#262626" strokeWidth="1">
          <path d="M260 36L450 144V268L260 376L70 268V144L260 36Z" strokeDasharray="3 4" />
          <path d="M260 36V376M70 144L450 268M450 144L70 268" strokeOpacity="0.45" />
        </g>

        {/* Incoming 0x53 Packet Vector */}
        <path
          d="M52 206H150"
          stroke="#525252"
          strokeWidth="1.5"
        />
        <path
          d="M52 206H150"
          stroke="#1A3BFF"
          strokeWidth="2"
          className={pulseActive ? 'animate-packet' : ''}
        />
        <circle cx="52" cy="206" r="5" fill="#141414" stroke="#EAE7E1" strokeWidth="1.5" />

        {/* Outgoing Target Contract Vector */}
        <path
          d="M370 206H468"
          stroke="#525252"
          strokeWidth="1.5"
        />
        <path
          d="M370 206H468"
          stroke={lastOutcome === 'blocked' && pulseActive ? '#EF4444' : '#10B981'}
          strokeWidth="2"
          strokeDasharray={lastOutcome === 'blocked' && pulseActive ? '4 4' : undefined}
          className={pulseActive && lastOutcome === 'approved' ? 'animate-packet' : ''}
        />
        <circle
          cx="468"
          cy="206"
          r="5"
          fill="#141414"
          stroke={lastOutcome === 'blocked' && pulseActive ? '#EF4444' : '#10B981'}
          strokeWidth="1.5"
        />

        {/* Core Isometric Cobalt Firewall Cube */}
        <g>
          {/* Top Face */}
          <polygon
            points="260,88 370,150 260,212 150,150"
            fill="url(#cubeTopGrad)"
            stroke="#6B85FF"
            strokeWidth="1.2"
          />
          {/* Left Face */}
          <polygon
            points="150,150 260,212 260,334 150,272"
            fill="url(#cubeLeftGrad)"
            stroke="#4C6BFF"
            strokeWidth="1.2"
          />
          {/* Right Face */}
          <polygon
            points="260,212 370,150 370,272 260,334"
            fill="url(#cubeRightGrad)"
            stroke="#3B5BFF"
            strokeWidth="1.2"
          />

          {/* Inner Wireframe Cross-Section */}
          <polygon
            points="260,118 336,161 260,204 184,161"
            fill="none"
            stroke="#EAE7E1"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <path
            d="M260 118V296M184 161L260 204L336 161"
            stroke="#EAE7E1"
            strokeOpacity="0.3"
            strokeWidth="1"
          />
        </g>

        {/* 8-Field PaymentContext Nodes around Cube Vertices */}
        {[
          { x: 260, y: 88, label: 'sender' },
          { x: 370, y: 150, label: 'target' },
          { x: 370, y: 272, label: 'selector' },
          { x: 260, y: 334, label: 'gasLimit' },
          { x: 150, y: 272, label: 'maxFee' },
          { x: 150, y: 150, label: 'windowNonce' },
          { x: 260, y: 212, label: 'expiry' },
          { x: 260, y: 150, label: 'policySig' },
        ].map((node, idx) => (
          <g key={node.label}>
            <circle
              cx={node.x}
              cy={node.y}
              r={idx === 7 ? 5 : 4}
              fill={idx === 7 ? '#EAE7E1' : '#141414'}
              stroke={accentStroke}
              strokeWidth="1.5"
            />
          </g>
        ))}

        {/* Technical Callout Labels */}
        <g fontFamily="JetBrains Mono, monospace" fontSize="11">
          <rect x="16" y="160" width="112" height="32" rx="4" fill="#1A1A1A" stroke="#2E2E2E" />
          <text x="26" y="180" fill="#EAE7E1">type 0x53 Tx</text>

          <rect x="184" y="26" width="152" height="32" rx="4" fill="#1A1A1A" stroke="#2E2E2E" />
          <text x="196" y="46" fill="#93C5FD">PaymentContext[8]</text>

          <rect x="388" y="160" width="120" height="32" rx="4" fill="#1A1A1A" stroke="#2E2E2E" />
          <text x="398" y="180" fill={lastOutcome === 'blocked' && pulseActive ? '#FCA5A5' : '#6EE7B7'}>
            {lastOutcome === 'blocked' && pulseActive ? 'REVERTED' : 'msg.sender OK'}
          </text>

          <rect x="172" y="356" width="176" height="30" rx="4" fill="#1A1A1A" stroke="#2E2E2E" />
          <text x="184" y="375" fill="#A3A3A3">gas_limit Ceiling Guard</text>
        </g>
      </svg>
    </div>
  );
};

interface ArchitectureDiagramProps {
  activeIndex: number;
}

export const ArchitectureIsometricSvg: React.FC<ArchitectureDiagramProps> = ({ activeIndex }) => {
  if (activeIndex === 0) {
    // 8-Field PaymentContext Verifier
    const fields = [
      { x: 96, y: 80, name: '01 sender' },
      { x: 384, y: 80, name: '02 target' },
      { x: 420, y: 170, name: '03 selector' },
      { x: 384, y: 260, name: '04 gasLimit' },
      { x: 96, y: 260, name: '05 maxFeePerGas' },
      { x: 60, y: 170, name: '06 windowNonce' },
      { x: 240, y: 36, name: '07 sessionExpiry' },
      { x: 240, y: 304, name: '08 policySig' },
    ];
    return (
      <svg viewBox="0 0 480 340" fill="none" className="w-full h-auto" aria-hidden="true">
        {fields.map((f) => (
          <g key={f.name}>
            <line x1="240" y1="170" x2={f.x} y2={f.y} stroke="#2E3B70" strokeWidth="1.2" strokeDasharray="3 3" />
            <rect x={f.x - 52} y={f.y - 14} width="104" height="28" rx="4" fill="#1A1A1A" stroke="#262626" />
            <text
              x={f.x}
              y={f.y + 4}
              textAnchor="middle"
              fill="#D4D4D4"
              fontFamily="JetBrains Mono, monospace"
              fontSize="10"
            >
              {f.name}
            </text>
          </g>
        ))}
        <polygon points="240,122 288,148 240,174 192,148" fill="#254EDB" stroke="#7A94FF" strokeWidth="1.2" />
        <polygon points="192,148 240,174 240,224 192,198" fill="#1A3BFF" stroke="#5E7BFF" strokeWidth="1.2" />
        <polygon points="240,174 288,148 288,198 240,224" fill="#1128A8" stroke="#4565F5" strokeWidth="1.2" />
        <circle cx="240" cy="174" r="4" fill="#EAE7E1" />
      </svg>
    );
  }

  if (activeIndex === 1) {
    // Per-Selector gas_limit Ceiling Engine
    return (
      <svg viewBox="0 0 480 340" fill="none" className="w-full h-auto" aria-hidden="true">
        {/* Ceiling Plane */}
        <polygon
          points="240,56 396,124 240,192 84,124"
          fill="#EF4444"
          fillOpacity="0.1"
          stroke="#EF4444"
          strokeWidth="1.4"
          strokeDasharray="5 4"
        />
        <text x="240" y="44" textAnchor="middle" fill="#FCA5A5" fontFamily="JetBrains Mono, monospace" fontSize="11">
          HARD CEILING: 85,000 GAS
        </text>

        {/* Safe Isometric Column */}
        <polygon points="168,148 228,176 168,204 108,176" fill="#254EDB" stroke="#7A94FF" strokeWidth="1.2" />
        <polygon points="108,176 168,204 168,284 108,256" fill="#1A3BFF" stroke="#5E7BFF" strokeWidth="1.2" />
        <polygon points="168,204 228,176 228,256 168,284" fill="#1128A8" stroke="#4565F5" strokeWidth="1.2" />
        <text x="168" y="308" textAnchor="middle" fill="#6EE7B7" fontFamily="JetBrains Mono, monospace" fontSize="11">
          82,000 OK (0x53)
        </text>

        {/* Overflow Griefer Column */}
        <polygon points="312,72 372,100 312,128 252,100" fill="#EF4444" fillOpacity="0.35" stroke="#EF4444" strokeWidth="1.2" />
        <polygon points="252,100 312,128 312,284 252,256" fill="#991B1B" fillOpacity="0.55" stroke="#EF4444" strokeWidth="1.2" />
        <polygon points="312,128 372,100 372,256 312,284" fill="#7F1D1D" fillOpacity="0.65" stroke="#EF4444" strokeWidth="1.2" />
        <text x="312" y="308" textAnchor="middle" fill="#FCA5A5" fontFamily="JetBrains Mono, monospace" fontSize="11">
          450,000 REJECTED
        </text>
      </svg>
    );
  }

  if (activeIndex === 2) {
    // x402 Agent Session & Rate-Limit Vault
    return (
      <svg viewBox="0 0 480 340" fill="none" className="w-full h-auto" aria-hidden="true">
        {/* Stacked Isometric Vault Layers */}
        {[0, 1, 2].map((layer) => {
          const y = 78 + layer * 64;
          const colors = ['#254EDB', '#1A3BFF', '#132B9F'];
          return (
            <g key={layer}>
              <polygon
                points={`240,${y} 352,${y + 48} 240,${y + 96} 128,${y + 48}`}
                fill={colors[layer]}
                fillOpacity="0.82"
                stroke="#6E88FF"
                strokeWidth="1.2"
              />
              <polygon
                points={`128,${y + 48} 240,${y + 96} 240,${y + 114} 128,${y + 66}`}
                fill="#11258F"
                stroke="#4C6BFF"
                strokeWidth="1"
              />
              <polygon
                points={`240,${y + 96} 352,${y + 48} 352,${y + 66} 240,${y + 114}`}
                fill="#0A175E"
                stroke="#3B5BFF"
                strokeWidth="1"
              />
            </g>
          );
        })}
        <g fontFamily="JetBrains Mono, monospace" fontSize="11">
          <text x="36" y="130" fill="#EAE7E1">Layer 1: Contract Allowlist</text>
          <text x="36" y="194" fill="#93C5FD">Layer 2: 60 tx / 3600s Window</text>
          <text x="36" y="258" fill="#6EE7B7">Layer 3: 0.50 PHRS TTL Budget</text>
        </g>
      </svg>
    );
  }

  // Account Activation & Control Gate
  return (
    <svg viewBox="0 0 480 340" fill="none" className="w-full h-auto" aria-hidden="true">
      {/* Gate Split */}
      <rect x="44" y="68" width="164" height="74" rx="6" fill="#1A1A1A" stroke="#10B981" strokeWidth="1.2" />
      <text x="126" y="98" textAnchor="middle" fill="#6EE7B7" fontFamily="JetBrains Mono, monospace" fontSize="11">
        ACCOUNT A (nonce &gt; 0)
      </text>
      <text x="126" y="122" textAnchor="middle" fill="#A3A3A3" fontFamily="JetBrains Mono, monospace" fontSize="10">
        Activated on Pharos
      </text>

      <rect x="272" y="68" width="164" height="74" rx="6" fill="#1A1A1A" stroke="#EF4444" strokeWidth="1.2" />
      <text x="354" y="98" textAnchor="middle" fill="#FCA5A5" fontFamily="JetBrains Mono, monospace" fontSize="11">
        ACCOUNT B (nonce == 0)
      </text>
      <text x="354" y="122" textAnchor="middle" fill="#A3A3A3" fontFamily="JetBrains Mono, monospace" fontSize="10">
        Unactivated Control
      </text>

      <path d="M126 142V198L210 232" stroke="#10B981" strokeWidth="1.5" />
      <path d="M354 142V186" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="354" cy="196" r="10" fill="#141414" stroke="#EF4444" strokeWidth="1.5" />
      <path d="M350 192L358 200M358 192L350 200" stroke="#EF4444" strokeWidth="1.5" />

      {/* Target Cobalt Cube */}
      <polygon points="240,210 296,236 240,262 184,236" fill="#254EDB" stroke="#7A94FF" strokeWidth="1.2" />
      <polygon points="184,236 240,262 240,308 184,282" fill="#1A3BFF" stroke="#5E7BFF" strokeWidth="1.2" />
      <polygon points="240,262 296,236 296,282 240,308" fill="#1128A8" stroke="#4565F5" strokeWidth="1.2" />
      <text x="240" y="328" textAnchor="middle" fill="#EAE7E1" fontFamily="JetBrains Mono, monospace" fontSize="11">
        GuardianSponsor.validateSponsoredTx()
      </text>
    </svg>
  );
};
