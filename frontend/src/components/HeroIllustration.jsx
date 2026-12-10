export default function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-indigo-100/70 via-purple-100/50 to-teal-100/60 blur-2xl" />
      <div className="relative rounded-3xl border border-indigo-100 bg-white/95 p-6 shadow-elevated">
        <svg
          viewBox="0 0 460 360"
          className="w-full h-auto"
          role="img"
          aria-label="Illustration of a student discovering career pathways through a compass"
        >
          <defs>
            <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#eef2ff" />
              <stop offset="55%" stopColor="#f5f3ff" />
              <stop offset="100%" stopColor="#f0fdfa" />
            </linearGradient>
            <linearGradient id="compassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4338ca" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
          </defs>

          {/* Soft backdrop */}
          <rect x="10" y="10" width="440" height="340" rx="24" fill="url(#bgGrad)" />

          {/* Connecting pathway arcs */}
          <path
            d="M230 185 C 155 155, 115 105, 92 84"
            stroke="#6366f1"
            strokeWidth="2.5"
            strokeDasharray="6 5"
            fill="none"
          />
          <path
            d="M230 185 C 305 155, 345 105, 368 84"
            stroke="#0d9488"
            strokeWidth="2.5"
            strokeDasharray="6 5"
            fill="none"
          />
          <path
            d="M230 185 C 145 225, 115 260, 96 278"
            stroke="#7c3aed"
            strokeWidth="2.5"
            strokeDasharray="6 5"
            fill="none"
          />
          <path
            d="M230 185 C 315 225, 345 260, 364 278"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeDasharray="6 5"
            fill="none"
          />

          {/* Center Compass Circle */}
          <circle cx="230" cy="185" r="64" fill="#ffffff" stroke="#c7d2fe" strokeWidth="3" />
          <circle cx="230" cy="185" r="50" fill="url(#compassGrad)" />
          <circle cx="230" cy="185" r="42" fill="none" stroke="#a5b4fc" strokeWidth="1" strokeDasharray="3 3" />

          {/* Compass Needle */}
          <polygon points="230,145 240,185 230,178 220,185" fill="#14b8a6" />
          <polygon points="230,225 240,185 230,192 220,185" fill="#e0e7ff" />
          <circle cx="230" cy="185" r="6" fill="#ffffff" />

          {/* Top Left Node: Science & Tech */}
          <g transform="translate(26, 36)">
            <rect width="132" height="58" rx="14" fill="#ffffff" stroke="#e0e7ff" strokeWidth="1.5" />
            <circle cx="26" cy="29" r="14" fill="#e0e7ff" />
            <path d="M21 29h10M26 24v10" stroke="#4338ca" strokeWidth="2.2" strokeLinecap="round" />
            <text x="48" y="26" fontSize="11" fontWeight="700" fill="#1e293b">Science & Tech</text>
            <text x="48" y="42" fontSize="9.5" fill="#64748b">Research • Data • AI</text>
          </g>

          {/* Top Right Node: Medical & Life */}
          <g transform="translate(302, 36)">
            <rect width="132" height="58" rx="14" fill="#ffffff" stroke="#ccfbf1" strokeWidth="1.5" />
            <circle cx="26" cy="29" r="14" fill="#ccfbf1" />
            <path d="M26 22v14M19 29h14" stroke="#0d9488" strokeWidth="2.4" strokeLinecap="round" />
            <text x="48" y="26" fontSize="11" fontWeight="700" fill="#1e293b">Life Sciences</text>
            <text x="48" y="42" fontSize="9.5" fill="#64748b">Bio • Care • Pharma</text>
          </g>

          {/* Bottom Left Node: Creative & Arts */}
          <g transform="translate(26, 266)">
            <rect width="136" height="58" rx="14" fill="#ffffff" stroke="#ede9fe" strokeWidth="1.5" />
            <circle cx="26" cy="29" r="14" fill="#ede9fe" />
            <circle cx="26" cy="29" r="5.5" fill="none" stroke="#7c3aed" strokeWidth="2.2" />
            <text x="48" y="26" fontSize="11" fontWeight="700" fill="#1e293b">Creative & Arts</text>
            <text x="48" y="42" fontSize="9.5" fill="#64748b">UX • Media • Law</text>
          </g>

          {/* Bottom Right Node: Commerce & Leadership */}
          <g transform="translate(298, 266)">
            <rect width="136" height="58" rx="14" fill="#ffffff" stroke="#fef3c7" strokeWidth="1.5" />
            <circle cx="26" cy="29" r="14" fill="#fef3c7" />
            <path d="M19 34l5-6 4 3 5-7" stroke="#d97706" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <text x="48" y="26" fontSize="11" fontWeight="700" fill="#1e293b">Commerce</text>
            <text x="48" y="42" fontSize="9.5" fill="#64748b">Econ • Finance • Lead</text>
          </g>

          {/* Bottom Banner Pill */}
          <rect x="135" y="16" width="190" height="28" rx="14" fill="#312e81" />
          <text x="230" y="34" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#ffffff">
            Your Personalized Career Map
          </text>
        </svg>
      </div>
    </div>
  );
}
