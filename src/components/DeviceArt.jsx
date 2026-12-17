import React, { useId, useState } from "react";

// Ilustración SVG de cada producto (vista trasera, sin logotipos).
// Si el producto tiene "image", se muestra la foto real en su lugar.

function Lens({ x, y, r = 13 }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 3} fill="rgba(0,0,0,.35)" />
      <circle cx={x} cy={y} r={r} fill="#0d0e10" stroke="rgba(255,255,255,.25)" strokeWidth="1.5" />
      <circle cx={x} cy={y} r={r * 0.55} fill="#1b2230" />
      <circle cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.18} fill="rgba(255,255,255,.55)" />
    </g>
  );
}

function Camera({ cam, square }) {
  switch (cam) {
    case "trio":
      return (
        <g>
          <rect x="30" y="30" width="78" height="80" rx="20" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.25)" />
          <Lens x={52} y={52} /><Lens x={52} y={88} /><Lens x={86} y={70} />
          <circle cx="88" cy="96" r="3" fill="#f3e6c8" />
        </g>
      );
    case "duo":
      return (
        <g>
          <rect x="30" y="30" width="44" height="80" rx="20" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.25)" />
          <Lens x={52} y={52} /><Lens x={52} y={88} />
        </g>
      );
    case "column":
      return (
        <g>
          <Lens x={46} y={46} r={14} /><Lens x={46} y={82} r={14} /><Lens x={46} y={118} r={14} />
          {square && <Lens x={78} y={64} r={9} />}
          <circle cx="78" cy="40" r="3" fill="#f3e6c8" />
        </g>
      );
    case "pill":
      return (
        <g>
          <rect x="30" y="28" width="34" height="104" rx="17" fill="rgba(0,0,0,.18)" stroke="rgba(255,255,255,.2)" />
          <Lens x={47} y={46} r={11} /><Lens x={47} y={80} r={11} /><Lens x={47} y={114} r={11} />
        </g>
      );
    case "square":
      return (
        <g>
          <rect x="28" y="28" width="84" height="84" rx="22" fill="rgba(0,0,0,.22)" stroke="rgba(255,255,255,.25)" />
          <Lens x={52} y={52} /><Lens x={88} y={52} /><Lens x={52} y={88} />
          <circle cx="88" cy="88" r="5" fill="#f3e6c8" />
        </g>
      );
    case "ring":
      return (
        <g>
          <rect x="28" y="28" width="60" height="96" rx="16" fill="rgba(0,0,0,.25)" />
          <circle cx="58" cy="60" r="22" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="2" />
          <Lens x={58} y={60} r={15} /><circle cx="58" cy="104" r="5" fill="#f3e6c8" />
        </g>
      );
    case "duoV":
      return (
        <g>
          <rect x="30" y="30" width="44" height="86" rx="14" fill="rgba(0,0,0,.2)" stroke="rgba(255,255,255,.2)" />
          <Lens x={52} y={54} r={14} /><Lens x={52} y={92} r={12} />
        </g>
      );
    case "bar":
      return (
        <g>
          <rect x="14" y="40" width="172" height="44" rx="22" fill="rgba(0,0,0,.08)" stroke="rgba(0,0,0,.15)" />
          <rect x="44" y="47" width="88" height="30" rx="15" fill="#15171b" />
          <Lens x={62} y={62} r={10} /><Lens x={92} y={62} r={10} /><Lens x={118} y={62} r={8} />
        </g>
      );
    case "duoH":
      return (
        <g>
          <rect x="30" y="34" width="70" height="36" rx="18" fill="#15171b" />
          <Lens x={50} y={52} r={11} /><Lens x={80} y={52} r={11} />
        </g>
      );
    default:
      return <Lens x={56} y={56} />;
  }
}

