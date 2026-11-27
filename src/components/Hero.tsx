import {motion, useReducedMotion} from 'motion/react';
import {ArrowDownRight, ArrowRight} from 'lucide-react';
import {LDN_BUSINESS, LDN_IMAGES} from '../data/ldnData';
import {EASE_ARCHITECTURAL, ParallaxMedia, ResilientImage} from './MotionPrimitives';

interface HeroProps {
  onRequestQuote: () => void;
  onExploreWork: () => void;
}

export function Hero({onRequestQuote, onExploreWork}: HeroProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="home"
      aria-label="LDN Landscaping & Construction overview"
      className="relative flex min-h-[92svh] lg:min-h-[94vh] w-full items-end overflow-hidden bg-[#131715]"
    >
      {/* Full-Bleed Architectural Garden Visual (LCP Hero — never lazy loaded) */}
      <div className="absolute inset-0">
        <ParallaxMedia offset={28} className="h-full w-full">
          <ResilientImage
            src={LDN_IMAGES.hero}
            alt="Contemporary residential garden featuring pale porcelain patio paving, manicured lawn, horizontal timber boundary fencing and structured planting"
            loading="eager"
            fetchPriority="high"
            width={1920}
            height={1080}
            sizes="100vw"
            className="h-full w-full scale-[1.04] object-cover object-center"
          />
        </ParallaxMedia>
        {/* Measured contrast scrim ensuring > 4.5:1 legibility across all screen widths */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0E1210]/92 via-[#131715]/58 to-[#131715]/32"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0E1210]/78 via-[#0E1210]/30 to-transparent"
        />
      </div>

      {/* Editorial Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-10 pb-12 pt-28 sm:pb-16 lg:pb-20 lg:pt-36">
        <div className="max-w-3xl">
          <motion.p
            initial={prefersReduced ? false : {opacity: 0, y: 14}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.55, ease: EASE_ARCHITECTURAL}}
            className="text-[13px] sm:text-sm font-medium tracking-[0.02em] text-[#DFDCD3]"
          >
            {LDN_BUSINESS.name} · {LDN_BUSINESS.town}, {LDN_BUSINESS.county}
          </motion.p>

          <motion.h1
            initial={prefersReduced ? false : {opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.68, delay: 0.08, ease: EASE_ARCHITECTURAL}}
            className="mt-4 font-display text-[clamp(2.25rem,5.2vw,4.35rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white"
          >
            Outdoor Spaces Built Around Your Vision.
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : {opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.65, delay: 0.16, ease: EASE_ARCHITECTURAL}}
            className="mt-6 max-w-2xl text-[16px] sm:text-[18px] leading-[1.65] text-[#ECEAE3]/90"
          >
            From beautifully finished patios and practical fencing to new lawns,
            decking and planting, LDN Landscaping &amp; Construction brings
            outdoor projects together with experience and attention to detail.
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : {opacity: 0, y: 16}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.6, delay: 0.24, ease: EASE_ARCHITECTURAL}}
            className="mt-9 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4"
          >
            <button
              type="button"
              onClick={onRequestQuote}
              className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 bg-[#1F4A37] px-7 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#163628] whitespace-nowrap cursor-pointer"
            >
              <span>Request a Project Quote</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onExploreWork}
              className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 border border-white/30 bg-[#131715]/55 px-7 py-3.5 text-[15px] font-medium text-white transition-colors duration-200 hover:border-white/60 hover:bg-[#131715]/80 whitespace-nowrap cursor-pointer"
            >
              <span>Explore Our Work</span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>
          </motion.div>
        </div>

        {/* Quiet architectural ground strip: Confirmed Services + Transparent Visual Attribution */}
        <motion.div
          initial={prefersReduced ? false : {opacity: 0}}
          animate={{opacity: 1}}
          transition={{duration: 0.7, delay: 0.34, ease: EASE_ARCHITECTURAL}}
          className="mt-12 sm:mt-16 flex flex-col gap-4 border-t border-white/15 pt-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <p className="text-[13px] text-[#DFDCD3]/85">
            Paving &amp; Patios · Fencing · Natural &amp; Artificial Turfing ·
            Decking · Planting
          </p>
          <p className="text-[12px] text-white/55">
            Illustrative architectural landscape visual — replace with authorised LDN project photography on launch.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
