import React, { useEffect, useMemo, useState } from "react";
import Seo from "../components/Seo.jsx";
import { COUPON_TYPES, generateCode, describeCoupon, couponProblem, sanitizeCoupon } from "../utils/coupons.js";
import { adminList, adminSave, adminDelete } from "../utils/couponApi.js";
import { money, dateDO, SITE_URL } from "../utils/format.js";
import { WaIcon } from "../components/WhatsAppButton.jsx";

const KEY = "xc-admin-key";
const EMPTY = { code: "", type: "percent", value: 10, minPurchase: 0, maxUses: 0, expiresAt: "", active: true, public: true };
const PREFIXES = ["XARAGUA", "PROMO", "VIP", "NAVIDAD", "GYM", ""];

const headline = (c) => (c.type === "percent" ? `−${c.value || 0}%` : c.type === "fixed" ? `−${money(c.value || 0)}` : "Envío gratis");

function Ticket({ c }) {
  return (
    <div className="ticket" key={`${c.type}-${c.value}`}>
      <span className="ticket-big">{headline(c)}</span>
      <span className="mono ticket-code">{c.code || "TU-CODIGO"}</span>
      <span className="small">{describeCoupon(c)}</span>
      <span className="mono small muted">
        {c.expiresAt ? `Vence el ${dateDO(c.expiresAt + "T12:00:00")}` : "Sin vencimiento"}
        {c.maxUses > 0 ? ` · ${c.maxUses} usos` : " · usos ilimitados"}
      </span>
    </div>
  );
}

function Login({ onLogin }) {
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const list = await adminList(pass);
      try { sessionStorage.setItem(KEY, pass); } catch (err) {}
      onLogin(pass, list);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };
  return (
    <form className="admin-login" onSubmit={submit}>
      <p className="mono label">Panel de la tienda</p>
      <h1>Cupones</h1>
      <p className="muted">Escribe la contraseña de administrador (variable <code>ADMIN_PASSWORD</code>).</p>
      <div className="field">
        <label htmlFor="adm-pass">Contraseña</label>
        <input id="adm-pass" type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} autoFocus />
      </div>
      {error && <p className="err box">{error}</p>}
      <button className="btn btn-primary btn-block" disabled={!pass || loading}>{loading ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}

