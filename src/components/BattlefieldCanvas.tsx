import { useEffect, useImperativeHandle, useRef, forwardRef, useState } from 'react';
import { RASTER_ASSETS } from '../game/assets';

export interface ParticleBurstRequest {
  xNorm: number; // 0..1
  yNorm: number; // 0..1
  color: string;
  secondaryColor?: string;
  count: number;
  speed?: number;
  kind?: 'spark' | 'shard' | 'slash' | 'chip';
}

export interface BattlefieldCanvasHandle {
  spawnBurst: (req: ParticleBurstRequest) => void;
  triggerShake: (level: 'normal' | 'heavy' | 'critical') => void;
  triggerShockwave: (xNorm: number, yNorm: number, color: string) => void;
}

interface ShockwaveRing {
  active: boolean;
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
}

interface BattlefieldCanvasProps {
  overheatMatch?: boolean;
  cameraTiltDeg?: number;
  cameraZoom?: number;
  cameraPanX?: number;
  cameraPanY?: number;
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  rot: number;
  vrot: number;
  kind: 'spark' | 'shard' | 'slash' | 'chip';
}

interface AmbientMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  tint: string;
}

const MAX_PARTICLES = 130;

const CRYSTAL_MOTE_TINTS = [
  'rgba(181, 138, 224, ', // pastel lavender
  'rgba(110, 198, 214, ', // pastel aqua
  'rgba(229, 179, 98, ',  // warm gold
  'rgba(240, 148, 136, ', // soft coral
];

/**
 * Lightweight 3D Environment without Three.js:
 * Mounts the hand-painted Watercolor & Fine Sepia-Ink Crystal Sanctuary arena
 * inside a CSS 3D Perspective stage (subtle parallax + camera zoom/pan + trauma shake)
 * layered with zero-GC Canvas2D watercolor ink splashes, crystal shards, and ambient sunlit motes.
 */
