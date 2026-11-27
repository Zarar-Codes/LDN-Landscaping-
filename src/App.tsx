import {lazy, Suspense, useCallback, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {Header} from './components/Header';
import {Hero} from './components/Hero';
import {TrustReviewsSection} from './components/TrustReviewsSection';
import {IntroSection} from './components/IntroSection';
import {ServicesSection} from './components/ServicesSection';
import {PortfolioSection} from './components/PortfolioSection';
import {AboutAndWhySection} from './components/AboutAndWhySection';
import {FeedbackAndProcessSection} from './components/FeedbackAndProcessSection';
import {
  type EnquiryPrefill,
  EnquiryFormSection,
} from './components/EnquiryFormSection';
import {FinalCtaAndFooter} from './components/FinalCtaAndFooter';
import {ScrollProgressBar} from './components/MotionPrimitives';

// Code-split Three.js visualiser so mobile LCP & initial paint stay lightweight
const GardenVisualizer3D = lazy(() =>
  import('./components/GardenVisualizer3D').then((m) => ({
    default: m.GardenVisualizer3D,
  })),
);

export default function App() {
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill | null>(
    null,
  );

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    el.scrollIntoView({behavior: reduced ? 'auto' : 'smooth'});
  }, []);

  const handleRequestQuote = useCallback(() => {
    scrollToSection('contact');
  }, [scrollToSection]);

  const handleExploreWork = useCallback(() => {
    scrollToSection('our-work');
  }, [scrollToSection]);

  const handleSelectServiceForQuote = useCallback(
    (projectType: string) => {
      setEnquiryPrefill({
        projectType,
        nonce: Date.now(),
      });
      scrollToSection('contact');
    },
    [scrollToSection],
  );

  const handleEnquireSimilar = useCallback(
    (projectType: string, notes: string) => {
      setEnquiryPrefill({
        projectType,
        notes,
        nonce: Date.now(),
      });
      scrollToSection('contact');
    },
    [scrollToSection],
  );

  const handleApply3DCombination = useCallback(
    (preferredMaterials: string) => {
      setEnquiryPrefill({
        projectType: 'Multiple landscaping services',
        preferredMaterials,
        nonce: Date.now(),
      });
      scrollToSection('contact');
    },
    [scrollToSection],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7F6F2] text-[#181C1A]">
        {/* Skip link for keyboard accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#1F4A37] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>

        <ScrollProgressBar />

        <Header onRequestQuote={handleRequestQuote} />

        <main id="main-content">
          {/* 1. Full-Bleed Architectural Hero */}
          <Hero
            onRequestQuote={handleRequestQuote}
            onExploreWork={handleExploreWork}
          />

          {/* 2. High-Priority Trust & Google Reviews */}
          <TrustReviewsSection />

          {/* 3. Editorial Introduction — What LDN Does */}
          <IntroSection onRequestQuote={handleRequestQuote} />

          {/* 4. Interactive Three.js 3D Garden & Material Visualiser */}
          <Suspense
            fallback={
              <section
                id="visualiser"
                className="bg-[#131715] py-20 text-white"
              >
                <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
                  <div className="flex h-[480px] items-center justify-center border border-white/10 bg-[#1B211E]">
                    <p className="text-sm text-white/75">
                      Loading interactive 3D garden visualiser...
                    </p>
                  </div>
                </div>
              </section>
            }
          >
            <GardenVisualizer3D
              onApplyCombinationToQuote={handleApply3DCombination}
            />
          </Suspense>

          {/* 5. Detailed & Practical Services */}
          <ServicesSection
            onSelectServiceForQuote={handleSelectServiceForQuote}
          />

          {/* 6. Contextualised Project Portfolio Case Studies */}
          <PortfolioSection onEnquireSimilar={handleEnquireSimilar} />

          {/* 7. About LDN (Director Mitchell Brown) & Why Choose LDN */}
          <AboutAndWhySection onRequestQuote={handleRequestQuote} />

          {/* 8. Selected Project Feedback, 5-Stage Process & Confirmed Service Areas */}
          <FeedbackAndProcessSection />

          {/* 9. Real Full-Stack Project Enquiry & File Upload Form */}
          <EnquiryFormSection prefill={enquiryPrefill} />

          {/* 10. Atmospheric Final CTA & Structured Footer */}
          <FinalCtaAndFooter onRequestQuote={handleRequestQuote} />
        </main>
      </div>
    </MotionConfig>
  );
}
