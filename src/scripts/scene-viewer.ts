import { editor } from './editor';
import {
  CanvasTexture, DirectionalLight, type Group, HemisphereLight, LinearFilter, Mesh,
  MeshBasicMaterial, OrthographicCamera, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function mechanism(model: Group, id: string, signal: AbortSignal) {
  function part(name: string) {
    const node = model.getObjectByName(name);
    if (!node) throw new Error('Missing scene part: ' + name);
    return node;
  }
  switch (id) {
    case 'aerospace': {
      const glider = part('Glider');
      return (value: number) => { glider.rotation.y = -value * Math.PI / 180; };
    }
    case 'mechatronics': {
      const horn = part('Horn');
      return (value: number) => { horn.rotation.z = -value * Math.PI / 180; };
    }
    case 'software': {
      const screen = part('Editor');
      if (!(screen instanceof Mesh)) throw new Error('Missing laptop display');
      const display = document.createElement('canvas');
      display.width = 1080;
      display.height = 600;
      const ctx = display.getContext('2d')!;
      const texture = new CanvasTexture(display);
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearFilter;
      texture.generateMipmaps = false;
      screen.material = new MeshBasicMaterial({ map: texture });
      signal.addEventListener('abort', () => texture.dispose(), { once: true });
      let previous = -1;
      return (value: number) => {
        if (value === previous) return;
        previous = value;
        ctx.fillStyle = '#0c1932';
        ctx.fillRect(0, 0, 1080, 600);
        ctx.fillStyle = '#233655';
        ctx.fillRect(0, 0, 1080, 76);
        ['#ff7b78','#ffcc71','#85dcad'].forEach((color, i) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(36 + i * 36, 38, 11, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#d8eaff';
        ctx.font = '37px monospace';
        ctx.fillText('sensor.py', 164, 51);
        ctx.fillStyle = '#7387aa';
        for (let i = 0; i < 8; i++) ctx.fillText(String(i + 1), 26, 143 + i * 60);
        ctx.font = 'bold 46px monospace';
        const { tokens, x, y } = editor(value);
        for (const token of tokens) {
          ctx.fillStyle = token.color;
          ctx.fillText(token.text, token.x, token.y);
        }
        ctx.fillStyle = '#71e7ff';
        ctx.fillRect(x, y - 39, 5, 46);
        texture.needsUpdate = true;
      };
    }
    case 'biotech': {
      const water = part('Water');
      return (value: number) => {
        water.visible = value > 0;
        water.scale.y = value / 100;
      };
    }
    default: throw new Error('Unknown scene: ' + id);
  }
}

export async function mountScene(
  surface: HTMLElement, control: HTMLInputElement, canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext, signal: AbortSignal,
) {
  const id = surface.dataset.model!;
  const response = await fetch('/models/' + id + '.glb', { signal });
  if (!response.ok) throw new Error('Model unavailable');
  const { scene: model } = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '');
  signal.throwIfAborted();
  const setValue = mechanism(model, id, signal);
  const scene = new Scene();
  const key = new DirectionalLight(0xfff5e8, 1.8);
  key.position.set(4, 7, 5);
  const rim = new DirectionalLight(0xc4dcff, 1.0);
  rim.position.set(-3, 3, -5);
  scene.add(model, new HemisphereLight(0xffffff, 0x9bbdea, 1.45), key, rim);
  // Match the 560 × 440 SVG viewport.
  const halfWidth = 3 * 560 / 440;
  const camera = new OrthographicCamera(-halfWidth, halfWidth, 3, -3, .1, 30);
  if (id === 'software') camera.position.set(2, 3, 9);
  else camera.position.set(5, id === 'aerospace' ? 9 : 4, 8);
  camera.lookAt(0, 0, 0);
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });

  function render() {
    setValue(control.valueAsNumber);
    renderer.render(scene, camera);
  }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(surface.clientWidth, surface.clientHeight, false);
    render();
  }
  const observer = new ResizeObserver(resize);
  signal.addEventListener('abort', () => {
    observer.disconnect();
    canvas.remove();
    model.traverse(node => {
      if (!(node instanceof Mesh)) return;
      node.geometry.dispose();
      for (const material of [node.material].flat()) material.dispose();
    });
    renderer.dispose();
  }, { once: true });

  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'slider');
  canvas.setAttribute('aria-label', 'Rotate 3D view');
  canvas.setAttribute('aria-describedby', 'scene-help');
  canvas.setAttribute('aria-valuemin', '0');
  canvas.setAttribute('aria-valuemax', '360');
  let angle = 0;
  function rotate(degrees: number) {
    angle = Math.round(degrees);
    model.rotation.y = angle * Math.PI / 180;
    canvas.setAttribute('aria-valuenow', String(angle));
    canvas.setAttribute('aria-valuetext', angle + '°');
    render();
  }
  canvas.addEventListener('keydown', event => {
    const step = event.shiftKey ? 1 : 10;
    const keys: Record<string, number> = {
      ArrowLeft: angle - step, ArrowDown: angle - step, ArrowRight: angle + step,
      ArrowUp: angle + step, Home: 0, End: 360,
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const next = keys[event.key];
    rotate(next < 0 ? next + 360 : next > 360 ? next - 360 : next);
  });

  let drag: { x: number; start: number } | undefined;
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, start: angle };
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag || !canvas.hasPointerCapture(event.pointerId)) return;
    const delta = (event.clientX - drag.x) * 360 / canvas.clientWidth;
    rotate((drag.start + delta % 360 + 360) % 360);
  });
  canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
  control.addEventListener('input', render, { signal });
  canvas.setAttribute('aria-valuenow', '0');
  canvas.setAttribute('aria-valuetext', '0°');
  resize();
  observer.observe(surface);
  surface.append(canvas);
}
