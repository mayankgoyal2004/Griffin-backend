import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { apiClient } from './api/client';
import { extractLangFromPath, LANG_STORAGE_KEY } from './i18n';

import ScrollProgress from './components/ScrollProgress';
import Header from './components/Header';
import Hero from './components/Hero';
import Services from './components/Services';
import About from './components/About';
import Projects from './components/Projects';
import Team from './components/Team';
import Advantage from './components/Advantage';
import ContactBanner from './components/ContactBanner';
import Contact from './components/Contact';
import Blog from './components/Blog';
import AboutPage from './components/AboutPage';
import TeamPage from './components/TeamPage';
import ProjectsPage from './components/ProjectsPage';
import ServicesPage from './components/ServicesPage';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsAndConditions from './components/TermsAndConditions';
import Footer from './components/Footer';

import QuoteModal from './components/QuoteModal';
import ProjectDetailModal from './components/ProjectDetailModal';
import ServiceDetailModal from './components/ServiceDetailModal';

gsap.registerPlugin(ScrollTrigger);

function HomePage({ handleOpenQuote, setSelectedService, setSelectedProject, showProjects = true }) {
  const [pageData, setPageData] = useState(null);
  const { i18n } = useTranslation();

  useEffect(() => {
    let isMounted = true;
    apiClient.getPage('home').then((data) => {
      if (data && isMounted) setPageData(data);
    });
    return () => {
      isMounted = false;
    };
  }, [i18n.language]);

  return (
    <>
      <Hero pageData={pageData} onOpenQuote={handleOpenQuote} />
      <Services pageData={pageData} onSelectService={(srv) => setSelectedService(srv)} />
      <About pageData={pageData} onOpenQuote={handleOpenQuote} />
      {showProjects && <Projects pageData={pageData} onSelectProject={(prj) => setSelectedProject(prj)} />}
      <Team pageData={pageData} onOpenQuote={handleOpenQuote} />
      <Advantage pageData={pageData} />
      <ContactBanner pageData={pageData} />
    </>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { i18n } = useTranslation();

  // Sync URL language prefix (/pl/..., /szl/..., /en/...) with i18next
  useEffect(() => {
    const pathLang = extractLangFromPath(location.pathname);
    if (pathLang && pathLang !== i18n.language) {
      i18n.changeLanguage(pathLang);
      document.documentElement.lang = pathLang;
      try {
        localStorage.setItem(LANG_STORAGE_KEY, pathLang);
      } catch (_) {}
    }
  }, [location.pathname, i18n]);

  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteInitialData, setQuoteInitialData] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedService, setSelectedService] = useState(null);

  const cachedSettings = apiClient.getCachedSettings();
  const [showProjects, setShowProjects] = useState(() => {
    if (cachedSettings) {
      return Boolean(cachedSettings.show_projects ?? cachedSettings.showProjects ?? false);
    }
    return false; // Safe initial state to prevent flash of content
  });
  const [settingsLoading, setSettingsLoading] = useState(() => !cachedSettings);

  useEffect(() => {
    let isMounted = true;
    apiClient
      .getSettings()
      .then((settings) => {
        if (!isMounted || !settings) return;
        const visible = Boolean(settings.show_projects ?? settings.showProjects ?? false);
        setShowProjects(visible);
        if (settings.favicon) {
          let link = document.querySelector("link[rel~='icon']");
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.head.appendChild(link);
          }
          link.href = settings.favicon;
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setSettingsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [i18n.language]);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
      prevent: (node) => {
        return (
          node?.hasAttribute?.('data-lenis-prevent') ||
          Boolean(node?.closest?.('[data-lenis-prevent]')) ||
          Boolean(node?.closest?.('[role="dialog"]'))
        );
      },
    });

    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const updateTicker = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      delete window.__lenis;
      lenis.destroy();
      gsap.ticker.remove(updateTicker);
    };
  }, []);

  // Lock background scroll when any global modal is open
  useEffect(() => {
    const isModalOpen = quoteModalOpen || Boolean(selectedProject) || Boolean(selectedService);
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [quoteModalOpen, selectedProject, selectedService]);

  // Handle hash-based redirect e.g. #contact -> /contact
  useEffect(() => {
    if (window.location.hash === '#contact' || window.location.hash === '#/contact') {
      navigate('/contact');
      window.scrollTo(0, 0);
    }
  }, [location.pathname, navigate]);

  // Scroll to top when switching pages
  useEffect(() => {
    if (
      location.pathname === '/contact' ||
      location.pathname === '/blog' ||
      location.pathname === '/about' ||
      location.pathname === '/team' ||
      location.pathname === '/projects' ||
      location.pathname.startsWith('/services') ||
      location.pathname === '/privacy-policy' ||
      location.pathname.startsWith('/terms')
    ) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  const handleOpenQuote = () => {
    setQuoteInitialData(null);
    setQuoteModalOpen(true);
  };

  const handleConsultForSimilar = (project) => {
    setQuoteInitialData({
      projectType: project.category,
      message: `Inquiring about building a project similar to ${project.title} (${project.location}).`,
    });
    setQuoteModalOpen(true);
  };

  const handleConsultForService = (service) => {
    setQuoteInitialData({
      projectType: 'residential',
      message: `Inquiring regarding ${service.title} scope and site feasibility.`,
    });
    setQuoteModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] text-[#111d2c] flex flex-col selection:bg-[#ea8b0d] selection:text-white">
      {/* Scroll Progress Bar */}
      <ScrollProgress />

      {/* Main Header */}
      <Header onOpenQuote={handleOpenQuote} />

      {/* Main Pages: Home and Dedicated Pages (Localized for EN, PL, SZL) */}
      <main className="flex-1">
        <Routes>
          {['', '/en', '/pl', '/szl'].flatMap((prefix) => [
            <Route
              key={`${prefix || 'root'}-home`}
              path={prefix || '/'}
              element={
                <HomePage
                  handleOpenQuote={handleOpenQuote}
                  setSelectedService={setSelectedService}
                  setSelectedProject={setSelectedProject}
                  showProjects={showProjects}
                />
              }
            />,
            <Route key={`${prefix}-about`} path={`${prefix}/about`} element={<AboutPage onOpenQuote={handleOpenQuote} />} />,
            <Route key={`${prefix}-services`} path={`${prefix}/services`} element={<ServicesPage onOpenQuote={handleOpenQuote} />} />,
            <Route key={`${prefix}-services-slug`} path={`${prefix}/services/:slug`} element={<ServicesPage onOpenQuote={handleOpenQuote} />} />,
            <Route
              key={`${prefix}-projects`}
              path={`${prefix}/projects`}
              element={
                settingsLoading ? (
                  <div className="min-h-screen bg-[#071322] flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-[#d88918] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : showProjects ? (
                  <ProjectsPage onSelectProject={handleConsultForSimilar} onOpenQuote={handleOpenQuote} />
                ) : (
                  <Navigate to={prefix || '/'} replace />
                )
              }
            />,
            <Route key={`${prefix}-team`} path={`${prefix}/team`} element={<TeamPage onOpenQuote={handleOpenQuote} />} />,
            <Route key={`${prefix}-contact`} path={`${prefix}/contact`} element={<Contact />} />,
            <Route key={`${prefix}-blog`} path={`${prefix}/blog`} element={<Blog />} />,
            <Route key={`${prefix}-privacy`} path={`${prefix}/privacy-policy`} element={<PrivacyPolicy />} />,
            <Route key={`${prefix}-terms-cond`} path={`${prefix}/terms-and-conditions`} element={<TermsAndConditions />} />,
            <Route key={`${prefix}-terms`} path={`${prefix}/terms`} element={<TermsAndConditions />} />,
          ])}
          <Route
            path="*"
            element={
              <HomePage
                handleOpenQuote={handleOpenQuote}
                setSelectedService={setSelectedService}
                setSelectedProject={setSelectedProject}
                showProjects={showProjects}
              />
            }
          />
        </Routes>
      </main>

      {/* Footer */}
      <Footer showProjects={showProjects} />

      {/* Interactive Modals */}
      <QuoteModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        initialData={quoteInitialData}
      />

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onConsultForSimilar={handleConsultForSimilar}
      />

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onConsultForService={handleConsultForService}
      />
    </div>
  );
}
