'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const bangla = number => String(number).replace(/\d/g, n => '০১২৩৪৫৬৭৮৯'[n]);

// One audio element stays mounted across the entire story.
const song = $('#music');
const musicButton = $('#music-button');
let userPaused = false;
song.volume = 0.63;
song.loop = true;

function syncMusic() {
  const playing = !song.paused && !song.ended;
  musicButton.classList.toggle('playing', playing);
  musicButton.setAttribute('aria-pressed', String(playing));
  musicButton.setAttribute('aria-label', playing ? 'গান থামাও' : 'গান চালাও');
  $('#music-label').textContent = playing ? 'Music On' : 'Play Music';
}
function playSong() {
  if (!userPaused && song.paused) song.play().catch(syncMusic);
}
['playing', 'play', 'pause', 'ended', 'error'].forEach(name => song.addEventListener(name, syncMusic));
musicButton.addEventListener('click', () => {
  userPaused = !song.paused;
  if (userPaused) song.pause();
  else playSong();
});
// Browsers that block autoplay allow sound after a genuine click or keyboard action.
document.addEventListener('click', event => {
  if (!musicButton.contains(event.target)) playSong();
}, true);
syncMusic();
playSong();

// Small glints stay behind the photographs and the controls.
const dust = $('.pixie-dust');
for (let i = 0; i < 44; i++) {
  const light = document.createElement('i');
  if (i % 3 === 0) light.className = 'glow';
  light.style.cssText = 'left:' + ((i * 79 + 7) % 101) + '%;top:' + ((i * 53 + 16) % 89 + 4) +
    '%;--d:' + (i % 3 === 0 ? 4 : 8 + (i * 13 % 19)) +
    'px;--time:' + (1.1 + (i % 8) / 5) + 's;--offset:-' + (i % 10) * .3 + 's';
  dust.appendChild(light);
}

