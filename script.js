/* ============================================================
   InAmigos Foundation — script.js
   Loads data.json, builds all dynamic sections,
   handles nav, counters, scroll animations, lightbox & forms
   ============================================================ */

"use strict";

/* ───────────────────────────────────────────
   1. FETCH DATA & BOOT
─────────────────────────────────────────────*/
async function init() {
  let data;
  try {
    const res = await fetch("data.json");
    data = await res.json();
  } catch (e) {
    console.warn("data.json fetch failed, using inline fallback:", e);
    data = FALLBACK_DATA; // defined at bottom of file
  }

  buildNav(data.navLinks);
  buildHeroStats(data.stats);
  buildAbout(data.ngo);
  buildCertBadges(data.ngo.registrations);
  buildStats(data.stats);
  buildProjects(data.projects);
  buildGallery(data.gallery);
  buildContact(data.ngo);
  buildFooter(data);

  initPreloader();
  initNavBehaviour();
  initHamburger();
  initScrollReveal();
  initCounters(data.stats);
  initBackToTop();
  initLightbox();
  initContactForm();
  initActiveNavLinks();
}

document.addEventListener("DOMContentLoaded", init);

/* ───────────────────────────────────────────
   2. BUILD FUNCTIONS
─────────────────────────────────────────────*/

