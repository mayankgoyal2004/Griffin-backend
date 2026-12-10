import React, { useRef, useEffect } from 'react';
import { Mail, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { companyInfo } from '../data/websiteData';
import { apiClient } from '../api/client';
import { buildLocalizedPath } from '../i18n';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function ContactBanner({ pageData }) {
  const { t, i18n } = useTranslation();
  const bannerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(bannerRef.current, {
        backgroundPosition: '50% 75%',
        ease: 'none',
        scrollTrigger: {
          trigger: bannerRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, bannerRef);

    return () => ctx.revert();
  }, []);

  const bannerData = pageData?.sections?.cta_banner;

  const heading = bannerData?.heading || t('contactBanner.heading');
  const subtitle = bannerData?.subtitle || t('contactBanner.subtitle');
  const buttonText = bannerData?.button_text || `${t('contactBanner.cta')} →`;
  const buttonLink = bannerData?.button_link ?? "/contact";
  const bgImage =
    bannerData?.background_image ||
    "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1800&q=85";

  const cachedSettings = apiClient.getCachedSettings();
  const phoneDisplay = cachedSettings?.phone_display || cachedSettings?.phone || companyInfo.phone;

  const handleContactClick = () => {
    if (buttonLink?.startsWith('/')) {
      navigate(buildLocalizedPath(buttonLink, i18n.language));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (buttonLink) {
      window.location.href = buttonLink;
    } else {
      navigate(buildLocalizedPath('/contact', i18n.language));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={bannerRef}
      className="relative py-12 sm:py-14 text-white overflow-hidden bg-[#122b43]"
      style={{
        backgroundImage: `linear-gradient(90deg, rgba(8, 24, 43, 0.94) 0%, rgba(18, 43, 67, 0.72) 50%, rgba(8, 24, 43, 0.92) 100%), url('${bgImage}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 30%',
      }}
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left Text */}
          <div>
            {heading ? (
              <h2 className="font-serif font-bold text-3xl sm:text-4xl tracking-tight leading-tight mb-2 whitespace-pre-line">
                {heading}
              </h2>
            ) : null}
            {subtitle ? (
              <p className="text-xs sm:text-sm text-[#d6dce5] max-w-xl whitespace-pre-line">
                {subtitle}
              </p>
            ) : null}
          </div>

          {/* Right Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {buttonText ? (
              <button
                onClick={handleContactClick}
                type="button"
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold text-[#142338] bg-[#ea8b0d] hover:bg-[#ffb03a] shadow-lg hover:shadow-orange-500/25 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-[#142338] transition-transform group-hover:scale-110" />
                <span>{buttonText}</span>
              </button>
            ) : null}

            {phoneDisplay ? (
              <a
                href={`tel:${phoneDisplay.replace(/[^0-9+]/g, '')}`}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold text-[#142338] bg-[#ea8b0d] hover:bg-[#ffb03a] shadow-lg hover:shadow-orange-500/25 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 text-[#142338] transition-transform group-hover:scale-110" />
                <span>{phoneDisplay}</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
