import { useEffect, useRef, useState } from "react";
import MarranitaScroll from "./MarranitaScroll";
import marranita from "./assets/marranita.webp";
import aborrajado from "./assets/aborrajado.webp";
import papa from "./assets/papa.jpg";
import entera from "./assets/entera.webp";
import footerArt from "./assets/footer-art.jpg";
import avisoNavidad from "./assets/aviso-navidad.jpeg";

const PRODUCTS = [
  { id: "marranita", name: "Marranitas y Marranitos", price: 5000, bulk: 4700, img: marranita, text: "Con chicharrón o con chorizo, tú eliges.", variants: [{ id: "marranita", name: "Marranita tradicional", info: "Con chicharrón. ¡Pequeña en tamaño, grande en sabor!" }, { id: "marranito", name: "Marranito tradicional", info: "Con chorizo. ¡Pequeño en tamaño, grande en sabor!" }] },
  { id: "marranota", name: "Marranotas y Marranotes", price: 8000, bulk: 7700, img: marranita, zoom: true, text: "Las grandes de la casa, con chicharrón o con chorizo.", variants: [{ id: "marranota", name: "Marranota", info: "Con chicharrón. ¡La versión más grande y poderosa!" }, { id: "marranote", name: "Marranote", info: "Con chorizo. ¡La versión más grande y poderosa!" }] },
  { id: "aborrajado", name: "Aborrajados", detail: "plátano maduro con queso", price: 5000, bulk: 4700, img: aborrajado, text: "Plátano maduro con queso, apanado y dorado." },
  { id: "papa", name: "Papa aborrajada", detail: "cubierta especial", price: 1800, bulk: 1500, img: papa, text: "Papa suave en una cubierta crocante." },
];
const SAUCES = ["La Vallunita", "Tártara", "BBQ", "Tomate", "Rosada", "Ají", "Hogao"];

const variantsOf = (p) => p.variants || [{ id: p.id, name: p.name }];
const VALID_IDS = new Set(PRODUCTS.flatMap((p) => variantsOf(p).map((v) => v.id)));
const VALID_SAUCES = new Set(SAUCES);
const MAX_QTY = 999;
const LIMITS = { name: 80, address: 160, notes: 240 };

const money = (n) => "$" + Math.trunc(Number.isFinite(n) ? n : 0).toLocaleString("es-CO");
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return iso(d); };
const maxDate = () => { const d = new Date(); d.setDate(d.getDate() + 90); return iso(d); };
// eslint-disable-next-line no-control-regex
const stripControl = (s) => String(s ?? "").replace(/[\u0000-\u001F\u007F]/g, "");
const cleanText = (s, max) => stripControl(s).replace(/\s+/g, " ").trim().slice(0, max);
const isValidFutureDate = (s) => {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return false;
  return s >= tomorrow() && s <= maxDate();
};
const isValidTime = (s) => typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const formatTime = (t) => {
  if (!isValidTime(t)) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "p. m." : "a. m."}`;
};
const WA_ITEM = {
  marranita: { label: "Marranita (rellena de chicharrón)" },
  marranito: { label: "Marranito (relleno de chorizo)" },
  marranota: { label: "Marranota (rellena de chicharrón)" },
  marranote: { label: "Marranote (relleno de chorizo)" },
  aborrajado: { label: "Aborrajados (plátano relleno de queso)" },
  papa: { label: "Papa aborrajada", unitTag: "(con cubierta especial)" },
};
const WA = "https://wa.me/573026761510";
const STORAGE_KEY = "antojo-valluno:order";
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C68635]";
const field = `mt-1 block w-full min-w-0 border-0 border-b border-[#231610]/30 bg-transparent px-0 py-2.5 text-base font-light ${focus}`;

function loadOrder() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!data || typeof data !== "object") return null;
    const rawQty = data.qty && typeof data.qty === "object" ? data.qty : {};
    const qty = {};
    for (const id of VALID_IDS) {
      const val = Math.min(MAX_QTY, Math.max(0, Math.trunc(Number(rawQty[id]) || 0)));
      if (val > 0) qty[id] = val;
    }
    const sauces = Array.isArray(data.sauces)
      ? [...new Set(data.sauces.filter((s) => VALID_SAUCES.has(s)))]
      : ["La Vallunita"];
    const f = data.form && typeof data.form === "object" ? data.form : {};
    return {
      qty,
      sauces,
      form: {
        name: typeof f.name === "string" ? stripControl(f.name).slice(0, LIMITS.name) : "",
        date: isValidFutureDate(f.date) ? f.date : "",
        time: isValidTime(f.time) ? f.time : "",
        address: typeof f.address === "string" ? stripControl(f.address).slice(0, LIMITS.address) : "",
        notes: typeof f.notes === "string" ? stripControl(f.notes).slice(0, LIMITS.notes) : "",
      },
    };
  } catch {
    return null;
  }
}

