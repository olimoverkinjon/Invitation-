import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "motion/react";
import { MapPin, Clock, Heart, Menu, X, ChevronDown } from "lucide-react";

/* ─── Config ─────────────────────────────────────────── */
const COUPLE = {
  bride: "Xayitxon",
  groom: "Erkinjon",
  date: "22 Iyul, 2026",
  dateIso: "2026-07-22",
  venue: "",
  address: "Andijon, Madaniyat qishlog'i, Ma'rifat MFY, Gultoj ko'chasi 28-uy",
  time: "09:00",
  ceremony: "09:00",
};

const TELEGRAM_BOT_TOKEN = "8392905840:AAEPuc56sYL9noXcDfKdRTklJ2UZGdbS_z4";
const TELEGRAM_CHAT_IDS  = ["6653845419", "1878471001"];
const GOOGLE_MAPS_URL    = "https://maps.app.goo.gl/EMP3fg7EsaFZbTM69";
const YANDEX_MAPS_URL    = "";

async function sendTelegram(text: string) {
  for (const id of TELEGRAM_CHAT_IDS) {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: id, text, parse_mode: "HTML" }),
    }).catch(() => {});
  }
}

const NAV_LINKS = [
  { label: "Taklifnoma", href: "#invitation" },
  { label: "Manzil",     href: "#location"   },
  { label: "RSVP",       href: "#rsvp"       },
];


/* ─── Tokens ─────────────────────────────────────────── */
// Palette: deep forest #1B3A2D | gold #C4963A | cream #F0ECD8 | sage #5C7A65
const C = {
  ink:   "#1B3A2D",
  gold:  "#C4963A",
  sage:  "#5C7A65",
  cream: "#F0ECD8",
  sand:  "#E8E2CC",

  ink60: "rgba(27,58,45,0.60)",
  ink50: "rgba(27,58,45,0.50)",
  ink42: "rgba(27,58,45,0.42)",
  ink35: "rgba(27,58,45,0.35)",
  ink28: "rgba(27,58,45,0.28)",
  ink22: "rgba(27,58,45,0.22)",
  ink18: "rgba(27,58,45,0.18)",
  ink12: "rgba(27,58,45,0.12)",
};

/* ─── Variants ───────────────────────────────────────── */
const rise = {
  hidden: { opacity: 0, y: 28 },
  show: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: d * 0.11 },
  }),
};

/* ─── Reusable components ────────────────────────────── */
function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-cinzel text-[10px] tracking-[0.38em] uppercase mb-4"
       style={{ color: C.gold }}>
      {children}
    </p>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-7">
      <motion.div className="h-px flex-1 origin-left"
        style={{ background: `${C.gold}55` }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} />
      <svg width="10" height="10" viewBox="0 0 10 10" style={{ color: C.gold }} className="shrink-0">
        <rect x="2.5" y="0" width="5" height="5" transform="rotate(45 5 5)" fill="currentColor" />
      </svg>
      <motion.div className="h-px flex-1 origin-right"
        style={{ background: `${C.gold}55` }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.06 }} />
    </div>
  );
}

