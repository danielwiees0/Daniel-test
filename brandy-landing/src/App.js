import React, { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  ArrowUpRight,
  Palette,
  TrendingUp,
  Camera,
  Menu,
  X,
} from 'lucide-react';

// ─────────────────────────────────────────────
// CONTENT DICTIONARY
// ─────────────────────────────────────────────
const content = {
  nav: {
    cta: { he: 'דברו איתנו', en: "LET'S TALK" },
  },
  hero: {
    headline: {
      he: 'אנחנו ברנדי.\nסוכנות למותגים\nשרוצים להוביל.',
      en: 'WE ARE BRANDY.\nTHE AGENCY\nFOR LEADERS.',
    },
    sub: {
      he: 'אסטרטגיה, קריאייטיב ודיגיטל שמשנים את חוקי המשחק.',
      en: 'Strategy, Creative, and Digital that change the game rules.',
    },
  },
  philosophy: {
    title: { he: 'הגישה שלנו', en: 'OUR PHILOSOPHY' },
    body: {
      he: 'אנחנו לא מאמינים בפתרונות מדף. בעולם רועש, רק המהלכים הנועזים נשמעים. אנחנו כאן כדי לבנות את הסיפור שלכם, לחדד את הויז\'ן, ולהזניק את המותג שלכם לקצה. אסטרטגיה תחילה, ביצוע חסר פשרות אחר כך.',
      en: "We don't believe in off-the-shelf solutions. In a noisy world, only bold moves are heard. We are here to build your story, sharpen your vision, and push your brand to the edge. Strategy first, uncompromising execution second.",
    },
  },
  services: {
    title: { he: 'מה אנחנו עושים', en: 'WHAT WE DO' },
    items: [
      {
        icon: 'Palette',
        title: { he: 'מיתוג וזהות ויזואלית', en: 'Branding & Visual Identity' },
        desc: {
          he: 'בניית שפה עיצובית שאי אפשר להתעלם ממנה.',
          en: 'Crafting design languages that cannot be ignored.',
        },
      },
      {
        icon: 'TrendingUp',
        title: { he: 'צמיחה דיגיטלית', en: 'Digital Growth & Performance' },
        desc: {
          he: 'מערכות שיווק מבוססות דאטה שמביאות תוצאות.',
          en: 'Data-driven marketing systems that deliver results.',
        },
      },
      {
        icon: 'Camera',
        title: { he: 'תוכן והפקה', en: 'Content & Production' },
        desc: {
          he: 'יצירת נכסים ויזואליים, צילום וקריאייטיב ברמת פרימיום.',
          en: 'Creating premium visual assets, photography, and creative.',
        },
      },
    ],
  },
  portfolio: {
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=900&fit=crop&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=900&fit=crop&q=80',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&h=900&fit=crop&q=80',
    ],
  },
  contact: {
    headline: { he: 'מוכנים למהלך הבא?', en: 'READY FOR THE NEXT MOVE?' },
    fields: {
      name: { he: 'שם מלא', en: 'Full Name' },
      email: { he: 'אימייל', en: 'Email' },
      phone: { he: 'טלפון', en: 'Phone' },
      url: { he: 'אתר או אינסטגרם', en: 'Brand URL' },
    },
    submit: { he: 'שלחו פרטים', en: 'SEND INQUIRY' },
  },
};

