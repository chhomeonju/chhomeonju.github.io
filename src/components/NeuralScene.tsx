import { useEffect, useRef } from 'react';
import { loadBrainMesh } from './brainMesh';

const hash = (n: number) => { const value = Math.sin(n * 127.1 + 311.7) * 43758.5453; return value - Math.floor(value); };

/** A cortical surface drawn as points; it turns slowly and follows the pointer. */
export function NeuralScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let disposed = false, stop = () => {};
    loadBrainMesh().then(() => {
      if (disposed || !canvasRef.current) return;
      const canvas = canvasRef.current, ctx = canvas.getContext('2d');
      if (!ctx) return;
      const positions: number[] = [];
      for (const mesh of window.meshes) {
        const data = Float32Array.from(new Float32Array(Uint8Array.from(atob(mesh.p), c => c.charCodeAt(0)).buffer));
        for (let i = 0; i < data.length; i += 9) positions.push(data[i + 1], -data[i + 2], data[i]);
      }
      const count = Math.min(9000, positions.length / 3);
      const brain = new Float32Array(count * 3), current = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const source = Math.floor(i / count * positions.length / 3) * 3;
        for (let axis = 0; axis < 3; axis++) { brain[i * 3 + axis] = positions[source + axis]; current[i * 3 + axis] = (hash(i * 3 + axis) - .5) * 3; }
      }
      let width = 1, height = 1, raf = 0, visible = true, time = 0, last = 0, settled = 0;
      let pointerX = 0, pointerY = 0, yaw = -.35, ink = '#3159c9';
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const theme = () => { ink = getComputedStyle(canvas).getPropertyValue('--scene-ink').trim() || '#3159c9'; };
      theme();
      const mutation = new MutationObserver(() => { theme(); kick(); });
      mutation.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      function draw(stamp: number) {
        raf = 0;
        if (disposed || !visible || document.hidden) { last = 0; return; }
        const dt = last ? Math.min((stamp - last) / 1000, .25) : .016; last = stamp;
        // Same speed at any frame rate, so slow devices do not keep showing scattered points.
        const ease = reduced.matches ? 1 : 1 - Math.exp(-dt * 4.7);
        const animate = !reduced.matches;
        if (animate) time += Math.min(dt, .05);
        settled += dt;
        const desiredYaw = -.35 + time * .075 + pointerX * .65;
        yaw += (desiredYaw - yaw) * (reduced.matches ? 1 : .06);
        const cos = Math.cos(yaw), sin = Math.sin(yaw), scale = Math.min(width * .46, height * .66);
        ctx!.clearRect(0, 0, width, height); ctx!.fillStyle = ink;
        for (let i = 0; i < count; i++) {
          const index = i * 3;
          const x = brain[index], y = brain[index + 1], z = brain[index + 2];
          current[index] += (x - current[index]) * ease; current[index + 1] += (y - current[index + 1]) * ease; current[index + 2] += (z - current[index + 2]) * ease;
          const qx = current[index] * cos + current[index + 2] * sin;
          const qz = -current[index] * sin + current[index + 2] * cos;
          const qy = current[index + 1] + pointerY * qz * .2;
          const px = width / 2 + qx * scale, py = height * .49 + qy * scale;
          const depth = Math.max(.12, Math.min(1, .55 + qz * .65));
          ctx!.globalAlpha = .2 + depth * .75;
          const size = (1.05 + depth * 1.1) * Math.max(.8, Math.min(width / 600, 1.25));
          ctx!.fillRect(px, py, size, size);
        }
        ctx!.globalAlpha = 1;
        if (animate || settled < 2) raf = requestAnimationFrame(draw);
      }
      function kick() { if (!raf && visible && !document.hidden) { settled = 0; raf = requestAnimationFrame(draw); } }
      const resize = new ResizeObserver(() => {
        const r = canvas.getBoundingClientRect(); width = r.width; height = r.height;
        const dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = width * dpr; canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); kick();
      }); resize.observe(canvas);
      const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) kick(); else { cancelAnimationFrame(raf); raf = 0; last = 0; } }); observer.observe(canvas);
      const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); pointerX = (e.clientX - r.left) / r.width - .5; pointerY = (e.clientY - r.top) / r.height - .5; kick(); };
      const leave = () => { pointerX = pointerY = 0; kick(); };
      canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerleave', leave);
      document.addEventListener('visibilitychange', kick); reduced.addEventListener('change', kick); kick();
      stop = () => { cancelAnimationFrame(raf); resize.disconnect(); observer.disconnect(); mutation.disconnect(); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', kick); reduced.removeEventListener('change', kick); };
    }).catch(() => { /* the text stands on its own without the illustration */ });
    return () => { disposed = true; stop(); };
  }, []);
  return <canvas ref={canvasRef} className="neural-scene" role="img" aria-label="Cortical surface made of points">Cortical surface</canvas>;
}