/* ─── Countdown hook ─────────────────────────────────── */
function useCountdown(iso: string) {
  const [t, setT] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const tick = () => {
      const diff = new Date(iso).getTime() - Date.now();
      if (diff <= 0) return;
      setT({
        days:    Math.floor(diff / 86400000),
        hours:   Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [iso]);
  return t;
}

/* ─── App ────────────────────────────────────────────── */
export default function App() {
  const [menuOpen, setMenuOpen]   = useState(false);
  const [scrolled, setScrolled]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [rsvp, setRsvp]           = useState({ name: "", guests: "1", attending: "yes", note: "" });
  const heroRef                   = useRef<HTMLElement>(null);
  const countdown                 = useCountdown(COUPLE.dateIso);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    layoutEffect: false,
    offset: ["start start", "end start"],
  });
  const heroY       = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const yes  = rsvp.attending === "yes";
    const text = yes
      ? `🎉 <b>Yangi mehmon!</b>\n\n👤 Ism: ${rsvp.name}\n👥 Soni: ${rsvp.guests} kishi\n💬 Izoh: ${rsvp.note || "—"}`
      : `❌ <b>Kela olmaydi</b>\n\n👤 Ism: ${rsvp.name}\n💬 Izoh: ${rsvp.note || "—"}`;
    await sendTelegram(text);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden"
         style={{ fontFamily: "'EB Garamond', Georgia, serif" }}>

      {/* ══ NAV ══════════════════════════════════════════ */}
      <header
        className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-5 sm:px-8 md:px-12 py-4 transition-all duration-500"
        style={{
          background:    scrolled ? `rgba(250,246,240,0.96)` : "transparent",
          borderBottom:  scrolled ? `1px solid ${C.ink12}` : "1px solid transparent",
          backdropFilter: scrolled ? "blur(14px)" : "none",
        }}
      >
        <span className="font-cinzel text-[11px] tracking-[0.28em] uppercase" style={{ color: C.ink50 }}>
          {COUPLE.groom} & {COUPLE.bride}
        </span>

        {/* Desktop links */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}
               className="font-cinzel text-[10px] tracking-[0.22em] uppercase relative group"
               style={{ color: C.ink42 }}>
              {l.label}
              <span className="absolute -bottom-0.5 left-0 h-px w-0 group-hover:w-full transition-all duration-300"
                    style={{ background: C.gold }} />
            </a>
          ))}
        </nav>

        {/* Hamburger */}
        <button className="md:hidden p-1 -mr-1 touch-manipulation" style={{ color: C.ink42 }}
                onClick={() => setMenuOpen(!menuOpen)} aria-label="Menyu">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={menuOpen ? "x" : "m"}
              initial={{ opacity: 0, rotate: -30 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 30 }}
              transition={{ duration: 0.2 }}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </motion.div>
          </AnimatePresence>
        </button>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-[57px] inset-x-0 z-40 border-b py-7 flex flex-col items-center gap-6"
            style={{ background: C.cream, borderColor: C.ink12 }}>
            {NAV_LINKS.map((l, i) => (
              <motion.a key={l.href} href={l.href}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                onClick={() => setMenuOpen(false)}
                className="font-cinzel text-[11px] tracking-[0.3em] uppercase py-1 touch-manipulation"
                style={{ color: C.ink50 }}>
                {l.label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══ HERO ═════════════════════════════════════════ */}
      <section ref={heroRef} id="hero"
               className="relative min-h-[100svh] flex flex-col items-center justify-center text-center px-5 overflow-hidden">
        {/* Parallax bg */}
        <motion.div className="absolute inset-0 -z-10" style={{ y: heroY }}>
          <img src="https://images.unsplash.com/photo-1554110838-816383ce7956?w=1600&h=1000&fit=crop&auto=format"
               alt="" className="w-full h-full object-cover" style={{ opacity: 0.07 }} />
        </motion.div>

        <motion.div style={{ opacity: heroOpacity }}
                    className="flex flex-col items-center w-full max-w-lg mx-auto">
          <motion.p variants={rise} initial="hidden" animate="show" custom={0}
            className="font-cinzel text-[10px] sm:text-[11px] tracking-[0.4em] uppercase mb-8 sm:mb-10"
            style={{ color: C.ink35 }}>
            Bismillahir Rohmanir Rohiym
          </motion.p>

          <motion.div variants={rise} initial="hidden" animate="show" custom={1}
            className="leading-none text-foreground mb-2"
            style={{ fontFamily: "'Great Vibes', cursive", fontSize: "clamp(3.5rem,12vw,6rem)" }}>
            {COUPLE.groom}
          </motion.div>

          <motion.div variants={rise} initial="hidden" animate="show" custom={2}
            className="flex items-center gap-3 my-3">
            <div className="h-px w-8 sm:w-12" style={{ background: `${C.gold}55` }} />
            <span className="font-cinzel text-[9px] tracking-[0.5em] uppercase" style={{ color: C.gold }}>va</span>
            <div className="h-px w-8 sm:w-12" style={{ background: `${C.gold}55` }} />
          </motion.div>

          <motion.div variants={rise} initial="hidden" animate="show" custom={3}
            className="leading-none text-foreground"
            style={{ fontFamily: "'Great Vibes', cursive", fontSize: "clamp(3.5rem,12vw,6rem)" }}>
            {COUPLE.bride}
          </motion.div>

          <motion.div variants={rise} initial="hidden" animate="show" custom={4} className="w-full max-w-[260px]">
            <Divider />
          </motion.div>

          <motion.p variants={rise} initial="hidden" animate="show" custom={5}
            className="font-cinzel text-[11px] tracking-[0.28em] uppercase mb-1"
            style={{ color: C.ink50 }}>
            {COUPLE.date}
          </motion.p>
          <motion.p variants={rise} initial="hidden" animate="show" custom={6}
            className="font-cinzel text-[10px] tracking-[0.2em] uppercase"
            style={{ color: C.ink35 }}>
            {COUPLE.venue}
          </motion.p>
        </motion.div>

        <motion.a href="#invitation"
          animate={{ y: [0, 7, 0] }}
          transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
          className="absolute bottom-8 touch-manipulation"
          style={{ color: C.ink22 }}>
          <ChevronDown size={22} />
        </motion.a>
      </section>

      {/* ══ AYAT ═════════════════════════════════════════ */}
      <section className="py-14 sm:py-16 border-y" style={{ background: C.sand, borderColor: C.ink18 }}>
        <div className="max-w-xl mx-auto px-5 text-center">
          <motion.p variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}
            className="text-lg sm:text-xl md:text-2xl leading-loose italic mb-4"
            style={{ color: C.ink }}>
            "Va u ikkinchisiga ulfat va muhabbat qilishingiz uchun o'zlaringizdan juft yaratdi..."
          </motion.p>
          <motion.p variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={1}
            className="font-cinzel text-[10px] tracking-[0.3em] uppercase"
            style={{ color: C.ink35 }}>
            Qur'on, Ar-Rum surasi, 21-oyat
          </motion.p>
        </div>
      </section>

      {/* ══ INVITATION ═══════════════════════════════════ */}
      <section id="invitation" className="py-20 sm:py-24 px-5">
        <div className="max-w-lg mx-auto text-center">
          <motion.div variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <Label>Hurmatli mehmon</Label>
          </motion.div>
          <motion.h2 variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={1}
            className="font-cinzel text-2xl sm:text-3xl text-foreground mb-6 leading-snug">
            Nikoh Marosimiga<br />Taklif Etamiz
          </motion.h2>
          <Divider />
          <motion.p variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={2}
            className="text-base sm:text-lg leading-relaxed mb-4 italic"
            style={{ color: C.ink60 }}>
            Alloh taoloning buyrug'i va payg'ambarimiz Muhammad (s.a.v.)ning sunnati bo'yicha
            nikoh to'yimizni o'tkazamiz. Sizning duoingiz va ishtirokingiz bizga ulkan baxt.
          </motion.p>
          <motion.p variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={3}
            className="text-sm sm:text-base leading-relaxed"
            style={{ color: C.ink50 }}>
            Ota-onalarimiz va yaqinlarimiz roziligi bilan bu muborak kunni siz bilan birga o'tkazishni istardik.
          </motion.p>
        </div>
      </section>

      {/* ══ COUNTDOWN ════════════════════════════════════ */}
      <section className="py-14 sm:py-16 border-y" style={{ background: C.sand, borderColor: C.ink18 }}>
        <div className="max-w-2xl mx-auto px-5 text-center">
          <Label>Muborak kunga qadar</Label>
          <div className="grid grid-cols-4 gap-2 sm:gap-6 mt-6">
            {[
              { l: "Kun",     v: countdown.days    },
              { l: "Soat",    v: countdown.hours   },
              { l: "Daqiqa",  v: countdown.minutes },
              { l: "Soniya",  v: countdown.seconds },
            ].map(({ l, v }, i) => (
              <motion.div key={l}
                variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}
                className="flex flex-col items-center">
                <span className="font-cinzel text-3xl sm:text-4xl md:text-5xl text-foreground font-medium tabular-nums">
                  {String(v).padStart(2, "0")}
                </span>
                <span className="font-cinzel text-[8px] sm:text-[9px] tracking-[0.25em] uppercase mt-2"
                      style={{ color: C.ink35 }}>
                  {l}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>



      {/* ══ LOCATION ═════════════════════════════════════ */}
      <section id="location" className="py-16 sm:py-20 border-y px-5"
               style={{ background: C.sand, borderColor: C.ink18 }}>
        <div className="max-w-lg mx-auto text-center">
          <motion.div variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
            <Label>Manzil</Label>
          </motion.div>
          <motion.p variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={2}
            className="text-sm mb-3" style={{ color: C.ink50 }}>
            {COUPLE.address}
          </motion.p>
          <motion.div variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={3}
            className="flex items-center justify-center gap-2 mb-8">
            <Clock size={13} style={{ color: C.gold }} />
            <span className="font-cinzel text-[11px] tracking-[0.22em] uppercase" style={{ color: C.ink42 }}>
              Mehmonlar soat 09:00 da kutiladi
            </span>
          </motion.div>
          <motion.div variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={4}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer"
               className="flex items-center justify-center gap-2.5 border px-7 py-3.5 font-cinzel text-[10px] tracking-[0.22em] uppercase transition-all duration-300 hover:bg-primary hover:text-primary-foreground active:scale-[0.97] touch-manipulation"
               style={{ borderColor: C.ink35, color: C.ink60 }}>
              <MapPin size={13} />
              Xaritada ochish
            </a>
            {YANDEX_MAPS_URL && (
              <a href={YANDEX_MAPS_URL} target="_blank" rel="noopener noreferrer"
                 className="flex items-center justify-center gap-2.5 border px-7 py-3.5 font-cinzel text-[10px] tracking-[0.22em] uppercase transition-all duration-300 hover:bg-primary hover:text-primary-foreground active:scale-[0.97] touch-manipulation"
                 style={{ borderColor: C.ink35, color: C.ink60 }}>
                <MapPin size={13} />
                Yandex Maps
              </a>
            )}
          </motion.div>
        </div>
      </section>

      {/* ══ RSVP ═════════════════════════════════════════ */}
      <section id="rsvp" className="py-20 sm:py-24 px-5">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-10 sm:mb-12">
            <motion.div variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
              <Label>Tasdiqlash</Label>
            </motion.div>
            <motion.h2 variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={1}
              className="font-cinzel text-2xl sm:text-3xl text-foreground mb-3">
              Kelasizmi?
            </motion.h2>
            <motion.p variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} custom={2}
              className="text-sm" style={{ color: C.ink42 }}>
              Iltimos, 15 Iyul 2026 gacha xabar bering
            </motion.p>
          </div>

          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div key="thanks"
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="text-center py-16 border"
                style={{ borderColor: C.ink22 }}>
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}>
                  <Heart size={24} className="mx-auto mb-5" style={{ color: C.ink35 }} />
                </motion.div>
                <p className="font-cinzel text-base text-foreground mb-2">Jazakallahu xayran</p>
                <p className="text-sm" style={{ color: C.ink42 }}>Javobingizni qabul qildik. Duolaringizni kutamiz!</p>
              </motion.div>
            ) : (
              <motion.form key="form"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                onSubmit={handleSubmit} className="space-y-7">

                {/* Name */}
                <div>
                  <label className="block font-cinzel text-[10px] tracking-[0.28em] uppercase mb-2.5"
                         style={{ color: C.ink42 }}>Ismingiz</label>
                  <input type="text" required value={rsvp.name}
                    onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })}
                    className="w-full bg-transparent border-b py-2.5 text-base text-foreground placeholder:opacity-30 focus:outline-none transition-all duration-300"
                    style={{ borderColor: C.ink22 }}
                    placeholder="Ism Familiya"
                    onFocus={(e) => (e.target.style.borderColor = C.ink50)}
                    onBlur={(e)  => (e.target.style.borderColor = C.ink22)} />
                </div>

                {/* Attending */}
                <div>
                  <label className="block font-cinzel text-[10px] tracking-[0.28em] uppercase mb-3"
                         style={{ color: C.ink42 }}>Ishtirokinggiz</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[{ val: "yes", label: "Ha, kelaman" }, { val: "no", label: "Kela olmayman" }].map((opt) => (
                      <motion.button key={opt.val} type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setRsvp({ ...rsvp, attending: opt.val })}
                        className="py-3.5 border font-cinzel text-[10px] tracking-[0.15em] uppercase transition-all duration-300 touch-manipulation"
                        style={rsvp.attending === opt.val
                          ? { background: "#1B3A2D", color: C.cream, borderColor: "#1B3A2D" }
                          : { background: "transparent", color: C.ink50, borderColor: C.ink28 }}>
                        {opt.label}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Guest count — only when attending */}
                <AnimatePresence>
                  {rsvp.attending === "yes" && (
                    <motion.div
                      key="guests"
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 28 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: "hidden" }}>
                      <label className="block font-cinzel text-[10px] tracking-[0.28em] uppercase mb-3"
                             style={{ color: C.ink42 }}>Necha kishi kelasiz?</label>
                      <div className="grid grid-cols-5 gap-2">
                        {["1", "2", "3", "4", "5+"].map((n) => (
                          <motion.button key={n} type="button"
                            whileTap={{ scale: 0.93 }}
                            onClick={() => setRsvp({ ...rsvp, guests: n })}
                            className="py-3 border font-cinzel text-xs transition-all duration-250 touch-manipulation"
                            style={rsvp.guests === n
                              ? { background: "#1B3A2D", color: C.cream, borderColor: "#1B3A2D" }
                              : { background: "transparent", color: C.ink50, borderColor: C.ink28 }}>
                            {n}
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Note */}
                <div>
                  <label className="block font-cinzel text-[10px] tracking-[0.28em] uppercase mb-2.5"
                         style={{ color: C.ink42 }}>Duo yoki izoh</label>
                  <textarea value={rsvp.note}
                    onChange={(e) => setRsvp({ ...rsvp, note: e.target.value })}
                    rows={3}
                    className="w-full bg-transparent border-b py-2.5 text-base text-foreground placeholder:opacity-30 focus:outline-none transition-all duration-300 resize-none"
                    style={{ borderColor: C.ink22 }}
                    placeholder="Duo yoki muborakbod yozing..."
                    onFocus={(e) => (e.target.style.borderColor = C.ink50)}
                    onBlur={(e)  => (e.target.style.borderColor = C.ink22)} />
                </div>

                {/* Submit */}
                <motion.button type="submit"
                  whileHover={{ background: C.ink, color: C.cream, borderColor: C.ink }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.22 }}
                  className="w-full border font-cinzel text-[11px] tracking-[0.32em] uppercase py-4 touch-manipulation"
                  style={{ borderColor: C.ink35, color: C.ink60 }}>
                  Yuborish
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ══ FOOTER ═══════════════════════════════════════ */}
      <footer className="py-12 sm:py-14 border-t text-center px-5"
              style={{ borderColor: C.ink18 }}>
        <motion.div variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}
          className="leading-none mb-6"
          style={{ fontFamily: "'Great Vibes', cursive", fontSize: "clamp(2rem,8vw,3rem)", color: C.ink22 }}>
          {COUPLE.groom} va {COUPLE.bride}
        </motion.div>
        <Divider />
        <p className="font-cinzel text-[10px] tracking-[0.3em] uppercase" style={{ color: C.ink35 }}>
          {COUPLE.date}
        </p>
        <p className="font-cinzel text-[9px] tracking-[0.2em] uppercase mt-1" style={{ color: C.ink22 }}>
          {COUPLE.venue}
        </p>
        <p className="mt-8 text-sm italic" style={{ color: C.ink18 }}>
          "Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yunin"
        </p>
      </footer>

      <style>{`
        .font-cinzel { font-family: 'Cinzel', Georgia, serif; }
        html { scroll-behavior: smooth; }
        ::-webkit-scrollbar { width: 2px; }
        ::-webkit-scrollbar-thumb { background: ${C.gold}55; border-radius: 2px; }
        ::selection { background: rgba(196,150,58,0.18); }
        * { -webkit-tap-highlight-color: transparent; }
      `}</style>
    </div>
  );
}