export default function Admin() {
  const [key, setKey] = useState(() => { try { return sessionStorage.getItem(KEY) || ""; } catch (e) { return ""; } });
  const [coupons, setCoupons] = useState(null);
  const [form, setForm] = useState({ ...EMPTY, code: generateCode("XARAGUA") });
  const [prefix, setPrefix] = useState("XARAGUA");
  const [editing, setEditing] = useState("");
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("todos");
  const [spin, setSpin] = useState(0);

  useEffect(() => {
    if (!key || coupons) return;
    adminList(key).then(setCoupons).catch(() => { setKey(""); try { sessionStorage.removeItem(KEY); } catch (e) {} });
  }, [key]);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3500);
    return () => clearTimeout(t);
  }, [msg]);

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: k === "code" ? v.toUpperCase() : v }));
  };

  const regenerate = () => {
    setForm((f) => ({ ...f, code: generateCode(prefix) }));
    setSpin((s) => s + 1);
  };

  const live = useMemo(() => sanitizeCoupon(form), [form]);

  const save = async (e) => {
    e.preventDefault();
    if (Object.keys(live.errors).length) { setErrors(live.errors); return; }
    setSaving(true);
    setErrors({});
    try {
      const list = await adminSave(key, { ...form, originalCode: editing });
      setCoupons(list);
      setMsg({ ok: true, text: editing ? `Cupón ${live.coupon.code} actualizado` : `Cupón ${live.coupon.code} creado` });
      setEditing("");
      setForm({ ...EMPTY, code: generateCode(prefix) });
    } catch (err) {
      setErrors(err.fields || {});
      setMsg({ ok: false, text: err.message });
    }
    setSaving(false);
  };

  const edit = (c) => {
    setEditing(c.code);
    setForm({ ...c });
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggle = async (c) => {
    try {
      setCoupons(await adminSave(key, { ...c, active: !c.active, originalCode: c.code }));
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  const remove = async (c) => {
    if (!window.confirm(`¿Eliminar el cupón ${c.code}? Esta acción no se puede deshacer.`)) return;
    try {
      setCoupons(await adminDelete(key, c.code));
      setMsg({ ok: true, text: `Cupón ${c.code} eliminado` });
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  const copy = async (c) => {
    try { await navigator.clipboard.writeText(c.code); setMsg({ ok: true, text: `${c.code} copiado` }); } catch (e) {}
  };

  const share = (c) =>
    `https://wa.me/?text=${encodeURIComponent(`🎁 Cupón ${c.code} en XaraguaCellphone: ${describeCoupon(c)}. Úsalo en ${SITE_URL}/ofertas`)}`;

  const logout = () => { try { sessionStorage.removeItem(KEY); } catch (e) {} setKey(""); setCoupons(null); };

  if (!key || !coupons) {
    return (
      <main className="admin">
        <Seo title="Panel de cupones" description="Administración de cupones" noindex />
        <Login onLogin={(k, list) => { setKey(k); setCoupons(list); }} />
      </main>
    );
  }

  const status = (c) => {
    const p = couponProblem(c);
    if (!c.active) return ["off", "Desactivado"];
    if (p) return ["off", p.includes("venció") ? "Vencido" : "Agotado"];
    return ["on", "Activo"];
  };
  const shown = coupons.filter((c) => filter === "todos" || (filter === "activos" ? status(c)[0] === "on" : status(c)[0] === "off"));

  return (
    <main className="admin">
      <Seo title="Panel de cupones" description="Administración de cupones" noindex />
      <div className="admin-head">
        <div>
          <p className="mono label">Panel de la tienda</p>
          <h1>Generador de descuentos</h1>
        </div>
        <button className="btn btn-ghost" onClick={logout}>Cerrar sesión</button>
      </div>

      <div className="admin-layout">
        <form className="admin-form" onSubmit={save} noValidate>
          <p className="mono label">{editing ? `Editando ${editing}` : "Nuevo cupón"}</p>
          <Ticket c={{ ...live.coupon, code: form.code }} />

          <div className="field">
            <label htmlFor="cp-code">Código</label>
            <div className="code-row">
              <select value={prefix} onChange={(e) => setPrefix(e.target.value)} aria-label="Prefijo">
                {PREFIXES.map((p) => <option key={p} value={p}>{p || "Sin prefijo"}</option>)}
              </select>
              <input id="cp-code" className="mono" value={form.code} onChange={set("code")} maxLength={24} />
              <button type="button" className="btn btn-ghost dice" onClick={regenerate} title="Generar código aleatorio">
                <span className="dice-icon" key={spin}>🎲</span> Generar
              </button>
            </div>
            {errors.code && <span className="err">{errors.code}</span>}
          </div>

          <div className="field">
            <label>Tipo de descuento</label>
            <div className="seg">
              {COUPON_TYPES.map((t) => (
                <button type="button" key={t.id} className={form.type === t.id ? "on" : ""} onClick={() => setForm((f) => ({ ...f, type: t.id }))}>{t.label}</button>
              ))}
            </div>
          </div>

          <div className="field-row">
            {form.type !== "shipping" && (
              <div className="field">
                <label htmlFor="cp-value">{form.type === "percent" ? "Porcentaje" : "Monto (RD$)"}</label>
                <input id="cp-value" type="number" min="1" value={form.value} onChange={set("value")} />
                {errors.value && <span className="err">{errors.value}</span>}
              </div>
            )}
            <div className="field">
              <label htmlFor="cp-min">Compra mínima (RD$)</label>
              <input id="cp-min" type="number" min="0" step="100" value={form.minPurchase} onChange={set("minPurchase")} />
              {errors.minPurchase && <span className="err">{errors.minPurchase}</span>}
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="cp-uses">Límite de usos</label>
              <input id="cp-uses" type="number" min="0" value={form.maxUses} onChange={set("maxUses")} />
              <span className="hint mono small">0 = ilimitado</span>
            </div>
            <div className="field">
              <label htmlFor="cp-exp">Vence el</label>
              <input id="cp-exp" type="date" value={form.expiresAt} onChange={set("expiresAt")} />
              <span className="hint mono small">Vacío = no vence</span>
            </div>
          </div>

          <label className="check"><input type="checkbox" checked={form.public} onChange={set("public")} /><span>Mostrar en la página de ofertas</span></label>
          <label className="check"><input type="checkbox" checked={form.active} onChange={set("active")} /><span>Activo</span></label>

          <div className="admin-actions">
            <button className="btn btn-primary grow" disabled={saving}>{saving ? "Guardando…" : editing ? "Guardar cambios" : "Crear cupón"}</button>
            {editing && <button type="button" className="btn btn-ghost" onClick={() => { setEditing(""); setForm({ ...EMPTY, code: generateCode(prefix) }); }}>Cancelar</button>}
          </div>
        </form>

        <section className="admin-list" aria-label="Cupones creados">
          <div className="admin-list-head">
            <p className="mono label">{coupons.length} cupones</p>
            <div className="chips">
              {["todos", "activos", "inactivos"].map((f) => (
                <button key={f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
              ))}
            </div>
          </div>
          <ul>
            {shown.map((c, i) => {
              const [st, label] = status(c);
              return (
                <li key={c.code} className={`cp-item ${st}`} style={{ "--i": i }}>
                  <div className="cp-main">
                    <span className="cp-badge">{headline(c)}</span>
                    <div>
                      <b className="mono">{c.code}</b>
                      <span className="small muted">{describeCoupon(c)}</span>
                      <span className="mono small muted">
                        {c.uses || 0}{c.maxUses > 0 ? ` / ${c.maxUses}` : ""} usos
                        {c.expiresAt && ` · vence ${dateDO(c.expiresAt + "T12:00:00")}`}
                        {c.public ? " · público" : " · privado"}
                      </span>
                    </div>
                    <span className={`cp-status ${st}`}>{label}</span>
                  </div>
                  <div className="cp-actions">
                    <button onClick={() => copy(c)}>Copiar</button>
                    <a href={share(c)} target="_blank" rel="noopener noreferrer"><WaIcon size={14} /> Compartir</a>
                    <button onClick={() => edit(c)}>Editar</button>
                    <button onClick={() => toggle(c)}>{c.active ? "Desactivar" : "Activar"}</button>
                    <button className="danger" onClick={() => remove(c)}>Eliminar</button>
                  </div>
                </li>
              );
            })}
            {!shown.length && <li className="muted">No hay cupones en esta lista.</li>}
          </ul>
        </section>
      </div>

      {msg && <div className={`admin-msg ${msg.ok ? "ok" : "bad"}`} role="status">{msg.text}</div>}
    </main>
  );
}
