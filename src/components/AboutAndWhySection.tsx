import {ArrowRight} from 'lucide-react';
import {LDN_BUSINESS} from '../data/ldnData';
import {RevealSection, StaggerGroup, StaggerItem} from './MotionPrimitives';

const WORKING_STEPS = [
  'Understand the customer’s requirements and outdoor priorities',
  'Discuss practical, suitable landscaping solutions for the space',
  'Provide a clear written project quotation',
  'Coordinate materials, site access, and agreed preparations',
  'Manage installation cleanly from start to finish',
  'Complete the agreed scope and final handover details',
] as const;

const WHY_CHOOSE_PILLARS = [
  {
    number: '01',
    title: 'Industry Experience',
    description:
      'Led by director Mitchell Brown, who brings approximately 20 years of hands-on landscaping-industry experience to site planning, groundwork, and finishing.',
  },
  {
    number: '02',
    title: 'Clear Project Communication',
    description:
      'Customer reviews consistently highlight steady communication—staying reachable from the initial quotation through on-site decisions and final handover.',
  },
  {
    number: '03',
    title: 'A Complete Core Service Range',
    description:
      'Coordinating paving, fencing, natural and artificial turfing, timber and composite decking, and garden planting under one practical team.',
  },
  {
    number: '04',
    title: 'Attention to the Finished Work',
    description:
      'Focused on neat boundaries, clean jointing, orderly site management, and practical finishing details so every space looks settled on completion.',
  },
] as const;

interface AboutAndWhySectionProps {
  onRequestQuote: () => void;
}

export function AboutAndWhySection({onRequestQuote}: AboutAndWhySectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="cv-auto scroll-mt-20 border-b border-[#181C1A]/10 bg-[#F7F6F2]"
    >
      {/* Part 1: About LDN & Director Mitchell Brown */}
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-16 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
          <RevealSection className="lg:col-span-6">
            <p className="text-[13px] font-medium text-[#1F4A37]">
              About LDN Landscaping &amp; Construction
            </p>
            <h2
              id="about-heading"
              className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.85rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#181C1A]"
            >
              Experience Behind Every Project.
            </h2>

            <div className="mt-6 space-y-4 text-[15.5px] leading-[1.72] text-[#464F4A]">
              <p>
                Based in {LDN_BUSINESS.town}, {LDN_BUSINESS.county},{' '}
                <strong className="font-semibold text-[#181C1A]">
                  {LDN_BUSINESS.name}
                </strong>{' '}
                is led by Company Director{' '}
                <strong className="font-semibold text-[#181C1A]">
                  {LDN_BUSINESS.director}
                </strong>
                . As outlined on the company’s existing website, Mitchell brings
                approximately 20 years of personal experience working within the
                landscaping industry.
              </p>
              <p>
                Rather than handing projects over to an unfamiliar chain of
                intermediaries, Mitchell remains closely involved from the
                initial quotation and project planning through active site
                management and final handover—helping ensure what is discussed
                at the start is carried cleanly through to completion.
              </p>
            </div>

            {/* Director Attribution Block (No fictional team profiles or invented credentials) */}
            <div className="mt-8 border border-[#181C1A]/12 bg-white p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="font-display text-[19px] font-bold text-[#181C1A]">
                    {LDN_BUSINESS.director}
                  </p>
                  <p className="text-[13.5px] text-[#525B55]">
                    {LDN_BUSINESS.directorRole} · {LDN_BUSINESS.name}
                  </p>
                </div>
                <p className="text-[13px] font-medium text-[#1F4A37]">
                  Quotation · Planning · Management · Handover
                </p>
              </div>
              <p className="mt-4 border-t border-[#181C1A]/8 pt-4 text-[13.5px] leading-[1.6] text-[#525B55]">
                Operating from {LDN_BUSINESS.fullAddress}, serving residential
                properties across Surrey and selected London areas.
              </p>
            </div>
          </RevealSection>

          {/* Working Approach Column */}
          <RevealSection delay={0.08} className="lg:col-span-6">
            <div className="border border-[#181C1A]/12 bg-[#ECEAE3] p-6 sm:p-9">
              <p className="text-[13px] font-medium text-[#1F4A37]">
                How Projects Are Managed
              </p>
              <h3 className="mt-2 font-display text-[22px] sm:text-[24px] font-bold leading-snug text-[#181C1A]">
                A Straightforward, Hands-On Working Approach.
              </h3>

              <ol className="mt-6 divide-y divide-[#181C1A]/10">
                {WORKING_STEPS.map((step, i) => (
                  <li
                    key={step}
                    className="flex items-start gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    <span className="font-display text-[13px] font-bold text-[#9C7C4E] tabular-nums pt-0.5">
                      0{i + 1}
                    </span>
                    <span className="text-[14.5px] leading-[1.55] text-[#2F3632]">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-7 pt-5 border-t border-[#181C1A]/10">
                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="group inline-flex min-h-[46px] items-center gap-2 bg-[#131715] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#1F4A37] cursor-pointer"
                >
                  <span>Speak With LDN About Your Garden</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </RevealSection>
        </div>
      </div>

      {/* Part 2: Why Choose LDN Landscaping */}
      <div className="border-t border-[#181C1A]/10 bg-[#131715] py-16 sm:py-22 text-white">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <RevealSection className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#C3A87C]">
              Why Choose LDN Landscaping
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3.1vw,2.6rem)] font-bold leading-[1.12] tracking-[-0.025em] text-white">
              A Practical Approach From First Conversation to Final Detail.
            </h2>
          </RevealSection>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_PILLARS.map((pillar) => (
              <StaggerItem key={pillar.number}>
                <div className="flex h-full flex-col justify-between border border-white/12 bg-[#1B211E] p-6 sm:p-7 transition-colors duration-200 hover:border-[#C3A87C]/45">
                  <div>
                    <span className="font-display text-[13px] font-bold text-[#C3A87C] tabular-nums">
                      {pillar.number}
                    </span>
                    <h3 className="mt-3 font-display text-[19px] font-bold leading-snug text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-[1.65] text-[#D7D5CE]/82">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
