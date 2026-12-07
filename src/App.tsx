import { useEffect, useRef, useState, createContext, useContext, lazy, Suspense } from 'react';
import {
  NAV_PAGES,
  PAGE_META,
  ROUTE_CHANGE_EVENT,
  navigate,
  pageFromPath,
  resolveInitialPage,
} from './utils/navigation';
import type { PageId } from './utils/navigation';
import Lenis from 'lenis';
import ParticleField from './components/ParticleField';
import Hero3D from './components/Hero3D';
import ThemePicker from './components/ThemePicker';

const ServicesSection = lazy(() => import('./components/ServicesSection'));
const AboutSection = lazy(() => import('./components/AboutSection'));
const MissionSection = lazy(() => import('./components/MissionSection'));
const ProjectsSection = lazy(() => import('./components/ProjectsSection'));
const FitSection = lazy(() => import('./components/FitSection'));
const PricingSection = lazy(() => import('./components/PricingSection'));
const ContactSection = lazy(() => import('./components/ContactSection'));
const AllProjectsPage = lazy(() => import('./components/AllProjectsPage'));

// ── Theme context ─────────────────────────────────────────────────────────────
export const ThemeContext = createContext<{ dark: boolean; toggle: () => void }>({ dark: true, toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (ref.current) {
        ref.current.style.transform = `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`;
      }
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return (
    <div ref={ref} style={{
      position: 'fixed', top: 0, left: 0,
      width: 400, height: 400, borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(79,70,229,0.07) 0%, rgba(99,102,241,0.025) 40%, transparent 70%)',
      pointerEvents: 'none', zIndex: 1,
      willChange: 'transform',
    }} />
  );
}

function ScrollProgress() {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const update = () => {
      const el = document.documentElement;
      const scrolled = el.scrollTop || document.body.scrollTop;
      const total = el.scrollHeight - el.clientHeight;
      setWidth(total > 0 ? (scrolled / total) * 100 : 0);
    };
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <div
      className="scroll-progress-bar"
      style={{ width: `${width}%` }}
      aria-hidden="true"
    />
  );
}

function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      className="theme-toggle"
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
    >
      {dark ? (
        /* Sun icon */
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      ) : (
        /* Moon icon */
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      )}
    </button>
  );
}