function buildNav(links) {
  const ul = document.getElementById("navLinks");
  if (!ul || !links) return;
  links.forEach(link => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="${link.href}">${link.label}</a>`;
    ul.appendChild(li);
  });
}

function buildHeroStats(stats) {
  const el = document.getElementById("heroStats");
  if (!el || !stats) return;
  stats.forEach(s => {
    const div = document.createElement("div");
    div.className = "hero-stat";
    div.innerHTML = `
      <div class="stat-num">${s.icon} ${formatNum(s.value)}${s.suffix}</div>
      <div class="stat-lbl">${s.label}</div>
    `;
    el.appendChild(div);
  });
}

function buildAbout(ngo) {
  const aboutText   = document.getElementById("aboutText");
  const founderName = document.getElementById("founderName");
  const founderTitle = document.getElementById("founderTitle");
  const missionText = document.getElementById("missionText");
  const visionText  = document.getElementById("visionText");
  if (!ngo) return;
  if (aboutText)    aboutText.textContent   = ngo.about;
  if (founderName)  founderName.textContent = ngo.founder;
  if (founderTitle) founderTitle.textContent = ngo.founderTitle + " · " + ngo.name;
  if (missionText)  missionText.textContent = ngo.mission;
  if (visionText)   visionText.textContent  = ngo.vision;
}

function buildCertBadges(regs) {
  const wrap = document.getElementById("certBadges");
  if (!wrap || !regs) return;
  regs.forEach(r => {
    const span = document.createElement("span");
    span.className = "cert-badge";
    span.title = r.desc;
    span.textContent = r.name;
    wrap.appendChild(span);
  });
}

function buildStats(stats) {
  const grid = document.getElementById("statsGrid");
  if (!grid || !stats) return;
  stats.forEach(s => {
    const card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML = `
      <div class="stat-emoji">${s.icon}</div>
      <div class="stat-value" data-target="${s.value}" data-suffix="${s.suffix}">0</div>
      <div class="stat-label">${s.label}</div>
    `;
    grid.appendChild(card);
  });
}

function buildProjects(projects) {
  const grid = document.getElementById("projectsGrid");
  if (!grid || !projects) return;
  projects.forEach(p => {
    const card = document.createElement("div");
    card.className = "project-card";
    card.innerHTML = `
      <div class="project-header">
        <div class="project-emoji-wrap" style="background:${p.color}20; box-shadow:0 4px 16px ${p.color}25;">
          <span>${p.emoji}</span>
        </div>
        <div class="project-name">${p.name}</div>
        <div class="project-tagline" style="color:${p.color}">${p.tagline}</div>
      </div>
      <div class="project-body">
        <p class="project-desc">${p.description}</p>
        <div class="project-activities">
          ${p.activities.map(a => `<span class="project-tag">${a}</span>`).join("")}
        </div>
      </div>
      <div class="project-footer">
        <p class="project-impact"><strong>Impact:</strong> ${p.impact}</p>
      </div>
    `;
    grid.appendChild(card);
  });
}

function buildGallery(gallery) {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  // Colours for SVG placeholder tiles
  const placeholderColors = [
    { bg: "#fff5f4", emoji: "🍱", label: "Project Seva" },
    { bg: "#fff9f0", emoji: "📚", label: "Bachpanshala" },
    { bg: "#f0f7f0", emoji: "🌱", label: "Project Prakriti" },
    { bg: "#f5f0ff", emoji: "🦋", label: "Project Udaan" },
    { bg: "#f0f4ff", emoji: "🚀", label: "Project Vikas" },
    { bg: "#f0fbf5", emoji: "🐾", label: "Project Jeev" },
    { bg: "#fff8e1", emoji: "🤝", label: "Seva Drive" },
    { bg: "#fce4ec", emoji: "❤️", label: "Community Care" }
  ];

  if (!gallery || gallery.length === 0) {
    // build 8 placeholder tiles
    for (let i = 0; i < 8; i++) buildPlaceholderTile(grid, placeholderColors[i], i);
    return;
  }

  gallery.forEach((item, i) => {
    const tile = document.createElement("div");
    tile.className = "gallery-item";
    tile.dataset.src = item.src;
    tile.dataset.alt = item.alt;

    const img = document.createElement("img");
    img.className = "gallery-img";
    img.alt = item.alt;
    img.loading = "lazy";

    // Try to load real image; fall back to placeholder on error
    img.onerror = () => {
      tile.innerHTML = "";
      buildPlaceholderTile(grid, placeholderColors[i % placeholderColors.length], i, tile);
    };
    img.src = item.src;

    const overlay = document.createElement("div");
    overlay.className = "gallery-overlay";
    overlay.innerHTML = `<span class="gallery-caption">${item.caption}</span>`;

    tile.appendChild(img);
    tile.appendChild(overlay);
    grid.appendChild(tile);
  });

  // Add extra placeholder tiles to fill the grid nicely
  const extra = 8 - gallery.length;
  for (let i = 0; i < extra; i++) {
    buildPlaceholderTile(grid, placeholderColors[(gallery.length + i) % placeholderColors.length], gallery.length + i);
  }
}

function buildPlaceholderTile(grid, cfg, index, existingEl) {
  const tile = existingEl || document.createElement("div");
  tile.className = "gallery-item";
  tile.innerHTML = `
    <div class="gallery-placeholder" style="background:${cfg.bg}; width:100%; height:100%; min-height:200px; border-radius:12px;">
      <span style="font-size:3rem">${cfg.emoji}</span>
      <span style="font-weight:700;color:#374151;font-size:.85rem">${cfg.label}</span>
    </div>
    <div class="gallery-overlay" style="opacity:0;">
      <span class="gallery-caption">${cfg.label}</span>
    </div>
  `;
  tile.addEventListener("mouseenter", () => tile.querySelector(".gallery-overlay").style.opacity = "1");
  tile.addEventListener("mouseleave", () => tile.querySelector(".gallery-overlay").style.opacity = "0");
  if (!existingEl) grid.appendChild(tile);
}

function buildContact(ngo) {
  const wrap = document.getElementById("contactInfo");
  if (!wrap || !ngo) return;

  // Section header
  const header = document.createElement("div");
  header.innerHTML = `
    <h3 style="font-family:'Playfair Display',serif;font-size:1.5rem;font-weight:800;margin-bottom:.75rem;color:#0D1117">Reach Out to Us</h3>
    <p style="font-size:.9rem;color:#6B7280;line-height:1.7;margin-bottom:2rem;">Whether it's a collaboration, donation query, or volunteering interest — we'd love to connect. Our team usually responds within 24–48 hours.</p>
  `;
  wrap.appendChild(header);

  const items = [
    { icon: "📍", label: "Address", value: ngo.address },
    { icon: "📧", label: "Email", value: `<a href="mailto:${ngo.email}">${ngo.email}</a>` },
    { icon: "📧", label: "Alt. Email", value: `<a href="mailto:${ngo.altEmail}">${ngo.altEmail}</a>` },
    { icon: "📞", label: "Phone", value: `<a href="tel:${ngo.phone.replace(/\s/g,'')}">${ngo.phone}</a>` },
    { icon: "🕐", label: "Response Time", value: "Mon – Sat, 9:00 AM – 6:00 PM IST" }
  ];

  items.forEach(item => {
    const div = document.createElement("div");
    div.className = "contact-info-item";
    div.innerHTML = `
      <div class="ci-icon">${item.icon}</div>
      <div>
        <div class="ci-label">${item.label}</div>
        <div class="ci-value">${item.value}</div>
      </div>
    `;
    wrap.appendChild(div);
  });
}

function buildFooter(data) {
  // Social links
  const socialWrap = document.getElementById("footerSocial");
  if (socialWrap && data.social) {
    const links = [
      { href: data.social.facebook, icon: "𝕗", label: "Facebook" },
      { href: data.social.instagram, icon: "📷", label: "Instagram" },
      { href: data.social.linkedin, icon: "in", label: "LinkedIn" },
      { href: data.social.twitter, icon: "𝕏", label: "Twitter" }
    ];
    links.forEach(l => {
      const a = document.createElement("a");
      a.href = l.href; a.target = "_blank";
      a.className = "social-link";
      a.title = l.label;
      a.textContent = l.icon;
      socialWrap.appendChild(a);
    });
  }

  // Footer nav links
  const footerLinks = document.getElementById("footerLinks");
  if (footerLinks && data.navLinks) {
    data.navLinks.forEach(link => {
      const li = document.createElement("li");
      li.innerHTML = `<a href="${link.href}">${link.label}</a>`;
      footerLinks.appendChild(li);
    });
  }

  // Footer project links
  const footerProjects = document.getElementById("footerProjects");
  if (footerProjects && data.projects) {
    data.projects.forEach(p => {
      const li = document.createElement("li");
      li.innerHTML = `<a href="#projects">${p.emoji} ${p.name}</a>`;
      footerProjects.appendChild(li);
    });
  }

  // Footer contact
  const footerContact = document.getElementById("footerContact");
  if (footerContact && data.ngo) {
    footerContact.innerHTML = `
      <p style="margin-bottom:.5rem">📍 ${data.ngo.address}</p>
      <p style="margin-bottom:.5rem">📧 <a href="mailto:${data.ngo.email}">${data.ngo.email}</a></p>
      <p>📞 <a href="tel:${data.ngo.phone.replace(/\s/g,'')}">${data.ngo.phone}</a></p>
    `;
  }
}

/* ───────────────────────────────────────────
   3. PRELOADER
─────────────────────────────────────────────*/
function initPreloader() {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;
  setTimeout(() => preloader.classList.add("hidden"), 2000);
}

/* ───────────────────────────────────────────
   4. NAVBAR
─────────────────────────────────────────────*/
function initNavBehaviour() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;
  const onScroll = () => {
    if (window.scrollY > 60) navbar.classList.add("scrolled");
    else navbar.classList.remove("scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initHamburger() {
  const btn = document.getElementById("hamburger");
  const nav = document.getElementById("navLinks");
  if (!btn || !nav) return;
  btn.addEventListener("click", () => {
    btn.classList.toggle("open");
    nav.classList.toggle("open");
  });
  // close on link click
  nav.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      btn.classList.remove("open");
      nav.classList.remove("open");
    });
  });
}

function initActiveNavLinks() {
  const sections = document.querySelectorAll("section[id]");
  const navAs = document.querySelectorAll(".nav-links a");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAs.forEach(a => a.classList.remove("active"));
        const match = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (match) match.classList.add("active");
      }
    });
  }, { threshold: 0.35 });
  sections.forEach(s => observer.observe(s));
}

/* ───────────────────────────────────────────
   5. SCROLL REVEAL
─────────────────────────────────────────────*/
function initScrollReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!revealEls.length) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => observer.observe(el));
}

/* ───────────────────────────────────────────
   6. ANIMATED COUNTERS
─────────────────────────────────────────────*/
function initCounters(stats) {
  const statsSection = document.getElementById("impact");
  if (!statsSection) return;

  let animated = false;
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !animated) {
      animated = true;
      document.querySelectorAll(".stat-value[data-target]").forEach(el => {
        animateCounter(el);
      });
    }
  }, { threshold: 0.3 });
  observer.observe(statsSection);
}

function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const suffix = el.dataset.suffix || "";
  const duration = 2200;
  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOutExpo(progress);
    const current = Math.round(eased * target);
    el.textContent = formatNum(current) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function easeOutExpo(x) {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function formatNum(n) {
  if (n >= 1000) return (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + "K";
  return n.toString();
}

/* ───────────────────────────────────────────
   7. BACK TO TOP
─────────────────────────────────────────────*/
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) btn.classList.add("visible");
    else btn.classList.remove("visible");
  }, { passive: true });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ───────────────────────────────────────────
   8. LIGHTBOX
─────────────────────────────────────────────*/
function initLightbox() {
  // Create lightbox DOM
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.id = "lightbox";
  lb.innerHTML = `
    <button class="lightbox-close" id="lbClose">✕</button>
    <img class="lightbox-img" id="lbImg" src="" alt="" />
  `;
  document.body.appendChild(lb);

  const lbImg = document.getElementById("lbImg");
  const lbClose = document.getElementById("lbClose");

  // Open on gallery item click
  document.getElementById("galleryGrid")?.addEventListener("click", e => {
    const item = e.target.closest(".gallery-item");
    if (!item) return;
    const img = item.querySelector("img.gallery-img");
    if (!img) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  });

  // Close
  const close = () => {
    lb.classList.remove("open");
    document.body.style.overflow = "";
    lbImg.src = "";
  };
  lbClose.addEventListener("click", close);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
}

/* ───────────────────────────────────────────
   9. CONTACT FORM
─────────────────────────────────────────────*/
function initContactForm() {
  const form = document.getElementById("contactForm");
  const success = document.getElementById("formSuccess");
  if (!form) return;

  form.addEventListener("submit", e => {
    e.preventDefault();
    const btn = form.querySelector("button[type=submit]");
    btn.textContent = "Sending…";
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = "Send Message ✉️";
      btn.disabled = false;
      form.reset();
      if (success) {
        success.style.display = "block";
        setTimeout(() => (success.style.display = "none"), 6000);
      }
    }, 1400);
  });
}

/* ───────────────────────────────────────────
   10. FALLBACK DATA (if fetch fails)
─────────────────────────────────────────────*/
const FALLBACK_DATA = {
  ngo: {
    name: "InAmigos Foundation",
    tagline: "Empowering Lives, Transforming Futures",
    founded: "September 23, 2020",
    founder: "Mr. Govind Shukla",
    founderTitle: "Founder & CEO",
    type: "Section 8 Non-Profit Organization",
    headquarters: "Bilaspur, Chhattisgarh, India",
    email: "support@inamigosfoundation.org.in",
    altEmail: "inamigosfoundation@gmail.com",
    phone: "+91 626 730 9902",
    address: "Ward No. 5, Gram Post, Sipat Ujwal Nagar, Bilaspur, Chhattisgarh, Pin-Code: 495555",
    registrations: [
      { name: "Section 8 Company", desc: "Licensed by the Central Government" },
      { name: "80G & 12A Certified", desc: "Tax-exempt for donors" },
      { name: "CSR-1 Registered", desc: "Corporate Social Responsibility" },
      { name: "NITI Aayog Registered", desc: "National development alignment" },
      { name: "IAF ISO 9001:2015", desc: "Quality management certified" }
    ],
    about: "InAmigos Foundation was founded on September 23, 2020, by Mr. Govind Shukla. It is a Section 8 registered non-profit organisation, licensed by the Central Government, headquartered in Bilaspur, Chhattisgarh. With 80G & 12A certifications, CSR-1 registration, NITI Aayog enlistment, and IAF ISO 9001:2015 accreditation, InAmigos upholds the highest standards of transparency, accountability, and quality in all its social initiatives.",
    mission: "To empower underprivileged communities by providing access to education, food, healthcare, and livelihood opportunities while promoting environmental sustainability and animal welfare across India.",
    vision: "A compassionate and inclusive India where every individual has equal access to basic necessities, opportunities for growth, and the dignity they deserve."
  },
  stats: [
    { label: "Volunteers", value: 200, icon: "🤝", suffix: "+" },
    { label: "States Covered", value: 28, icon: "🗺️", suffix: "" },
    { label: "Active Projects", value: 6, icon: "📋", suffix: "" },
    { label: "Beneficiaries", value: 50000, icon: "❤️", suffix: "+" }
  ],
  projects: [
    { id: "seva", name: "Project Seva", emoji: "🍱", color: "#E8533F", tagline: "Serving Humanity with Compassion", description: "Providing food and clothing to underprivileged communities through regular distribution drives.", impact: "Thousands of meals distributed across multiple states every month.", activities: ["Food Distribution", "Clothing Drives", "Relief Operations", "Community Kitchen"] },
    { id: "bachpanshala", name: "Project Bachpanshala", emoji: "📚", color: "#F5A623", tagline: "Nurturing Young Minds, Building Bright Futures", description: "Ensuring quality education for underprivileged children through informal learning centres.", impact: "Hundreds of children enrolled in learning programmes.", activities: ["Learning Centres", "Study Materials", "Scholarships", "Digital Literacy"] },
    { id: "jeev", name: "Project Jeev", emoji: "🐾", color: "#7CB342", tagline: "Empowering Lives, Spreading Compassion", description: "Animal welfare — rescue, protection and feeding of stray and abandoned animals.", impact: "Hundreds of animals rescued, treated and rehabilitated.", activities: ["Animal Rescue", "Veterinary Support", "Feeding Drives", "Adoption"] },
    { id: "udaan", name: "Project Udaan", emoji: "🦋", color: "#9C27B0", tagline: "Soaring Towards a Brighter Future", description: "Empowering women through skill development and financial independence.", impact: "Women empowered with marketable skills and micro-enterprises launched.", activities: ["Vocational Training", "Entrepreneurship", "Self-Help Groups", "Financial Literacy"] },
    { id: "prakriti", name: "Project Prakriti", emoji: "🌱", color: "#2E7D32", tagline: "Plant for a Better Tomorrow", description: "Environmental conservation through tree plantations and sustainability campaigns.", impact: "Thousands of saplings planted, eco-awareness campaigns conducted.", activities: ["Tree Plantation", "Eco Awareness", "Waste Management", "Water Conservation"] },
    { id: "vikas", name: "Project Vikas", emoji: "🚀", color: "#1565C0", tagline: "Building Pathways to Progress", description: "Enhancing employability through skill development and career support for youth.", impact: "Youth trained, employment outcomes improved, ventures launched.", activities: ["Skill Workshops", "Career Counselling", "Job Placement", "Mentorship"] }
  ],
  gallery: [],
  social: {
    facebook: "https://www.facebook.com/inamigos.inamigos",
    instagram: "https://www.instagram.com/inamigos/",
    linkedin: "https://www.linkedin.com/company/inamigos-foundation",
    twitter: "https://twitter.com",
    donate: "https://rzp.io/l/kWQ87HP",
    volunteer: "https://forms.gle/AB4c1hLaDDmtrKGU7"
  },
  navLinks: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Projects", href: "#projects" },
    { label: "Impact", href: "#impact" },
    { label: "Gallery", href: "#gallery" },
    { label: "Join Us", href: "#join" },
    { label: "Contact", href: "#contact" }
  ]
};
