import {ArrowRight} from 'lucide-react';
import {LDN_IMAGES} from '../data/ldnData';
import {
  ParallaxMedia,
  ResilientImage,
  RevealSection,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

const APPROACH_STEPS = [
  {
    num: '01',
    title: 'Understanding Your Requirements',
    detail: 'Listening to how you want to use your garden—whether for dining, family space, privacy, or easier access.',
  },
  {
    num: '02',
    title: 'Considering the Existing Layout',
    detail: 'Reviewing ground levels, drainage paths, boundaries, and existing features before proposing work.',
  },
  {
    num: '03',
    title: 'Selecting Appropriate Materials',
    detail: 'Discussing practical paving, fencing, decking, turf, and planting options that suit your property.',
  },
  {
    num: '04',
    title: 'Preparing the Outdoor Space',
    detail: 'Clearing, levelling, and preparing solid foundations so finished surfaces stay stable and neat.',
  },
  {
    num: '05',
    title: 'Carrying Out the Agreed Installation',
    detail: 'Working methodically across every stage with regular updates from quotation through site work.',
  },
  {
    num: '06',
    title: 'Completing the Finishing Details',
    detail: 'Checking edges, jointing, step transitions, and site cleanliness prior to final handover.',
  },
] as const;

interface IntroSectionProps {
  onRequestQuote: () => void;
}

export function IntroSection({onRequestQuote}: IntroSectionProps) {
  return (
    <section
      aria-labelledby="intro-heading"
      className="cv-auto bg-[#F7F6F2] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-stretch">
          {/* Editorial Copy & Structured Approach */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <RevealSection>
              <p className="text-[13px] font-medium text-[#1F4A37]">
                What LDN Does
              </p>
              <h2
                id="intro-heading"
                className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.85rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#181C1A]"
              >
                Landscaping That Works as Beautifully as It Looks.
              </h2>
              <p className="mt-5 text-[16px] leading-[1.7] text-[#464F4A]">
                Every outdoor space has different requirements. Whether you’re
                improving an existing garden or planning a larger
                transformation, LDN Landscaping &amp; Construction provides
                practical landscaping solutions designed around your property
                and project.
              </p>
            </RevealSection>

            <StaggerGroup className="mt-9 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 border-t border-[#181C1A]/10 pt-8">
              {APPROACH_STEPS.map((item) => (
                <StaggerItem key={item.num}>
                  <div className="flex items-start gap-3.5">
                    <span className="font-display text-[13px] font-bold text-[#9C7C4E] tabular-nums pt-0.5">
                      {item.num}
                    </span>
                    <div>
                      <h3 className="font-display text-[15px] font-bold text-[#181C1A]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[13.5px] leading-[1.55] text-[#525B55]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <RevealSection delay={0.12} className="mt-9">
              <button
                type="button"
                onClick={onRequestQuote}
                className="group inline-flex min-h-[46px] items-center gap-2 text-[14.5px] font-semibold text-[#1F4A37] transition-colors hover:text-[#131715] cursor-pointer"
              >
                <span>Share your garden plans for a practical quotation</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </RevealSection>
          </div>

          {/* Asymmetrical Editorial Architectural Visual */}
          <RevealSection delay={0.08} className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[320px] sm:min-h-[420px] lg:min-h-full border border-[#181C1A]/10 bg-[#ECEAE3]">
              <ParallaxMedia offset={18} className="h-full w-full">
                <ResilientImage
                  src={LDN_IMAGES.intro}
                  alt="Natural sandstone paving and granite cobble edging stepping up onto a timber deck terrace framed by structured garden planting"
                  loading="lazy"
                  width={1200}
                  height={900}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="h-full w-full scale-[1.03] object-cover"
                />
              </ParallaxMedia>
            </div>
            <p className="mt-2.5 text-[12px] text-[#636C66]">
              Illustrative architectural transition between paving, steps, decking and planting.
            </p>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
