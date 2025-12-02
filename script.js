
/* script.js - Implementación de elementos dinámicos */

/* --- Utility: select images from folder and build slider --- */
const imageFolder = 'imag';
const imageFiles = ['carnavales_mexicanos.jpg','dia_muertos.jpg','flores_cempasuchil.jpg']; // from project

function buildSlider() {
  const slides = document.getElementById('slides');
  const dots = document.getElementById('dots');
  imageFiles.forEach((file, idx) => {
    const img = document.createElement('img');
    img.src = `${imageFolder}/${file}`;
    img.alt = `Galería imagen ${idx+1}`;
    img.setAttribute('role','img');
    slides.appendChild(img);

    const dot = document.createElement('button');
    dot.setAttribute('aria-label', 'Ir a la imagen ' + (idx+1));
    dot.dataset.index = idx;
    if (idx===0) dot.classList.add('active');
    dots.appendChild(dot);
    dot.addEventListener('click', () => goToSlide(idx));
  });
  // adjust slides width by wrapping images in a flex row handled by CSS
}

let current = 0;
let slideInterval = null;
function showSlide(index) {
  const slides = document.getElementById('slides');
  const total = imageFiles.length;
  if (index < 0) index = total - 1;
  if (index >= total) index = 0;
  current = index;
  const width = slides.clientWidth || slides.offsetWidth || slides.scrollWidth;
  // Use transform based on index and image width (100% per image)
  slides.style.transform = `translateX(${-index * 100}%)`;
  // update dots
  const dotButtons = document.querySelectorAll('.slider-dots button');
  dotButtons.forEach((b,i)=> b.classList.toggle('active', i===index));
}

function nextSlide(){ showSlide(current+1); }
function prevSlide(){ showSlide(current-1); }
function goToSlide(i){ showSlide(i); resetInterval(); }

function startInterval(){ slideInterval = setInterval(nextSlide, 4000); }
function resetInterval(){ if (slideInterval) { clearInterval(slideInterval); startInterval(); } }

/* --- Dropdown menu behavior (mouseover / mouseout) --- */
function enableDropdowns() {
  // If there is a submenu, show/hide it on mouseover for desktop and click for touch
  const nav = document.querySelector('.main-nav');
  if (!nav) return;
  // create submenu for 'Gastronomía' (example)
  const links = Array.from(nav.querySelectorAll('a'));
  const gasIndex = links.findIndex(a => /gastronom/i.test(a.textContent));
  if (gasIndex >= 0) {
    const parent = links[gasIndex];
    const submenu = document.createElement('div');
    submenu.className = 'submenu';
    submenu.setAttribute('role','menu');
    submenu.innerHTML = `<a href="#" role="menuitem">Platillos Típicos</a><a href="#" role="menuitem">Bebidas</a><a href="#" role="menuitem">Dulces</a>`;
    parent.parentNode.insertBefore(submenu, parent.nextSibling);
    // styles for submenu (basic)
    submenu.style.position='absolute'; submenu.style.background='#fff'; submenu.style.padding='0.6rem'; submenu.style.border='1px solid #ccc'; submenu.style.display='none'; submenu.style.zIndex=20;
    parent.addEventListener('mouseover', ()=> submenu.style.display='block');
    parent.addEventListener('mouseout', ()=> submenu.style.display='none');
    submenu.addEventListener('mouseover', ()=> submenu.style.display='block');
    submenu.addEventListener('mouseout', ()=> submenu.style.display='none');
    // keyboard accessibility: open on focus, close on blur
    parent.addEventListener('focus', ()=> submenu.style.display='block');
    parent.addEventListener('blur', ()=> submenu.style.display='none');
  }
}

/* --- Greeting personalization by hour and language --- */
const greetings = {
  es: { morning: '¡Buenos días!', afternoon: '¡Buenas tardes!', evening: '¡Buenas noches!' },
  en: { morning: 'Good morning!', afternoon: 'Good afternoon!', evening: 'Good evening!' },
  pt: { morning: 'Bom dia!', afternoon: 'Boa tarde!', evening: 'Boa noite!' }
};

function updateGreetingByTime(lang='es') {
  const now = new Date();
  const hour = now.getHours();
  let part = 'morning';
  if (hour >= 12 && hour < 18) part = 'afternoon';
  if (hour >= 18) part = 'evening';
  const greet = (greetings[lang] && greetings[lang][part]) || greetings['es'][part];
  const greetingEl = document.getElementById('greeting');
  greetingEl.textContent = greet + ' ' + (lang==='es' ? 'Bienvenido a Festivales de México.' : lang==='en' ? 'Welcome to Festivals of Mexico.' : 'Bem-vindo aos Festivais do México.');
}

/* --- Cultural navigation adjustments based on browser language --- */
function adjustNavigationByLocale() {
  const userLang = navigator.language || navigator.userLanguage || 'es';
  const nav = document.querySelector('.main-nav');
  if (!nav) return;
  // If user's language is English, rename some items
  const links = Array.from(nav.querySelectorAll('a'));
  links.forEach(a => {
    if (userLang.startsWith('en')) {
      if (/Inicio/i.test(a.textContent)) a.textContent = 'Home';
      if (/Gastronom/i.test(a.textContent)) a.textContent = 'Cuisine';
      if (/Contacto/i.test(a.textContent)) a.textContent = 'Contact';
    } else if (userLang.startsWith('pt')) {
      if (/Inicio/i.test(a.textContent)) a.textContent = 'Início';
      if (/Gastronom/i.test(a.textContent)) a.textContent = 'Gastronomia';
      if (/Contacto/i.test(a.textContent)) a.textContent = 'Contato';
    } else {
      // keep Spanish by default
    }
  });
}

/* --- Initialization on DOMContentLoaded --- */
document.addEventListener('DOMContentLoaded', () => {
  buildSlider();
  enableDropdowns();
  adjustNavigationByLocale();
  // Set greeting according to detected language initially
  const detected = (navigator.language || 'es').slice(0,2);
  const select = document.getElementById('lang-select');
  if (select) select.value = detected.startsWith('es') ? 'es' : detected;
  updateGreetingByTime(select.value || 'es');
  // interval for greeting change if user keeps tab open across hour boundaries
  setInterval(()=> updateGreetingByTime(select.value || 'es'), 60*1000);
  // slider controls
  document.getElementById('nextBtn').addEventListener('click', ()=> { nextSlide(); resetInterval(); });
  document.getElementById('prevBtn').addEventListener('click', ()=> { prevSlide(); resetInterval(); });
  startInterval();
  // language selector change
  select.addEventListener('change', (e)=> {
    updateGreetingByTime(e.target.value);
    // also adjust labels
    adjustNavigationByLocale();
  });
  // make slides responsive by setting width percentages
  const slides = document.getElementById('slides');
  slides.style.width = (imageFiles.length * 100) + '%';
  slides.querySelectorAll('img').forEach(img => {
    img.style.width = (100 / imageFiles.length) + '%';
  });
});
