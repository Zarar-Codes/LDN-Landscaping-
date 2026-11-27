import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {Menu, Phone, X} from 'lucide-react';
import {LDN_BUSINESS} from '../data/ldnData';
import {LdnLogo} from './LdnLogo';
import {EASE_ARCHITECTURAL} from './MotionPrimitives';

const NAV_LINKS = [
  {label: 'Home', href: '#home', id: 'home'},
  {label: 'About', href: '#about', id: 'about'},
  {label: 'Services', href: '#services', id: 'services'},
  {label: 'Our Work', href: '#our-work', id: 'our-work'},
  {label: 'Reviews', href: '#reviews', id: 'reviews'},
  {label: 'Our Process', href: '#process', id: 'process'},
  {label: 'Contact', href: '#contact', id: 'contact'},
] as const;

interface HeaderProps {
  onRequestQuote: () => void;
}

export function Header({onRequestQuote}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 36);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((item) => document.getElementById(item.id)).filter(
      Boolean,
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.35]},
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleAnchorClick = (href: string) => {
    setMobileOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({behavior: prefersReduced ? 'auto' : 'smooth'});
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#F7F6F2]/96 border-b border-[#181C1A]/10 shadow-[0_1px_12px_rgba(19,23,21,0.06)]'
          : 'bg-[#131715]/55 border-b border-white/10'
      }`}
    >
      <div className="mx-auto flex h-16 lg:h-[76px] max-w-[1360px] items-center justify-between gap-6 lg:gap-8 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Original Brand Lockup */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleAnchorClick('#home');
          }}
          aria-label="LDN Landscaping & Construction — Home"
          className="shrink-0 focus-visible:outline-offset-4"
        >
          <LdnLogo variant={scrolled || mobileOpen ? 'dark' : 'light'} />
        </a>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-7"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchorClick(item.href);
                }}
                className={`relative py-2 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  scrolled
                    ? isActive
                      ? 'text-[#1F4A37]'
                      : 'text-[#39413D] hover:text-[#181C1A]'
                    : isActive
                      ? 'text-white'
                      : 'text-white/80 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0.5 left-0 right-0 h-[1.5px] origin-left transition-transform duration-200 ${
                    scrolled ? 'bg-[#1F4A37]' : 'bg-white'
                  } ${isActive ? 'scale-x-100' : 'scale-x-0'}`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (+ Mobile Menu Button on < xl) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onRequestQuote();
            }}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
              scrolled || mobileOpen
                ? 'bg-[#1F4A37] text-white hover:bg-[#163628]'
                : 'bg-white text-[#131715] hover:bg-[#ECEAE3]'
            }`}
          >
            Request a Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`xl:hidden inline-flex h-11 w-11 items-center justify-center transition-colors cursor-pointer ${
              scrolled || mobileOpen
                ? 'text-[#181C1A] hover:bg-[#181C1A]/5'
                : 'text-white hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Slide-Down Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={prefersReduced ? {opacity: 1} : {opacity: 0, y: -8}}
            animate={{opacity: 1, y: 0}}
            exit={prefersReduced ? {opacity: 0} : {opacity: 0, y: -8}}
            transition={{duration: 0.22, ease: EASE_ARCHITECTURAL}}
            className="xl:hidden border-t border-[#181C1A]/10 bg-[#F7F6F2] px-5 pb-6 pt-4 shadow-lg"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#181C1A]/8">
              {NAV_LINKS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleAnchorClick(item.href);
                    }}
                    className={`flex min-h-[46px] items-center justify-between text-[15px] font-medium transition-colors ${
                      isActive ? 'text-[#1F4A37] font-semibold' : 'text-[#181C1A]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="text-xs text-[#1F4A37]">Current section</span>
                    )}
                  </a>
                );
              })}
            </nav>

            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onRequestQuote();
                }}
                className="flex min-h-[48px] w-full items-center justify-center bg-[#1F4A37] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#163628]"
              >
                Request a Quote
              </button>
              <a
                href={LDN_BUSINESS.phoneHref}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#181C1A]/15 bg-white px-5 py-2.5 text-[14px] font-medium text-[#181C1A]"
              >
                <Phone className="h-4 w-4 text-[#1F4A37]" />
                <span>Call {LDN_BUSINESS.phoneDisplay}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
