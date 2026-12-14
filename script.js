// Login, romantic phrase rotation, and lightweight canvas ambience.
const card = document.querySelector('#loginCard');
const form = document.querySelector('#loginForm');
const loginView = document.querySelector('#loginView');
const welcomeLetter = document.querySelector('#welcomeLetter');
const username = document.querySelector('#username');
const password = document.querySelector('#password');
const statusMessage = document.querySelector('#statusMessage');
const passwordToggle = document.querySelector('#passwordToggle');
const autofillButton = document.querySelector('#autofillButton');
const quoteBox = document.querySelector('#romanticQuote');
const canvas = document.querySelector('#petalCanvas');
const garden = document.querySelector('#gardenPanorama');
const flowerPrototype = document.querySelector('.tulip-svg');
const context = canvas.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const quotes = [
  'Un tulipán para cada pensamiento bonito que me regalas.',
  'En cada estrella encuentro una razón nueva para quererte.',
  'Que este jardín te recuerde que siempre floreces en mi corazón.',
  'Bajo este cielo infinito, mi lugar favorito sigue siendo a tu lado.'
];
const ambientLights = [];
const floatingPetals = [];
const celebrationPetals = [];
let quoteIndex = 0;
let quoteTimer;
let animationFrame;

function addGardenTulip(options = {}) {
  const flower = document.createElement('div');
  const flowerSvg = flowerPrototype.cloneNode(true);
  flower.className = 'garden-tulip';
  flowerSvg.setAttribute('aria-hidden', 'true');
  flower.style.setProperty('--left', `${options.left ?? Math.random() * 98 + 1}%`);
  flower.style.setProperty('--size', `${options.size ?? Math.random() * 115 + 92}px`);
  flower.style.setProperty('--ground', `${options.ground ?? Math.random() * 24 - 12}px`);
  flower.style.setProperty('--opacity', `${options.opacity ?? Math.random() * 0.3 + 0.62}`);
  flower.style.setProperty('--delay', `${options.delay ?? Math.random() * -8}s`);
  flower.style.setProperty('--sway-time', `${Math.random() * 3 + 5}s`);
  flower.style.setProperty('--hue', `${options.hue ?? Math.random() * 44 - 18}deg`);
  flower.append(flowerSvg);
  garden.append(flower);
  return flower;
}

[
  { left: 2, size: 198, opacity: 0.85 }, { left: 8, size: 112, opacity: 0.62 },
  { left: 14, size: 156, opacity: 0.72 }, { left: 20, size: 224, opacity: 0.82 },
  { left: 26, size: 126, opacity: 0.57 }, { left: 32, size: 178, opacity: 0.66 },
  { left: 39, size: 103, opacity: 0.52 }, { left: 50, size: 148, opacity: 0.55 },
  { left: 61, size: 118, opacity: 0.55 }, { left: 68, size: 204, opacity: 0.78 },
  { left: 74, size: 133, opacity: 0.64 }, { left: 80, size: 224, opacity: 0.86 },
  { left: 86, size: 155, opacity: 0.7 }, { left: 92, size: 192, opacity: 0.82 },
  { left: 98, size: 112, opacity: 0.65 }
].forEach((flower, index) => addGardenTulip({ ...flower, delay: -index * 0.48, hue: index % 3 * 3 - 3 }));

