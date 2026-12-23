import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { apiClient } from "../api/client";
import { buildLocalizedPath } from "../i18n";

gsap.registerPlugin(ScrollTrigger);

export default function About({ pageData: initialPageData, onOpenQuote }) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const sectionRef = useRef(null);
  const mainPhotoRef = useRef(null);
  const insetPhotoRef = useRef(null);
  const copyRef = useRef(null);
  const listRef = useRef(null);
  const [pageData, setPageData] = useState(initialPageData);

  useEffect(() => {
    if (initialPageData) {
      setPageData(initialPageData);
    } else {
      let isMounted = true;
      apiClient.getPage("home").then((data) => {
        if (data && isMounted) setPageData(data);
      });
      return () => {
        isMounted = false;
      };
    }
  }, [initialPageData]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Dual-layer photo parallax
      if (mainPhotoRef.current && insetPhotoRef.current) {
        gsap.to(mainPhotoRef.current, {
          y: 28,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        });

        gsap.to(insetPhotoRef.current, {
          y: -22,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5,
          },
        });
      }

      // Copy reveal
      if (copyRef.current) {
        gsap.fromTo(
          copyRef.current,
          { opacity: 0, x: 30 },
          {
            opacity: 1,
            x: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: copyRef.current,
              start: "top 82%",
            },
          },
        );
      }

      // Right pill list staggered reveal
      if (listRef.current) {
        gsap.fromTo(
          listRef.current.children,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: listRef.current,
              start: "top 85%",
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const aboutSection = pageData?.sections?.about_preview;

  const kicker = aboutSection?.kicker || t("about.kicker");
  const heading = aboutSection?.heading || t("about.heading");
  const description =
    aboutSection?.description ??
    "Griffin is a trusted brokership and service partner specializing in trading estates, certified building inspections, and reliable transport & logistics. We combine market expertise, thorough technical assessments, and dependable execution to deliver lasting value.";

  const mainImage =
    aboutSection?.main_image ||
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85";
  const insetImage =
    aboutSection?.inset_image ||
    "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=85";

  const badge1 = aboutSection?.badge_1 ?? "Quality First";
  const badge2 = aboutSection?.badge_2 ?? "Expert Team";
  const badge3 = aboutSection?.badge_3 ?? "Sustainable";
  const badge4 = aboutSection?.badge_4 ?? "On-Time Delivery";

  const ctaText = aboutSection?.cta_text || t("about.learnMore");
  const ctaLink = aboutSection?.cta_link ?? "#quote";

  const stat1Val = aboutSection?.stat_1_val ?? "10+";
  const stat1Label = aboutSection?.stat_1_label ?? "Years of Experience";
  const stat2Val = aboutSection?.stat_2_val ?? "150+";
  const stat2Label = aboutSection?.stat_2_label ?? "Projects Completed";
  const stat3Val = aboutSection?.stat_3_val ?? "500+";
  const stat3Label = aboutSection?.stat_3_label ?? "Happy Clients";

  const handleCtaClick = () => {
    if (ctaLink === "#quote" || ctaLink === "#contact") {
      if (onOpenQuote) onOpenQuote();
    } else if (ctaLink?.startsWith("/")) {
      navigate(buildLocalizedPath(ctaLink, i18n.language));
      window.scrollTo(0, 0);
    } else if (ctaLink) {
      window.location.href = ctaLink;
    } else if (onOpenQuote) {
      onOpenQuote();
    }
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      className="bg-[#eaf0f2] text-[#142b45] py-16 sm:py-20 relative overflow-hidden"
    >
      {/* Subtle radial ambient reflection */}
      <div
        className="absolute -right-12 top-0 w-96 h-full pointer-events-none opacity-50"
        style={{
          background:
            "radial-gradient(ellipse, rgba(255,255,255,.7), transparent 65%)",
        }}
        aria-hidden="true"
      />

      {/* Golden Skyline Crescent Watermark behind stats */}
    <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-[380px] sm:w-[480px] lg:w-[540px] pointer-events-none select-none opacity-[0.06] mix-blend-multiply z-0">
        <img
          src="/golden-skyline-crescent.png"
          alt=""
          className="w-full h-full object-contain object-center"
          loading="lazy"
        />
      </div>

      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-center">
          {/* Column 1: Photos (.about-photos) - 4 cols */}
          <div className="lg:col-span-4 xl:col-span-4 relative h-[275px]">
            {/* Main Photo with polygonal clip-path */}
            <div
              ref={mainPhotoRef}
              className="absolute left-0 top-0 w-[78%] h-full overflow-hidden border-2 border-white shadow-md will-change-transform"
              style={{
                clipPath: "polygon(17% 0, 100% 0, 84% 100%, 0 100%)",
              }}
            >
              <img
                src={mainImage}
                alt={heading || "Contemporary commercial construction"}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
            </div>

            {/* Small Overlapping Inset Photo */}
            <div
              ref={insetPhotoRef}
              className="absolute right-0 bottom-0 w-[47%] h-[54%] overflow-hidden border-[5px] border-[#142b45] shadow-xl z-10 will-change-transform"
              style={{
                clipPath: "polygon(17% 0, 100% 0, 83% 100%, 0 100%)",
              }}
            >
              <img
                src={insetImage}
                alt="Architect reviewing construction plans"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
            </div>
          </div>

          {/* Column 2: Story & Copy (.about-copy) - 5 cols */}
          <div ref={copyRef} className="lg:col-span-5 xl:col-span-5 space-y-3">
            {/* Kicker */}
            {kicker ? (
              <div className="flex items-center gap-2 text-[9px] tracking-[0.28em] font-extrabold uppercase text-[#a9660d]">
                <span>{kicker}</span>
                <span className="w-12 h-[1px] bg-[#d88918]" />
              </div>
            ) : null}

            {/* Headline */}
            <h2 className="font-serif font-bold text-[28px] sm:text-[34px] lg:text-[38px] leading-[1.08] tracking-[-0.03em] text-[#142b45] my-2.5 whitespace-pre-line">
              {heading && heading.endsWith("Trust") ? (
                <>
                  {heading.slice(0, -"Trust".length)}
                  <span className="text-[#e08b1b]">Trust</span>
                </>
              ) : (
                heading
              )}
            </h2>

            {/* Paragraph */}
            {description ? (
              <p className="text-[11px] leading-[1.8] text-[#52677b] max-w-[440px] m-0 font-normal whitespace-pre-line">
                {description}
              </p>
            ) : null}

            {/* 4 Feature Points */}
            <div className="flex items-center gap-3.5 sm:gap-4 my-4 flex-wrap text-[9px] font-semibold text-[#29445e]">
              {badge1 ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[#bd7412] text-[10px]">✦</span>
                  <span>{badge1}</span>
                </div>
              ) : null}
              {badge2 ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[#bd7412] text-[10px]">♧</span>
                  <span>{badge2}</span>
                </div>
              ) : null}
              {badge3 ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[#bd7412] text-[10px]">◈</span>
                  <span>{badge3}</span>
                </div>
              ) : null}
              {badge4 ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[#bd7412] text-[10px]">⬡</span>
                  <span>{badge4}</span>
                </div>
              ) : null}
            </div>

            {/* Button */}
            {ctaText ? (
              <div className="pt-1">
                <button
                  onClick={handleCtaClick}
                  type="button"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[5px] bg-[#f2ae38] hover:bg-[#ffc15a] text-[#182b40] font-extrabold text-xs shadow-sm hover:shadow-md transition-all cursor-pointer"
                >
                  <span>{ctaText}</span>
                  <span className="text-sm font-bold">→</span>
                </button>
              </div>
            ) : null}
          </div>

          {/* Column 3: Stats (.about-stats) - 3 cols */}
          <div
            ref={listRef}
            className="lg:col-span-3 xl:col-span-3 lg:border-l border-[rgba(20,43,69,0.2)] lg:pl-6 space-y-4 sm:space-y-5"
          >
            {/* Stat 1 */}
            <div className="flex items-center gap-3">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="w-7 h-7 text-[#bd7412] shrink-0"
              >
                <path d="M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5z" />
                <path d="m8 12 3 3 5-6" />
              </svg>
              <div>
                <strong className="block font-serif font-bold text-2xl text-[#bd7412] leading-none">
                  {stat1Val}
                </strong>
                <span className="text-[9px] text-[#52677b] mt-0.5 block font-medium">
                  {stat1Label}
                </span>
              </div>
            </div>

            {/* Stat 2 */}
            <div className="flex items-center gap-3">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="w-7 h-7 text-[#bd7412] shrink-0"
              >
                <circle cx="9" cy="8" r="4" />
                <path d="M2 21v-2a7 7 0 0 1 14 0v2M17 4a4 4 0 0 1 0 8m2 3a6 6 0 0 1 3 5v1" />
              </svg>
              <div>
                <strong className="block font-serif font-bold text-2xl text-[#bd7412] leading-none">
                  {stat2Val}
                </strong>
                <span className="text-[9px] text-[#52677b] mt-0.5 block font-medium">
                  {stat2Label}
                </span>
              </div>
            </div>

            {/* Stat 3 */}
            <div className="flex items-center gap-3">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="w-7 h-7 text-[#bd7412] shrink-0"
              >
                <path d="M3 21V8l9-5 9 5v13M8 21v-8h8v8" />
              </svg>
              <div>
                <strong className="block font-serif font-bold text-2xl text-[#bd7412] leading-none">
                  {stat3Val}
                </strong>
                <span className="text-[9px] text-[#52677b] mt-0.5 block font-medium">
                  {stat3Label}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