function Navbar({ page }: { page: PageId }) {
  const [scrolled, setScrolled] = useState(false);
  const { dark } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id: PageId) => navigate(id);

  // Every page has its own content starting right under the bar, so the bar
  // stays visible everywhere — it just gets denser once the page is scrolled.
  const navBg = scrolled
    ? (dark ? 'rgba(7,8,10,0.95)' : 'rgba(246,244,251,0.98)')
    : (dark ? 'rgba(7,8,10,0.78)' : 'rgba(246,244,251,0.88)');
  const navBorder = scrolled
    ? (dark ? '1px solid rgba(99,102,241,0.2)' : '1px solid rgba(109,40,217,0.18)')
    : (dark ? '1px solid rgba(99,102,241,0.12)' : '1px solid rgba(109,40,217,0.12)');

  const linkColor = (item: PageId) =>
    page === item
      ? (dark ? '#e0d4ff' : '#5b21b6')
      : (dark ? 'rgba(200,195,230,0.75)' : 'rgba(60,20,150,0.7)');

  return (
    <>
      <header className="site-header" style={{ position: 'fixed', top: 0, left: 0, right: 0, minHeight: 72, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 16, rowGap: 6, padding: '8px clamp(16px, 4vw, 32px)', background: navBg, backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: navBorder, transition: 'all 0.4s ease' }}>
        <a href={PAGE_META.home.path} onClick={(e) => { e.preventDefault(); go('home'); }} style={{ textDecoration: 'none', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="logo.png" alt="Web Fixxies logo" style={{ width: 32, height: 32, objectFit: 'contain', filter: dark ? 'drop-shadow(0 0 6px rgba(167,139,250,0.5))' : 'drop-shadow(0 0 4px rgba(109,40,217,0.3))' }} />
          <span className={`font-display nav-brand ${dark ? 'nav-brand--dark' : 'nav-brand--light'}`} style={{ fontWeight: 900, fontSize: 20, letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
            WEB FIXXIES
          </span>
        </a>

        <nav className="nav-desktop">
          {NAV_PAGES.map(item => (
            <a
              key={item}
              href={PAGE_META[item].path}
              onClick={(e) => { e.preventDefault(); go(item); }}
              aria-current={page === item ? 'page' : undefined}
              className="font-mono"
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                textDecoration: 'none', whiteSpace: 'nowrap',
                fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase',
                fontWeight: 700,
                color: linkColor(item),
                padding: '6px 0', position: 'relative', transition: 'color 0.2s'
              }}
              onMouseEnter={e => (e.currentTarget.style.color = dark ? '#e0d4ff' : '#5b21b6')}
              onMouseLeave={e => { e.currentTarget.style.color = linkColor(item); }}>
              {PAGE_META[item].label}
              {page === item && <div style={{ position: 'absolute', bottom: -2, left: 0, right: 0, height: 2, background: dark ? 'linear-gradient(90deg, transparent, #c4b5fd, transparent)' : 'linear-gradient(90deg, transparent, #7c3aed, transparent)', borderRadius: 2 }} />}
            </a>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ThemeToggle />
          <a href={PAGE_META.contact.path} onClick={(e) => { e.preventDefault(); go('contact'); }} className="btn-primary nav-contact-desktop" style={{ fontSize: 11, padding: '11px 26px', letterSpacing: '0.15em', border: 'none', cursor: 'pointer', fontWeight: 700, textDecoration: 'none' }}>
            Contact Us
          </a>
        </div>
      </header>
    </>
  );
}

function GridBackground() {
  return (
    <div className="grid-overlay" style={{
      position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
      maskImage: 'radial-gradient(circle at center, black 10%, transparent 80%)',
      WebkitMaskImage: 'radial-gradient(circle at center, black 10%, transparent 80%)',
    }} />
  );
}

// ── Pages ─────────────────────────────────────────────────────────────────────
function PageContent({ page }: { page: PageId }) {
  switch (page) {
    case 'services':
      return <ServicesSection />;
    case 'about':
      return <AboutSection />;
    case 'mission':
      return <MissionSection />;
    case 'projects':
      return <ProjectsSection />;
    case 'pricing':
      return (
        <>
          <PricingSection />
          <FitSection />
        </>
      );
    case 'contact':
      return <ContactSection />;
    case 'all-projects':
      return <AllProjectsPage />;
    case 'home':
    default:
      return <Hero3D />;
  }
}

function usePage(): PageId {
  const [page, setPage] = useState<PageId>(() => resolveInitialPage());

  useEffect(() => {
    const update = () => setPage(pageFromPath());
    window.addEventListener('popstate', update);
    window.addEventListener(ROUTE_CHANGE_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(ROUTE_CHANGE_EVENT, update);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [page]);

  return page;
}

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('wf-theme-v2') === 'dark');
  const [showPicker, setShowPicker] = useState(false);
  const page = usePage();

  // Apply/remove 'light' class on root element
  useEffect(() => {
    document.documentElement.classList.toggle('light', !dark);
  }, [dark]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.5,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);
    return () => { lenis.destroy(); cancelAnimationFrame(rafId); };
  }, []);

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark(d => {
      const next = !d;
      localStorage.setItem('wf-theme-v2', next ? 'dark' : 'light');
      return next;
    }) }}>
      <div style={{ position: 'relative', minHeight: '100vh', background: 'var(--bg-deepest)', overflowX: 'hidden', transition: 'background 0.3s ease' }}>
        {showPicker && (
          <ThemePicker onChoose={(isDark) => {
            setDark(isDark);
            setShowPicker(false);
            document.documentElement.classList.toggle('light', !isDark);
          }} />
        )}
        <ParticleField />
        <GridBackground />
        <CursorGlow />
        <ScrollProgress />
        <Navbar page={page} />
        <main style={{ position: 'relative', zIndex: 2, minHeight: '100svh' }}>
          <Suspense fallback={null}>
            <PageContent page={page} />
          </Suspense>
        </main>
      </div>
    </ThemeContext.Provider>
  );
}

export default App;
