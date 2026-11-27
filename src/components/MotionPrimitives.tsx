import {type ReactNode, useEffect, useRef, useState} from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const EASE_ARCHITECTURAL = [0.22, 1, 0.36, 1] as const;

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * GPU-composited scroll reveal (opacity + translateY only).
 * Uses `once: true` and a modest intersection threshold so tall sections
 * trigger promptly on mobile screens without layout thrashing.
 */
export function RevealSection({
  children,
  className = '',
  delay = 0,
  y = 22,
}: RevealSectionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{opacity: 0, y}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.08, margin: '0px 0px -40px 0px'}}
      transition={{
        duration: 0.62,
        delay,
        ease: EASE_ARCHITECTURAL,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function StaggerGroup({
  children,
  className = '',
  staggerDelay = 0.075,
}: StaggerGroupProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{once: true, amount: 0.08, margin: '0px 0px -30px 0px'}}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: {opacity: 0, y: 18},
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.52,
            ease: EASE_ARCHITECTURAL,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Thin top reading-progress hairline (compositor scaleX only).
 */
export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      style={{scaleX}}
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left bg-[#1F4A37] pointer-events-none"
    />
  );
}

interface ParallaxMediaProps {
  children: ReactNode;
  className?: string;
  offset?: number;
}

/**
 * Subtle vertical image parallax restricted to fine-pointer desktop viewports
 * so mobile scrolling stays locked at 60fps with zero jank.
 */
export function ParallaxMedia({
  children,
  className = '',
  offset = 24,
}: ParallaxMediaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [enableParallax, setEnableParallax] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      setEnableParallax(false);
      return;
    }
    const mq = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const update = () => setEnableParallax(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [prefersReduced]);

  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      {enableParallax ? (
        <motion.div style={{y}} className="h-full w-full will-change-transform">
          {children}
        </motion.div>
      ) : (
        <div className="h-full w-full">{children}</div>
      )}
    </div>
  );
}

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  width?: number;
  height?: number;
  sizes?: string;
  fallbackTitle?: string;
}

/**
 * Zero-broken-image wrapper with explicit aspect/dimensions, referrerPolicy,
 * and a refined architectural surface fallback if an asset cannot load.
 */
export function ResilientImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fetchPriority = 'auto',
  width,
  height,
  sizes,
  fallbackTitle = 'LDN Landscaping & Construction',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full flex-col items-center justify-center bg-[#232A26] p-6 text-center text-[#ECEAE3] ${className}`}
      >
        <span className="font-display text-sm font-semibold tracking-tight">
          {fallbackTitle}
        </span>
        <span className="mt-1 text-xs text-white/60">
          Architectural Garden Photography
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={loading}
      decoding={loading === 'eager' ? 'sync' : 'async'}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