// Lightweight confetti: draw only while pieces are moving, at most 250 at once.
const canvas = $('#confetti');
const brush = canvas.getContext('2d');
const colors = ['#fb4797','#ffcb26','#9551ec','#ffc4dc','#32dac7','#599ef9','#ff905c'];
let pieces = [], paintLoop = 0, lastFrame = 0;
function fitCanvas() {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * scale);
  canvas.height = Math.round(innerHeight * scale);
  brush.setTransform(scale, 0, 0, scale, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function burst(amount, hearts = false, origin) {
  if (reduced.matches) return;
  for (let i = 0; i < amount; i++) {
    const side = i % 2;
    pieces.push({
      x:origin ? origin.x : innerWidth * (side ? .92 : .08),
      y:origin ? origin.y : innerHeight * .77,
      vx:origin ? (Math.random() - .5) * 320 : (side ? -1 : 1) * (Math.random() * .52 + .03) * innerWidth,
      vy:origin ? -80 - Math.random() * 200 : -(.79 + Math.random() * .85) * innerHeight,
      gravity:origin ? 520 : innerHeight * 1.64, color:hearts ? ['#ff438c','#ff80b2','#d94ab1'][i%3] : colors[i%colors.length],
      size:(hearts ? 10 : 5) + Math.random() * (hearts ? 12 : 7),
      rot:Math.random() * 6, spin:(Math.random() - .5) * 11, hearts, life:origin ? .88 : 2.7
    });
  }
  pieces = pieces.slice(-250);
  if (!paintLoop) {
    lastFrame = performance.now();
    paintLoop = requestAnimationFrame(paint);
  }
}
function paint(now) {
  const t = Math.max(0, (now - lastFrame) / 1000);
  lastFrame = now;
  brush.clearRect(0, 0, innerWidth, innerHeight);
  pieces = pieces.filter(p => p.life > 0 && p.y < innerHeight + 48);
  for (const p of pieces) {
    p.life -= t;
    p.x += p.vx * t;
    p.y += p.vy * t + .5 * p.gravity * t * t;
    p.vy += t * p.gravity;
    p.rot += p.spin * t;
    brush.save();
    brush.translate(p.x,p.y);
    brush.globalAlpha = Math.min(1, Math.max(0, p.life * 2));
    brush.fillStyle = p.color;
    const s = p.size;
    if (p.hearts) {
      brush.rotate(Math.sin(p.rot) * .5);
      brush.beginPath();
      brush.moveTo(0, s * .85);
      brush.bezierCurveTo(-1.7*s, -.1*s, -.54*s, -1.22*s, 0, -.46*s);
      brush.bezierCurveTo(.54*s, -1.22*s, 1.7*s, -.1*s, 0, s*.85);
      brush.fill();
    } else {
      brush.rotate(p.rot);
      brush.fillRect(-s/2, -s/2, s, s * 1.4 * Math.sin(p.rot));
    }
    brush.restore();
  }
  paintLoop = pieces.length ? requestAnimationFrame(paint) : 0;
}

// Six individually tappable candles, with a button to blow them all out at once.
const wax = ['#ff589a', '#9161ed', '#28d7c1', '#ffb73c', '#ff608f', '#59b8fa'];
const candles = wax.map((color, i) => {
  const candle = document.createElement('button');
  candle.className = 'candle';
  candle.style.setProperty('--wax',color);
  candle.setAttribute('aria-label',bangla(i+1) + ' নম্বর মোমবাতি নেভাও');
  candle.innerHTML = '<span class="candle-body"></span><span class="flame"></span>';
  candle.addEventListener('click', () => {
    const pos = candle.getBoundingClientRect();
    extinguish(candle);
    if (candles.every(c => c.disabled)) finishCake();
    else {
      const left = candles.filter(c => !c.disabled).length;
      $('#cake-hint').textContent = 'আর ' + bangla(left) + 'টা মোমবাতি বাকি!';
      burst(15, false, {x:pos.x + pos.width/2, y:pos.y + 12});
    }
  });
  $('#candles').appendChild(candle);
  return candle;
});
function extinguish(candle) {
  candle.disabled = true;
  candle.classList.add('out');
}
function startCake() {
  for (const candle of candles) {
    candle.disabled = false;
    candle.classList.remove('out');
  }
  $('#cake-title').textContent = 'মনে মনে একটা ইচ্ছে করো!';
  $('#cake-hint').textContent = 'এবার মোমবাতিগুলো ছুঁয়ে ছুঁয়ে নেভাও।';
  $('#blow').hidden = false;
  $('#relight').hidden = $('#see-photos').hidden = true;
}
function finishCake() {
  $('#cake-title').textContent = 'শুভ জন্মদিন, মিঠু!';
  $('#cake-hint').textContent = 'তোমার সব ইচ্ছে পূরণ হোক!';
  $('#blow').hidden = true;
  $('#relight').hidden = $('#see-photos').hidden = false;
  $('#see-photos').focus({preventScroll:true});
  burst(195);
}
$('#blow').addEventListener('click', () => {
  candles.forEach(extinguish);
  finishCake();
});
$('#relight').addEventListener('click', () => {
  startCake();
  candles[0].focus({preventScroll:true});
});

// The last value in each entry adjusts the view within the album frame.
// The full-screen viewer always shows the entire original photograph.
const album = [
  ['baby.webp','এইটুকু ছিলে তুমি!','লাল কাপড়ে মোড়ানো ছোট্ট মিঠু',35],
  ['kiss.webp','একটা ছোট্ট চুমু','আদর করছে ছোট্ট মিঠু',24],
  ['smile.webp','দুটো ঝুঁটি আর কী হাসি!','হলুদ জামা আর দুই ঝুঁটিতে মিঠু',46],
  ['sunglasses.webp','চশমা পরে ঘুরতে যাই!','সানগ্লাস পরে বেড়াতে যাওয়ার সেলফি',46],
  ['together.webp','আমরা দুজন','হলুদ শাড়িতে মিঠুর সঙ্গে সেলফি',46],
  ['pond.webp','পুকুরপাড়ে একটুখানি রোদ','পুকুরের ধারে মেহেদি হাতে মিঠু',55],
  ['coral.jpg','লাল জামায় টুকটুকে মিঠু','উৎসবে লাল পোশাকে মিঠু',40],
  ['cozy.webp','শীতের মিষ্টি হাসি','রঙিন সোয়েটার পরে লাল চেয়ারে মিঠু',53],
  ['sari.jpg','শাড়ি পরে কী সুন্দর!','লাল শাড়ি আর মুক্তোর মালায় মিঠু',50],
  ['jewels.webp','মা লক্ষ্মী','টিকলি আর লাল টিপে মিঠু',38],
  ['sunshine.webp','হলুদ ফুলের মতো','হলুদ ফুল ছাপা ফ্রকে মিঠু',46],
  ['crown.webp','আজকের রাজকন্যা তুমি!','মুকুট পরে মিষ্টি হাসছে মিঠু',42]
];
const viewer = $('#full-photo');
let slideIndex = 0, timer = null, resumeShow = false;
const dots = album.map((item, i) => {
  const dot = document.createElement('button');
  dot.setAttribute('aria-label','ছবি ' + bangla(i+1) + ' • ' + item[1]);
  dot.addEventListener('click', () => browseTo(i));
  $('#dots').appendChild(dot);
  return dot;
});
function displayImage(element, i, decorative = false) {
  const [src, , description, y] = album[(i+album.length) % album.length];
  element.src = 'assets/photos/' + src;
  element.alt = decorative ? '' : description;
  element.style.objectPosition = '50% ' + y + '%';
}
function showPhoto(i) {
  slideIndex = (i + album.length) % album.length;
  displayImage($('#before'),slideIndex - 1,true);
  displayImage($('#after'),slideIndex + 1,true);
  displayImage($('#current'),slideIndex);
  $('#caption').textContent = album[slideIndex][1];
  $('#counter').textContent = bangla(slideIndex + 1) + ' / ' + bangla(album.length);
  dots.forEach((dot,index) => dot.setAttribute('aria-current', String(index === slideIndex)));
  const card = $('#enlarge');
  card.classList.remove('changed');
  void card.offsetWidth;
  card.classList.add('changed');
  if (viewer.open) showLarge();
}
function showLarge() {
  displayImage($('#large'),slideIndex);
  $('figcaption').textContent = album[slideIndex][1] + '  ·  ' + $('#counter').textContent;
}
function setSlideshow(run) {
  clearInterval(timer);
  timer = run ? setInterval(() => {
    if (!document.hidden) showPhoto(slideIndex + 1);
  }, 4200) : null;
  $('#slideshow use').setAttribute('href', run ? '#pause' : '#play');
  $('#slideshow').setAttribute('aria-label',run ? 'স্লাইডশো থামাও' : 'স্লাইডশো চালাও');
}
function browseTo(i) {
  if (!viewer.open) setSlideshow(false);
  showPhoto(i);
}
$('#slideshow').addEventListener('click', () => setSlideshow(!timer));
all('[data-step]').forEach(btn => btn.addEventListener('click', () => browseTo(slideIndex + Number(btn.dataset.step))));
$('#enlarge').addEventListener('click', () => {
  resumeShow = Boolean(timer);
  setSlideshow(false);
  showLarge();
  viewer.showModal();
});
$('#dismiss').addEventListener('click', () => viewer.close());
$('.viewer').addEventListener('click', event => {
  if (event.target === event.currentTarget) viewer.close();
});
viewer.addEventListener('close', () => {
  if (resumeShow && !$('#album').hidden) setSlideshow(true);
  resumeShow = false;
});
document.addEventListener('keydown', event => {
  if ($('#album').hidden || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    browseTo(slideIndex + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
for (const el of [$('.stack'), $('.viewer')]) {
  let start;
  el.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  },{passive:true});
  el.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      if (event.cancelable) event.preventDefault();
      browseTo(slideIndex + (dx < 0 ? 1 : -1));
    }
    start = null;
  }, {passive:false});
}