document.querySelector('.system-id').textContent = 'Celebrando el Día de los Tulipanes';
document.querySelector('.system-state').textContent = 'Un jardín para ti';
document.querySelector('.specimen-label').textContent = 'Un jardín eterno donde nunca llega el invierno';
document.querySelector('.specimen-caption').textContent = 'Un jardín eterno donde nunca llega el invierno';
document.querySelector('.side-readout').textContent = 'Para ti, mi Bonita';
document.querySelector('.brand-name').textContent = 'Para ti, mi Bonita';
document.querySelector('.eyebrow').textContent = 'Celebrando el Día de los Tulipanes';
document.querySelector('label[for="username"]').textContent = 'Tu usuario';
document.querySelector('label[for="password"]').textContent = 'Tu contraseña';
document.querySelector('#forgotLink').textContent = '¿Perdiste la llave de tu jardín?';
document.querySelector('.register-row > span').textContent = '¿Quieres florecer aquí?';
document.querySelector('#registerLink').textContent = 'Crear un rincón en el jardín';
document.querySelector('#pageTitle').innerHTML = '<span>Acceso privado:</span><em>solo para mi tulipán</em><span>más especial</span>';
document.querySelector('.intro').textContent = 'Hay un campo de tulipanes floreciendo detrás de esta puerta. Solo tú tienes la llave.';
username.placeholder = 'Ingresa tu usuario...';
password.placeholder = 'Escribe tu clave';
document.querySelector('.submit-button').lastChild.textContent = 'Entrar al jardín de tulipanes';
document.querySelector('.footer-lock').textContent = 'Un jardín hecho solo para ti';
document.querySelector('.form-footer > span:last-child').textContent = 'Con cariño, siempre';
document.querySelector('#welcomeTitle').textContent = 'Para ti, mi Bonita, la flor más hermosa de mi vida';
document.querySelector('.welcome-letter p').textContent = 'Dicen que los tulipanes simbolizan el amor sincero y la llegada de la primavera. Pero desde que llegaste a mi mundo, cada día florece con tu sonrisa. Quería regalarte este jardín eterno de tulipanes que nunca se marchitan, igual que lo que siento por ti.';
document.querySelector('.letter-signature').textContent = 'Con todo mi amor, hoy y siempre.';
document.querySelector('.letter-kicker').textContent = 'Feliz Día de los Tulipanes';
let bloomButton = document.querySelector('#bloomButton');
if (!bloomButton) {
  bloomButton = document.createElement('button');
  bloomButton.id = 'bloomButton';
  bloomButton.className = 'bloom-button';
  bloomButton.type = 'button';
  bloomButton.textContent = 'Hacer florecer más tulipanes';
  welcomeLetter.append(bloomButton);
}

function setStatus(message, state) {
  statusMessage.textContent = message;
  statusMessage.dataset.state = state;
}

// Draw ambient fireflies and celebratory petals on one shared animation loop.
function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  ambientLights.length = 0;

  const lightCount = Math.min(46, Math.floor(window.innerWidth / 30));
  for (let index = 0; index < lightCount; index += 1) {
    ambientLights.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 1.5 + 0.5,
      speed: Math.random() * 0.3 + 0.08,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.68 ? '197,168,128' : '221,143,156'
    });
  }
  floatingPetals.length = 0;
  for (let index = 0; index < 18; index += 1) {
    floatingPetals.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      velocityX: (Math.random() - 0.5) * 0.22,
      velocityY: Math.random() * 0.34 + 0.12,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.012,
      size: Math.random() * 4 + 2,
      life: 0.45,
      color: Math.random() > 0.5 ? '#c5a880' : '#e5a6b0'
    });
  }
  drawFrame();
}

function drawPetal(petal) {
  context.save();
  context.translate(petal.x, petal.y);
  context.rotate(petal.rotation);
  context.globalAlpha = Math.max(0, petal.life);
  context.fillStyle = petal.color;
  context.shadowBlur = 13;
  context.shadowColor = petal.color;
  context.beginPath();
  context.moveTo(0, -petal.size);
  context.bezierCurveTo(petal.size * 0.85, -petal.size * 0.45, petal.size * 0.72, petal.size * 0.7, 0, petal.size);
  context.bezierCurveTo(-petal.size * 0.72, petal.size * 0.7, -petal.size * 0.85, -petal.size * 0.45, 0, -petal.size);
  context.fill();
  context.restore();
}

function drawFrame() {
  const time = performance.now() / 1000;
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (const light of ambientLights) {
    if (!reducedMotion) {
      light.y += light.speed;
      light.x += Math.sin(time + light.phase) * 0.13;
      if (light.y > window.innerHeight + 4) {
        light.y = -4;
        light.x = Math.random() * window.innerWidth;
      }
    }
    const alpha = 0.14 + (Math.sin(time * 1.25 + light.phase) + 1) * 0.2;
    context.beginPath();
    context.fillStyle = `rgba(${light.color},${alpha})`;
    context.shadowBlur = 10;
    context.shadowColor = `rgba(${light.color},0.75)`;
    context.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
    context.fill();
  }

  for (const petal of floatingPetals) {
    drawPetal(petal);
    if (!reducedMotion) {
      petal.x += petal.velocityX + Math.sin(time + petal.rotation) * 0.08;
      petal.y += petal.velocityY;
      petal.rotation += petal.rotationSpeed;
      if (petal.y > window.innerHeight + 24) {
        petal.y = -20;
        petal.x = Math.random() * window.innerWidth;
      }
    }
  }

  for (let index = celebrationPetals.length - 1; index >= 0; index -= 1) {
    const petal = celebrationPetals[index];
    drawPetal(petal);
    if (!reducedMotion) {
      petal.x += petal.velocityX;
      petal.y += petal.velocityY;
      petal.velocityY += 0.035;
      petal.rotation += petal.rotationSpeed;
      petal.life -= 0.006;
    }
    if (petal.life <= 0 || petal.y > window.innerHeight + 30) celebrationPetals.splice(index, 1);
  }

  context.globalAlpha = 1;
  context.shadowBlur = 0;
  if (!reducedMotion) animationFrame = requestAnimationFrame(drawFrame);
}

