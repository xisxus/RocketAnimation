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

function dist(a, b){
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function buildRoundedPath(points, radius){
  let d = `M ${points[0].x} ${points[0].y} `;
  for(let i=1; i<points.length-1; i++){
    const p0 = points[i-1], p1 = points[i], p2 = points[i+1];
    const d0 = dist(p0, p1), d1 = dist(p1, p2);
    const r = Math.min(radius, d0/2, d1/2);
    const t0 = d0 ? r/d0 : 0, t1 = d1 ? r/d1 : 0;
    const start = { x: p1.x + (p0.x - p1.x)*t0, y: p1.y + (p0.y - p1.y)*t0 };
    const end   = { x: p1.x + (p2.x - p1.x)*t1, y: p1.y + (p2.y - p1.y)*t1 };
    d += `L ${start.x} ${start.y} Q ${p1.x} ${p1.y}, ${end.x} ${end.y} `;
  }
  const last = points[points.length-1];
  d += `L ${last.x} ${last.y}`;
  return d;
}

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

  // turn card centers into an orthogonal (L-shaped) route: drop straight
  // down from each card, then swing sideways into the next one.
  const waypoints = [pts[0]];
//   for(let i=0; i<pts.length-1; i++){
//     const p1 = pts[i], p2 = pts[i+1];
//     waypoints.push({ x: p1.x, y: p2.y }); // the corner of the L
//     waypoints.push(p2);
//   }

  for(let i=0; i<pts.length-1; i++){
    const p1 = pts[i], p2 = pts[i+1];
    waypoints.push({ x: p2.x, y: p1.y }); // আগে ডানে যাবে
    waypoints.push(p2);
    }


  const d = buildRoundedPath(waypoints, 42);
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
  let delay = 0.00; 
 // progress = Math.max(0, Math.min(1, progress - delay));

  progress = Math.max(0, Math.min(1, progress - delay));

  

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