function Stepper({ name, qty, change }) {
  const [draft, setDraft] = useState(null);
  const btn = `h-11 w-11 text-xl font-light hover:bg-[#231610]/5 ${focus}`;
  return (
    <div className="inline-flex items-center border border-[#231610]/25">
      <button type="button" className={btn} onClick={() => change(-1)} aria-label={`Quitar una unidad de ${name}`}>−</button>
      <input
        inputMode="numeric"
        aria-label={`Cantidad de ${name}`}
        placeholder="0"
        value={draft ?? qty}
        onFocus={(e) => {
          setDraft(qty ? String(qty) : "");
          requestAnimationFrame(() => e.target.select());
        }}
        onChange={(e) => {
          const raw = e.target.value.replace(/\D/g, "").slice(0, 3);
          setDraft(raw);
          if (raw !== "") change(Number(raw) - qty);
        }}
        onBlur={() => {
          if (draft === "" && qty > 0) change(-qty);
          setDraft(null);
        }}
        className={`w-12 bg-transparent text-center text-lg font-semibold ${focus}`}
      />
      <button type="button" className={btn} onClick={() => change(1)} aria-label={`Agregar una unidad de ${name}`}>+</button>
    </div>
  );
}

const STORY = [
  "El Valle del Cauca es una tierra llena de sabor, tradición y alegría, donde la gastronomía ocupa un lugar muy especial en el corazón de su gente.",
  "Su cocina está llena de delicias que nos identifican: las tradicionales marranitas, los aborrajados, las papas aborrajadas, esos deliciosos sabores que nos recuerdan el hogar.",
  "De todos esos sabores hay algunos que siempre han tenido un lugar especial para mí. Los disfrutaba cada vez que visitaba a mi familia y extrañaba volver a probarlos cuando regresaba a Bogotá.",
  "Así nació la ilusión de traer un pedacito de esa tierra tan hermosa a esta ciudad y compartirlo con los vallunos en Bogotá que, como yo, extrañan esos sabores tan especiales.",
  "Quise comenzar con nuestras deliciosas marranitas, preparadas con una receta especial y acompañadas de una salsa secreta de la casa que les da ese toque único e irresistible.",
  "Así nació Antojo Valluno, un emprendimiento hecho con amor, pasión y orgullo del Valle del Cauca. Cada preparación lleva dedicación, ingredientes seleccionados y ese sabor casero que nos conecta con recuerdos y tradiciones.",
];
const KEYS = [
  { bank: "Nequi", key: "@3192506090", owner: "Rosalía Torres Martínez" },
  { bank: "Nu", key: "@ntt190", owner: "Natalia Triana Torres" },
];

// Aparición suave al entrar en pantalla
function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) { setSeen(true); return; }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return <div ref={ref} className={`transition-[opacity,transform] duration-1000 ease-out motion-reduce:transition-none ${seen ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"} ${className}`}>{children}</div>;
}

