/* ========================================
   NayePankh Foundation — Main Script
   ======================================== */

// === LOADER ===
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
  }, 1600);
});

// === AOS INIT ===
document.addEventListener('DOMContentLoaded', () => {
  AOS.init({
    duration: 700,
    once: true,
    offset: 80,
    easing: 'ease-out-cubic'
  });

  initNavbar();
  initScrollProgress();
  initParticles();
  initCounters();
  initTestimonials();
  initDonationForm();
});

// === NAVBAR ===
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target)) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      }
    });
  }
}

// === SCROLL PROGRESS ===
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
    bar.style.width = progress + '%';
  });
}

// === PARTICLE CANVAS ===
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', () => { resize(); });

  const count = Math.min(60, Math.floor((canvas.width * canvas.height) / 15000));
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.5,
      dx: (Math.random() - 0.5) * 0.4,
      dy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.5 + 0.1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(14,165,233,${p.alpha})`;
      ctx.fill();
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
    });
    // draw connections
    particles.forEach((a, i) => {
      particles.slice(i + 1).forEach(b => {
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(14,165,233,${0.08 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
    });
    animId = requestAnimationFrame(draw);
  }
  draw();
}

// === ANIMATED COUNTERS ===
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.animated) {
        entry.target.dataset.animated = true;
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.3 });

  counters.forEach(c => observer.observe(c));
}

function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 2000;
  const start = performance.now();
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const current = Math.floor(easeOut(progress) * target);
    el.textContent = current >= 1000
      ? (current >= 100000 ? Math.floor(current / 1000) + 'K' : current.toLocaleString('en-IN'))
      : current;
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target >= 100000
        ? Math.floor(target / 1000) + 'K'
        : target.toLocaleString('en-IN');
  }
  requestAnimationFrame(update);
}

// === TESTIMONIALS SLIDER ===
function initTestimonials() {
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const dotsContainer = document.getElementById('sliderDots');
  if (!track) return;

  const slides = track.querySelectorAll('.testimonial-card');
  let current = 0;
  let autoplay;

  // build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  function goTo(idx) {
    current = (idx + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsContainer.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  function resetAuto() {
    clearInterval(autoplay);
    autoplay = setInterval(() => goTo(current + 1), 5000);
  }
  autoplay = setInterval(() => goTo(current + 1), 5000);
}

// === DONATION FORM ===
function initDonationForm() {
  // sync amount buttons with input
  const input = document.getElementById('donationAmount');
  if (!input) return;
  input.addEventListener('input', () => {
    const val = parseInt(input.value);
    document.querySelectorAll('.amount-btn').forEach(btn => {
      const bval = parseInt(btn.textContent.replace(/[₹,]/g, ''));
      btn.classList.toggle('active', bval === val);
    });
    const donateBtn = document.getElementById('donateButtonText');
    if (donateBtn && val) donateBtn.textContent = `Donate ₹${val.toLocaleString('en-IN')} Now ❤️`;
  });
}

// === SELECT AMOUNT (global) ===
function selectAmount(amount) {
  const input = document.getElementById('donationAmount');
  if (input) {
    input.value = amount;
    input.dispatchEvent(new Event('input'));
  }
  document.querySelectorAll('.amount-btn').forEach(btn => {
    const bval = parseInt(btn.textContent.replace(/[₹,]/g, ''));
    btn.classList.toggle('active', bval === amount);
  });
  document.querySelectorAll('.donation-preset-card').forEach(card => {
    card.style.borderColor = '';
  });
  const donateBtn = document.getElementById('donateButtonText');
  if (donateBtn) donateBtn.textContent = `Donate ₹${amount.toLocaleString('en-IN')} Now ❤️`;
}

// === DONATE HANDLER ===
function handleDonate() {
  const amount = document.getElementById('donationAmount')?.value || '1000';
  showToast(`🙏 Thank you! Redirecting to payment for ₹${parseInt(amount).toLocaleString('en-IN')}...`);
  // integrate Razorpay here
}

// === CONTACT HANDLER ===
function handleContact() {
  showToast('✅ Message sent! We will get back to you within 24 hours.');
}

// === TOAST ===
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// === LIGHTBOX (certificates page) ===
const certData = {
  cert1: { icon: '🏛️', title: 'Society Registration Certificate', desc: 'NayePankh Foundation is officially registered under the Societies Registration Act. This certificate confirms our legal status as a non-profit organization in India. Registration Date: 28 March 2021.' },
  cert2: { icon: '📋', title: '12A Certificate', desc: 'Issued by the Income Tax Department of India, this certificate grants NayePankh Foundation exemption from paying income tax on its surplus funds — ensuring more of your donation goes directly to beneficiaries.' },
  cert3: { icon: '💰', title: '80G Certificate', desc: 'Donors to NayePankh Foundation can claim a 50% deduction on their taxable income under Section 80G of the Income Tax Act. This certificate is proof of our compliance with all tax regulations.' }
};

function openLightbox(id) {
  const data = certData[id];
  if (!data) return;
  const lb = document.getElementById('lightbox');
  const content = document.getElementById('lightboxContent');
  content.innerHTML = `
    <div class="lightbox-cert-mock">${data.icon}</div>
    <h2>${data.title}</h2>
    <p>${data.desc}</p>
    <br/>
    <p style="color:var(--primary);font-size:0.85rem;font-weight:600;">NayePankh Foundation — Officially Verified</p>
  `;
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (lb) lb.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

// === NEWSLETTER SUBSCRIPTION ===
document.querySelectorAll('.newsletter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.previousElementSibling;
    if (input && input.value && input.value.includes('@')) {
      showToast('📧 Subscribed! Thank you for joining our community.');
      input.value = '';
    } else {
      showToast('Please enter a valid email address.');
    }
  });
});