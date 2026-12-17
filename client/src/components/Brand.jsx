import { Activity } from 'lucide-react';
export default function Brand() {
  return (
    <div className="brand">
      <span>
        <Activity aria-hidden="true" size={24} strokeWidth={2.5} />
      </span>
      OpsDesk
    </div>
  );
}

export function Signal() {
  return (
    <svg
      className="signal"
      aria-hidden="true"
      viewBox="0 0 640 340"
      fill="none"
    >
      <defs>
        <linearGradient id="trace">
          <stop stopColor="#818cf8" stopOpacity="0" />
          <stop offset=".3" stopColor="#818cf8" />
          <stop offset=".64" stopColor="#5eead4" />
          <stop offset="1" stopColor="#5eead4" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: 27 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${170 + i * 4} C120 ${40 + i * 9} 170 ${320 - i * 4} 285 ${155 + i * 5} S440 ${55 + i * 12} 640 ${130 + i * 4}`}
          stroke="url(#trace)"
          opacity={0.12 + i * 0.012}
        />
      ))}
      <path
        d="M0 164H177L206 128 238 210 289 34 338 275 378 135 402 164H640"
        stroke="url(#trace)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="474" cy="164" r="18" fill="#5eead4" opacity=".12" />
      <circle cx="474" cy="164" r="6" fill="#99f6e4" />
    </svg>
  );
}
