import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createShowcase } from './scene-choreography';

function collectResources(root: T.Object3D, resources: Set<{ dispose(): void }>) {
  root.traverse(node => {
    if (!(node instanceof T.Mesh || node instanceof T.Line || node instanceof T.Points)) return;
    resources.add(node.geometry);
    for (const material of [node.material].flat()) {
      resources.add(material);
      for (const value of Object.values(material)) if (value instanceof T.Texture) resources.add(value);
    }
  });
}

export async function mountScene(
  surface: HTMLElement, canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext, signal: AbortSignal,
) {
  const id = surface.dataset.model!;
  const response = await fetch('/models/' + id + '.glb', { signal });
  if (!response.ok) throw new Error('Model unavailable');
  const { scene: model } = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '');
  const resources = new Set<{ dispose(): void }>();
  collectResources(model, resources);
  if (signal.aborted) {
    resources.forEach(resource => resource.dispose());
    signal.throwIfAborted();
  }
  const label = surface.closest('figure')!.querySelector<HTMLElement>('[data-scene-stage]')!;
  const reset = surface.closest('figure')!.querySelector<HTMLButtonElement>('[data-scene-reset]')!;
  const fallbackTitle = label.textContent;
  let renderer: T.WebGLRenderer | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let intersection: IntersectionObserver | undefined;
  let frame = 0;
  let disposed = false;
  function cleanup() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    resizeObserver?.disconnect();
    intersection?.disconnect();
    canvas.remove();
    reset.hidden = true;
    label.textContent = fallbackTitle;
    for (const resource of resources) resource.dispose();
    renderer?.dispose();
  }
  signal.addEventListener('abort', cleanup, { once: true });
  try {
    const demo = createShowcase(model, id);
    collectResources(demo.root, resources);
    demo.textures.forEach(texture => resources.add(texture));

    const scene = new T.Scene();
    const inspection = new T.Group();
    inspection.add(demo.root);
    scene.add(inspection);
    const key = new T.DirectionalLight(0xfff5e8, 1.8);
    key.position.set(4, 7, 5);
    const rim = new T.DirectionalLight(0xc4dcff, 1);
    rim.position.set(-3, 3, -5);
    scene.add(new T.HemisphereLight(0xffffff, 0x9bbdea, 1.45), key, rim);

    const camera = new T.OrthographicCamera(-4.4, 4.4, 3.45, -3.45, .1, 40);
    if (id === 'software') camera.position.set(2, 3, 10);
    else camera.position.set(5, id === 'aerospace' ? 8 : 5, 9);
    camera.lookAt(0, 0, 0);
    renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    const viewRenderer = renderer;
    let elapsed = 1.1;
    let previousTime: number | undefined;
    let visible = false;
    let lastPhase = '';
    let lastReported = -1;
    function render() {
      const phase = demo.update(elapsed);
      if (phase !== lastPhase) {
        label.textContent = phase;
        canvas.dataset.phase = phase;
        lastPhase = phase;
      }
      const tick = Math.floor(elapsed * 10);
      if (tick !== lastReported) {
        canvas.dataset.elapsed = elapsed.toFixed(2);
        lastReported = tick;
      }
      viewRenderer.render(scene, camera);
    }
    function tick(time: number) {
      frame = 0;
      if (disposed || !visible || document.hidden) return;
      if (previousTime !== undefined) elapsed += Math.min(.1, Math.max(0, (time - previousTime) / 1000));
      previousTime = time;
      render();
      frame = requestAnimationFrame(tick);
    }
    function syncPlayback() {
      if (disposed || !visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = undefined;
        canvas.dataset.playing = 'false';
        return;
      }
      if (!frame) {
        previousTime = undefined;
        canvas.dataset.playing = 'true';
        frame = requestAnimationFrame(tick);
      }
    }
    function resize() {
      const width = Math.max(1, surface.clientWidth), height = Math.max(1, surface.clientHeight);
      camera.left = -3.45 * width / height;
      camera.right = 3.45 * width / height;
      camera.updateProjectionMatrix();
      viewRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      viewRenderer.setSize(width, height, false);
      render();
    }

    // An arcball maps each pointer coordinate to a virtual sphere. The
    // quaternion is in camera space, then converted to world space, so pitch,
    // yaw, roll and diagonal drags are all independent from the demonstration.
    const inverseCamera = camera.quaternion.clone().invert();
    function spherePoint(x: number, y: number) {
      const rect = canvas.getBoundingClientRect();
      const radius = Math.min(rect.width, rect.height) / 2 || 1;
      const sx = (x - rect.left - rect.width/2) / radius;
      const sy = -(y - rect.top - rect.height/2) / radius;
      const length = sx*sx + sy*sy;
      return length <= 1 ? new T.Vector3(sx, sy, Math.sqrt(1-length))
        : new T.Vector3(sx, sy, 0).normalize();
    }
    function applyView(q: T.Quaternion) {
      inspection.quaternion.copy(q).normalize();
      canvas.dataset.orientation = inspection.quaternion.toArray().map(v => v.toFixed(5)).join(',');
      if (!frame) render();
    }
    function resetView() { applyView(new T.Quaternion()); }
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Interactive 3D division demonstration');
    canvas.setAttribute('aria-describedby', 'scene-help');
    let drag: { id: number; point: T.Vector3; orientation: T.Quaternion } | undefined;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      drag = {id:event.pointerId, point:spherePoint(event.clientX,event.clientY), orientation:inspection.quaternion.clone()};
    }, {signal});
    canvas.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id || !canvas.hasPointerCapture(event.pointerId)) return;
      const delta = new T.Quaternion().setFromUnitVectors(drag.point,spherePoint(event.clientX,event.clientY));
      const world = camera.quaternion.clone().multiply(delta).multiply(inverseCamera);
      applyView(world.multiply(drag.orientation));
    }, {signal});
    function endDrag(event: PointerEvent) {
      if (drag?.id === event.pointerId) drag = undefined;
    }
    canvas.addEventListener('pointerup',endDrag,{signal});
    canvas.addEventListener('pointercancel',endDrag,{signal});
    canvas.addEventListener('lostpointercapture',endDrag,{signal});
    canvas.addEventListener('keydown', event => {
      if (event.key === 'Home') {
        event.preventDefault();
        resetView();
        return;
      }
      const axes: Record<string, [number,number,number]> = {
        ArrowLeft:[0,-1,0], ArrowRight:[0,1,0],
        ArrowUp:[-1,0,0], ArrowDown:[1,0,0],
        q:[0,0,1], e:[0,0,-1],
      };
      const axis = axes[event.key];
      if (!axis) return;
      event.preventDefault();
      const direction = new T.Vector3(...axis).applyQuaternion(camera.quaternion);
      const angle = (event.shiftKey ? 1 : 10) * Math.PI/180;
      applyView(new T.Quaternion().setFromAxisAngle(direction,angle).multiply(inspection.quaternion));
    }, {signal});
    reset.addEventListener('click', resetView, {signal});
    document.addEventListener('visibilitychange',syncPlayback,{signal});
    canvas.dataset.orientation = '0.00000,0.00000,0.00000,1.00000';
    canvas.dataset.playing = 'false';
    surface.append(canvas);
    reset.hidden = false;
    resize();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(surface);
    intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    intersection.observe(surface);
  } catch (error) {
    cleanup();
    throw error;
  }
}
