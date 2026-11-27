import {useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ArrowRight, ChevronDown} from 'lucide-react';
import {LDN_SERVICES, type ServiceItem} from '../data/ldnData';
import {
  EASE_ARCHITECTURAL,
  ResilientImage,
  RevealSection,
} from './MotionPrimitives';

interface ServicesSectionProps {
  onSelectServiceForQuote: (projectType: string) => void;
}

export function ServicesSection({onSelectServiceForQuote}: ServicesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileExpandedId, setMobileExpandedId] = useState<string>(LDN_SERVICES[0].id);
  const prefersReduced = useReducedMotion();

  const activeService: ServiceItem = LDN_SERVICES[activeIndex];

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="cv-auto scroll-mt-20 border-b border-[#181C1A]/10 bg-[#F7F6F2] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* Section Intro */}
        <RevealSection className="max-w-3xl">
          <p className="text-[13px] font-medium text-[#1F4A37]">
            Landscaping &amp; Construction Services
          </p>
          <h2
            id="services-heading"
            className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.9rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#181C1A]"
          >
            Practical Services Built Around How You Use Your Garden.
          </h2>
          <p className="mt-4 text-[16px] leading-[1.68] text-[#464F4A]">
            Every service is scoped around your property’s ground conditions,
            access, levels, and preferred finishes. Explore each category below
            to see typical uses, material options listed by LDN, and what helps
            us prepare an accurate quotation.
          </p>
        </RevealSection>

        {/* Desktop & Tablet Interactive Service Navigator + Detailed Editorial View */}
        <div className="mt-10 hidden lg:block">
          {/* Interactive Service Selector Bar (Functional Buttons) */}
          <div
            role="tablist"
            aria-label="LDN Landscaping services"
            className="grid grid-cols-5 border border-[#181C1A]/12 bg-[#ECEAE3]"
          >
            {LDN_SERVICES.map((service, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`service-panel-${service.id}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`group flex flex-col items-start border-r last:border-r-0 border-[#181C1A]/10 px-6 py-5 text-left transition-colors duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-[#131715] text-white'
                      : 'bg-transparent text-[#181C1A] hover:bg-white/65'
                  }`}
                >
                  <span
                    className={`font-display text-[12px] font-bold tabular-nums ${
                      isSelected ? 'text-[#C3A87C]' : 'text-[#525B55]'
                    }`}
                  >
                    {service.number}
                  </span>
                  <span className="mt-1.5 font-display text-[15px] font-bold tracking-[-0.01em] whitespace-nowrap">
                    {service.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Animated Editorial Panel for Active Service */}
          <AnimatePresence mode="wait">
            <motion.article
              key={activeService.id}
              id={`service-panel-${activeService.id}`}
              role="tabpanel"
              initial={prefersReduced ? {opacity: 1} : {opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              exit={prefersReduced ? {opacity: 0} : {opacity: 0, y: -8}}
              transition={{duration: 0.34, ease: EASE_ARCHITECTURAL}}
              className="mt-8 grid grid-cols-12 gap-10 border border-[#181C1A]/12 bg-white p-10"
            >
              {/* Left Column: Detailed Practical Copy */}
              <div className="col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-[13px] font-medium text-[#1F4A37] tabular-nums">
                    Service {activeService.number} · {activeService.name}
                  </p>
                  <h3 className="mt-2.5 font-display text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#181C1A]">
                    {activeService.heading}
                  </h3>
                  <p className="mt-4 text-[15.5px] leading-[1.7] text-[#424B46]">
                    {activeService.summary}
                  </p>

                  {/* Two-column Practical Breakdown */}
                  <div className="mt-8 grid grid-cols-2 gap-8 border-t border-[#181C1A]/10 pt-7">
                    <div>
                      <h4 className="font-display text-[14px] font-bold text-[#181C1A]">
                        Typical Project Uses
                      </h4>
                      <ul className="mt-3 space-y-2.5 text-[14px] leading-[1.55] text-[#4D5550]">
                        {activeService.usedFor.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-[1px] w-3 shrink-0 bg-[#9C7C4E]"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-display text-[14px] font-bold text-[#181C1A]">
                        Practical Site Considerations
                      </h4>
                      <ul className="mt-3 space-y-2.5 text-[14px] leading-[1.55] text-[#4D5550]">
                        {activeService.considerations.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-[1px] w-3 shrink-0 bg-[#1F4A37]"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Verified Material Options (Clean Unboxed Editorial List — Zero Pills) */}
                  <div className="mt-7 border-t border-[#181C1A]/10 pt-6">
                    <h4 className="font-display text-[14px] font-bold text-[#181C1A]">
                      {activeService.materialsLabel}
                    </h4>
                    <p className="mt-2 text-[14.5px] font-medium text-[#1F4A37]">
                      {activeService.materials.join('  ·  ')}
                    </p>
                    {activeService.materialNote && (
                      <p className="mt-2 text-[13px] leading-[1.55] text-[#5B645E]">
                        {activeService.materialNote}
                      </p>
                    )}
                  </div>
                </div>

                {/* Quote Guidance + Primary Service CTA */}
                <div className="mt-8 flex items-center justify-between gap-6 border-t border-[#181C1A]/10 pt-6">
                  <div className="max-w-md">
                    <p className="text-[12.5px] font-semibold text-[#181C1A]">
                      Helpful details for your quotation
                    </p>
                    <p className="mt-1 text-[13px] leading-[1.55] text-[#525B55]">
                      {activeService.quotePrep}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectServiceForQuote(activeService.projectTypeValue)
                    }
                    className="group inline-flex min-h-[48px] shrink-0 items-center gap-2 bg-[#1F4A37] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#163628] whitespace-nowrap cursor-pointer"
                  >
                    <span>{activeService.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {/* Right Column: Framed Architectural Visual */}
              <div className="col-span-5 flex flex-col">
                <div className="relative flex-1 overflow-hidden bg-[#ECEAE3] aspect-[4/3]">
                  <ResilientImage
                    src={activeService.image}
                    alt={activeService.imageAlt}
                    loading="lazy"
                    width={900}
                    height={675}
                    sizes="42vw"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2.5 text-[12px] text-[#636C66]">
                  Illustrative {activeService.name.toLowerCase()} photography — replace with authorised LDN project photos.
                </p>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        {/* Mobile & Tablet Clean Expandable Service Accordion (Zero Horizontal Scroll, >= 44px Touch Targets) */}
        <div className="mt-8 space-y-3 lg:hidden">
          {LDN_SERVICES.map((service) => {
            const isOpen = mobileExpandedId === service.id;
            return (
              <div
                key={service.id}
                className="border border-[#181C1A]/12 bg-white"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setMobileExpandedId(isOpen ? '' : service.id)
                  }
                  className="flex min-h-[64px] w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div>
                    <span className="text-[12px] font-semibold text-[#9C7C4E] tabular-nums">
                      Service {service.number}
                    </span>
                    <h3 className="font-display text-[18px] font-bold text-[#181C1A]">
                      {service.name}
                    </h3>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#525B55] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#1F4A37]' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={prefersReduced ? {opacity: 1} : {opacity: 0, y: -6}}
                      animate={{opacity: 1, y: 0}}
                      exit={prefersReduced ? {opacity: 0} : {opacity: 0, y: -4}}
                      transition={{duration: 0.24, ease: EASE_ARCHITECTURAL}}
                      className="border-t border-[#181C1A]/10 px-5 pb-6 pt-5"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECEAE3]">
                        <ResilientImage
                          src={service.image}
                          alt={service.imageAlt}
                          loading="lazy"
                          width={800}
                          height={600}
                          sizes="100vw"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="mt-2 text-[11.5px] text-[#636C66]">
                        Illustrative photography — replace with authorised LDN project photos.
                      </p>

                      <h4 className="mt-5 font-display text-[21px] font-bold leading-snug text-[#181C1A]">
                        {service.heading}
                      </h4>
                      <p className="mt-2.5 text-[15px] leading-[1.65] text-[#464F4A]">
                        {service.summary}
                      </p>

                      <div className="mt-5 border-t border-[#181C1A]/8 pt-4">
                        <p className="text-[13px] font-bold text-[#181C1A]">
                          {service.materialsLabel}
                        </p>
                        <p className="mt-1.5 text-[14px] font-medium text-[#1F4A37]">
                          {service.materials.join(' · ')}
                        </p>
                        {service.materialNote && (
                          <p className="mt-1.5 text-[13px] text-[#525B55]">
                            {service.materialNote}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 border-t border-[#181C1A]/8 pt-4">
                        <div>
                          <p className="text-[13px] font-bold text-[#181C1A]">
                            Typical Uses
                          </p>
                          <ul className="mt-2 space-y-2 text-[13.5px] text-[#4D5550]">
                            {service.usedFor.map((u) => (
                              <li key={u}>— {u}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-[13px] font-bold text-[#181C1A]">
                            Practical Considerations
                          </p>
                          <ul className="mt-2 space-y-2 text-[13.5px] text-[#4D5550]">
                            {service.considerations.map((c) => (
                              <li key={c}>— {c}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="mt-5 bg-[#F7F6F2] p-4 text-[13px] leading-relaxed text-[#464F4A]">
                        <span className="font-semibold text-[#181C1A]">
                          What to share for a quote:{' '}
                        </span>
                        {service.quotePrep}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onSelectServiceForQuote(service.projectTypeValue)
                        }
                        className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#1F4A37] px-5 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#163628]"
                      >
                        <span>{service.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
