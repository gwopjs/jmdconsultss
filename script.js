const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  nav.classList.remove('open');
}

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !open);
});

nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.nav-wrap')) closeMenu();
});

const countdown = document.querySelector('#countdown');
const tasterStart = new Date('2026-12-12T12:00:00+00:00').getTime();
const tasterEnd = tasterStart + 2 * 60 * 60 * 1000;

function updateCountdown() {
  const remaining = tasterStart - Date.now();
  if (remaining <= 0) {
    countdown.textContent = Date.now() < tasterEnd ? 'Session underway' : 'Session date passed';
    return;
  }

  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);
  countdown.textContent = days ? `${days}d ${hours}h` : `${hours}h ${minutes}m`;
}

updateCountdown();
window.setInterval(updateCountdown, 60_000);

const gallery = document.querySelector('.gallery-track');
const slides = [...document.querySelectorAll('.gallery-slide')];
slides.forEach((slide, index) => {
  slide.setAttribute('role', 'button');
  slide.setAttribute('tabindex', '0');
  slide.setAttribute('aria-label', `View full-size photo ${index + 1}: ${slide.querySelector('img').alt}`);
});
let activeSlide = 0;
let touchStartX = null;

function showSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, position) => {
    const active = position === activeSlide;
    slide.classList.toggle('active', active);
    if (active) slide.setAttribute('aria-current', 'true');
    else slide.removeAttribute('aria-current');
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  gallery.scrollTo({
    left: slides[activeSlide].offsetLeft - gallery.offsetLeft,
    behavior: reducedMotion ? 'auto' : 'smooth',
  });
}

document.querySelector('.gallery-arrow.prev').addEventListener('click', () => showSlide(activeSlide - 1));
document.querySelector('.gallery-arrow.next').addEventListener('click', () => showSlide(activeSlide + 1));

gallery.addEventListener('keydown', (event) => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.closest('.gallery-slide')) {
    event.preventDefault();
    openGalleryAt(slides.indexOf(event.target.closest('.gallery-slide')));
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    showSlide(activeSlide - 1);
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    showSlide(activeSlide + 1);
  }
});

gallery.addEventListener('click', (event) => {
  const slide = event.target.closest('.gallery-slide');
  if (slide) openGalleryAt(slides.indexOf(slide));
});