// ─────────────────────────────────────────────
// ANIMATION HELPERS
// ─────────────────────────────────────────────
function FadeIn({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

function SlideIn({ children, className = '', direction = 'left', delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const x = direction === 'left' ? -80 : 80;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, x }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

const iconMap = { Palette, TrendingUp, Camera };

// ─────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState('he');
  const [menuOpen, setMenuOpen] = useState(false);
  const t = (obj) => obj[lang];
  const isHe = lang === 'he';

  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <div
      dir={isHe ? 'rtl' : 'ltr'}
      className="min-h-screen bg-brand-black text-brand-white overflow-x-hidden"
    >
      {/* ───── NAVBAR ───── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-brand-black/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <motion.span
            className="text-2xl md:text-3xl font-black tracking-[0.25em] uppercase cursor-default"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            BRANDY
          </motion.span>

          {/* Desktop nav items */}
          <div className="hidden md:flex items-center gap-6">
            <button
              onClick={() => setLang(lang === 'he' ? 'en' : 'he')}
              className="relative text-sm font-bold tracking-widest uppercase border border-white/20 px-4 py-2 hover:bg-white hover:text-brand-black transition-all duration-300"
            >
              {isHe ? 'EN' : 'עב'}
            </button>
            <button
              onClick={scrollToContact}
              className="text-sm font-bold tracking-widest uppercase bg-brand-white text-brand-black px-6 py-2 hover:bg-transparent hover:text-brand-white border border-brand-white transition-all duration-300 flex items-center gap-2"
            >
              {t(content.nav.cta)}
              <ArrowUpRight size={16} />
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <motion.div
            className="md:hidden bg-brand-black border-t border-white/5 px-6 py-6 flex flex-col gap-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
          >
            <button
              onClick={() => { setLang(lang === 'he' ? 'en' : 'he'); setMenuOpen(false); }}
              className="text-sm font-bold tracking-widest uppercase border border-white/20 px-4 py-3 hover:bg-white hover:text-brand-black transition-all duration-300"
            >
              {isHe ? 'ENGLISH' : 'עברית'}
            </button>
            <button
              onClick={scrollToContact}
              className="text-sm font-bold tracking-widest uppercase bg-brand-white text-brand-black px-6 py-3 border border-brand-white transition-all duration-300"
            >
              {t(content.nav.cta)}
            </button>
          </motion.div>
        )}
      </nav>

      {/* ───── HERO ───── */}
      <section className="min-h-screen flex flex-col justify-center px-6 md:px-16 lg:px-24 pt-24">
        <div className="max-w-7xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          >
            <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black uppercase leading-[1.05] tracking-tight whitespace-pre-line">
              {t(content.hero.headline)}
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.9 }}
          >
            <p className="mt-8 text-lg md:text-xl text-brand-mid max-w-2xl leading-relaxed">
              {t(content.hero.sub)}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.3 }}
          >
            <button
              onClick={scrollToContact}
              className="mt-12 inline-flex items-center gap-3 text-sm font-bold tracking-[0.2em] uppercase border-2 border-brand-white px-8 py-4 hover:bg-brand-white hover:text-brand-black transition-all duration-300 group"
            >
              {t(content.nav.cta)}
              <ArrowUpRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </button>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 12, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-px h-16 bg-gradient-to-b from-transparent to-brand-white/40" />
        </motion.div>
      </section>

      {/* ───── PHILOSOPHY ───── */}
      <section className="py-32 px-6 md:px-16 lg:px-24">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-start">
          <FadeIn>
            <span className="text-xs font-bold tracking-[0.3em] uppercase text-brand-mid block mb-4">
              01
            </span>
            <h2 className="text-4xl md:text-6xl font-black uppercase leading-tight">
              {t(content.philosophy.title)}
            </h2>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="border-t border-white/10 pt-8">
              <p className="text-lg md:text-xl text-brand-light leading-relaxed">
                {t(content.philosophy.body)}
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ───── DIVIDER ───── */}
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          className="h-px bg-white/10"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* ───── SERVICES ───── */}
      <section className="py-32 px-6 md:px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <FadeIn>
            <span className="text-xs font-bold tracking-[0.3em] uppercase text-brand-mid block mb-4">
              02
            </span>
            <h2 className="text-4xl md:text-6xl font-black uppercase leading-tight mb-20">
              {t(content.services.title)}
            </h2>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-0">
            {content.services.items.map((service, i) => {
              const Icon = iconMap[service.icon];
              return (
                <FadeIn
                  key={i}
                  delay={i * 0.15}
                  className={`p-8 md:p-10 border border-white/5 hover:bg-white/[0.02] transition-colors duration-500 group ${
                    i === 0
                      ? 'md:border-r-0'
                      : i === 1
                      ? 'md:border-r-0'
                      : ''
                  }`}
                >
                  <Icon
                    size={32}
                    strokeWidth={1}
                    className="mb-8 text-brand-mid group-hover:text-brand-white transition-colors duration-500"
                  />
                  <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-4">
                    {t(service.title)}
                  </h3>
                  <p className="text-brand-mid leading-relaxed">
                    {t(service.desc)}
                  </p>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───── DIVIDER ───── */}
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          className="h-px bg-white/10"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* ───── PORTFOLIO / VIBE ───── */}
      <section className="py-32 px-6 md:px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <FadeIn>
            <span className="text-xs font-bold tracking-[0.3em] uppercase text-brand-mid block mb-4">
              03
            </span>
            <h2 className="text-4xl md:text-6xl font-black uppercase leading-tight mb-20">
              {isHe ? 'עבודות נבחרות' : 'SELECTED WORK'}
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {content.portfolio.images.map((src, i) => (
              <SlideIn
                key={i}
                delay={i * 0.2}
                direction={i % 2 === 0 ? 'left' : 'right'}
                className="overflow-hidden group"
              >
                <div className="relative aspect-[2/3] overflow-hidden">
                  <img
                    src={src}
                    alt={`Portfolio ${i + 1}`}
                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-brand-black/20 group-hover:bg-transparent transition-colors duration-500" />
                </div>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      {/* ───── CONTACT ───── */}
      <section id="contact" className="py-32 px-6 md:px-16 lg:px-24 bg-brand-gray">
        <div className="max-w-7xl mx-auto">
          <FadeIn>
            <span className="text-xs font-bold tracking-[0.3em] uppercase text-brand-mid block mb-4">
              04
            </span>
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-black uppercase leading-tight mb-16">
              {t(content.contact.headline)}
            </h2>
          </FadeIn>

          <FadeIn delay={0.2}>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="max-w-2xl grid gap-6"
            >
              {['name', 'email', 'phone', 'url'].map((field) => (
                <div key={field} className="group">
                  <input
                    type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
                    placeholder={t(content.contact.fields[field])}
                    className="w-full bg-transparent border-b border-white/20 py-4 text-lg outline-none focus:border-brand-white transition-colors duration-300 placeholder:text-brand-mid"
                  />
                </div>
              ))}

              <button
                type="submit"
                className="mt-8 inline-flex items-center justify-center gap-3 text-sm font-bold tracking-[0.2em] uppercase bg-brand-white text-brand-black px-8 py-5 hover:bg-transparent hover:text-brand-white border-2 border-brand-white transition-all duration-300 group w-full md:w-auto"
              >
                {t(content.contact.submit)}
                <ArrowUpRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </button>
            </form>
          </FadeIn>
        </div>
      </section>

      {/* ───── FOOTER ───── */}
      <footer className="py-8 px-6 md:px-16 lg:px-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-xs tracking-[0.3em] uppercase text-brand-mid">
            &copy; {new Date().getFullYear()} BRANDY. ALL RIGHTS RESERVED.
          </span>
          <span className="text-xs tracking-[0.3em] uppercase text-brand-mid">
            {isHe ? 'תל אביב, ישראל' : 'TEL AVIV, ISRAEL'}
          </span>
        </div>
      </footer>
    </div>
  );
}
