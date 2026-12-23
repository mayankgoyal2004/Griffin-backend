// Prisma Database Seeder for Griffin Construction
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding for Griffin Construction...");

  // 1. Seed Admin User
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash("Admin@12345", salt);

  const admin = await prisma.user.upsert({
    where: { email: "admin@gmail.com" },
    update: {},
    create: {
      email: "admin@gmail.com",
      password: hashedPassword,
      fullName: "Admin User",
      role: "ADMIN",
      phone: "+91 98140 00000",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    },
  });
  console.log(`✓ Admin user verified: ${admin.email}`);

  // 2. Seed Site Settings
  await prisma.siteSettings.upsert({
    where: { id: "settings_global" },
    update: {},
    create: {
      id: "settings_global",
      companyName: "Griffin Construction",
      tagline: "Building Tomorrow, Together.",
      phone: "+91 123 456 7890",
      phoneDisplay: "+91 123 456 7890",
      email: "contact@griffinconstruction.in",
      address: "Mohali, Punjab – 160055, India",
      workingHours: "Mon - Sat: 9:00 AM - 7:00 PM",
      websiteUrl: "https://griffinconstruction.in",
      headerCtaText: "Get a Quote",
      headerCtaLink: "/contact",
      facebook: "https://facebook.com",
      instagram: "https://instagram.com",
      linkedin: "https://linkedin.com",
      footerDescription:
        "A premier construction and real estate development partner delivering residential, commercial and infrastructure landmarks with uncompromising precision.",
      copyrightText: "© 2026 Griffin Construction. All rights reserved.",
    },
  });
  console.log("✓ Site settings seeded.");

  // 3. Seed Website Pages
  const pages = [
    {
      slug: "home",
      title: "Home Page",
      pageType: "home",
      heading: "Building Tomorrow's Landmarks With Griffin",
      subtitle:
        "Residential, commercial and infrastructure projects delivered with uncompromising precision — from first survey to final handover.",
      ctaText: "View All Projects",
      ctaLink: "/projects",
      seoTitle: "Griffin Construction — Building Tomorrow's Landmarks",
      seoDescription:
        "Premier construction, real estate development and civil engineering partner.",
      sections: [
        {
          key: "about",
          heading: "Two decades of building with intent",
          description:
            "Griffin Construction began as a single-site contractor and grew into a full-service development partner. We plan carefully, build honestly and hand over work we are proud to sign.",
        },
        {
          key: "services",
          heading: "Comprehensive Construction & Development Services",
          description:
            "From conceptual design through turnkey handover, our multidisciplinary teams deliver excellence across every square foot.",
        },
        {
          key: "final-cta",
          heading: "Have a project in mind?",
          description:
            "Speak with our principal engineers and project leaders to turn your vision into enduring reality.",
          cta_text: "Contact Our Team",
          cta_link: "/contact",
        },
      ],
      stats: [
        { value: "24+", label: "Years building" },
        { value: "180+", label: "Projects delivered" },
        { value: "96%", label: "Repeat clients" },
      ],
      advantages: [
        {
          title: "Precision Engineering",
          description:
            "Rigorous quality control and zero tolerance for defect margins.",
        },
        {
          title: "Transparent Timelines",
          description:
            "Milestone-driven project scheduling with real-time stakeholder reporting.",
        },
        {
          title: "Sustainable Methods",
          description:
            "Energy-efficient architecture, eco-friendly concrete, and green ratings.",
        },
      ],
    },
    {
      slug: "about",
      title: "About Us",
      pageType: "about",
      heading: "Engineering Excellence with Griffin Strength",
      subtitle:
        "Delivering world-class residential, commercial, and industrial landmarks across the country.",
      heroImage: "/Golden-Riverside-Castle.png",
      published: true,
    },
    {
      slug: "services",
      title: "Services",
      pageType: "services",
      heading: "Our Specialized Services",
      subtitle:
        "Comprehensive Construction & Development Services — from conceptual design through turnkey handover.",
      heroImage: "/Golden-Riverside-Castle.png",
      published: true,
      sections: [],
    },
    {
      slug: "projects",
      title: "Projects",
      pageType: "projects",
      heading: "Landmark Portfolio",
      subtitle:
        "Explore residential communities, corporate hubs, and infrastructure developments delivered nationwide.",
      heroImage: "/Golden-Riverside-Castle.png",
      published: true,
      sections: [],
    },
    {
      slug: "team",
      title: "Our Team",
      pageType: "team",
      heading: "Leadership & Engineering Team",
      subtitle:
        "The architects, engineers, and project leaders driving Griffin's commitment to uncompromising precision.",
      heroImage: "/Golden-Riverside-Castle.png",
      published: true,
      sections: [],
    },
    {
      slug: "blog",
      title: "Blog & Insights",
      pageType: "blog",
      heading: "Industry Insights & News",
      subtitle:
        "Industry perspectives, project milestones, and modern engineering practices from Griffin Construction.",
      heroImage: "/Golden-Riverside-Castle.png",
      published: true,
      sections: [],
    },
    {
      slug: "contact",
      title: "Contact Us",
      pageType: "contact",
      heading: "Get in Touch With Our Team",
      subtitle:
        "We are ready to discuss your next construction or development project.",
      heroImage: "/Golden-Riverside-Castle.png",
      published: true,
    },
    {
      slug: "privacy-policy",
      title: "Privacy Policy",
      pageType: "legal",
      heading: "Privacy Policy",
      subtitle: "How we collect, protect and process your data.",
      published: true,
      sections: [],
    },
    {
      slug: "terms",
      title: "Terms and Conditions",
      pageType: "legal",
      heading: "Terms and Conditions",
      subtitle: "Standard contractual terms and usage policies.",
      published: true,
      sections: [],
    },
  ];

  for (const page of pages) {
    await prisma.websitePage.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }
  console.log(`✓ ${pages.length} website pages seeded.`);

  // 4. Seed Services
  const services = [
    {
      title: "Real Estate Development",
      slug: "real-estate-development",
      category: "Commercial",
      shortDescription:
        "End-to-end property development with modern design and high investment yield.",
      fullDescription:
        "Comprehensive real estate development services from land acquisition and site feasibility to architectural planning, regulatory clearances, construction execution, and sales facilitation.",
      icon: "Home",
      cardImage:
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
      heroImage:
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80",
      overviewImage:
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
      displayOrder: 1,
      featured: true,
      published: true,
      keyFeatures: [
        "Master-planned residential & commercial complexes",
        "Land feasibility & regulatory approvals",
        "Turnkey construction management",
        "Investment lifecycle advisory",
      ],
    },
    {
      title: "Transport & Logistics",
      slug: "transport-and-logistics",
      category: "Industrial",
      shortDescription:
        "Reliable heavy transport, specialized construction fleet, and on-site logistics management.",
      fullDescription:
        "Heavy haulage, ready-mix logistics, aggregate transport, and smart supply chain coordination tailored to large-scale infrastructure and industrial job sites.",
      icon: "Truck",
      cardImage:
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80",
      heroImage:
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1600&q=80",
      overviewImage:
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
      displayOrder: 2,
      featured: true,
      published: true,
      keyFeatures: [
        "Heavy construction machinery haulage",
        "Real-time GPS fleet tracking",
        "Bulk material logistics",
        "On-site warehousing coordination",
      ],
    },
    {
      title: "Architectural Planning & Design",
      slug: "architectural-planning-and-design",
      category: "Commercial",
      shortDescription:
        "Award-winning architectural concepts, BIM 3D modeling, and structural blueprinting.",
      fullDescription:
        "BIM 3D modeling, sustainable green building design, seismic structural planning, and interior architectural detailing for modern urban spaces.",
      icon: "Building2",
      cardImage:
        "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80",
      heroImage:
        "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=80",
      overviewImage:
        "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80",
      displayOrder: 3,
      featured: true,
      published: true,
      keyFeatures: [
        "Full BIM 3D visual integration",
        "LEED green building certification guidance",
        "Seismic structural stability analysis",
        "Ergonomic interior space planning",
      ],
    },
    {
      title: "Infrastructure & Civil Works",
      slug: "infrastructure-and-civil-works",
      category: "Infrastructure",
      shortDescription:
        "Bridges, arterial roadways, grade-separated flyovers, and urban civic infrastructure.",
      fullDescription:
        "High-load civil infrastructure, grade-separated flyovers, stormwater drainage, and arterial road networks built to withstand demanding loads.",
      icon: "HardHat",
      cardImage:
        "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=800&q=80",
      heroImage:
        "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1600&q=80",
      overviewImage:
        "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=1200&q=80",
      displayOrder: 4,
      featured: false,
      published: true,
      keyFeatures: [
        "Municipal and arterial road paving",
        "Heavy bridge and culvert construction",
        "Underground utility networks",
        "Earthworks and slope stabilization",
      ],
    },
  ];

  for (const srv of services) {
    await prisma.service.upsert({
      where: { slug: srv.slug },
      update: {},
      create: srv,
    });
  }
  console.log(`✓ ${services.length} services seeded.`);

  // 5. Seed Projects
  const projects = [
    {
      name: "Griffin Skyview Heights",
      slug: "griffin-skyview-heights",
      category: "Residential",
      location: "Sector 82, Mohali, Punjab",
      clientName: "Skyview Real Estate Ltd",
      status: "ONGOING",
      startDate: new Date("2024-03-01"),
      completionDate: new Date("2026-12-31"),
      shortDescription:
        "Twin 28-storey luxury residential towers with panoramic city views and gold-rated green efficiency.",
      fullDescription:
        "A prestigious residential project featuring earthquake-resistant reinforced RCC framing, sky lounges, rooftop infinity pool, and gold-rated green building efficiency.",
      coverImage:
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
      ],
      displayOrder: 1,
      featured: true,
      published: true,
    },
    {
      name: "Golden Riverside Commercial Complex",
      slug: "golden-riverside-commercial-complex",
      category: "Commercial",
      location: "IT Park, Chandigarh",
      clientName: "Riverside Corporate Group",
      status: "COMPLETED",
      startDate: new Date("2022-06-15"),
      completionDate: new Date("2025-01-20"),
      shortDescription:
        "State-of-the-art corporate headquarters spanning 450,000 sq ft with integrated HVAC automation.",
      fullDescription:
        "Modern commercial glass-facade tower incorporating multi-level underground parking, high-speed smart elevators, and integrated HVAC automation.",
      coverImage:
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
      displayOrder: 2,
      featured: true,
      published: true,
    },
    {
      name: "Griffin Logistics & Warehousing Hub",
      slug: "griffin-logistics-warehousing-hub",
      category: "Industrial",
      location: "GT Road, Ludhiana, Punjab",
      clientName: "Apex Logistics India",
      status: "COMPLETED",
      startDate: new Date("2023-01-10"),
      completionDate: new Date("2024-08-30"),
      shortDescription:
        "Prefabricated steel warehouse and multi-modal freight terminal with laser-screed flooring.",
      fullDescription:
        "Engineered pre-engineered building (PEB) structure with laser-screed flooring, heavy-duty dock levellers, and solar PV roof installation.",
      coverImage:
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
      displayOrder: 3,
      featured: true,
      published: true,
    },
  ];

  for (const proj of projects) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: proj,
    });
  }
  console.log(`✓ ${projects.length} projects seeded.`);

  // 6. Seed Team Members
  const teamMembers = [
    {
      fullName: "Admin",
      designation: "Managing Director & CEO",
      shortBio:
        "20+ years steering landmark civil, commercial, and residential developments across North India.",
      photo:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      email: "mayank@griffinconstruction.in",
      experience: "20+ Years",
      skills: [
        "Project Leadership",
        "Real Estate Development",
        "Infrastructure Strategy",
      ],
      featured: true,
      published: true,
      displayOrder: 1,
    },
    {
      fullName: "Ar. Sunita Rao",
      designation: "Chief Architect & Head of Design",
      shortBio:
        "Master of Architecture specializing in biophilic design, smart urbanism, and green high-rises.",
      photo:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
      email: "sunita.rao@griffinconstruction.in",
      experience: "15+ Years",
      skills: ["Architectural Design", "BIM 3D", "LEED AP"],
      featured: true,
      published: true,
      displayOrder: 2,
    },
    {
      fullName: "Er. Vikram Malhotra",
      designation: "Director of Structural Engineering",
      shortBio:
        "Expert in deep foundation systems, earthquake-resistant RCC frameworks, and pre-engineered steel buildings.",
      photo:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
      email: "vikram@griffinconstruction.in",
      experience: "18+ Years",
      skills: ["Structural Analysis", "Heavy Foundation", "Safety Compliance"],
      featured: true,
      published: true,
      displayOrder: 3,
    },
  ];

  for (const member of teamMembers) {
    const existing = await prisma.teamMember.findFirst({
      where: { email: member.email },
    });
    if (!existing) {
      await prisma.teamMember.create({ data: member });
    }
  }
  console.log(`✓ ${teamMembers.length} team members seeded.`);

  // 6.5. Seed Sample Blog Posts
  const blogPosts = [
    {
      title: "The Future of Sustainable Construction",
      slug: "the-future-of-sustainable-construction",
      category: "Construction",
      excerpt: "Explore how eco-friendly materials, smart design, and green building practices are shaping the next generation of construction.",
      content: `<p class="lead">The construction industry is undergoing a monumental paradigm shift. As environmental priorities align with technological breakthroughs, sustainable construction has transformed from an experimental trend into the foundational standard for modern developments.</p><h3>1. Net-Zero & Carbon-Negative Materials</h3><p>Traditional concrete and steel production account for significant global carbon emissions. Forward-thinking builders are now deploying cross-laminated timber (CLT), geopolymer concretes, and bio-composites that actively sequester carbon over their lifespan.</p><h3>2. Intelligent Energy Systems</h3><p>Passive solar architecture, high-performance thermal envelopes, and integrated smart-grid solar arrays ensure modern commercial assets produce as much clean energy as they consume.</p><h3>3. Circular Lifecycle Management</h3><p>From pre-fabricated modular components to cradle-to-cradle material passports, projects are planned not just for immediate utility, but for effortless adaptability and clean decommissioning decades down the line.</p>`,
      author: "Elena Rostova",
      readingTime: 6,
      featured: true,
      published: true,
      featuredImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
      tags: ["Sustainability", "Innovation", "Green Building"],
      translations: {
        pl: {
          title: "Przyszłość zrównoważonego budownictwa",
          category: "Budownictwo",
          excerpt: "Dowiedz się, jak ekologiczne materiały, inteligentne projektowanie i zielone standardy kształtują nowoczesne nieruchomości.",
          content: `<p class="lead">Branża budowlana i nieruchomości przechodzi głęboką transformację. Ekologiczne materiały i nowoczesne standardy energetyczne stają się fundamentem współczesnych inwestycji.</p><h3>1. Materiały niskoemisyjne</h3><p>Nowoczesne konstrukcje wykorzystują drewno klejone krzyżowo (CLT) oraz betony geopolimerowe, które znacząco obniżają ślad węglowy budynku.</p><h3>2. Inteligentne systemy energetyczne</h3><p>Pasywna architektura solarna, wydajna izolacja termiczna i zintegrowane instalacje fotowoltaiczne minimalizują koszty utrzymania obiektów.</p><h3>3. Cykl życia budynku</h3><p>Komponenty modułowe i paszporty materiałowe ułatwiają późniejszą modernizację oraz ocenę techniczną podczas inspekcji.</p>`
        },
        szl: {
          title: "Przyszłość ekologicznego budownictwa",
          category: "Budownictwo",
          excerpt: "Ôbejrzyj, jak ekologiczne materyje, mōndre projektowanie i zielōne standardy tworzōm nowoczesne niyruchōmości.",
          content: `<p class="lead">Branża budowano i niyruchōmości fest sie zmiynio. Ekologiczne materyje i nowoczesne standardy ynergetyczne stŏwajōm sie podstawōm dzisiyjszych inwestycyji.</p><h3>1. Materyje niskoemisyjne</h3><p>Nowoczesne kōnstrukcyje używajōm drzewa klejōnego i nowoczesnych betōnōw, kere ôbniżajōm ślad wynglowy budōnku.</p><h3>2. Mōndre systymy ynergetyczne</h3><p>Pasywno architektura, dobro izolacyjo i fotowoltaika zmniyjszajōm koszty utrzymanio ôbiektōw.</p><h3>3. Cykl życio budōnku</h3><p>Modułowe elymynty ułatwiajōm późniyjszo modernizacyjo i kōntrola techniczno budōnku.</p>`
        }
      }
    },
    {
      title: "Top 5 Real Estate Investment Tips for 2026",
      slug: "top-5-real-estate-investment-tips-2026",
      category: "Real Estate",
      excerpt: "Practical insights to help you make smarter and more profitable real estate investments this year.",
      content: `<p class="lead">Navigating today’s real estate landscape requires balancing emerging demographic shifts, transit-oriented growth, and sustainable asset appreciation.</p><h3>1. Prioritize Transit-Connected Suburbs</h3><p>High-speed commuter corridors and multi-modal transit links continue to drive outsized capital appreciation for suburban master-planned communities.</p><h3>2. Focus on ESG-Certified Developments</h3><p>Commercial and multi-family assets with verifiable green certifications command higher tenant retention rates and lower operating cost profiles.</p><h3>3. Leverage Mixed-Use Density</h3><p>Developments integrating retail, residential, and collaborative spaces outperform single-purpose properties across all economic cycles.</p>`,
      author: "Marcus Vance",
      readingTime: 5,
      featured: false,
      published: true,
      featuredImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
      tags: ["Real Estate", "Investment", "Commercial"],
      translations: {
        pl: {
          title: "5 kluczowych wskazówek inwestycyjnych na rynku nieruchomości w 2026 roku",
          category: "Nieruchomości",
          excerpt: "Praktyczne porady, które pomogą Ci podejmować trafniejsze i bardziej zyskowne decyzje przy zakupie i obrocie nieruchomościami.",
          content: `<p class="lead">Skuteczne inwestowanie w nieruchomości wymaga analizy lokalizacji, stanu technicznego budynku oraz potencjału długoterminowego wzrostu wartości.</p><h3>1. Wybieraj dobrze skomunikowane lokalizacje</h3><p>Dostęp do głównych tras komunikacyjnych i transportu publicznego niezmiennie napędza wzrost wartości gruntów i obiektów.</p><h3>2. Weryfikuj stan techniczny przed zakupem</h3><p>Profesjonalna inspekcja budowlana pozwala uniknąć ukrytych kosztów remontowych i precyzyjnie wycenić nieruchomość.</p><h3>3. Dywersyfikuj portfel</h3><p>Łączenie lokali mieszkaniowych, komercyjnych i gruntów inwestycyjnych zwiększa bezpieczeństwo kapitału.</p>`
        },
        szl: {
          title: "5 kluczowych porad inwestycyjnych na rynku niyruchōmości w 2026 roku",
          category: "Niyruchōmości",
          excerpt: "Praktyczne porady, kere pōmogōm Ci lepij kupować, przedŏwać i inwestować w niyruchōmości.",
          content: `<p class="lead">Dobre inwestowanie w niyruchōmości wymŏgŏ analizy placu, stanu technicznego budōnku i potencjału wzrōstu wartości.</p><h3>1. Wybiyrej dobrze skōmunikowane place</h3><p>Bliskość drōg i kōmunikacyje dycki podnosi wartość grōntōw i budōnkōw.</p><h3>2. Sprawdzej stan techniczny przed zakupym</h3><p>Fachowo kōntrola budōnku pōmŏgŏ uniknōńć ukrytych kosztōw rymōntu.</p><h3>3. Rōżnicuj swój portfel</h3><p>Łōnczynie miyszkań, lokali kōmercyjnych i grōntōw zwiynkszo bezpieczyństwo kapitału.</p>`
        }
      }
    },
    {
      title: "How to Choose the Right Construction Partner",
      slug: "how-to-choose-the-right-construction-partner",
      category: "Construction",
      excerpt: "Key factors to consider when selecting a reliable construction company for your next project.",
      content: `<p class="lead">Choosing the right general contractor or design-build firm is the single most critical decision determining project quality, safety, schedule fidelity, and financial outcome.</p><h3>1. Transparent Cost Engineering</h3><p>Seek partners offering open-book procurement and robust value-engineering early in the design phase rather than relying on contentious post-bid change orders.</p><h3>2. Proven Safety Records</h3><p>A rigorous safety culture directly correlates with operational efficiency. Always examine a firm’s Experience Modification Rate (EMR) and incident track record.</p><h3>3. Comprehensive Subcontractor Networks</h3><p>Established relationships with premier trade partners ensure premium craftsmanship and consistent material delivery even amid supply chain friction.</p>`,
      author: "David Kowalski",
      readingTime: 7,
      featured: false,
      published: true,
      featuredImage: "https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=800&q=80",
      tags: ["Contracting", "Architecture", "Engineering"],
      translations: {
        pl: {
          title: "Jak wybrać odpowiedniego partnera do inspekcji i obsługi nieruchomości",
          category: "Budownictwo",
          excerpt: "Najważniejsze czynniki, które warto wziąć pod uwagę przy wyborze rzetelnego partnera w obrocie nieruchomościami i przeglądach technicznych.",
          content: `<p class="lead">Wybór sprawdzonego zespołu do pośrednictwa, inspekcji i logistyki ma kluczowe znaczenie dla bezpieczeństwa transakcji i terminowości realizacji.</p><h3>1. Przejrzyste zasady i wycena</h3><p>Szukaj partnerów oferujących jasne warunki współpracy oraz dokładne raporty techniczne jeszcze przed podjęciem decyzji zakupowej.</p><h3>2. Udokumentowane doświadczenie i uprawnienia</h3><p>Certyfikowani inspektorzy i licencjonowani pośrednicy gwarantują zgodność z przepisami prawa budowlanego.</p><h3>3. Kompleksowe wsparcie logistyczne</h3><p>Połączenie doradztwa, inspekcji i sprawnego transportu pozwala zaoszczędzić czas i uniknąć przestojów.</p>`
        },
        szl: {
          title: "Jak wybrać dobrego partnera do kōntroli i ôbsługi niyruchōmości",
          category: "Budownictwo",
          excerpt: "Nojważniyjsze rzeczy, na kere warto patrzyć przy wyborze rzetelnego partnera do niyruchōmości i kōntroli.",
          content: `<p class="lead">Wybōr sprawdzonego zespołu do pośrednictwa, kōntroli i transportu mŏ kluczowe znaczenie do bezpieczyństwa transakcyje.</p><h3>1. Jasne zasady i wycena</h3><p>Szukej partnerōw, kerzi dajōm przejrziste warunki i dokładne raporty techniczne przed zakupym.</p><h3>2. Doświadczynie i uprawniynia</h3><p>Certyfikowani inspektorzy gwarantujōm zgodność z przepisami.</p><h3>3. Kōmpleksowo pōmoc transportowo</h3><p>Połōnczynie doradztwa, kōntroli i transportu ôszczydzo czas i pijōndze.</p>`
        }
      }
    },
    {
      title: "The Role of Technology in Modern Construction",
      slug: "the-role-of-technology-in-modern-construction",
      category: "Industry Trends",
      excerpt: "From BIM to smart project management, explore how technology is transforming the construction industry.",
      content: `<p class="lead">Digital twin modeling, autonomous drone site surveys, and AI-assisted clash detection are eliminating costly rework and redefining construction productivity.</p><h3>1. 4D and 5D Building Information Modeling (BIM)</h3><p>Modern BIM integrates physical dimensions with real-time project scheduling (4D) and continuous cost telemetry (5D), allowing stakeholders to simulate full build sequences before breaking ground.</p><h3>2. Drone LiDAR & Photogrammetry</h3><p>Weekly aerial scanning produces sub-centimeter volumetric analysis for earthwork, structural alignment, and automated stakeholder reporting.</p>`,
      author: "Sofia Chen",
      readingTime: 5,
      featured: false,
      published: true,
      featuredImage: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80",
      tags: ["BIM", "Technology", "Drones"],
      translations: {
        pl: {
          title: "Rola nowoczesnych technologii w inspekcjach i logistyce",
          category: "Trendy branżowe",
          excerpt: "Od skanowania dronami po cyfrowe raportowanie — zobacz, jak technologia zmienia przeglądy budynków i transport.",
          content: `<p class="lead">Cyfrowe inspekcje, pomiary termowizyjne, drony oraz monitoring GPS w transporcie wyznaczają dziś nowe standardy jakości i precyzji.</p><h3>1. Cyfrowe raporty i termowizja</h3><p>Nowoczesna diagnostyka pozwala błyskawicznie wykryć mostki termiczne, zawilgocenia oraz usterki konstrukcyjne.</p><h3>2. Drony i fotogrametria</h3><p>Inspekcje dachów i elewacji z powietrza dostarczają precyzyjnych danych bez konieczności kosztownego rozstawiania rusztowań.</p>`
        },
        szl: {
          title: "Rola nowoczesnych technologiji w kōntrolach i transporcie",
          category: "Tryndy branżowe",
          excerpt: "Ôd drōnōw po cyfrowe raporty — ôbejrzyj, jak technologijo zmiynio kōntrole budōnkōw i logistyka.",
          content: `<p class="lead">Cyfrowe inspekcyje, termowizyjno diagnostyka, drōny i monitoring GPS wyznaczajōm dzisiej nowe standardy precyzyje.</p><h3>1. Cyfrowe raporty i termowizjo</h3><p>Nowoczesno diagnostyka pōmŏgŏ gibko wykryć wilgoć i usterki kōnstrukcyjne.</p><h3>2. Drōny i pomiary z powietrza</h3><p>Kōntrole dachōw i elewacyji z powietrza dajōm dokładne dane bez stawianio rusztowań.</p>`
        }
      }
    }
  ];

  for (const post of blogPosts) {
    const existing = await prisma.blogPost.findUnique({
      where: { slug: post.slug }
    });
    if (!existing) {
      await prisma.blogPost.create({ data: post });
    } else if (!existing.translations || Object.keys(existing.translations).length === 0) {
      await prisma.blogPost.update({
        where: { slug: post.slug },
        data: { translations: post.translations }
      });
    }
  }
  console.log(`✓ ${blogPosts.length} blog posts seeded.`);

  // 7. Seed Sample Inquiries
  const inquiries = [
    {
      fullName: "Rajesh Sharma",
      email: "rajesh.sharma@example.com",
      phone: "+91 98140 22334",
      subject: "Commercial Office Park Development Quote",
      projectType: "Commercial",
      message:
        "We are planning a 120,000 sq ft office campus in Mohali and would like to review Griffin's portfolio and discuss scheduling an initial feasibility survey.",
      status: "NEW",
      assignedTo: "Admin",
    },
    {
      fullName: "Priya Patel",
      email: "priya.patel@horizoninfra.in",
      phone: "+91 98765 43210",
      subject: "Logistics Hub Civil Contracting",
      projectType: "Industrial",
      message:
        "Inquiry regarding specialized grade-slab concrete flooring and steel framing contractors for our warehouse expansion in Ludhiana.",
      status: "IN_PROGRESS",
      assignedTo: "Er. Vikram Malhotra",
    },
  ];

  for (const inq of inquiries) {
    const existing = await prisma.contactInquiry.findFirst({
      where: { email: inq.email },
    });
    if (!existing) {
      await prisma.contactInquiry.create({ data: inq });
    }
  }
  console.log(`✓ Sample inquiries seeded.`);

  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