function celebrate() {
  if (reducedMotion) return;
  const colors = ['#c5a880', '#ead4ac', '#e5a6b0', '#cf8190', '#fff0d8'];

  for (let index = 0; index < 68; index += 1) {
    const originX = Math.random() * window.innerWidth;
    celebrationPetals.push({
      x: originX,
      y: window.innerHeight + Math.random() * 80,
      velocityX: (Math.random() - 0.5) * 1.8,
      velocityY: -(Math.random() * 2.8 + 1.1),
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.12,
      size: Math.random() * 5 + 3,
      life: 1,
      color: colors[index % colors.length]
    });
  }
}

function rotateQuote() {
  quoteBox.classList.add('is-changing');
  window.setTimeout(() => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    quoteBox.textContent = quotes[quoteIndex];
    quoteBox.classList.remove('is-changing');
  }, 420);
}

resizeCanvas();
quoteTimer = window.setInterval(rotateQuote, 5200);
window.addEventListener('resize', () => {
  cancelAnimationFrame(animationFrame);
  resizeCanvas();
});

card.addEventListener('pointermove', (event) => {
  const bounds = card.getBoundingClientRect();
  card.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
  card.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
});
card.addEventListener('focusin', () => card.classList.add('is-focused'));
card.addEventListener('focusout', (event) => {
  if (!card.contains(event.relatedTarget)) card.classList.remove('is-focused');
});

passwordToggle.addEventListener('click', () => {
  const isVisible = password.type === 'text';
  password.type = isVisible ? 'password' : 'text';
  passwordToggle.setAttribute('aria-pressed', String(!isVisible));
  passwordToggle.setAttribute('aria-label', isVisible ? 'Mostrar contraseña' : 'Ocultar contraseña');
  password.focus();
});

autofillButton.addEventListener('click', () => {
  username.value = 'bonita';
  password.value = '123';
  setStatus('Tus llaves ya están listas, mi Bonita.', 'info');
});

form.addEventListener('input', (event) => {
  event.target.removeAttribute('aria-invalid');
  if (statusMessage.dataset.state === 'error') setStatus('', '');
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  card.classList.remove('is-denied', 'is-granted');
  const authorized = username.value === 'bonita' && password.value === '123';

  if (!authorized) {
    if (!username.value.trim()) username.setAttribute('aria-invalid', 'true');
    if (!password.value) password.setAttribute('aria-invalid', 'true');
    card.classList.add('is-denied');
    setStatus('Esa llave no abre nuestro jardín; inténtalo de nuevo, mi Bonita.', 'error');
    if (!username.value.trim()) username.focus();
    else if (!password.value) password.focus();
    window.setTimeout(() => card.classList.remove('is-denied'), 650);
    return;
  }

  username.removeAttribute('aria-invalid');
  password.removeAttribute('aria-invalid');
  clearInterval(quoteTimer);
  card.classList.add('is-granted');
  document.body.classList.add('garden-is-blooming');
  document.querySelectorAll('.garden-tulip').forEach((flower) => flower.classList.add('is-blooming'));
  for (let index = 0; index < 10; index += 1) {
    const flower = addGardenTulip({
      left: Math.random() * 98 + 1,
      size: Math.random() * 150 + 125,
      opacity: 0.94,
      hue: Math.random() * 10 - 5
    });
    flower.classList.add('is-blooming', 'is-new');
    window.setTimeout(() => flower.classList.remove('is-new'), 1250);
  }
  loginView.classList.add('is-leaving');
  celebrate();

  window.setTimeout(() => {
    loginView.hidden = true;
    welcomeLetter.hidden = false;
    welcomeLetter.focus();
  }, reducedMotion ? 0 : 460);
});

document.querySelector('#forgotLink').addEventListener('click', () => {
  setStatus('La señal de recuperación ya fue enviada a tu constelación.', 'info');
});

document.querySelector('#registerLink').addEventListener('click', () => {
  setStatus('Tu rincón del jardín estará listo muy pronto.', 'info');
});

bloomButton.addEventListener('click', () => {
  const flower = addGardenTulip({
    left: Math.random() * 94 + 3,
    size: Math.random() * 45 + 110,
    ground: 22,
    opacity: 0.98,
    hue: Math.random() * 10 - 5
  });
  flower.classList.add('is-new', 'is-blooming');
  document.body.classList.add('garden-is-blooming');
  celebrate();
  window.setTimeout(() => flower.classList.remove('is-new'), 1250);
});
