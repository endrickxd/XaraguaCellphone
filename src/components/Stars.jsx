import React, { useState } from "react";

const STAR = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z";

export function Stars({ value = 0, size = 14, showValue = false, count }) {
  return (
    <span className="stars" aria-label={`${value.toFixed(1)} de 5 estrellas`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <linearGradient id={`st${i}-${Math.round(fill * 100)}`}>
                <stop offset={fill} stopColor="var(--star)" />
                <stop offset={fill} stopColor="var(--line-strong)" />
              </linearGradient>
            </defs>
            <path d={STAR} fill={`url(#st${i}-${Math.round(fill * 100)})`} />
          </svg>
        );
      })}
      {showValue && <b className="stars-val">{value.toFixed(1)}</b>}
      {count !== undefined && <span className="stars-count">({count})</span>}
    </span>
  );
}

export function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const labels = ["", "Malo", "Regular", "Bueno", "Muy bueno", "Excelente"];
  return (
    <div className="star-input" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Tu valoración">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} estrellas`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          className={n <= shown ? "on" : ""}
        >
          <svg width="26" height="26" viewBox="0 0 24 24"><path d={STAR} /></svg>
        </button>
      ))}
      <span className="mono small">{labels[shown]}</span>
    </div>
  );
}
