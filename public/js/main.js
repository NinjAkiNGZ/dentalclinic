// ===== NAV SCROLL =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
});

// ===== HAMBURGER =====
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
// Close mobile menu on link click
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ===== MIN DATE =====
const today = new Date().toISOString().split('T')[0];
const dateInput = document.getElementById('appointmentDate');
if (dateInput) dateInput.setAttribute('min', today);

// ===== BOOKING FORM =====
const form = document.getElementById('bookingForm');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    const txt = document.getElementById('submitText');
    const loader = document.getElementById('submitLoader');

    btn.disabled = true;
    txt.textContent = 'Booking...';
    loader.classList.remove('hidden');

    const payload = {
      name: document.getElementById('patientName').value.trim(),
      phone: document.getElementById('patientPhone').value.trim(),
      email: document.getElementById('patientEmail').value.trim(),
      whatsapp: document.getElementById('patientWhatsapp').value.trim() || document.getElementById('patientPhone').value.trim(),
      treatment: document.getElementById('treatment').value,
      date: document.getElementById('appointmentDate').value,
      time: document.getElementById('appointmentTime').value,
      firstVisit: document.getElementById('firstVisit').value,
      notes: document.getElementById('notes').value.trim(),
    };

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        const dateFormatted = new Date(payload.date).toLocaleDateString('en-IN', {
          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });
        document.getElementById('modalMessage').textContent =
          `${payload.name}, your appointment for ${payload.treatment} on ${dateFormatted} at ${payload.time} is confirmed. Check your email and WhatsApp for the confirmation details.`;
        document.getElementById('modalRef').textContent = `Reference: ${data.refId}`;
        document.getElementById('successModal').classList.remove('hidden');
        form.reset();
      } else {
        alert('Booking failed: ' + (data.message || 'Please try again or call us directly.'));
      }
    } catch (err) {
      alert('Unable to connect. Please call us at 78452 61103 to book your appointment.');
    } finally {
      btn.disabled = false;
      txt.textContent = 'Confirm Appointment';
      loader.classList.add('hidden');
    }
  });
}

function closeModal() {
  document.getElementById('successModal').classList.add('hidden');
}

// Close modal on overlay click
document.getElementById('successModal')?.addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// ===== SMOOTH SCROLL for nav links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 72;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ===== INTERSECTION OBSERVER for fade-in =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.service-card, .review-card, .why-card').forEach(el => {
  el.classList.add('fade-in');
  observer.observe(el);
});

// Add fade-in CSS dynamically
const fadeStyle = document.createElement('style');
fadeStyle.textContent = `
  .fade-in { opacity: 0; transform: translateY(20px); transition: opacity 0.5s ease, transform 0.5s ease; }
  .fade-in.visible { opacity: 1; transform: translateY(0); }
`;
document.head.appendChild(fadeStyle);

// ===== NOTE: Admin panel is accessible at /admin.html only =====
// It is NOT rendered on the public homepage.
