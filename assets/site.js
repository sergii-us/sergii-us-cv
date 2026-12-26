const hero = document.querySelector('.hero-calgary');
// Keep iPhone Safari's scroll animations off the JavaScript frame loop.
if (hero && /iPhone.*Version\/.*Safari\//.test(navigator.userAgent)
    && CSS.supports('animation-timeline: scroll(root block)')
    && CSS.supports('animation-range: 0px 100cqh')
    && CSS.supports('view-timeline-name: --story')) {
  document.body.classList.add('native-scroll');
  hero.querySelector('.panorama').hidden = false;
} else if (hero) {
  const name = hero.querySelector('.name');
  const photo = hero.querySelector('.portrait');
  const sky = hero.querySelector('.panorama');
  const skyline = sky.querySelector('img');
  const sun = sky.querySelector('.sun');
  const intro = hero.querySelector('.intro');
  const hello = hero.querySelector('.hello');
  const ring = hero.querySelector('.ring');
  const narrowScreen = matchMedia('(max-width:760px), (max-aspect-ratio:6/5)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = n => Math.min(1, Math.max(0, n));
  const smooth = n => { const t = clamp(n); return t*t*(3-2*t); };
  const shift = (x, y) => 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
  const scale = k => ' scale(' + k + ')';
  const rotate = a => ' rotate(' + a + 'deg)';
  const start = scrollY || reduced.matches ? -Infinity : performance.now();
  let width, height, landscapeHeight;
  let frame = 0, lastTime = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;

  function paint(now) {
    frame = 0;
    const narrow = narrowScreen.matches;
    const s = reduced.matches ? 0 : clamp(scrollY / height);
    const p = s * (2 - s);
    const enter = reduced.matches ? 0 : Math.pow(1 - clamp((now - start) / 880), 4);

    // Ease the pointer independently so the skyline follows scroll immediately.
    const damping = 1 - Math.exp(-Math.min(now - lastTime, 32) / 105);
    lastTime = now;
    x += (targetX - x) * damping;
    y += (targetY - y) * damping;
    if (Math.abs(targetX - x) < .001) x = targetX;
    if (Math.abs(targetY - y) < .001) y = targetY;
    const dx = x * Math.min(width * .014, 24) * (1 - p);
    const dy = y * Math.min(height * .012, 12) * (1 - p);
    const rise = smooth(s / .415);
    const base = Math.max(0, landscapeHeight * .78 - height * (narrow ? .265 : .174));
    const lift = base * (1-rise) + Math.max(0, dy) + height * .06 * enter;
    const skyOffset = height * ((narrow ? .13 : .29) * (1-rise) + .025 * enter);
    sky.style.opacity = .86 + .14 * rise;
    sky.style.transform = shift(0, skyOffset);
    skyline.style.transform = 'translateX(-50%) ' +
      shift(-dx*2.8 + width*(narrow ? -.145-.045*rise : -.032*rise), lift-skyOffset);
    sun.style.transform = shift(width*(narrow ? .726 : .654) + dx*1.6,
      height*(narrow ? .59-.136*rise : .745-.32*rise) - skyOffset + dy) +
      ' translate(-50%,-50%)' + scale(.84+.3*rise);
    name.style.transform = shift(dx, dy-height*.096*p) + scale(1+.056*p);
    photo.style.transform = 'translateX(-50%) ' + shift(dx*1.18-width*.027*rise,
      height*((narrow ? .12 : .343)*p + .05*enter)) + scale(1+.155*p);
    intro.style.opacity = hello.style.opacity = 1-smooth((s-.026)/(narrow ? .27 : .135));
    intro.style.transform = shift(-dx*.36, -height*(narrow ? .02 : .15)*rise);
    hello.style.transform = shift(dx, -height*.13*rise) + rotate(-7+dx*.14);
    ring.style.transform = rotate(dx-186*p);
    if (x !== targetX || y !== targetY || enter > 0) queue();
  }

  function queue() {
    if (!frame && !reduced.matches && scrollY < height) frame = requestAnimationFrame(paint);
  }
  function center() {
    targetX = targetY = 0;
    queue();
  }
  function point(event) {
    if (event.pointerType !== 'mouse' || !mouse.matches || reduced.matches) return;
    const v = (event.clientY + scrollY) / height;
    if (v > 1) return center();
    targetX = 2 * event.clientX / width - 1;
    targetY = 2 * v - 1;
    queue();
  }
  function resize() {
    cancelAnimationFrame(frame);
    width = hero.clientWidth;
    height = hero.clientHeight;
    landscapeHeight = skyline.clientHeight;
    x = y = targetX = targetY = 0;
    paint(performance.now());
  }
  sky.hidden = false;
  window.addEventListener('pointermove', point, { passive: true });
  document.documentElement.addEventListener('pointerleave', center);
  window.addEventListener('blur', center);
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('pageshow', resize);
  reduced.addEventListener('change', resize);
  resize();

  if (document.body.classList.contains('story-motion')) {
    const scenes = [...document.querySelectorAll('.retro,.city-pair,.retail-art,.window-view,.snapshot,.city')];
    let storyFrame = 0;
    function drawStories() {
      storyFrame = 0;
      if (reduced.matches) return;
      const viewport = window.innerHeight;
      const boxes = scenes.map(el => el.getBoundingClientRect());
      scenes.forEach((el, i) => {
        const {top, bottom, height} = boxes[i];
        if (bottom < -height * .2 || top > viewport + height * .2) return;
        const position = (top + height / 2 - viewport * .43) / (viewport * .5 + height * .35);
        // Average the two preview curves at each scroll position.
        const soft = Math.max(-1, Math.min(1, position));
        const strong = 1.4 * Math.tanh(2 * position);
        el.style.setProperty('--travel', ((soft + strong) / 2).toFixed(4));
      });
    }
    function scheduleStories() {
      if (!storyFrame && !reduced.matches) storyFrame = requestAnimationFrame(drawStories);
    }
    window.addEventListener('scroll', scheduleStories, { passive: true });
    window.addEventListener('resize', scheduleStories);
    window.addEventListener('pageshow', scheduleStories);
    reduced.addEventListener('change', scheduleStories);
    scheduleStories();
  }
}

const filters = document.querySelector('.selectors');
if (filters) {
  const buttons = filters.querySelectorAll('button');
  const notes = document.querySelectorAll('.note');
  const chapters = document.querySelectorAll('.chapter');
  const count = document.querySelector('#total');
  function filter() {
    const current = Array.from(buttons).find(b => b.textContent.toLowerCase() === location.hash.slice(1)) || buttons[0];
    buttons.forEach(button => button.setAttribute('aria-pressed', button === current));
    let shown = 0;
    notes.forEach(note => {
      note.hidden = current !== buttons[0] && note.dataset.tag !== current.textContent;
      if (!note.hidden) shown++;
    });
    chapters.forEach(chapter => {
      chapter.hidden = !chapter.querySelector('.note:not([hidden])');
    });
    count.textContent = shown + ' items shown';
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    const topic = button === buttons[0] ? '' : '#' + button.textContent.toLowerCase();
    if (topic !== location.hash) history.pushState(null, '', location.href.split('#')[0] + topic);
    filter();
  }));
  document.querySelector('.archive').addEventListener('click', event => {
    if (event.target.closest('a[href^="#"]') && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      chapters.forEach(chapter => chapter.hidden = false);
      notes.forEach(note => note.hidden = false);
    }
  });
  window.addEventListener('popstate', filter);
  window.addEventListener('hashchange', filter);
  filters.hidden = false;
  filter();
}

const distance = document.querySelector('.distance input');
if (distance) {
  const layouts = document.querySelector('.signs .pair');
  function resizeSigns() {
    const size = 100 - distance.valueAsNumber;
    layouts.style.setProperty('--size', size / 100);
    distance.setAttribute('aria-valuetext', size + '% of full size');
  }
  distance.parentElement.hidden = false;
  distance.addEventListener('input', resizeSigns);
  resizeSigns();
}
