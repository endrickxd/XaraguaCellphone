import React, { useEffect, useState } from "react";

// Cuenta regresiva hasta el próximo domingo a las 11:59 p. m. (cierre de ofertas semanales).
function nextSunday() {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  d.setHours(23, 59, 59, 0);
  if (d < new Date()) d.setDate(d.getDate() + 7);
  return d;
}

export default function Countdown() {
  const [left, setLeft] = useState(() => nextSunday() - new Date());
  useEffect(() => {
    const t = setInterval(() => setLeft(nextSunday() - new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor(left / 1000));
  const parts = [
    [Math.floor(s / 86400), "días"],
    [Math.floor((s % 86400) / 3600), "horas"],
    [Math.floor((s % 3600) / 60), "min"],
    [s % 60, "seg"],
  ];
  return (
    <div className="countdown" aria-label="Tiempo restante de las ofertas">
      {parts.map(([v, l]) => (
        <div key={l}><b className="mono">{String(v).padStart(2, "0")}</b><span className="mono small">{l}</span></div>
      ))}
    </div>
  );
}
