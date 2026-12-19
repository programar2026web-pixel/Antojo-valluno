import { useEffect, useRef } from "react";
import entera from "./assets/entera.webp";
import abierta from "./assets/abierta.webp";

const clamp = (v) => Math.min(1, Math.max(0, v));
const range = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
// Los bordes de cada foto se funden con el fondo, sin marcos
const fade = "[mask-image:radial-gradient(closest-side,#000_70%,transparent_100%)]";
const photo = `col-start-1 row-start-1 min-h-0 max-h-full max-w-full place-self-center will-change-transform`;

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C68635]";
const scrollToMenu = () => document.getElementById("carta")?.scrollIntoView({ behavior: "smooth" });

export default function MarranitaScroll() {
  const section = useRef(null);
  const el = useRef({});
  const set = (k) => (node) => (el.current[k] = node);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = 0, v = 0, last = 0, frame = 0;

    const paint = () => {
      const r = el.current;
      const open = range(p, 0.24, 0.7);
      const close = range(p, 0.55, 1);
      r.a.style.opacity = 1 - range(p, 0.36, 0.64);
      r.a.style.transform = `scale(${1 + range(p, 0, 0.64) * 0.22})`;
      r.b.style.opacity = range(p, 0.3, 0.6);
      r.b.style.transform = `scale(${0.9 + open * 0.1 + close * 0.14})`;
      r.light.style.transform = `translate(${(p - 0.5) * 24}%,0) scale(${1 + open * 0.3})`;
      [1 - range(p, 0.2, 0.34), range(p, 0.34, 0.48) * (1 - range(p, 0.64, 0.76)), range(p, 0.76, 0.9)].forEach((o, i) => {
        const t = r["t" + i];
        t.style.opacity = o;
        t.style.transform = `translateY(${(1 - o) * 14}px)`;
        t.style.visibility = o > 0.02 ? "visible" : "hidden";
      });
      r.bar.style.transform = `scaleX(${clamp(p)})`;
    };

    // Resorte con amortiguación crítica: sigue al dedo sin rebotar
    const tick = (now) => {
      const node = section.current;
      const total = node.offsetHeight - node.firstElementChild.offsetHeight;
      if (total <= 0) { frame = 0; return; }
      const target = clamp(-node.getBoundingClientRect().top / total);
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016);
      last = now;
      v += (90 * (target - p) - 19 * v) * dt;
      p += v * dt;
      const still = reduce || (Math.abs(target - p) < 0.0004 && Math.abs(v) < 0.002);
      if (still) { p = target; v = 0; last = 0; }
      paint();
      frame = still ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

    paint();
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);

  const block = "col-start-1 row-start-1 self-center";
  return (
    <section ref={section} aria-label="La marranita por dentro" className="relative h-[300vh] bg-[#160e09] text-[#F9F5EE] md:h-[380vh]">
      <div className="sticky top-0 grid h-[100svh] grid-rows-[minmax(0,1fr)_auto] overflow-hidden">
        <img src={abierta} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-25 blur-3xl" />
        <div ref={set("light")} className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(214,148,66,.24),transparent_60%)]" />
        <button type="button" onClick={scrollToMenu}
          style={{ top: "calc(env(safe-area-inset-top, 0px) + 12px)" }}
          className={`absolute right-3 z-20 border border-[#C68635]/60 bg-[#160e09]/70 px-3.5 py-2 text-xs font-medium tracking-wide text-[#F9F5EE]/90 backdrop-blur-sm transition-colors hover:border-[#C68635] hover:bg-[#C68635] hover:text-[#160e09] sm:right-4 sm:px-4 ${focus}`}>
          Ir a la carta ↓
        </button>
        <div className="relative mx-auto grid min-h-0 w-full max-w-6xl grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] px-3 pt-14 sm:px-6 sm:pt-8">
          <img ref={set("a")} src={entera} alt="Marranita entera sobre hoja de plátano" className={`${photo} ${fade}`} />
          <img ref={set("b")} src={abierta} alt="Marranita abierta con chicharrón" className={`${photo} ${fade} opacity-0`} />
        </div>

        <div className="relative grid min-h-[11rem] px-5 pb-16 text-center sm:min-h-[14rem] sm:px-7 sm:pb-20">
          <div ref={set("t0")} className={block}>
            <h1 className="serif mx-auto max-w-3xl text-[2.2rem] font-medium leading-[1.02] sm:text-5xl md:text-7xl">Un pedacito del Valle en cada bocado</h1>
            <p className="mt-3 text-xs font-light tracking-wide text-[#F9F5EE]/75 sm:mt-4 sm:text-sm">Antojo Valluno. ¡Tradición, sabor y mucho amor!</p>
          </div>
          <div ref={set("t1")} className={`${block} invisible`}>
            <p className="serif text-3xl italic sm:text-4xl md:text-6xl">Ábrela sin afán</p>
            <p className="mx-auto mt-2 max-w-md text-xs font-light leading-relaxed text-[#F9F5EE]/80 sm:mt-3 sm:text-sm">Plátano dorado por fuera. Chicharrón crocante y jugoso por dentro, en su punto.</p>
          </div>
          <div ref={set("t2")} className={`${block} invisible`}>
            <p className="serif text-3xl sm:text-4xl md:text-6xl">Y encima, La Vallunita</p>
            <p className="mt-1.5 text-xs font-light text-[#F9F5EE]/80 sm:mt-2 sm:text-sm">La salsa de la casa.</p>
            <button type="button" onClick={scrollToMenu}
              className={`mt-3 border border-[#C68635] px-7 py-2.5 text-sm font-medium tracking-wide transition-colors hover:bg-[#C68635] hover:text-[#160e09] sm:mt-4 sm:px-8 sm:py-3 ${focus}`}>
              Ver la carta
            </button>
          </div>
        </div>
        <div ref={set("bar")} className="absolute bottom-0 left-0 h-0.5 w-full origin-left bg-[#C68635]" />
      </div>
    </section>
  );
}