gallery.addEventListener('touchstart', (event) => {
  touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

gallery.addEventListener('touchend', (event) => {
  if (touchStartX === null) return;
  const distance = event.changedTouches[0].screenX - touchStartX;
  if (Math.abs(distance) > 45) showSlide(activeSlide + (distance < 0 ? 1 : -1));
  touchStartX = null;
}, { passive: true });

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.event-layout, .video-layout, .about-grid, .programme-card, .outcomes, .benefit-row, .team-heading, .team-lead, .team-card, .review-card').forEach((element) => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}

showSlide(0);


const chatToggle = document.querySelector('.chat-toggle');
const chatPanel = document.querySelector('#chat-panel');
const chatClose = document.querySelector('.chat-close');
function setChatOpen(open) {
  chatToggle.setAttribute('aria-expanded', String(open));
  chatPanel.hidden = !open;
  if (open) chatClose.focus();
  else chatToggle.focus();
}
chatToggle.addEventListener('click', () => setChatOpen(chatPanel.hidden));
chatClose.addEventListener('click', () => setChatOpen(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !chatPanel.hidden) setChatOpen(false);
});

const hero = document.querySelector('.hero');
const heroPhoto = document.querySelector('[data-parallax]');
const heroCanvas = document.querySelector('.hero-canvas');
const wallpaper = heroCanvas?.getContext('2d');
if (wallpaper) {
  const cursor = { x: 0, y: 0, targetX: 0, targetY: 0, velocityX: 0, velocityY: 0, energy: 0, targetEnergy: 0 };
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let lastFrameTime = 0;

  function sizeWallpaper() {
    const bounds = hero.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = bounds.width;
    height = bounds.height;
    heroCanvas.width = Math.round(width * pixelRatio);
    heroCanvas.height = Math.round(height * pixelRatio);
    wallpaper.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    cursor.x = Math.min(cursor.x || width * 0.5, width);
    cursor.y = Math.min(cursor.y || height * 0.5, height);
    cursor.targetX = cursor.x;
    cursor.targetY = cursor.y;
    paintWallpaper(performance.now());
  }

  function paintWallpaper(time) {
    if (!width || !height) return;
    const elapsed = lastFrameTime ? Math.min(time - lastFrameTime, 50) : 16;
    lastFrameTime = time;
    const motionTime = reducedMotion ? 0 : time * 0.00062;
    if (reducedMotion) {
      cursor.x = cursor.targetX;
      cursor.y = cursor.targetY;
      cursor.energy = cursor.targetEnergy;
    } else {
      const seconds = elapsed / 1000;
      const spring = 105;
      const damping = 20;
      cursor.velocityX += (cursor.targetX - cursor.x) * spring * seconds;
      cursor.velocityY += (cursor.targetY - cursor.y) * spring * seconds;
      const drag = Math.exp(-damping * seconds);
      cursor.velocityX *= drag;
      cursor.velocityY *= drag;
      cursor.x += cursor.velocityX * seconds;
      cursor.y += cursor.velocityY * seconds;
      const energyEase = 1 - Math.exp(-elapsed / 290);
      cursor.energy += (cursor.targetEnergy - cursor.energy) * energyEase;
    }
    wallpaper.clearRect(0, 0, width, height);

    const strands = 18;
    const steps = Math.ceil(width / 8);
    const cursorSpeed = Math.hypot(cursor.velocityX, cursor.velocityY);
    for (let strand = 0; strand < strands; strand += 1) {
      const position = strand / (strands - 1);
      const baseY = height * (0.08 + position * 0.84);
      const phase = strand * 0.61;
      wallpaper.beginPath();
      for (let step = 0; step <= steps; step += 1) {
        const x = (step / steps) * width;
        const wave = Math.sin(x * 0.0035 - motionTime * (1.05 + position * 0.45) + phase) * 25
          + Math.sin(x * 0.0016 + motionTime * 0.72 + phase * 0.6) * 32;
        const y = baseY + wave;
        const dx = x - cursor.x;
        const dy = y - cursor.y;
        const distance = Math.hypot(dx, dy);
        const influence = Math.exp(-0.5 * ((dx * dx) / 52000 + (dy * dy) / 37000)) * cursor.energy;
        const pull = Math.tanh((cursor.y - y) / 150) * 58;
        const ripple = Math.sin(distance * 0.018 - motionTime * 5 + phase) * 22
          * Math.exp(-distance / 280) * cursor.energy;
        const wake = cursorSpeed > 1 ? Math.tanh((dx * cursor.velocityX + dy * cursor.velocityY) / (cursorSpeed * 110)) * Math.min(cursorSpeed * 0.06, 28) : 0;
        const bend = (pull * 0.72 + ripple + wake) * influence;
        if (step === 0) wallpaper.moveTo(x, y + bend);
        else wallpaper.lineTo(x, y + bend);
      }
      const palette = strand % 5 === 0
        ? `rgba(230, 193, 109, ${0.28 + (strand % 3) * 0.02})`
        : `rgba(98, 209, 206, ${0.25 + (strand % 4) * 0.02})`;
      wallpaper.strokeStyle = palette;
      wallpaper.lineWidth = strand % 4 === 0 ? 1.6 : 0.9;
      wallpaper.stroke();
    }

    if (!reducedMotion) requestAnimationFrame(paintWallpaper);
  }

  hero.addEventListener('pointermove', (event) => {
    const bounds = hero.getBoundingClientRect();
    cursor.targetX = event.clientX - bounds.left;
    cursor.targetY = event.clientY - bounds.top;
    cursor.targetEnergy = 1;
    if (heroPhoto && !reducedMotion) {
      const x = cursor.targetX / bounds.width - 0.5;
      const y = cursor.targetY / bounds.height - 0.5;
      heroPhoto.style.setProperty('--photo-x', `${Math.round(x * -7)}px`);
      heroPhoto.style.setProperty('--photo-y', `${Math.round(y * -7)}px`);
    }
    if (reducedMotion) paintWallpaper(0);
  }, { passive: true });

  hero.addEventListener('pointerleave', () => {
    cursor.targetEnergy = 0;
    if (heroPhoto) {
      heroPhoto.style.setProperty('--photo-x', '0px');
      heroPhoto.style.setProperty('--photo-y', '0px');
    }
    if (reducedMotion) paintWallpaper(0);
  });

  if ('ResizeObserver' in window) new ResizeObserver(sizeWallpaper).observe(hero);
  else window.addEventListener('resize', sizeWallpaper, { passive: true });
  sizeWallpaper();
  if (!reducedMotion) requestAnimationFrame(paintWallpaper);
}


const galleryDialog = document.querySelector('#gallery-dialog');
const galleryDialogGrid = document.querySelector('.gallery-dialog-grid');
const galleryOpen = document.querySelector('.gallery-open');
const galleryClose = document.querySelector('.gallery-dialog-close');
const galleryLightbox = document.querySelector('.gallery-lightbox');
const galleryLightboxImage = document.querySelector('.gallery-lightbox-image');
const galleryLightboxCaption = document.querySelector('.gallery-lightbox-caption');
const galleryLightboxHelp = document.querySelector('.gallery-lightbox-help');
const galleryLightboxBack = document.querySelector('.gallery-lightbox-close');
let lightboxIndex = 0;
let galleryReturnFocus = null;
galleryDialogGrid.setAttribute('aria-label', 'JMD Consults photo gallery');
slides.forEach((slide, index) => {
  const photo = slide.cloneNode(true);
  photo.classList.remove('active');
  photo.classList.add('gallery-dialog-photo');
  photo.removeAttribute('aria-label');
  photo.removeAttribute('aria-current');
  photo.setAttribute('role', 'button');
  photo.setAttribute('tabindex', '0');
  photo.setAttribute('aria-label', `Open full-size photo ${index + 1}: ${photo.querySelector('img').alt}`);
  photo.dataset.photoIndex = index;
  galleryDialogGrid.append(photo);
});
galleryOpen.addEventListener('click', () => {
  galleryReturnFocus = galleryOpen;
  galleryLightbox.hidden = true;
  galleryDialogGrid.hidden = false;
  galleryDialogGrid.scrollTop = 0;
  galleryDialog.showModal();
  galleryClose.focus({ preventScroll: true });
  galleryDialogGrid.scrollTop = 0;
});
galleryClose.addEventListener('click', () => galleryDialog.close());
function showFullPhoto(index) {
  lightboxIndex = (index + slides.length) % slides.length;
  const image = slides[lightboxIndex].querySelector('img');
  galleryLightboxImage.src = image.currentSrc || image.src;
  galleryLightboxImage.alt = image.alt;
  galleryLightboxCaption.textContent = image.alt;
  galleryLightboxHelp.textContent = `Photo ${lightboxIndex + 1} of ${slides.length}. Use the left and right arrow keys to browse.`;
  galleryDialogGrid.hidden = true;
  galleryLightbox.hidden = false;
  galleryLightboxBack.focus({ preventScroll: true });
}
function openGalleryAt(index) {
  galleryReturnFocus = slides[index] || galleryOpen;
  if (!galleryDialog.open) galleryDialog.showModal();
  showFullPhoto(index);
}
function closeFullPhoto() {
  galleryLightbox.hidden = true;
  galleryDialogGrid.hidden = false;
  galleryDialogGrid.querySelector(`[data-photo-index="${lightboxIndex}"]`)?.focus({ preventScroll: true });
}
galleryDialogGrid.addEventListener('click', (event) => {
  const photo = event.target.closest('.gallery-dialog-photo');
  if (photo) showFullPhoto(Number(photo.dataset.photoIndex));
});
galleryDialogGrid.addEventListener('keydown', (event) => {
  const photo = event.target.closest('.gallery-dialog-photo');
  if (photo && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    showFullPhoto(Number(photo.dataset.photoIndex));
  }
});
galleryLightboxBack.addEventListener('click', closeFullPhoto);
document.querySelector('.gallery-lightbox-prev').addEventListener('click', () => showFullPhoto(lightboxIndex - 1));
document.querySelector('.gallery-lightbox-next').addEventListener('click', () => showFullPhoto(lightboxIndex + 1));
galleryDialog.addEventListener('keydown', (event) => {
  if (galleryLightbox.hidden) return;
  if (event.key === 'ArrowLeft') { event.preventDefault(); showFullPhoto(lightboxIndex - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); showFullPhoto(lightboxIndex + 1); }
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeFullPhoto(); }
});
galleryDialog.addEventListener('cancel', (event) => {
  if (!galleryLightbox.hidden) { event.preventDefault(); closeFullPhoto(); }
});
galleryDialog.addEventListener('click', (event) => {
  if (event.target === galleryDialog) galleryDialog.close();
});
galleryDialog.addEventListener('close', () => {
  galleryLightbox.hidden = true;
  galleryDialogGrid.hidden = false;
  galleryReturnFocus?.focus({ preventScroll: true });
});