export const BattlefieldCanvas = forwardRef<BattlefieldCanvasHandle, BattlefieldCanvasProps>(
  function BattlefieldCanvas(
    {
      overheatMatch = false,
      cameraTiltDeg = 0,
      cameraZoom = 1,
      cameraPanX = 0,
      cameraPanY = 0,
    },
    ref
  ) {
    const planeStageRef = useRef<HTMLDivElement | null>(null);
    const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const sizeRef = useRef({ w: 1280, h: 720, dpr: 1 });
    const [backdropFailed, setBackdropFailed] = useState(false);

    const traumaRef = useRef(0);
    const overheatRef = useRef(overheatMatch);
    const tiltRef = useRef(cameraTiltDeg);
    const zoomRef = useRef(cameraZoom);
    const panXRef = useRef(cameraPanX);
    const panYRef = useRef(cameraPanY);
    const currentTiltRef = useRef(0);
    const currentZoomRef = useRef(1);
    const currentPanXRef = useRef(0);
    const currentPanYRef = useRef(0);
    const pointerParallaxRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });

    overheatRef.current = overheatMatch;
    tiltRef.current = cameraTiltDeg;
    zoomRef.current = cameraZoom;
    panXRef.current = cameraPanX;
    panYRef.current = cameraPanY;

    const poolRef = useRef<PooledParticle[]>(
      Array.from({ length: MAX_PARTICLES }, () => ({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 4,
        life: 0,
        maxLife: 0.5,
        color: '#8352B2',
        rot: 0,
        vrot: 0,
        kind: 'spark',
      }))
    );
    const poolCursorRef = useRef(0);
    const shockwavesRef = useRef<ShockwaveRing[]>(
      Array.from({ length: 6 }, () => ({
        active: false,
        x: 0,
        y: 0,
        r: 0,
        maxR: 130,
        life: 0,
        maxLife: 0.45,
        color: '#8352B2',
      }))
    );
    const shockCursorRef = useRef(0);

    const motesRef = useRef<AmbientMote[]>(
      Array.from({ length: 24 }, (_, i) => ({
        x: ((i * 73) % 100) / 100,
        y: ((i * 41 + 13) % 100) / 100,
        r: 1.8 + (i % 3) * 0.9,
        vx: 0.0028 + (i % 5) * 0.001,
        vy: -0.0022 - (i % 4) * 0.0008,
        phase: i * 0.75,
        tint: CRYSTAL_MOTE_TINTS[i % CRYSTAL_MOTE_TINTS.length],
      }))
    );

    useImperativeHandle(ref, () => ({
      spawnBurst(req: ParticleBurstRequest) {
        const { w, h } = sizeRef.current;
        const px = req.xNorm * w;
        const py = req.yNorm * h;
        const baseSpeed = req.speed ?? 255;
        const pool = poolRef.current;

        for (let i = 0; i < req.count; i++) {
          const p = pool[poolCursorRef.current];
          poolCursorRef.current = (poolCursorRef.current + 1) % MAX_PARTICLES;

          const angle = Math.random() * Math.PI * 2;
          const spd = baseSpeed * (0.35 + Math.random() * 0.85);
          p.active = true;
          p.x = px + (Math.random() - 0.5) * 20;
          p.y = py + (Math.random() - 0.5) * 20;
          p.vx = Math.cos(angle) * spd;
          p.vy = Math.sin(angle) * spd - (req.kind === 'chip' ? 90 : 38);
          p.size =
            req.kind === 'slash'
              ? 13 + Math.random() * 14
              : req.kind === 'shard'
              ? 6 + Math.random() * 7
              : 4 + Math.random() * 5.2;
          p.maxLife = 0.38 + Math.random() * 0.42;
          p.life = p.maxLife;
          p.color =
            req.secondaryColor && Math.random() > 0.5 ? req.secondaryColor : req.color;
          p.rot = Math.random() * Math.PI * 2;
          p.vrot = (Math.random() - 0.5) * 11;
          p.kind = req.kind ?? 'spark';
        }
      },
      triggerShake(level) {
        if (level === 'critical') traumaRef.current = Math.max(traumaRef.current, 1.0);
        else if (level === 'heavy') traumaRef.current = Math.max(traumaRef.current, 0.65);
        else traumaRef.current = Math.max(traumaRef.current, 0.35);
      },
      triggerShockwave(xNorm: number, yNorm: number, color: string) {
        const { w, h } = sizeRef.current;
        const ring = shockwavesRef.current[shockCursorRef.current];
        shockCursorRef.current = (shockCursorRef.current + 1) % shockwavesRef.current.length;
        ring.active = true;
        ring.x = xNorm * w;
        ring.y = yNorm * h;
        ring.r = 16;
        ring.maxR = Math.min(w, h) * 0.24;
        ring.maxLife = 0.46;
        ring.life = ring.maxLife;
        ring.color = color;
      },
    }));

    // Subtle pointer parallax for tangible 3D depth over the hand-painted crystal sanctuary
    useEffect(() => {
      const onPointerMove = (e: PointerEvent) => {
        const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        pointerParallaxRef.current.tx = nx;
        pointerParallaxRef.current.ty = ny;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      return () => window.removeEventListener('pointermove', onPointerMove);
    }, []);

    useEffect(() => {
      const fxCanvas = fxCanvasRef.current;
      if (!fxCanvas) return;
      const fxCtx = fxCanvas.getContext('2d');
      if (!fxCtx) return;

      const handleResize = () => {
        const parent = fxCanvas.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = Math.max(320, Math.floor(rect.width));
        const h = Math.max(320, Math.floor(rect.height));
        sizeRef.current = { w, h, dpr };
        fxCanvas.width = Math.floor(w * dpr);
        fxCanvas.height = Math.floor(h * dpr);
      };

      handleResize();
      const ro = new ResizeObserver(handleResize);
      if (fxCanvas.parentElement) {
        ro.observe(fxCanvas.parentElement);
      }

      let rafId = 0;
      let lastTime = performance.now();

      const loop = (now: number) => {
        const rawElapsed = now - lastTime;
        const hasActiveFx =
          traumaRef.current > 0.01 ||
          Math.abs(currentTiltRef.current - tiltRef.current) > 0.05 ||
          Math.abs(currentZoomRef.current - zoomRef.current) > 0.002 ||
          Math.abs(currentPanXRef.current - panXRef.current) > 0.05 ||
          Math.abs(currentPanYRef.current - panYRef.current) > 0.05 ||
          poolRef.current.some((p) => p.active) ||
          shockwavesRef.current.some((s) => s.active);

        if (!hasActiveFx && rawElapsed < 36) {
          rafId = requestAnimationFrame(loop);
          return;
        }

        const dt = Math.min(rawElapsed / 1000, 0.05);
        lastTime = now;

        const { w, h, dpr } = sizeRef.current;

        currentTiltRef.current += (tiltRef.current - currentTiltRef.current) * Math.min(1, dt * 8);
        currentZoomRef.current += (zoomRef.current - currentZoomRef.current) * Math.min(1, dt * 7);
        currentPanXRef.current += (panXRef.current - currentPanXRef.current) * Math.min(1, dt * 7);
        currentPanYRef.current += (panYRef.current - currentPanYRef.current) * Math.min(1, dt * 7);

        const par = pointerParallaxRef.current;
        par.cx += (par.tx - par.cx) * Math.min(1, dt * 4.5);
        par.cy += (par.ty - par.cy) * Math.min(1, dt * 4.5);

        traumaRef.current = Math.max(0, traumaRef.current - dt * 2.2);
        const shakeMag = traumaRef.current * traumaRef.current * 16;
        const shakeX = (Math.random() * 2 - 1) * shakeMag;
        const shakeY = (Math.random() * 2 - 1) * shakeMag;

        if (planeStageRef.current) {
          const rotX = 3.5 - par.cy * 1.25;
          const rotY = par.cx * 1.45;
          const rotZ = currentTiltRef.current * 0.6;
          const scl = 1.06 * currentZoomRef.current;
          const panPxX = (currentPanXRef.current / 100) * w * 0.62 - par.cx * 7;
          const panPxY = (currentPanYRef.current / 100) * h * 0.62 - par.cy * 5;
          planeStageRef.current.style.transform = `translate3d(${(shakeX + panPxX).toFixed(1)}px, ${(shakeY + panPxY).toFixed(1)}px, 0px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scl.toFixed(3)})`;
        }

        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        fxCtx.clearRect(0, 0, w, h);

        // Overheat warm terracotta watercolor wash around edges
        if (overheatRef.current) {
          const pulse = 0.14 + Math.sin(now * 0.0055) * 0.05;
          const heatGrad = fxCtx.createRadialGradient(
            w * 0.5,
            h * 0.5,
            Math.min(w, h) * 0.3,
            w * 0.5,
            h * 0.5,
            Math.max(w, h) * 0.68
          );
          heatGrad.addColorStop(0, 'rgba(212, 91, 71, 0)');
          heatGrad.addColorStop(1, `rgba(212, 91, 71, ${pulse.toFixed(3)})`);
          fxCtx.fillStyle = heatGrad;
          fxCtx.fillRect(0, 0, w, h);
        }

        // Drifting pastel crystal sparkles & sunlit dust motes
        const motes = motesRef.current;
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          m.x = (m.x + m.vx * dt + 1) % 1;
          m.y = (m.y + m.vy * dt + 1) % 1;
          const alpha = 0.25 + Math.sin(now * 0.0022 + m.phase) * 0.2;
          const mx = m.x * w;
          const my = m.y * h;
          fxCtx.fillStyle = `${m.tint}${alpha.toFixed(2)})`;
          if (i % 3 === 0) {
            // Tiny 4-point watercolor diamond sparkle
            fxCtx.beginPath();
            fxCtx.moveTo(mx, my - m.r * 1.45);
            fxCtx.lineTo(mx + m.r * 0.85, my);
            fxCtx.lineTo(mx, my + m.r * 1.45);
            fxCtx.lineTo(mx - m.r * 0.85, my);
            fxCtx.closePath();
            fxCtx.fill();
          } else {
            fxCtx.beginPath();
            fxCtx.arc(mx, my, m.r, 0, Math.PI * 2);
            fxCtx.fill();
          }
        }

        // Expanding hand-inked watercolor shockwave rings
        const rings = shockwavesRef.current;
        for (let i = 0; i < rings.length; i++) {
          const ring = rings[i];
          if (!ring.active) continue;
          ring.life -= dt;
          if (ring.life <= 0) {
            ring.active = false;
            continue;
          }
          const progress = 1 - ring.life / ring.maxLife;
          const eased = 1 - Math.pow(1 - progress, 3);
          const curR = 16 + (ring.maxR - 16) * eased;
          fxCtx.save();
          fxCtx.globalAlpha = (1 - progress) * 0.84;
          fxCtx.strokeStyle = ring.color;
          fxCtx.lineWidth = Math.max(2, 6.5 * (1 - progress));
          fxCtx.beginPath();
          fxCtx.ellipse(ring.x + shakeX, ring.y + shakeY, curR, curR * 0.56, 0, 0, Math.PI * 2);
          fxCtx.stroke();
          // Fine sepia outer ink hairline
          fxCtx.strokeStyle = 'rgba(44, 33, 27, 0.55)';
          fxCtx.lineWidth = 1.2;
          fxCtx.beginPath();
          fxCtx.ellipse(ring.x + shakeX, ring.y + shakeY, curR + 3, (curR + 3) * 0.56, 0, 0, Math.PI * 2);
          fxCtx.stroke();
          fxCtx.restore();
        }

        // Pooled hand-inked watercolor ink splatters & crystal shards
        const pool = poolRef.current;
        for (let i = 0; i < MAX_PARTICLES; i++) {
          const p = pool[i];
          if (!p.active) continue;
          p.life -= dt;
          if (p.life <= 0) {
            p.active = false;
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 310 * dt;
          p.rot += p.vrot * dt;
          const ratio = p.life / p.maxLife;

          fxCtx.save();
          fxCtx.globalAlpha = Math.min(0.95, ratio * 1.35);
          fxCtx.translate(p.x + shakeX, p.y + shakeY);
          fxCtx.rotate(p.rot);
          fxCtx.fillStyle = p.color;
          fxCtx.strokeStyle = 'rgba(44, 33, 27, 0.72)';
          fxCtx.lineWidth = 1.35;

          if (p.kind === 'slash') {
            fxCtx.beginPath();
            fxCtx.moveTo(-p.size, 0);
            fxCtx.quadraticCurveTo(0, -p.size * 0.38, p.size, 0);
            fxCtx.quadraticCurveTo(0, p.size * 0.38, -p.size, 0);
            fxCtx.closePath();
            fxCtx.fill();
            fxCtx.stroke();
          } else if (p.kind === 'chip' || p.kind === 'shard') {
            fxCtx.beginPath();
            fxCtx.moveTo(0, -p.size);
            fxCtx.lineTo(p.size * 0.68, -p.size * 0.15);
            fxCtx.lineTo(0, p.size);
            fxCtx.lineTo(-p.size * 0.68, -p.size * 0.15);
            fxCtx.closePath();
            fxCtx.fill();
            fxCtx.stroke();
          } else {
            // Organic watercolor ink droplet
            const r = Math.max(1.5, p.size * ratio);
            fxCtx.beginPath();
            fxCtx.ellipse(0, 0, r * 1.15, r * 0.85, 0, 0, Math.PI * 2);
            fxCtx.fill();
            fxCtx.stroke();
          }
          fxCtx.restore();
        }

        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
      };
    }, []);

    return (
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{
          perspective: '1280px',
          perspectiveOrigin: '50% 48%',
          background:
            'radial-gradient(ellipse 85% 85% at 50% 46%, #f4ead6 0%, #e5d6ba 65%, #d6c3a4 100%)',
        }}
      >
        {/* Hand-Painted Watercolor Crystal Sanctuary mounted on CSS 3D Perspective Stage */}
        <div
          ref={planeStageRef}
          data-testid="battlefield-3d-ground"
          className="absolute inset-[-5%] will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'translate3d(0px, 0px, 0px) rotateX(3.5deg) scale(1.06)',
          }}
        >
          {!backdropFailed && (
            <img
              src={RASTER_ASSETS.arenaBattleground}
              alt="Gua kristal batu pasir bercat air diterangi cahaya matahari"
              referrerPolicy="no-referrer"
              onError={() => setBackdropFailed(true)}
              className="w-full h-full object-cover object-center select-none"
            />
          )}
        </div>

        {/* Soft Luminous Sunlit Framing (keeps crystal cavern airy, bright & legible with warm parchment edges) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(120deg, rgba(255,250,235,0.16) 0%, rgba(255,250,235,0) 46%), radial-gradient(ellipse 84% 72% at 50% 45%, rgba(250,245,233,0) 56%, rgba(84,61,44,0.22) 100%), linear-gradient(180deg, rgba(250,245,233,0.42) 0%, rgba(250,245,233,0) 14%, rgba(250,245,233,0) 76%, rgba(242,232,213,0.52) 100%)',
          }}
        />

        {/* Screen-space Zero-GC Watercolor Ink Splashes, Shockwaves & Crystal Motes */}
        <canvas
          ref={fxCanvasRef}
          data-testid="battlefield-canvas"
          className="absolute inset-0 w-full h-full block pointer-events-none"
        />
      </div>
    );
  }
);
