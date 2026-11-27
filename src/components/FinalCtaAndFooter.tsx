import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ArrowRight, ArrowUpRight, Phone, X} from 'lucide-react';
import {
  LDN_BUSINESS,
  LDN_IMAGES,
  LDN_SERVICES,
  SERVICE_AREA_GROUPS,
} from '../data/ldnData';
import {LdnLogo} from './LdnLogo';
import {
  EASE_ARCHITECTURAL,
  ResilientImage,
  RevealSection,
} from './MotionPrimitives';

type LegalModal = 'privacy' | 'terms' | null;

interface FinalCtaAndFooterProps {
  onRequestQuote: () => void;
}

export function FinalCtaAndFooter({onRequestQuote}: FinalCtaAndFooterProps) {
  const [legalModal, setLegalModal] = useState<LegalModal>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!legalModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegalModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [legalModal]);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: prefersReduced ? 'auto' : 'smooth'});
    }
  };

  return (
    <>
      {/* SECTION 16: Final Conversion CTA */}
      <section
        aria-labelledby="final-cta-heading"
        className="relative overflow-hidden bg-[#131715] py-20 sm:py-28 lg:py-32 text-white"
      >
        <div className="absolute inset-0">
          <ResilientImage
            src={LDN_IMAGES.twilightCta}
            alt="Illustrative architectural twilight view of a landscaped stone patio, slatted fencing, and structured evergreen garden planting"
            loading="lazy"
            width={1920}
            height={1080}
            sizes="100vw"
            className="h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0E1210]/92 via-[#0E1210]/76 to-[#0E1210]/55"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <RevealSection className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#DFDCD3]">
              Start the Conversation
            </p>
            <h2
              id="final-cta-heading"
              className="mt-3 font-display text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white"
            >
              Ready to Improve Your Outdoor Space?
            </h2>
            <p className="mt-5 text-[16px] sm:text-[17.5px] leading-[1.68] text-[#ECEAE3]/88">
              Tell us what you have in mind. From paving and decking to fencing,
              turfing and planting, let’s discuss the right approach for your
              project.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4">
              <button
                type="button"
                onClick={onRequestQuote}
                className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 bg-[#1F4A37] px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#275C45] whitespace-nowrap cursor-pointer"
              >
                <span>Request a Project Quote</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <a
                href={LDN_BUSINESS.phoneHref}
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 border border-white/30 bg-[#131715]/60 px-7 py-3.5 text-[15px] font-medium text-white transition-colors hover:border-white/65 hover:bg-[#131715]/85 whitespace-nowrap"
              >
                <Phone className="h-4 w-4" />
                <span>Call LDN Landscaping</span>
              </a>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* SECTION 17: Structured Footer */}
      <footer className="border-t border-white/10 bg-[#0F1311] text-[#D7D5CE]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand & Description */}
            <div className="lg:col-span-4">
              <LdnLogo variant="light" />
              <p className="mt-4 max-w-sm text-[14px] leading-[1.68] text-[#B7B6AF]">
                {LDN_BUSINESS.name} is a residential landscaping and outdoor
                construction specialist based in {LDN_BUSINESS.town},{' '}
                {LDN_BUSINESS.county}, led by director {LDN_BUSINESS.director}.
              </p>

              <div className="mt-6 flex items-center gap-4 text-[13.5px] font-medium">
                <a
                  href={LDN_BUSINESS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white transition-colors hover:text-[#C3A87C]"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <a
                  href={LDN_BUSINESS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white transition-colors hover:text-[#C3A87C]"
                >
                  <span>Facebook</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Homepage Navigation */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-[14px] font-bold text-white">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-[#B7B6AF]">
                {[
                  ['Home', 'home'],
                  ['About', 'about'],
                  ['Services', 'services'],
                  ['Our Work', 'our-work'],
                  ['Reviews', 'reviews'],
                  ['Our Process', 'process'],
                  ['Contact', 'contact'],
                ].map(([label, id]) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToId(id);
                      }}
                      className="transition-colors hover:text-white"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Confirmed Main Services */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-[14px] font-bold text-white">
                Main Services
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14px] text-[#B7B6AF]">
                {LDN_SERVICES.map((service) => (
                  <li key={service.id}>
                    <a
                      href="#services"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToId('services');
                      }}
                      className="transition-colors hover:text-white"
                    >
                      {service.name}
                    </a>
                  </li>
                ))}
              </ul>

              <h3 className="mt-7 font-display text-[14px] font-bold text-white">
                Confirmed Areas
              </h3>
              <p className="mt-2.5 text-[13px] leading-[1.65] text-[#9E9E97]">
                {SERVICE_AREA_GROUPS.flatMap((g) => g.locations)
                  .slice(0, 12)
                  .join(', ')}{' '}
                and surrounding Surrey &amp; London areas.
              </p>
            </div>

            {/* Contact Details */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-[14px] font-bold text-white">
                Contact
              </h3>
              <div className="mt-4 space-y-3 text-[14px] text-[#B7B6AF]">
                <p>
                  <a
                    href={LDN_BUSINESS.phoneHref}
                    className="font-medium text-white transition-colors hover:text-[#C3A87C] tabular-nums"
                  >
                    {LDN_BUSINESS.phoneDisplay}
                  </a>
                </p>
                <p>
                  <a
                    href={LDN_BUSINESS.emailHref}
                    className="break-all transition-colors hover:text-white"
                  >
                    {LDN_BUSINESS.email}
                  </a>
                </p>
                <address className="not-italic leading-[1.65] text-[#9E9E97]">
                  {LDN_BUSINESS.addressLine1},<br />
                  {LDN_BUSINESS.town},<br />
                  {LDN_BUSINESS.postcode}, {LDN_BUSINESS.county}
                </address>
              </div>
            </div>
          </div>

          {/* Quiet Legal & Copyright Bar */}
          <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-[12.5px] text-[#8E908A] sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {LDN_BUSINESS.name}. All rights
              reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="transition-colors hover:text-white cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="transition-colors hover:text-white cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Accessible Single-Page Legal Policy Modal */}
      <AnimatePresence>
        {legalModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={() => setLegalModal(null)}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-[#0E1210]/80 p-4 sm:p-6"
          >
            <motion.div
              initial={prefersReduced ? {opacity: 1} : {opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              exit={prefersReduced ? {opacity: 0} : {opacity: 0, y: 8}}
              transition={{duration: 0.22, ease: EASE_ARCHITECTURAL}}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl border border-[#181C1A]/15 bg-[#F7F6F2] p-6 sm:p-8 shadow-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#181C1A]/10 pb-4">
                <h3
                  id="legal-modal-title"
                  className="font-display text-xl font-bold text-[#181C1A]"
                >
                  {legalModal === 'privacy'
                    ? 'Privacy Policy Summary'
                    : 'Website Terms & Conditions'}
                </h3>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  aria-label="Close legal notice"
                  className="inline-flex h-10 w-10 items-center justify-center text-[#181C1A] hover:bg-[#ECEAE3] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {legalModal === 'privacy' ? (
                <div className="mt-5 space-y-3.5 text-[14px] leading-[1.68] text-[#464F4A]">
                  <p>
                    <strong className="text-[#181C1A]">
                      {LDN_BUSINESS.name}
                    </strong>{' '}
                    ({LDN_BUSINESS.fullAddress}) collects only the contact
                    details, project notes, and files you choose to submit via
                    our project enquiry form.
                  </p>
                  <p>
                    Submitted information is used solely to review your
                    landscaping requirements, discuss your project, arrange site
                    assessments, and prepare written quotations. We do not sell
                    or pass enquiry details to third-party marketing lists.
                  </p>
                  <p>
                    To request access to or deletion of enquiry details you have
                    submitted, email{' '}
                    <a
                      href={LDN_BUSINESS.emailHref}
                      className="font-medium text-[#1F4A37] underline"
                    >
                      {LDN_BUSINESS.email}
                    </a>{' '}
                    or call {LDN_BUSINESS.phoneDisplay}.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-3.5 text-[14px] leading-[1.68] text-[#464F4A]">
                  <p>
                    Information on this website provides a practical overview of
                    landscaping and construction services offered by{' '}
                    <strong className="text-[#181C1A]">
                      {LDN_BUSINESS.name}
                    </strong>
                    .
                  </p>
                  <p>
                    All landscaping work, material selections, drainage
                    arrangements, removals, and schedules are subject to an
                    individual site assessment and formal written quotation
                    agreed between the customer and {LDN_BUSINESS.name}.
                  </p>
                  <p>
                    Interactive 3D visualiser previews and labelled illustrative
                    layouts are intended solely as planning references.
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
