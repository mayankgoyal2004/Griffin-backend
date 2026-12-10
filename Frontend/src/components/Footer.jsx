import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Phone,
  Mail,
  MapPin,
  ArrowUp,
  ArrowRight,
} from 'lucide-react';
import { companyInfo } from '../data/websiteData';
import { apiClient } from '../api/client';
import { buildLocalizedPath, stripLangPrefix } from '../i18n';

export default function Footer({ showProjects: initialShowProjects }) {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'en';
  const cachedSettings = apiClient.getCachedSettings();
  const [siteSettings, setSiteSettings] = useState(cachedSettings);
  const [canShowProjects, setCanShowProjects] = useState(() => {
    if (initialShowProjects !== undefined) return initialShowProjects;
    if (cachedSettings) {
      return Boolean(cachedSettings.show_projects ?? cachedSettings.showProjects ?? false);
    }
    return false;
  });
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [footerInfo, setFooterInfo] = useState({
    address: cachedSettings?.address || companyInfo.address,
    phone: cachedSettings?.phone_display || cachedSettings?.phone || companyInfo.phone,
    email: cachedSettings?.email || companyInfo.email,
  });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialShowProjects !== undefined) {
      setCanShowProjects(initialShowProjects);
    }
  }, [initialShowProjects]);

  const [footerServices, setFooterServices] = useState([]);

  useEffect(() => {
    let isMounted = true;
    apiClient.getSettings().then((settings) => {
      if (settings && isMounted) {
        setSiteSettings(settings);
        setFooterInfo({
          address: settings.address || companyInfo.address,
          phone: settings.phone_display || settings.phone || companyInfo.phone,
          email: settings.email || companyInfo.email,
        });
        const visible = Boolean(settings.show_projects ?? settings.showProjects ?? false);
        setCanShowProjects(visible);
      }
    });
    apiClient.getServices().then((data) => {
      const items = Array.isArray(data) ? data : data?.items;
      if (isMounted && Array.isArray(items) && items.length > 0) {
        setFooterServices(items.filter((s) => s.published !== false).slice(0, 4));
      }
    }).catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [currentLang]);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 350);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 0.85 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLink = (e, path, hash) => {
    e.preventDefault();
    const localizedPath = buildLocalizedPath(path, currentLang);
    const cleanCurrent = stripLangPrefix(location.pathname);

    const isCurrentPage =
      (path === cleanCurrent && !hash) ||
      (path === '/' && cleanCurrent === '/' && (!hash || hash === '#home'));

    // 1. If clicking the current page: smoothly glide all the way from bottom to top
    if (isCurrentPage) {
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { duration: 0.85 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    // 2. If navigating to a different page or section from the bottom
    const isScrolledDown = window.scrollY > 150;

    if (isScrolledDown) {
      let navigated = false;
      const doNavigate = () => {
        if (navigated) return;
        navigated = true;
        navigate(localizedPath + (hash || ''));

        if (hash && hash !== '#home') {
          setTimeout(() => {
            const el = document.getElementById(hash.replace('#', ''));
            if (el) {
              if (window.__lenis) {
                window.__lenis.scrollTo(el, { offset: -70, duration: 0.85 });
              } else {
                el.scrollIntoView({ behavior: 'smooth' });
              }
            }
          }, 120);
        } else {
          if (window.__lenis) {
            window.__lenis.scrollTo(0, { immediate: true });
          }
          window.scrollTo(0, 0);
        }
      };

      // Smoothly scroll from bottom to top before completing page redirect
      if (window.__lenis) {
        window.__lenis.scrollTo(0, {
          duration: 0.8,
          onComplete: doNavigate,
        });
        setTimeout(doNavigate, 850);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(doNavigate, 750);
      }
      return;
    }

    // 3. Already at the top of the page: navigate directly
    if (path !== location.pathname) {
      navigate(path + (hash || ''));
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true });
      }
      window.scrollTo(0, 0);
      return;
    }

    // 4. Same page anchor scroll
    if (hash && hash !== '#home') {
      const el = document.getElementById(hash.replace('#', ''));
      if (el) {
        if (window.__lenis) {
          window.__lenis.scrollTo(el, { offset: -70, duration: 0.85 });
        } else {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    } else {
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { duration: 0.85 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="bg-[#142b45] text-[#eaf0f4] pt-12 pb-6 relative">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        {/* 4 Column Footer Grid matching reference screenshot */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10">
          {/* Brand Info */}
          <div className="lg:col-span-4 pr-4">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/', '#home')}
              className="inline-block mb-3 group cursor-pointer"
            >
              <img
                src={siteSettings?.footer_logo || siteSettings?.footerLogo || siteSettings?.logo || "/logo-light.png"}
                alt={siteSettings?.company_name || siteSettings?.companyName || "Griffin Construction"}
                className="h-13 sm:h-14 w-auto object-contain transition-transform group-hover:scale-105"
              />
            </a>
            <p className="text-xs text-[#aeb9c6] leading-relaxed max-w-[300px] mb-4">
              {siteSettings?.footer_description || siteSettings?.footerDescription || siteSettings?.company_description || siteSettings?.companyDescription || "A trusted construction and real estate company delivering quality, innovation and lasting value."}
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {(siteSettings?.linkedin || siteSettings?.social?.linkedin) && (
                <a
                  href={siteSettings.linkedin || siteSettings.social?.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-[#f2ae38] text-white/70 hover:text-[#06111e] flex items-center justify-center transition-all duration-200"
                  aria-label="LinkedIn"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                  </svg>
                </a>
              )}
              {(siteSettings?.instagram || siteSettings?.social?.instagram) && (
                <a
                  href={siteSettings.instagram || siteSettings.social?.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-[#f2ae38] text-white/70 hover:text-[#06111e] flex items-center justify-center transition-all duration-200"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
              )}
              {(siteSettings?.youtube || siteSettings?.social?.youtube) && (
                <a
                  href={siteSettings.youtube || siteSettings.social?.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-[#f2ae38] text-white/70 hover:text-[#06111e] flex items-center justify-center transition-all duration-200"
                  aria-label="YouTube"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
              )}
              {(siteSettings?.twitter || siteSettings?.social?.twitter) && (
                <a
                  href={siteSettings.twitter || siteSettings.social?.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-[#f2ae38] text-white/70 hover:text-[#06111e] flex items-center justify-center transition-all duration-200 font-bold text-xs"
                  aria-label="X (Twitter)"
                >
                  𝕏
                </a>
              )}
              {(siteSettings?.facebook || siteSettings?.social?.facebook) && (
                <a
                  href={siteSettings.facebook || siteSettings.social?.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-[#f2ae38] text-white/70 hover:text-[#06111e] flex items-center justify-center transition-all duration-200"
                  aria-label="Facebook"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/>
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 sm:col-span-1">
            <h4 className="text-[11px] font-bold text-[#f2ae38] uppercase tracking-[0.16em] mb-4">
              {t('footer.quickLinks')}
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: t('nav.home'), path: '/', hash: '#home', isActive: stripLangPrefix(location.pathname) === '/' && (!location.hash || location.hash === '#home') },
                { label: t('nav.about'), path: '/about', hash: '', isActive: stripLangPrefix(location.pathname) === '/about' },
                { label: t('nav.services'), path: '/services', hash: '', isActive: stripLangPrefix(location.pathname).startsWith('/services') },
                ...(canShowProjects ? [{ label: t('nav.projects'), path: '/projects', hash: '', isActive: stripLangPrefix(location.pathname) === '/projects' }] : []),
                { label: t('nav.team'), path: '/team', hash: '', isActive: stripLangPrefix(location.pathname) === '/team' },
                { label: t('nav.blog'), path: '/blog', hash: '', isActive: stripLangPrefix(location.pathname) === '/blog' },
                { label: t('nav.contact'), path: '/contact', hash: '', isActive: stripLangPrefix(location.pathname) === '/contact' },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.path + (item.hash || '')}
                    onClick={(e) => handleLink(e, item.path, item.hash)}
                    className={`transition-colors cursor-pointer ${
                      item.isActive
                        ? 'text-[#f2ae38] font-semibold'
                        : 'text-[#c1cfdb] hover:text-[#f2ae38]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Services */}
          <div className="lg:col-span-3 sm:col-span-1">
            <h4 className="text-[11px] font-bold text-[#f2ae38] uppercase tracking-[0.16em] mb-4">
              {t('footer.ourServices')}
            </h4>
            <ul className="space-y-2.5 text-xs">
              {(footerServices.length > 0
                ? footerServices.map((s) => ({
                    label: s.title,
                    path: `/services/${s.slug}`,
                    isActive: location.pathname.includes(s.slug),
                  }))
                : [
                    { label: 'Real Estate Development', path: '/services/real-estate-development', isActive: location.pathname.includes('real-estate') },
                    { label: 'Transport & Logistics', path: '/services/transport-and-logistics', isActive: location.pathname.includes('transport') },
                    { label: 'Architectural Planning & Design', path: '/services/architectural-planning-and-design', isActive: location.pathname.includes('architectural') },
                    { label: 'Infrastructure & Civil Works', path: '/services/infrastructure-and-civil-works', isActive: location.pathname.includes('infrastructure') },
                  ]
              ).map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => handleLink(e, item.path, '')}
                    className={`flex items-center gap-2 transition-colors cursor-pointer group ${
                      item.isActive
                        ? 'text-[#f2ae38] font-semibold'
                        : 'text-[#c1cfdb] hover:text-[#f2ae38]'
                    }`}
                  >
                    <ArrowRight className="w-3 h-3 text-[#f2ae38] transition-transform group-hover:translate-x-1" />
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us */}
          <div className="lg:col-span-3 sm:col-span-1">
            <h4 className="text-[11px] font-bold text-[#f2ae38] uppercase tracking-[0.16em] mb-4">
              {t('footer.contactUs')}
            </h4>
            <ul className="space-y-3 text-xs text-[#c1cfdb]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#f2ae38] shrink-0 mt-0.5" />
                <span>{footerInfo.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#f2ae38] shrink-0" />
                <a href={`tel:${footerInfo.phone.replace(/[^0-9+]/g, '')}`} className="hover:text-white transition-colors">
                  {footerInfo.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#f2ae38] shrink-0" />
                <a href={`mailto:${footerInfo.email}`} className="hover:text-white transition-colors">
                  {footerInfo.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Sub-bar */}
        <div className="pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#a9bbc9]">
          <div>
            {siteSettings?.copyright_text
              ? siteSettings.copyright_text.replace('{year}', new Date().getFullYear())
              : t('footer.copyright', { year: new Date().getFullYear() })}
          </div>
          <div className="flex items-center gap-2">
            <a
              href={siteSettings?.privacy_link || siteSettings?.privacyLink || "/privacy-policy"}
              onClick={(e) => handleLink(e, siteSettings?.privacy_link || siteSettings?.privacyLink || '/privacy-policy', '')}
              className={`transition-colors cursor-pointer ${
                stripLangPrefix(location.pathname) === '/privacy-policy' ? 'text-[#f2ae38] font-semibold' : 'hover:text-white'
              }`}
            >
              {t('footer.privacyPolicy')}
            </a>
            <span>|</span>
            <a
              href={siteSettings?.terms_link || siteSettings?.termsLink || "/terms-and-conditions"}
              onClick={(e) => handleLink(e, siteSettings?.terms_link || siteSettings?.termsLink || '/terms-and-conditions', '')}
              className={`transition-colors cursor-pointer ${
                stripLangPrefix(location.pathname) === '/terms-and-conditions' || stripLangPrefix(location.pathname) === '/terms'
                  ? 'text-[#f2ae38] font-semibold'
                  : 'hover:text-white'
              }`}
            >
              {t('footer.termsConditions')}
            </a>
          </div>
        </div>
      </div>

      {/* Floating Gold Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          type="button"
          className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-[#f2ae38] hover:bg-[#f8bd59] text-[#142b45] shadow-2xl flex items-center justify-center transition-all hover:-translate-y-1 cursor-pointer focus:outline-none"
          aria-label="Back to Top"
        >
          <ArrowUp className="w-5 h-5 stroke-[2.5]" />
        </button>
      )}
    </footer>
  );
}