export default function DeviceArt({ product, className = "", style, eager = false }) {
  const gid = useId().replace(/:/g, "");
  // Orden de búsqueda: foto local (/img/<id>.jpg, creada con "npm run imagenes") → URL de "image" → ilustración SVG.
  const sources = [`/img/${product.id}.jpg`, product.image].filter(Boolean);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  if (attempt < sources.length) {
    return (
      <img
        key={sources[attempt]}
        src={sources[attempt]}
        alt={`${product.name} de ${product.brand}`}
        className={`${className} is-photo ${loaded ? "is-loaded" : ""}`}
        style={style}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => { setLoaded(false); setAttempt((a) => a + 1); }}
      />
    );
  }
  const { art } = product;
  const [c1, c2] = art.body;
  const grad = (
    <defs>
      <linearGradient id={`b${gid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={c2} />
        <stop offset="0.55" stopColor={c1} />
        <stop offset="1" stopColor={c1} stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id={`g${gid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.22" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`s${gid}`}>
        <stop offset="0" stopColor="#000" stopOpacity=".55" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
  const label = `${product.name} — ilustración`;
  const shadow = <ellipse cx="100" cy="292" rx="70" ry="7" fill={`url(#s${gid})`} />;

  let body;
  switch (art.type) {
    case "phone":
      body = (
        <g>
          <rect x="12" y="10" width="176" height="272" rx="30" fill="rgba(0,0,0,.35)" />
          <rect x="14" y="12" width="172" height="268" rx="28" fill={`url(#b${gid})`} stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
          <rect x="14" y="12" width="172" height="268" rx="28" fill={`url(#g${gid})`} opacity=".7" />
          <rect x="186" y="70" width="3" height="40" rx="1.5" fill={c1} />
          <rect x="186" y="120" width="3" height="26" rx="1.5" fill={c1} />
          <Camera cam={art.cam} square={art.square} />
        </g>
      );
      break;
    case "watch":
      body = (
        <g>
          <rect x="66" y="6" width="68" height="90" rx="14" fill={art.band} />
          <rect x="66" y="200" width="68" height="90" rx="14" fill={art.band} />
          {art.round ? (
            <g>
              <circle cx="100" cy="148" r="70" fill={`url(#b${gid})`} stroke="rgba(255,255,255,.3)" strokeWidth="2" />
              <circle cx="100" cy="148" r="56" fill="#08090b" />
              <text x="100" y="156" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fill="#ededea">10:09</text>
            </g>
          ) : (
            <g>
              <rect x="38" y="80" width="124" height="140" rx="34" fill={`url(#b${gid})`} stroke="rgba(255,255,255,.3)" strokeWidth="2" />
              <rect x="50" y="92" width="100" height="116" rx="24" fill="#08090b" />
              <text x="100" y="158" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="24" fill="#ededea">10:09</text>
              <rect x="162" y="120" width="8" height="22" rx="4" fill={c2} />
            </g>
          )}
        </g>
      );
      break;
    case "buds":
      body = (
        <g>
          <rect x="34" y="120" width="132" height="110" rx="44" fill={`url(#b${gid})`} stroke="rgba(0,0,0,.15)" strokeWidth="1.5" />
          <line x1="40" y1="160" x2="160" y2="160" stroke="rgba(0,0,0,.18)" />
          <circle cx="100" cy="196" r="4" fill="#7bd88f" />
          <g transform="translate(60 40) rotate(-15)">
            <ellipse cx="0" cy="20" rx="22" ry="26" fill={c2} stroke="rgba(0,0,0,.15)" />
            <rect x="-7" y="36" width="14" height="52" rx="7" fill={c2} stroke="rgba(0,0,0,.15)" />
          </g>
          <g transform="translate(140 40) rotate(15)">
            <ellipse cx="0" cy="20" rx="22" ry="26" fill={c2} stroke="rgba(0,0,0,.15)" />
            <rect x="-7" y="36" width="14" height="52" rx="7" fill={c2} stroke="rgba(0,0,0,.15)" />
          </g>
        </g>
      );
      break;
    case "speaker":
      body = (
        <g transform="rotate(-8 100 150)">
          <rect x="62" y="20" width="76" height="260" rx="38" fill={`url(#b${gid})`} />
          {Array.from({ length: 22 }).map((_, i) => (
            <line key={i} x1="66" x2="134" y1={44 + i * 10} y2={44 + i * 10} stroke="rgba(0,0,0,.18)" strokeWidth="2" />
          ))}
          <circle cx="100" cy="150" r="26" fill="rgba(0,0,0,.2)" stroke="rgba(255,255,255,.3)" />
          <rect x="60" y="130" width="8" height="40" rx="4" fill="#111" />
        </g>
      );
      break;
    case "charger":
      body = (
        <g>
          <rect x="56" y="10" width="10" height="50" rx="3" fill="#b9bcc2" />
          <rect x="134" y="10" width="10" height="50" rx="3" fill="#b9bcc2" />
          <rect x="40" y="56" width="120" height="180" rx="24" fill={`url(#b${gid})`} stroke="rgba(0,0,0,.18)" strokeWidth="1.5" />
          <rect x="72" y="150" width="56" height="12" rx="6" fill="#222" />
          <rect x="72" y="172" width="56" height="12" rx="6" fill="#222" />
          <rect x="78" y="194" width="44" height="14" rx="3" fill="#222" />
        </g>
      );
      break;
    case "powerbank":
      body = (
        <g>
          <rect x="44" y="30" width="112" height="230" rx="22" fill={`url(#b${gid})`} stroke="rgba(255,255,255,.25)" />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={82 + i * 12} cy="230" r="3.5" fill={i < 3 ? "#7bd88f" : "#555"} />)}
          <rect x="80" y="34" width="40" height="8" rx="4" fill="#111" />
        </g>
      );
      break;
    case "case":
      body = (
        <g>
          <rect x="22" y="12" width="156" height="268" rx="30" fill={`url(#b${gid})`} />
          <rect x="34" y="28" width="64" height="76" rx="18" fill="rgba(0,0,0,.45)" />
          <circle cx="100" cy="170" r="44" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="3" />
          <rect x="97" y="214" width="6" height="22" fill="rgba(255,255,255,.2)" />
        </g>
      );
      break;
    case "cable":
      body = (
        <g fill="none">
          <path d="M60 40 C 20 120, 180 120, 140 190 S 40 260, 100 270" stroke={c1} strokeWidth="10" strokeLinecap="round" />
          <path d="M60 40 C 20 120, 180 120, 140 190 S 40 260, 100 270" stroke={c2} strokeWidth="3" strokeDasharray="4 6" />
          <rect x="48" y="10" width="24" height="40" rx="6" fill="#d9dadd" />
          <rect x="88" y="262" width="24" height="34" rx="6" fill="#d9dadd" />
        </g>
      );
      break;
    default:
      body = <rect x="20" y="20" width="160" height="260" rx="24" fill={`url(#b${gid})`} />;
  }

  return (
    <svg viewBox="0 0 200 300" className={className} style={style} role="img" aria-label={label}>
      {grad}
      {shadow}
      {body}
    </svg>
  );
}
