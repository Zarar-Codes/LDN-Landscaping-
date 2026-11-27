import {ArrowUpRight, Star} from 'lucide-react';
import {LDN_BUSINESS, VERIFIED_FEEDBACK_THEMES} from '../data/ldnData';
import {RevealSection, StaggerGroup, StaggerItem} from './MotionPrimitives';

export function TrustReviewsSection() {
  return (
    <section
      id="reviews"
      aria-labelledby="trust-reviews-heading"
      className="scroll-mt-20 border-b border-[#181C1A]/10 bg-[#ECEAE3]"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Prominent Google Rating Trust Anchor */}
          <RevealSection className="lg:col-span-5">
            <p className="text-[13px] font-medium text-[#525B55]">
              Customer Feedback &amp; Reputation
            </p>
            <h2
              id="trust-reviews-heading"
              className="mt-3 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#181C1A]"
            >
              Trusted by Customers. Recommended Through Experience.
            </h2>

            {/* High-Contrast Architectural Google Rating Panel */}
            <div className="mt-8 border border-[#181C1A]/12 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#181C1A]/8 pb-5">
                <div className="flex items-center gap-3">
                  {/* Clean Google 'G' mark */}
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#181C1A]/10 bg-[#F7F6F2]"
                    aria-hidden="true"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M21.805 12.23c0-.68-.06-1.36-.185-2.02H12v3.83h5.505a4.71 4.71 0 0 1-2.04 3.09v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.46Z"
                        fill="#4285F4"
                      />
                      <path
                        d="M12 22c2.76 0 5.08-.91 6.77-2.47l-3.3-2.56c-.915.615-2.09.98-3.47.98-2.665 0-4.925-1.8-5.735-4.22H2.855v2.64A10.22 10.22 0 0 0 12 22Z"
                        fill="#34A853"
                      />
                      <path
                        d="M6.265 13.73a6.13 6.13 0 0 1 0-3.46V7.63h-3.41a10.23 10.23 0 0 0 0 8.74l3.41-2.64Z"
                        fill="#FBBC05"
                      />
                      <path
                        d="M12 6.05c1.5 0 2.85.515 3.91 1.53l2.935-2.935C17.075 2.99 14.755 2 12 2a10.22 10.22 0 0 0-9.145 5.63l3.41 2.64C7.075 7.85 9.335 6.05 12 6.05Z"
                        fill="#EA4335"
                      />
                    </svg>
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#181C1A]">
                      Google Business Profile
                    </p>
                    <p className="text-[12.5px] text-[#525B55]">
                      LDN Landscaping &amp; Construction
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1" aria-label="4.9 out of 5 stars">
                  {Array.from({length: 5}).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-[#C9962B] text-[#C9962B]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-baseline gap-4">
                <span className="font-display text-5xl sm:text-[56px] font-extrabold leading-none tracking-[-0.03em] text-[#181C1A] tabular-nums">
                  {LDN_BUSINESS.listedGoogleRating}
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-[#181C1A] tabular-nums">
                    out of 5 · {LDN_BUSINESS.listedGoogleReviewCount} reviews
                  </p>
                  <p className="mt-1 text-[12.5px] leading-snug text-[#525B55]">
                    Figure shown on ldnlandscaping.co.uk. View the live Google
                    profile below for the latest verified review count.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={LDN_BUSINESS.googleReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#181C1A] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1F4A37]"
                >
                  <span>Read Google Reviews</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="#customer-feedback"
                  className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#181C1A]/15 px-4 py-2.5 text-[13.5px] font-medium text-[#181C1A] transition-colors hover:border-[#181C1A]/35 hover:bg-[#F7F6F2]"
                >
                  <span>Explore Project Feedback</span>
                </a>
              </div>
            </div>
          </RevealSection>

          {/* Verified Feedback Themes Summary */}
          <div className="lg:col-span-7">
            <RevealSection delay={0.06}>
              <p className="text-[14px] leading-relaxed text-[#464F4A]">
                Across Google and MyBuilder reviews, customers consistently point
                to practical communication from initial quotation to final
                handover, tidy working standards, and well-finished gardens.
              </p>
            </RevealSection>

            <StaggerGroup className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {VERIFIED_FEEDBACK_THEMES.map((theme) => (
                <StaggerItem key={theme.id}>
                  <article className="flex h-full flex-col justify-between border border-[#181C1A]/10 bg-[#F7F6F2] p-6 transition-colors duration-200 hover:border-[#1F4A37]/35">
                    <div>
                      <p className="text-[12.5px] font-medium text-[#1F4A37]">
                        {theme.category} · {theme.projectFocus}
                      </p>
                      <h3 className="mt-2.5 font-display text-[17px] font-bold leading-snug text-[#181C1A]">
                        {theme.title}
                      </h3>
                      <p className="mt-2.5 text-[14px] leading-[1.6] text-[#4D5550]">
                        {theme.summary}
                      </p>
                    </div>
                    <p className="mt-5 border-t border-[#181C1A]/8 pt-3.5 text-[12px] text-[#636C66]">
                      {theme.sourceLabel}
                    </p>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
