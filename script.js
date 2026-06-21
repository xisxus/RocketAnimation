// Starfield
(function buildStars(){
  const field = document.getElementById('starfield');
  const frag = document.createDocumentFragment();
  for(let i=0;i<150;i++){
    const s = document.createElement('span');
    s.className = 'star';
    s.style.left = Math.random()*100 + '%';
    s.style.top = Math.random()*100 + '%';
    const size = (Math.random()*2+1).toFixed(1);
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.setProperty('--d', (Math.random()*3+2).toFixed(2)+'s');
    s.style.setProperty('--delay', (Math.random()*4).toFixed(2)+'s');
    frag.appendChild(s);
  }
  field.appendChild(frag);
})();

// Rocket path
const wrapper = document.querySelector('.mission');
const cards = [...document.querySelectorAll('.card')];
const svg = document.getElementById('pathSvg');
const trail = document.getElementById('pathTrail');
const rocket = document.getElementById('rocket');

let totalLength = 0;

function buildPath(){
  const wrapRect = wrapper.getBoundingClientRect();
  const scrollY = window.scrollY || window.pageYOffset;
  const height = wrapper.offsetHeight;

  svg.setAttribute('width', wrapRect.width);
  svg.setAttribute('height', height);
  svg.style.width = wrapRect.width + 'px';
  svg.style.height = height + 'px';

  const pts = cards.map(card => {
    const r = card.getBoundingClientRect();
    return {
      x: r.left + r.width/2 - wrapRect.left,
      y: r.top + r.height/2 + scrollY - (wrapRect.top + scrollY)
    };
  });

  let d = `M ${pts[0].x} ${pts[0].y} `;
  for(let i=0; i<pts.length-1; i++){
    const p0 = pts[i-1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i+1];
    const p3 = pts[i+2] || p2;
    const c1x = p1.x + (p2.x - p0.x)/6;
    const c1y = p1.y + (p2.y - p0.y)/6;
    const c2x = p2.x - (p3.x - p1.x)/6;
    const c2y = p2.y - (p3.y - p1.y)/6;
    d += `C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y} `;
  }

  trail.setAttribute('d', d);
  totalLength = trail.getTotalLength();
  trail.style.strokeDasharray = totalLength;
  updateRocket();
}

function updateRocket(){
  if(!totalLength) return;
  const wrapRect = wrapper.getBoundingClientRect();
  const scrollY = window.scrollY || window.pageYOffset;
  const wrapTop = wrapRect.top + scrollY;
  const vh = window.innerHeight;

  const start = wrapTop - vh*0.6;
  const end = wrapTop + wrapper.offsetHeight - vh*0.4;
  let progress = (scrollY - start) / (end - start);
  progress = Math.max(0, Math.min(1, progress));

  trail.style.strokeDashoffset = totalLength * (1 - progress);

  const len = progress * totalLength;
  const pt = trail.getPointAtLength(len);
  const ahead = trail.getPointAtLength(Math.min(totalLength, len + 1));
  const angle = Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180/Math.PI;

  rocket.setAttribute('transform', `translate(${pt.x},${pt.y}) rotate(${angle})`);

  const activeIndex = Math.round(progress * (cards.length - 1));
  cards.forEach((c,i) => c.classList.toggle('active', i === activeIndex));
}

let ticking = false;
function onScroll(){
  if(!ticking){
    requestAnimationFrame(() => { updateRocket(); ticking = false; });
    ticking = true;
  }
}

function debounce(fn, wait){
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

window.addEventListener('scroll', onScroll, {passive:true});
window.addEventListener('resize', debounce(buildPath, 150));
window.addEventListener('load', buildPath);
if(document.fonts && document.fonts.ready){
  document.fonts.ready.then(buildPath);
}