let loveTimer = 0;
$('#celebrate').addEventListener('click', () => {
  clearTimeout(loveTimer);
  $('#love').hidden = false;
  burst(96,true);
  loveTimer = setTimeout(() => { $('#love').hidden = true; },2300);
});

// Hash links also allow the browser's Back button to move through the story.
const scenes = all('.scene');
function openPage(name, initial = false) {
  pieces = [];
  const current = scenes.find(scene => scene.id === name) || $('#welcome');
  document.body.classList.toggle('reading', current.id === 'wish');
  if (viewer.open) viewer.close();
  setSlideshow(false);
  clearTimeout(loveTimer);
  $('#love').hidden = true;
  for (const s of scenes) s.hidden = s !== current;
  $('#home-button').hidden = current.id === 'welcome';
  if (current.id === 'cake') {
    startCake();
    burst(115);
  }
  if (current.id === 'album') {
    showPhoto(0);
    setSlideshow(!reduced.matches);
  }
  if (current.id === 'wish') burst(64,true);
  if (!initial) current.querySelector('h1,h2').focus({preventScroll:true});
  window.scrollTo(0,0);
}
all('[data-go]').forEach(button => button.addEventListener('click', () => {
  const name = button.dataset.go;
  // Some local-file browsers restrict history writes. The buttons still work there.
  try { history.pushState(null,'','#' + name); } catch { /* keep navigation in memory */ }
  openPage(name);
}));
window.addEventListener('popstate', () => openPage(location.hash.slice(1)));
openPage(location.hash.slice(1),true);