function CopyKey({ bank, value }) {
  const [state, setState] = useState("Copiar llave");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const done = (text) => {
    clearTimeout(timer.current);
    setState(text);
    timer.current = setTimeout(() => setState("Copiar llave"), 2500);
  };
  const fallback = () => {
    const t = document.createElement("textarea");
    t.value = value; document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy"); t.remove();
    done(ok ? "Llave copiada" : "Mantenga presionada la llave para copiar");
  };
  const copy = () => navigator.clipboard ? navigator.clipboard.writeText(value).then(() => done("Llave copiada"), fallback) : fallback();
  return <button type="button" onClick={copy} aria-label={`Copiar llave ${bank}`} aria-live="polite" className={`w-full border border-[#C68635] py-3 text-sm font-medium tracking-wide text-[#F9F5EE] transition-colors hover:bg-[#C68635] hover:text-[#231610] ${focus}`}>{state}</button>;
}

export default function App() {
  const [qty, setQty] = useState(() => loadOrder()?.qty ?? {});
  const [sauces, setSauces] = useState(() => loadOrder()?.sauces ?? ["La Vallunita"]);
  const [form, setForm] = useState(() => loadOrder()?.form ?? { name: "", date: "", time: "", address: "", notes: "" });
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ qty, sauces, form })); } catch { /* ignore */ }
  }, [qty, sauces, form]);

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      wasOpen.current = true;
      requestAnimationFrame(() => closeBtnRef.current?.focus());
    } else if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef.current?.focus();
    }
    return () => {
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [open]);

  const change = (id, d) => {
    if (!VALID_IDS.has(id) || !Number.isFinite(d)) return;
    setQty((q) => ({ ...q, [id]: Math.min(MAX_QTY, Math.max(0, Math.trunc((q[id] || 0) + d))) }));
  };
  const toggle = (s) => {
    if (!VALID_SAUCES.has(s)) return;
    setSauces((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]));
  };
  // La docena se cuenta de forma independiente por cada producto o variedad
  const lines = PRODUCTS.flatMap((p) =>
    variantsOf(p).filter((v) => Math.trunc(Number(qty[v.id]) || 0) > 0).map((v) => {
      const n = Math.min(MAX_QTY, Math.max(0, Math.trunc(Number(qty[v.id]) || 0)));
      const dozen = n >= 12;
      const unit = dozen ? p.bulk : p.price;
      const detail = v.info ? v.info.split(".")[0].toLowerCase() : p.detail;
      return { id: v.id, name: detail ? `${v.name} (${detail})` : v.name, n, dozen, unit, total: n * unit, saved: n * (p.price - unit) };
    })
  );
  const sum = (k) => lines.reduce((a, l) => a + l[k], 0);
  const units = sum("n"), total = sum("total"), saved = sum("saved");

  const cleanName = cleanText(form.name, LIMITS.name);
  const cleanAddress = cleanText(form.address, LIMITS.address);
  const cleanNotes = cleanText(form.notes, LIMITS.notes);

  const missing = [
    !units && "productos",
    cleanName.length < 2 && "su nombre",
    !isValidFutureDate(form.date) && "una fecha desde mañana",
    !isValidTime(form.time) && "hora de entrega",
    cleanAddress.length < 5 && "barrio y dirección",
  ].filter(Boolean);

  const sauceText = sauces.length
    ? `${sauces.map((s) => (s === "La Vallunita" ? "La Vallunita de la casa" : s)).join(", ")}.`
    : "Sin definir";

  const message = [
    "Mi Pedido de Antojo Valluno (Con un día anticipado)",
    "",
    ...lines.flatMap((l) => {
      const wa = WA_ITEM[l.id] || { label: l.name };
      const tags = [wa.unitTag, l.dozen && "(precio docena)"].filter(Boolean).join(" ");
      return [
        `- ${l.n} x ${wa.label}`,
        `  ${money(l.unit)} c/u${tags ? ` ${tags}` : ""} = ${money(l.total)}`,
        "",
      ];
    }),
    `Unidades: ${units}`,
    `Total productos: ${money(total)}`,
    "",
    "Valor adicional: El domicilio, el cual se confirmará una vez se despache el pedido.",
    "",
    `Salsas: ${sauceText}`,
    "",
    `Fecha de entrega: ${form.date.split("-").reverse().join("/")}`,
    `Hora de entrega: ${formatTime(form.time)}`,
    `Nombre y Apellido: ${cleanName}`,
    `Dirección y Barrio: ${cleanAddress}`,
    Boolean(cleanNotes) && `Notas: ${cleanNotes}`,
  ].filter((x) => x !== false).join("\n");

  const input = (key, label, props = {}) => (
    <label className="block text-sm font-semibold">
      {label}
      <input
        {...props}
        value={form[key]}
        onChange={(e) => {
          const max = LIMITS[key];
          const val = stripControl(e.target.value);
          setForm({ ...form, [key]: max ? val.slice(0, max) : val });
        }}
        className={field}
      />
    </label>
  );

  return (
    <div className="overflow-x-clip bg-[#F9F5EE] text-[#231610]">
      <MarranitaScroll />

      {/* Aviso temporal de fin de año */}
      <section aria-labelledby="aviso-navidad-titulo" className="mx-auto max-w-5xl px-4 pt-12 sm:px-6 sm:pt-16">
        <div className="rounded-3xl border border-[#C68635]/40 bg-[#F2EAE0] p-5 shadow-[0_24px_50px_-30px_rgba(35,22,16,.45)] sm:p-8 md:p-10">
          <div className="grid items-center gap-8 md:grid-cols-[auto_1fr] md:gap-10">
            <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl border border-[#C68635]/30 bg-[#FBF8F2] p-2 shadow-[0_20px_40px_-24px_rgba(35,22,16,.55)] sm:max-w-sm">
              <img
                src={avisoNavidad}
                alt="Aviso de Navidad Antojo Valluno: pedidos para el 24 de diciembre hasta el 23 de diciembre a más tardar 8 p.m."
                className="w-full rounded-xl object-contain"
                loading="lazy"
              />
            </div>

            <div className="text-center md:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B34F37]">
                Aviso de fin de año
              </p>
              <h2 id="aviso-navidad-titulo" className="serif mt-2 text-3xl font-medium leading-tight text-[#231610] sm:text-4xl md:text-5xl">
                Horarios y pedidos de Navidad
              </h2>

              <ul className="mt-6 space-y-4 text-left text-sm leading-relaxed text-[#231610]/90 sm:text-base">
                <li className="rounded-2xl border border-[#B34F37]/30 bg-[#FBF8F2] p-4 shadow-sm">
                  <strong className="font-semibold text-[#B34F37]">Pedidos para el 24 de diciembre:</strong> se reciben hasta el <strong className="font-semibold text-[#231610]">23 de diciembre a más tardar a las 8:00 p.m.</strong>
                </li>
                <li className="border-l-2 border-[#C68635] pl-4">
                  <strong className="font-semibold text-[#231610]">Atención habitual:</strong> trabajamos de <strong className="font-semibold text-[#231610]">domingo a domingo</strong> para que no te quedes sin tu antojo.
                </li>
                <li className="border-l-2 border-[#466041] pl-4">
                  <strong className="font-semibold text-[#231610]">Vacaciones de fin de año:</strong> estaremos en pausa del <strong className="font-semibold text-[#231610]">30 de diciembre al 3 de enero</strong>. Retomamos atención normal el 4 de enero.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <main id="carta" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 md:py-28">
        <h2 className="serif text-5xl font-medium sm:text-6xl md:text-8xl">La carta</h2>
        <p className="mt-3 max-w-md text-sm font-light leading-relaxed text-[#231610]/75 sm:mt-4 sm:text-base">Pedidos por encargo y si se te antoja vallunamente, puedes aprovechar nuestro precio especial por docena.</p>
        <div className="mt-10 border-t border-[#231610]/20 sm:mt-16">
          {PRODUCTS.map((p, i) => {
            const variants = variantsOf(p);
            const singleDozen = variants.length === 1 && (qty[variants[0].id] || 0) >= 12;
            return (
              <article key={p.id} className="grid items-center gap-6 border-b border-[#231610]/20 py-9 sm:gap-7 sm:py-12 md:grid-cols-2 md:gap-16 md:py-16">
                <div className={`aspect-[4/3] overflow-hidden rounded-[1.5rem] border border-[#C68635]/30 bg-[#F2EAE0] p-1.5 shadow-[0_25px_45px_-25px_rgba(35,22,16,.55)] sm:rounded-[2rem] sm:p-2 ${i % 2 ? "md:order-2" : ""}`}>
                  <div className="h-full w-full overflow-hidden rounded-[1.15rem] sm:rounded-[1.45rem]">
                    <img src={p.img} alt={p.name} loading="lazy" className={`h-full w-full object-cover transition-transform duration-700 hover:scale-105 ${p.zoom ? "scale-150 hover:scale-[1.58]" : ""}`} />
                  </div>
                </div>
                <div>
                  <h3 className="serif text-3xl font-semibold leading-none sm:text-4xl md:text-5xl">{p.name}</h3>
                  <p className="mt-2.5 text-sm font-light text-[#231610]/70 sm:mt-3 sm:text-base">{p.text}</p>
                  <div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-1 sm:mt-7 sm:gap-5">
                    <p className="serif text-4xl lining-nums sm:text-5xl">{money(singleDozen ? p.bulk : p.price)}</p>
                    <p className={`pb-1 text-xs leading-relaxed ${singleDozen ? "font-semibold text-[#466041]" : "text-[#231610]/65"}`}>
                      cada una<br />{singleDozen ? "precio de docena" : `${money(p.bulk)} desde 12${variants.length > 1 ? " del mismo" : ""}`}
                    </p>
                  </div>
                  {variants.map((v) => {
                    const vQty = qty[v.id] || 0;
                    const vDozen = vQty >= 12;
                    return (
                      <div key={v.id} className="mt-5 border-t border-[#231610]/15 pt-4 sm:mt-6 sm:pt-5">
                        {v.info && (
                          <>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h4 className="serif text-2xl font-semibold">{v.name}</h4>
                              {variants.length > 1 && vDozen && (
                                <span className="text-xs font-semibold text-[#466041]">{money(p.bulk)} c/u · precio de docena</span>
                              )}
                            </div>
                            <p className="mb-3 text-sm font-light">{v.info}</p>
                          </>
                        )}
                        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                          <Stepper name={v.name} qty={vQty} change={(d) => change(v.id, d)} />
                          <button type="button" onClick={() => change(v.id, 12)} aria-label={`Agregar 12 de ${v.name}`} className={`inline-flex min-h-[44px] items-center border-b border-[#B34F37] py-2 text-sm font-medium text-[#B34F37] ${focus}`}>+12 unidades</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        <section className="mt-16 grid gap-8 sm:mt-24 md:mt-28 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="serif text-5xl font-medium italic sm:text-6xl">La Vallunita</h2>
            <p className="serif mt-4 max-w-sm text-xl leading-snug text-[#B34F37] sm:mt-5 sm:text-2xl">“Una mezcla de sabor, tradición y ese secreto que hace la diferencia”.</p>
            <p className="mt-4 text-sm font-light sm:mt-6">La salsa de la casa. Marca todas las que quieras con tu pedido.</p>
          </div>
          <div>
            {SAUCES.map((x) => (
              <label key={x} className="flex cursor-pointer items-center justify-between border-b border-[#231610]/20 py-3.5">
                <span className={`serif text-xl sm:text-2xl ${x === "La Vallunita" ? "font-semibold text-[#B34F37]" : ""}`}>{x}</span>
                <input type="checkbox" checked={sauces.includes(x)} onChange={() => toggle(x)} className="h-6 w-6 accent-[#466041] sm:h-5 sm:w-5" />
              </label>
            ))}
          </div>
        </section>

      </main>

      <section aria-labelledby="historia" className="border-y border-[#C68635]/40 bg-[#F2EAE0] bg-[radial-gradient(ellipse_at_15%_0%,rgba(198,134,53,.22),transparent_55%),radial-gradient(ellipse_at_100%_70%,rgba(179,79,55,.13),transparent_50%)] py-16 sm:py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <p className="serif text-lg italic text-[#B34F37] sm:text-xl">Nuestra historia</p>
            <h2 id="historia" className="serif mt-2 max-w-4xl text-[2.75rem] font-medium leading-[.95] sm:mt-3 sm:text-6xl md:text-8xl md:leading-[.92]">¿Cómo nació Antojo Valluno?</h2>
          </Reveal>

          <div className="mt-10 grid gap-10 sm:mt-16 sm:gap-14 md:grid-cols-12 md:gap-10">
            <Reveal className="md:col-span-5">
              <figure className="relative mr-3 md:sticky md:top-10">
                <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 border border-[#C68635] sm:translate-x-3 sm:translate-y-3" />
                <div className="relative bg-[#FBF8F2] p-2.5 shadow-[0_40px_60px_-30px_rgba(35,22,16,.65)] sm:p-3">
                  <img src={entera} alt="Marranita sobre hoja de plátano" loading="lazy" className="aspect-[4/5] w-full object-cover" />
                  <figcaption className="serif pb-1 pt-3 text-center text-lg italic sm:text-xl">Con las marranitas empezó todo</figcaption>
                </div>
              </figure>
            </Reveal>
            <div className="space-y-8 sm:space-y-12 md:col-span-6 md:col-start-7">
              <Reveal>
                <h3 className="serif border-t border-[#231610]/25 pt-4 text-2xl font-semibold sm:text-3xl">La tierra</h3>
                <p className="serif mt-4 text-[1.35rem] leading-snug sm:mt-5 sm:text-[1.7rem]">{STORY[0]}</p>
                <p className="mt-4 text-sm font-light leading-relaxed sm:mt-5 sm:text-base sm:leading-loose">{STORY[1]}</p>
              </Reveal>
              <Reveal>
                <p className="text-sm font-light leading-relaxed sm:text-base sm:leading-loose">{STORY[2]}</p>
              </Reveal>
            </div>
          </div>

          <Reveal className="mx-auto my-14 max-w-4xl text-center sm:my-24">
            <div className="mx-auto h-10 w-px bg-[#C68635] sm:h-16" />
            <blockquote className="serif mt-6 text-2xl italic leading-snug text-[#B34F37] sm:mt-8 sm:text-4xl md:text-6xl md:leading-[1.15]">{STORY[3]}</blockquote>
            <div className="mx-auto mt-6 h-10 w-px bg-[#C68635] sm:mt-8 sm:h-16" />
          </Reveal>

          <Reveal>
            <h3 className="serif border-t border-[#231610]/25 pt-4 text-2xl font-semibold sm:text-3xl">El comienzo</h3>
            <div className="mt-4 grid gap-5 text-sm font-light leading-relaxed sm:mt-5 sm:gap-6 sm:text-base sm:leading-loose md:grid-cols-2 md:gap-16">
              <p>{STORY[4]}</p>
              <p>{STORY[5]}</p>
            </div>
          </Reveal>

          <Reveal className="mt-14 sm:mt-20">
            <div className="bg-[#231610] bg-[radial-gradient(ellipse_at_50%_0%,rgba(198,134,53,.35),transparent_65%)] p-2.5 shadow-[0_40px_60px_-35px_rgba(35,22,16,.8)] sm:p-3">
              <p className="serif border border-[#C68635]/60 px-4 py-10 text-center text-2xl italic leading-tight text-[#F9F5EE] sm:px-6 sm:py-14 sm:text-4xl md:text-6xl">Antojo Valluno: ¡Un pedacito del Valle en cada bocado! ❤️</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="pagos" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 md:py-32">
        <Reveal className="text-center">
          <h2 id="pagos" className="serif text-4xl font-medium leading-none sm:text-5xl md:text-7xl">Pedidos, pagos y domicilios</h2>
          <p className="mx-auto mt-4 max-w-md text-base font-semibold leading-relaxed sm:mt-5 sm:text-lg">
            Haz tu pedido con un día de anticipación por WhatsApp al
            <a href={WA} target="_blank" rel="noopener noreferrer" className="mt-2 block whitespace-nowrap text-2xl font-semibold tracking-wide underline decoration-[#C68635] underline-offset-4 sm:text-3xl">302 676 1510</a>
          </p>
        </Reveal>
        <div className="mt-10 grid gap-6 sm:mt-14 sm:gap-8 md:grid-cols-2">
          {KEYS.map((k) => (
            <Reveal key={k.bank}>
              <div className="bg-[#231610] bg-[radial-gradient(ellipse_at_100%_0%,rgba(198,134,53,.3),transparent_60%)] p-2.5 text-[#F9F5EE] shadow-[0_30px_50px_-30px_rgba(35,22,16,.8)] sm:p-3">
                <div className="border border-[#C68635]/50 p-5 text-center sm:p-6">
                  <h3 className="serif text-4xl font-semibold sm:text-5xl">{k.bank}</h3>
                  <p className="mt-1 text-xs font-light text-[#F9F5EE]/70">Llave para su pago</p>
                  <p className="serif my-5 select-all break-all border-y border-[#F9F5EE]/15 py-4 text-3xl lining-nums text-[#e0a552] sm:my-6 sm:py-5 sm:text-4xl">{k.key}</p>
                  <CopyKey bank={k.bank} value={k.key} />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 sm:mt-14">
          <div className="grid gap-3 border-y border-[#C68635] bg-[#F2EAE0] px-5 py-8 sm:gap-4 sm:px-6 sm:py-10 md:grid-cols-[1fr_2fr] md:items-center">
            <h3 className="serif text-3xl font-semibold italic text-[#466041] sm:text-4xl">Domicilios</h3>
            <p className="serif text-xl leading-snug sm:text-2xl">El valor del domicilio será asumido por el cliente y se informará al momento de confirmar el pedido.</p>
          </div>
        </Reveal>
      </section>

      <footer className="bg-[#231610] px-4 pb-24 pt-12 text-[#F9F5EE] sm:px-6 sm:pb-20 sm:pt-14">
        <div className="mx-auto grid max-w-5xl items-center gap-8 sm:grid-cols-[1fr_auto]">
          <div className="text-center sm:text-left">
            <h2 className="serif text-4xl italic sm:text-5xl">Antojo Valluno</h2>
            <p className="mx-auto mt-3 max-w-md text-sm font-light leading-relaxed sm:mx-0 sm:mt-4 sm:text-base">¡Gracias por elegirnos y permitirnos llevar un pedacito del Valle hasta tu mesa! Antojo Valluno: tradición, sabor y mucho amor.</p>
            <a href={WA} target="_blank" rel="noopener noreferrer" className={`mt-5 inline-block bg-[#B34F37] px-6 py-3 text-sm font-semibold sm:mt-6 sm:px-7 sm:text-base ${focus}`}>WhatsApp 302 676 1510</a>
          </div>
          <img src={footerArt} alt="Antojo Valluno — Marranitas, papas aborrajadas y aborrajados" loading="lazy"
            className="mx-auto w-52 opacity-75 [mask-image:radial-gradient(closest-side,#000_65%,transparent_100%)] sm:w-64" />
        </div>
      </footer>

      <button ref={triggerRef} type="button" onClick={() => setOpen(true)} style={{ bottom: 0, marginBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}
        className={`fixed right-3 z-30 max-w-[calc(100vw-1.5rem)] border border-[#C68635] bg-[#231610] px-4 py-3 text-sm font-medium text-[#F9F5EE] shadow-xl sm:px-5 ${focus}`}>
        Mi pedido ({units}) {units > 0 && money(total)}
      </button>

      <div onClick={() => setOpen(false)} className={`fixed inset-0 z-40 bg-black/50 transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside role="dialog" aria-modal="true" aria-label="Mi pedido"
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-[#F9F5EE] p-4 transition-[transform,visibility] duration-300 sm:p-5 ${open ? "visible translate-x-0" : "invisible translate-x-full"}`}
        style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 20px)", paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 20px)" }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="serif text-4xl sm:text-5xl">Mi pedido</h2>
          <button ref={closeBtnRef} type="button" onClick={() => setOpen(false)} className={`min-h-[44px] rounded-full px-3 py-2 underline ${focus}`}>Cerrar</button>
        </div>
        {!lines.length && <p className="my-6">Su pedido está vacío. Agregue productos desde la carta.</p>}
        {lines.map((l) => (
          <div key={l.id} className="border-b border-[#231610]/15 py-4">
            <div className="flex justify-between gap-3"><b className="serif text-2xl font-semibold">{l.name}</b><b>{money(l.total)}</b></div>
            <p className="text-sm">{money(l.unit)} c/u {l.dozen && <span className="font-semibold text-[#466041]">precio especial por 12+</span>}</p>
            <div className="mt-2"><Stepper name={l.name} qty={l.n} change={(d) => change(l.id, d)} /></div>
          </div>
        ))}
        {lines.length > 0 && (
          <button type="button" onClick={() => setQty({})} className={`mt-3 text-xs font-medium text-[#B34F37] underline underline-offset-4 ${focus}`}>
            Vaciar productos
          </button>
        )}
        <div className="my-5 bg-[#F2EAE0] p-5">
          <p className="flex justify-between"><span>Total unidades</span><span>{units}</span></p>
          {saved > 0 && <p className="flex justify-between text-[#466041]"><span>Ahorro</span><span>{money(saved)}</span></p>}
          <p className="flex justify-between text-xl font-semibold"><span>Total a pagar</span><span>{money(total)}</span></p>
          <p className="mt-2 text-sm">Domicilio: no está incluido en el total del pedido, este lo asumirá el cliente.</p>
          <p className="mt-2 text-sm">Salsas: {sauces.join(", ") || "ninguna"}</p>
        </div>
        <div className="space-y-4">
          {input("name", "Nombre", { autoComplete: "name", maxLength: LIMITS.name })}
          {input("date", "Fecha de entrega", { type: "date", min: tomorrow(), max: maxDate() })}
          {input("time", "Hora de entrega", { type: "time" })}
          {input("address", "Barrio y dirección", { autoComplete: "street-address", maxLength: LIMITS.address })}
          {input("notes", "Notas (opcional)", { maxLength: LIMITS.notes })}
        </div>
        {missing.length ? (
          <p className="mt-5 border border-[#B34F37] p-4 text-sm">Para enviar falta: {missing.join(", ")}.</p>
        ) : (
          <a href={`${WA}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={`mt-5 block bg-[#466041] px-4 py-4 text-center font-semibold text-white ${focus}`}>Enviar pedido por WhatsApp</a>
        )}
      </aside>
    </div>
  );
}
