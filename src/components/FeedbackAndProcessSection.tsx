import {useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ArrowLeft, ArrowRight, ArrowUpRight, MapPin} from 'lucide-react';
import {
  LDN_BUSINESS,
  PROCESS_STAGES,
  SERVICE_AREA_GROUPS,
  VERIFIED_FEEDBACK_THEMES,
} from '../data/ldnData';
import {
  EASE_ARCHITECTURAL,
  RevealSection,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

export function FeedbackAndProcessSection() {
  const [activeFeedbackIdx, setActiveFeedbackIdx] = useState(0);
  const [activeAreaGroup, setActiveAreaGroup] = useState<string>('all');
  const prefersReduced = useReducedMotion();

  const currentFeedback = VERIFIED_FEEDBACK_THEMES[activeFeedbackIdx];

  const handleNextFeedback = () => {
    setActiveFeedbackIdx((prev) => (prev + 1) % VERIFIED_FEEDBACK_THEMES.length);
  };

  const handlePrevFeedback = () => {
    setActiveFeedbackIdx(
      (prev) =>
        (prev - 1 + VERIFIED_FEEDBACK_THEMES.length) %
        VERIFIED_FEEDBACK_THEMES.length,
    );
  };

  const visibleAreaGroups =
    activeAreaGroup === 'all'
      ? SERVICE_AREA_GROUPS
      : SERVICE_AREA_GROUPS.filter((g) => g.id === activeAreaGroup);

  return (
    <>
      {/* SECTION 12: Detailed Customer Feedback */}
      <section
        id="customer-feedback"
        aria-labelledby="feedback-detail-heading"
        className="cv-auto scroll-mt-20 border-b border-[#181C1A]/10 bg-[#ECEAE3] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <RevealSection className="lg:col-span-5">
              <p className="text-[13px] font-medium text-[#1F4A37]">
                Selected Project Feedback
              </p>
              <h2
                id="feedback-detail-heading"
                className="mt-3 font-display text-[clamp(1.75rem,3.2vw,2.65rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#181C1A]"
              >
                The Experience Matters as Much as the Finished Result.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.68] text-[#464F4A]">
                Across MyBuilder and Google feedback profiles, homeowners
                frequently comment on how projects are run day to day—not only
                the finished turf, decking, fencing, or patio, but clear updates
                and tidy site care throughout.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={LDN_BUSINESS.googleReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 bg-[#131715] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1F4A37]"
                >
                  <span>View Google Profile</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href={LDN_BUSINESS.myBuilderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#181C1A]/15 bg-white px-5 py-2.5 text-[13.5px] font-medium text-[#181C1A] transition-colors hover:border-[#181C1A]/40"
                >
                  <span>MyBuilder Reviews</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </RevealSection>

            {/* Smooth-Transitioning Verified Feedback Reader */}
            <RevealSection delay={0.08} className="lg:col-span-7">
              <div className="border border-[#181C1A]/12 bg-white p-6 sm:p-9">
                <div className="flex items-center justify-between gap-4 border-b border-[#181C1A]/10 pb-4">
                  <span className="text-[12.5px] font-semibold text-[#1F4A37] tabular-nums">
                    0{activeFeedbackIdx + 1} / 0{VERIFIED_FEEDBACK_THEMES.length} ·{' '}
                    {currentFeedback.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrevFeedback}
                      aria-label="Previous customer feedback theme"
                      className="inline-flex h-10 w-10 items-center justify-center border border-[#181C1A]/15 text-[#181C1A] transition-colors hover:bg-[#F7F6F2] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextFeedback}
                      aria-label="Next customer feedback theme"
                      className="inline-flex h-10 w-10 items-center justify-center border border-[#181C1A]/15 text-[#181C1A] transition-colors hover:bg-[#F7F6F2] cursor-pointer"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="min-h-[190px] sm:min-h-[170px] pt-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentFeedback.id}
                      initial={prefersReduced ? {opacity: 1} : {opacity: 0, x: 12}}
                      animate={{opacity: 1, x: 0}}
                      exit={prefersReduced ? {opacity: 0} : {opacity: 0, x: -12}}
                      transition={{duration: 0.28, ease: EASE_ARCHITECTURAL}}
                    >
                      <h3 className="font-display text-[22px] sm:text-[25px] font-bold leading-snug text-[#181C1A]">
                        {currentFeedback.title}
                      </h3>
                      <p className="mt-3.5 text-[15.5px] leading-[1.7] text-[#464F4A]">
                        {currentFeedback.summary}
                      </p>
                      <p className="mt-5 text-[12.5px] text-[#636C66]">
                        {currentFeedback.sourceLabel} · Focus: {currentFeedback.projectFocus}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Direct Theme Selector Tabs */}
                <div className="mt-6 flex flex-wrap gap-2 border-t border-[#181C1A]/10 pt-5">
                  {VERIFIED_FEEDBACK_THEMES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveFeedbackIdx(idx)}
                      className={`min-h-[38px] px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                        idx === activeFeedbackIdx
                          ? 'bg-[#1F4A37] text-white'
                          : 'bg-[#F7F6F2] text-[#4D5550] hover:text-[#181C1A]'
                      }`}
                    >
                      {item.category}
                    </button>
                  ))}
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* SECTION 13: The 5-Stage Project Process */}
      <section
        id="process"
        aria-labelledby="process-heading"
        className="cv-auto scroll-mt-20 border-b border-[#181C1A]/10 bg-[#F7F6F2] py-16 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <RevealSection className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#1F4A37]">
              Our Process
            </p>
            <h2
              id="process-heading"
              className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.85rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#181C1A]"
            >
              A Straightforward Route to a Better Outdoor Space.
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.68] text-[#464F4A]">
              From your first enquiry to final completion, every stage is
              structured around clear expectations, honest site assessment, and
              agreed specifications.
            </p>
          </RevealSection>

          <StaggerGroup className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
            {PROCESS_STAGES.map((stage) => (
              <StaggerItem key={stage.step}>
                <div className="flex h-full flex-col justify-between border border-[#181C1A]/12 bg-white p-6 transition-colors duration-200 hover:border-[#1F4A37]/40">
                  <div>
                    <span className="font-display text-[28px] font-extrabold leading-none text-[#9C7C4E] tabular-nums">
                      {stage.step}
                    </span>
                    <h3 className="mt-4 font-display text-[17px] font-bold leading-snug text-[#181C1A]">
                      {stage.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.62] text-[#4D5550]">
                      {stage.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* SECTION 14: Confirmed Service Areas */}
      <section
        id="areas"
        aria-labelledby="areas-heading"
        className="cv-auto scroll-mt-20 border-b border-[#181C1A]/10 bg-[#ECEAE3] py-16 sm:py-22"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <RevealSection className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#1F4A37]">
                Confirmed Coverage
              </p>
              <h2
                id="areas-heading"
                className="mt-3 font-display text-[clamp(1.75rem,3.2vw,2.65rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#181C1A]"
              >
                Landscaping Across Surrey and Selected London Areas.
              </h2>
              <p className="mt-3.5 text-[15px] leading-[1.65] text-[#464F4A]">
                Operating from {LDN_BUSINESS.town} ({LDN_BUSINESS.postcode}), LDN
                Landscaping &amp; Construction serves homeowners across the
                confirmed towns and London neighbourhoods listed below, as well
                as surrounding locations.
              </p>
            </div>

            {/* Region Filter Controls */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveAreaGroup('all')}
                className={`min-h-[40px] px-3.5 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeAreaGroup === 'all'
                    ? 'bg-[#131715] text-white'
                    : 'bg-white/75 text-[#3F4742] hover:bg-white'
                }`}
              >
                All Regions
              </button>
              {SERVICE_AREA_GROUPS.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveAreaGroup(group.id)}
                  className={`min-h-[40px] px-3.5 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeAreaGroup === group.id
                      ? 'bg-[#131715] text-white'
                      : 'bg-white/75 text-[#3F4742] hover:bg-white'
                  }`}
                >
                  {group.region.split('&')[0].trim()}
                </button>
              ))}
            </div>
          </RevealSection>

          <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {visibleAreaGroups.map((group) => (
              <div
                key={group.id}
                className="border border-[#181C1A]/10 bg-white p-6"
              >
                <div className="flex items-center gap-2 text-[#1F4A37]">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-[15px] font-bold text-[#181C1A]">
                    {group.region}
                  </h3>
                </div>
                <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#181C1A]/8 pt-4 text-[14px] text-[#464F4A]">
                  {group.locations.map((loc) => (
                    <li key={loc}>{loc}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="mt-5 text-[13.5px] text-[#525B55]">
            Just outside one of these areas? Include your postcode in the
            project enquiry form below and we will confirm coverage.
          </p>
        </div>
      </section>
    </>
  );
}
