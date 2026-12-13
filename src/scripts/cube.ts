export function setupCube(explorer: HTMLElement) {
  const stage = explorer.querySelector<HTMLElement>('.stage')!;
  const cube = stage.querySelector<HTMLElement>('.cube')!;
  const faces = [...cube.querySelectorAll<HTMLElement>('[data-face]')];
  const links = [...explorer.querySelectorAll<HTMLAnchorElement>('.selectors a')];
  const selectors = explorer.querySelector<HTMLElement>('.selectors')!;
  const preview = explorer.querySelector<HTMLElement>('#division-preview')!;
  const summaries = [...explorer.querySelectorAll('article')];
  const current = summaries.findIndex(article => article.id === explorer.dataset.current);
  const leader = stage.querySelector('.leader line');
  const plate = new DOMMatrix().rotate(0, 90 * current, 0);
  const header = document.querySelector('header')!;
  let inset = 0;
  function motion() {
    if (document.documentElement.dataset.fx !== 'on') return false;
    const rect = stage.getBoundingClientRect();
    return rect.bottom > inset && rect.top < innerHeight;
  }
  const home = (i: number) => new DOMMatrix().rotateAxisAngle(1, 0, 0, -26)
    .rotateAxisAngle(0, 1, 0, -32 - 90 * i);

  let selected = -1;
  let view = home(Math.max(current, 0));
  let turn: Animation | undefined;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;

  function pointToLocation() {
    if (!leader) return;
    // Match the stage's 100 × 81.25 viewBox, 43cqw edge and 200cqw perspective.
    // The camera must lie in front of the plate, even when it's nearly edge-on.
    const face = view.multiply(plate);
    const visible = !turn && face.m33 * 200 > 21.5;
    leader.setAttribute('visibility', visible ? 'visible' : 'hidden');
    if (!visible) return;
    const { x, y, z } = face.transformPoint({ x: -.34 * 43, y: -.34 * 43, z: 21.5 });
    const scale = 200 / (200 - z);
    leader.setAttribute('x2', String(50 + scale * x));
    leader.setAttribute('y2', String(81.25 / 2 + scale * y));
  }

  function paint(duration = 0) {
    cube.style.transform = view.toString();
    pointToLocation();
    // Project the side normals onto a light above and to the left of the viewer.
    const front = view.m33 - .45 * view.m31 - .35 * view.m32;
    const right = view.m13 - .45 * view.m11 - .35 * view.m12;
    const light = [front, right, -front, -right];
    faces.forEach((face, i) => {
      face.style.setProperty('--shade', String(.32 * (1 - Math.max(0, Math.min(1, light[i])))));
      face.style.setProperty('--fade', duration + 'ms');
    });
  }

  function stop() {
    if (turn) {
      view = new DOMMatrix(getComputedStyle(cube).transform);
      turn.cancel();
      turn = undefined;
      paint();
    }
  }

  function alignIndicator() {
    const link = links[selected];
    selectors.style.setProperty('--tab-x', link.offsetLeft + 'px');
    selectors.style.setProperty('--tab-y', link.offsetTop + link.offsetHeight - 3 + 'px');
    selectors.style.setProperty('--tab-width', link.offsetWidth + 'px');
    selectors.style.setProperty('--tab-color', link.style.getPropertyValue('--accent'));
  }

  function syncDrawing() {
    const animate = visible && !document.hidden && !reduced.matches &&
      document.documentElement.dataset.fx === 'on';
    faces.forEach((face, i) => face.toggleAttribute('data-animated', animate && i === selected));
  }

  function describe(index: number, idle = false) {
    if (index === selected) return;
    selected = index;
    // Idle rotation shouldn't repeatedly announce new descriptions.
    preview.setAttribute('aria-live', idle ? 'off' : 'polite');
    faces.forEach((face, i) => face.toggleAttribute('data-active', i === index));
    syncDrawing();
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
      // Outgoing text remains painted briefly, but its link is no longer a destination.
      summaries[i].inert = i !== index;
      summaries[i].hidden = i !== index;
    });
    alignIndicator();
  }

  function moveTo(target: DOMMatrix, duration: number) {
    const from = view.toString();
    view = target;
    const animate = duration > 0 && motion();
    paint(animate ? duration : 0);
    if (!animate) return;
    // Matrix interpolation takes the shortest arc, including from an upside-down view.
    turn = cube.animate({ transform: [from, target.toString()] }, {
      duration, easing: 'cubic-bezier(.18,.72,.22,1)',
    });
    leader?.setAttribute('visibility', 'hidden');
    turn.onfinish = () => {
      turn = undefined;
      pointToLocation();
    };
  }

  function choose(index: number) {
    stop();
    describe(index);
    moveTo(home(index), 600);
    if (current < 0) history.replaceState(history.state, '', links[index].hash);
  }

  // Apply each drag in screen space, so moving right still turns right after a flip.
  function rotated(dx: number, dy: number) {
    return new DOMMatrix().rotateAxisAngle(-dy, dx, 0, Math.hypot(dx, dy)).multiply(view);
  }

  function inspect(target: DOMMatrix, duration = 0) {
    moveTo(target, duration);
    followFace();
  }

  function followFace(idle = false) {
    // Keep the current face near a tie so a small wobble doesn't switch tabs.
    // Each side normal's Z component measures how directly it faces the viewer.
    const facing = [view.m33, view.m13, -view.m33, -view.m13];
    const best = Math.max(...facing);
    if (best > .4 && best > facing[selected] + .04) describe(facing.indexOf(best), idle);
  }

  let drag: {
    id: number; x: number; y: number; time: number; scale: number;
    vx: number; vy: number; moved: boolean; face?: string;
  } | undefined;

  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    stop();
    const face = (event.target as Element).closest<HTMLElement>('[data-face]')?.dataset.face;
    stage.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp,
      scale: 120 / cube.offsetWidth, vx: 0, vy: 0, moved: false, face,
    };
  });

  stage.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    const elapsed = Math.max(8, event.timeStamp - drag.time);
    drag.vx = dx * drag.scale / elapsed;
    drag.vy = dy * drag.scale / elapsed;
    drag.moved = true;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = event.timeStamp;
    inspect(rotated(dx * drag.scale, dy * drag.scale));
  });

  stage.addEventListener('pointerup', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const { face, moved, time, vx, vy } = drag;
    drag = undefined;
    if (!moved && face !== undefined) choose(Number(face));
    // A flick coasts briefly. A precise drag or a pause leaves the exact angle intact.
    const speed = Math.hypot(vx, vy);
    if (motion() && speed > .16 && event.timeStamp - time < 60) {
      const coast = Math.min(65, 36 / speed);
      inspect(rotated(vx * coast, vy * coast), 330);
    }
  });
  stage.addEventListener('lostpointercapture', () => { drag = undefined; });

  function reset() {
    stop();
    if (current >= 0) describe(current);
    moveTo(home(selected), 490);
  }
  explorer.querySelector('.reset')!.addEventListener('click', reset);
  stage.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = event.shiftKey ? 5 : 18;
    const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
    const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0;
    if (event.key === 'Home') reset();
    else if (dx || dy) {
      stop();
      inspect(rotated(dx, dy));
    } else return;
    event.preventDefault();
  });

  links.forEach((link, i) => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(i);
    });
    link.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const next = (i + (event.key === 'ArrowRight' ? 1 : -1) + links.length) % links.length;
      choose(next);
      links[next].focus();
    });
  });
  function settle() {
    drag = undefined;
    if (turn) {
      turn.cancel();
      turn = undefined;
      pointToLocation();
    }
    stop();
  }
  // Keep the URL unchanged until a visitor opens or selects a division.
  let hovering = false;
  let idleFrame = 0;
  let resumeTimer = 0;
  let lastFrame = 0;

  function pauseIdle() {
    cancelAnimationFrame(idleFrame);
    clearTimeout(resumeTimer);
    lastFrame = 0;
  }
  function spin(now: number) {
    if (lastFrame && !turn && !drag) {
      // One revolution per minute. Cap elapsed time after a dropped frame.
      view = view.rotateAxisAngle(0, 1, 0, -Math.min(now - lastFrame, 64) * .006);
      paint();
      followFace(true);
    }
    lastFrame = now;
    idleFrame = requestAnimationFrame(spin);
  }
  function syncIdle() {
    pauseIdle();
    syncDrawing();
    if (visible && !document.hidden && !hovering && !drag && !reduced.matches &&
        document.documentElement.dataset.fx === 'on' && !explorer.querySelector(':focus-visible')) {
      idleFrame = requestAnimationFrame(spin);
    }
  }
  function resumeLater() {
    pauseIdle();
    resumeTimer = window.setTimeout(syncIdle, 4000);
  }
  // Hold the destination still while a pointer is over a link or the cube.
  for (const control of explorer.querySelectorAll<HTMLElement>('.stage, .selectors, .visit, .reset')) {
    control.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      hovering = true;
      pauseIdle();
    });
    control.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      hovering = false;
      resumeLater();
    });
  }
  stage.addEventListener('pointerdown', pauseIdle);
  stage.addEventListener('lostpointercapture', resumeLater);
  explorer.addEventListener('focusin', pauseIdle);
  explorer.addEventListener('keydown', resumeLater);
  explorer.addEventListener('focusout', resumeLater);
  explorer.addEventListener('click', resumeLater);
  reduced.addEventListener('change', syncIdle);
  document.addEventListener('visibilitychange', syncIdle);
  document.addEventListener('fxchange', settle);
  document.addEventListener('fxchange', syncIdle);
  window.addEventListener('pagehide', () => {
    pauseIdle();
    hovering = false;
    faces.forEach(face => face.removeAttribute('data-animated'));
  });
  window.addEventListener('pageshow', syncIdle);
  window.addEventListener('pagehide', settle);
  // The sticky menu masks part of the viewport on small screens.
  let visibility: IntersectionObserver | undefined;
  function watchStage() {
    const top = getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().height : 0;
    if (visibility && top === inset) return;
    inset = top;
    visibility?.disconnect();
    visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) settle();
      syncIdle();
    }, { rootMargin: `-${inset}px 0px 0px` });
    visibility.observe(stage);
  }
  watchStage();
  new ResizeObserver(watchStage).observe(header);
  window.addEventListener('resize', watchStage);

  function openLink() {
    const index = links.findIndex(link => link.hash === location.hash);
    if (index < 0) return;
    stop();
    describe(index);
    moveTo(home(index), 0);
    explorer.closest('section')!.scrollIntoView({ behavior: 'instant' });
  }

  stage.tabIndex = 0;
  explorer.querySelector<HTMLElement>('.tools')!.hidden = false;
  explorer.classList.add('ready');
  paint();
  describe(Math.max(current, 0));
  const indicatorSize = new ResizeObserver(alignIndicator);
  indicatorSize.observe(selectors);
  links.forEach(link => indicatorSize.observe(link));
  if (current < 0) {
    // A repeated fragment can trigger native scrolling without a hashchange.
    // Align that scroll with the cube, including when the description is below it.
    const section = explorer.closest('section')!;
    function alignPreview() {
      const offset = preview.getBoundingClientRect().top - section.getBoundingClientRect().top;
      explorer.style.setProperty('--preview-offset', offset + 'px');
    }
    alignPreview();
    const observer = new ResizeObserver(alignPreview);
    observer.observe(section);
    observer.observe(explorer);
    observer.observe(preview);
    // The freely dragged face only becomes a destination once its link is opened.
    preview.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if ((event.target as Element).closest('a.visit')) history.replaceState(history.state, '', links[selected].hash);
    });
    window.addEventListener('hashchange', openLink);
    openLink();
  }
  // Settle the initial selection, including a direct link, before animating switches.
  preview.classList.add('can-switch');
}
