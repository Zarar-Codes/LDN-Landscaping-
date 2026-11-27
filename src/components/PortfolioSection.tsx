import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ArrowRight, ArrowUpRight, Maximize2, X} from 'lucide-react';
import {
  LDN_BUSINESS,
  PORTFOLIO_CASE_STUDIES,
  type PortfolioCaseStudy,
} from '../data/ldnData';
import {
  EASE_ARCHITECTURAL,
  ResilientImage,
  RevealSection,
} from './MotionPrimitives';

const CATEGORIES = [
  'All',
  'Paving & Patios',
  'Decking',
  'Turfing & Lawns',
  'Fencing & Planting',
] as const;

type CategoryFilter = (typeof CATEGORIES)[number];

interface PortfolioSectionProps {
  onEnquireSimilar: (projectType: string, notes: string) => void;
}

export function PortfolioSection({onEnquireSimilar}: PortfolioSectionProps) {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [selectedStudy, setSelectedStudy] = useState<PortfolioCaseStudy | null>(
    null,
  );
  const prefersReduced = useReducedMotion();

  const visibleStudies =
    filter === 'All'
      ? PORTFOLIO_CASE_STUDIES
      : PORTFOLIO_CASE_STUDIES.filter((item) => item.category === filter);

  useEffect(() => {
    if (!selectedStudy) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedStudy(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedStudy]);

  return (
    <section
      id="our-work"
      aria-labelledby="portfolio-heading"
      className="cv-auto scroll-mt-20 border-b border-[#181C1A]/10 bg-[#ECEAE3] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* Heading + Official Live Photography Links */}
        <RevealSection className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#1F4A37]">
              Project Portfolio &amp; Case Study Structure
            </p>
            <h2
              id="portfolio-heading"
              className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.85rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#181C1A]"
            >
              Real Projects. Thoughtful Details. Finished Outdoor Spaces.
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.68] text-[#464F4A]">
              Rather than an anonymous photo gallery, each project showcase
              breaks down existing ground conditions, agreed scope, preparation,
              and finished materials. The layouts below use clearly labelled
              illustrative imagery ready to be paired with LDN’s authorised
              completed project photography.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={LDN_BUSINESS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#181C1A]/15 bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#181C1A] transition-colors hover:border-[#1F4A37] hover:text-[#1F4A37] whitespace-nowrap"
            >
              <span>View Completed Work on Instagram</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={LDN_BUSINESS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#181C1A]/15 bg-transparent px-4 py-2.5 text-[13.5px] font-medium text-[#181C1A] transition-colors hover:bg-white whitespace-nowrap"
            >
              <span>Facebook Projects</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </RevealSection>

        {/* Functional Category Filter Tabs */}
        <div className="mt-9 flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`min-h-[40px] px-4 py-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#131715] text-white'
                    : 'bg-white/70 text-[#3F4742] hover:bg-white hover:text-[#181C1A]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Asymmetrical Editorial Case Study Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {visibleStudies.map((study, index) => {
            const isWide = filter === 'All' && (index === 0 || index === 3);
            return (
              <motion.article
                key={study.id}
                layout={!prefersReduced}
                initial={prefersReduced ? false : {opacity: 0, y: 18}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.08}}
                transition={{duration: 0.5, ease: EASE_ARCHITECTURAL}}
                className={`group flex flex-col border border-[#181C1A]/12 bg-white ${
                  isWide ? 'lg:col-span-7' : 'lg:col-span-5'
                }`}
              >
                <div
                  className={`relative overflow-hidden bg-[#232A26] ${
                    isWide ? 'aspect-[16/10]' : 'aspect-[4/3]'
                  }`}
                >
                  <ResilientImage
                    src={study.image}
                    alt={study.imageAlt}
                    loading="lazy"
                    width={1200}
                    height={800}
                    sizes={isWide ? '(min-width: 1024px) 58vw, 100vw' : '(min-width: 1024px) 42vw, 100vw'}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 to-transparent"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="text-[11.5px] font-medium text-white/90">
                      Illustrative layout — ready for verified LDN photos
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedStudy(study)}
                      aria-label={`Inspect ${study.title} scope breakdown`}
                      className="inline-flex h-9 w-9 items-center justify-center bg-[#131715]/80 text-white transition-colors hover:bg-[#1F4A37] cursor-pointer"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <p className="text-[12.5px] font-medium text-[#1F4A37]">
                      {study.category} · {study.projectType}
                    </p>
                    <h3 className="mt-2 font-display text-[22px] font-bold leading-snug tracking-[-0.02em] text-[#181C1A]">
                      {study.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-[1.62] text-[#4D5550]">
                      {study.summary}
                    </p>

                    <div className="mt-4 border-t border-[#181C1A]/8 pt-4 text-[13px] text-[#525B55]">
                      <span className="font-semibold text-[#181C1A]">
                        Listed material scope:{' '}
                      </span>
                      {study.materialsListed.join(' · ')}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#181C1A]/8 pt-5">
                    <button
                      type="button"
                      onClick={() => setSelectedStudy(study)}
                      className="text-[13.5px] font-semibold text-[#181C1A] underline decoration-[#181C1A]/30 underline-offset-4 transition-colors hover:text-[#1F4A37] hover:decoration-[#1F4A37] cursor-pointer"
                    >
                      View Scope Breakdown
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onEnquireSimilar(
                          study.projectTypeValue,
                          `Interested in a project similar to: ${study.title}`,
                        )
                      }
                      className="group/cta inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1F4A37] transition-colors hover:text-[#131715] cursor-pointer"
                    >
                      <span>Discuss a Similar Project</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Accessible Lightbox Modal for Case Study Scope Inspection */}
      <AnimatePresence>
        {selectedStudy && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-study-title"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            onClick={() => setSelectedStudy(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0E1210]/82 p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={prefersReduced ? {opacity: 1} : {opacity: 0, scale: 0.97, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={prefersReduced ? {opacity: 0} : {opacity: 0, scale: 0.98, y: 8}}
              transition={{duration: 0.26, ease: EASE_ARCHITECTURAL}}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-4xl border border-[#181C1A]/15 bg-[#F7F6F2] shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-[#181C1A]/10 bg-white px-5 py-4 sm:px-7">
                <div>
                  <p className="text-[12px] font-medium text-[#1F4A37]">
                    {selectedStudy.category} · {selectedStudy.projectType}
                  </p>
                  <h3
                    id="lightbox-study-title"
                    className="font-display text-lg sm:text-xl font-bold text-[#181C1A]"
                  >
                    {selectedStudy.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStudy(null)}
                  aria-label="Close case study details"
                  className="inline-flex h-10 w-10 items-center justify-center text-[#181C1A] hover:bg-[#ECEAE3] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-6 bg-[#131715]">
                  <div className="aspect-[4/3] h-full w-full">
                    <ResilientImage
                      src={selectedStudy.image}
                      alt={selectedStudy.imageAlt}
                      loading="eager"
                      width={1200}
                      height={900}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 p-6 sm:p-7 space-y-4">
                  <p className="text-[12px] text-[#525B55]">
                    Illustrative layout format showing verified scope stages —
                    final publication uses confirmed LDN project photography and
                    approved site notes.
                  </p>

                  <dl className="space-y-3.5 border-t border-[#181C1A]/10 pt-4 text-[13.5px]">
                    <div>
                      <dt className="font-semibold text-[#181C1A]">
                        Existing Garden Assessment
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-[#4D5550]">
                        {selectedStudy.breakdown.existingCondition}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#181C1A]">
                        Proposed Scope
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-[#4D5550]">
                        {selectedStudy.breakdown.proposedScope}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#181C1A]">
                        Preparation &amp; Groundwork
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-[#4D5550]">
                        {selectedStudy.breakdown.preparation}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#181C1A]">
                        Installation &amp; Finishing
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-[#4D5550]">
                        {selectedStudy.breakdown.finishing}
                      </dd>
                    </div>
                  </dl>

                  <div className="pt-3 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const s = selectedStudy;
                        setSelectedStudy(null);
                        onEnquireSimilar(
                          s.projectTypeValue,
                          `Interested in a project similar to: ${s.title}`,
                        );
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 bg-[#1F4A37] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#163628] cursor-pointer"
                    >
                      <span>Request a Quote for This Type of Work</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
