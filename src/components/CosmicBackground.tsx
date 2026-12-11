import { useEffect, useRef } from 'react';
import { getDevicePerformanceProfile } from '../utils/devicePerformance';

interface StarParticle {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  driftX: number;
  driftY: number;
  depth: number; // 0.18 (far) to 0.90 (near) for scroll parallax
  spriteIdx: 0 | 1 | 2;
  hasHalo: boolean;
}

interface CometTrail {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  alpha: number;
}

const SPRITE_SIZE = 32;
const SPRITE_HALF = SPRITE_SIZE / 2;

/**
 * Pre-renders a soft Glacier Blue glowing particle sprite once onto a tiny
 * offscreen canvas so each animation frame uses ultra-fast GPU `drawImage`
 * blits instead of allocating thousands of CanvasGradient objects per second.
 */
function createGlowSprite(coreRgb: string, haloRgb: string): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = SPRITE_SIZE;
  off.height = SPRITE_SIZE;
  const octx = off.getContext('2d');
  if (!octx) return off;

  const grad = octx.createRadialGradient(
    SPRITE_HALF,
    SPRITE_HALF,
    0,
    SPRITE_HALF,
    SPRITE_HALF,
    SPRITE_HALF
  );
  grad.addColorStop(0, `rgba(${coreRgb}, 1)`);
  grad.addColorStop(0.24, `rgba(${coreRgb}, 0.85)`);
  grad.addColorStop(0.45, `rgba(${haloRgb}, 0.34)`);
  grad.addColorStop(1, `rgba(${haloRgb}, 0)`);

  octx.fillStyle = grad;
  octx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return off;
}

/**
 * High-performance, cross-device Glacier Blue cosmic particle & comet canvas.
 * - Pre-baked offscreen particle sprites eliminate per-frame gradient allocations.
 * - Adaptive DPR & particle density ensure 60fps on Windows laptops, Android, iOS, and macOS.
 * - Cached passive scroll tracking avoids layout reads inside requestAnimationFrame.
 * - Automatically pauses when tab is hidden and honors prefers-reduced-motion.
 */
export function CosmicBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let profile = getDevicePerformanceProfile();
    let prefersReducedMotion = reducedMotionQuery.matches;

    // Pre-bake 3 Glacier Blue star sprites once (Ice Highlight, Core Glacier Blue, Deep Glacier)
    const glowSprites: HTMLCanvasElement[] = [
      createGlowSprite('226, 242, 255', '142, 197, 252'),
      createGlowSprite('162, 210, 255', '118, 184, 250'),
      createGlowSprite('122, 188, 250', '88, 158, 236'),
    ];

    const coreColors = [
      'rgba(218, 238, 255, 1)',
      'rgba(142, 197, 252, 1)',
      'rgba(104, 178, 248, 1)',
    ];

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, profile.maxDpr);

    const particles: StarParticle[] = [];
    const comets: CometTrail[] = [];

    const createParticles = () => {
      particles.length = 0;
      const areaFactor = Math.min(1.2, Math.max(0.55, (width * height) / (1440 * 900)));
      const count = Math.max(28, Math.round(74 * areaFactor * profile.particleDensity));

      for (let i = 0; i < count; i++) {
        const depth = 0.18 + Math.random() * 0.72;
        const radius = 0.6 + depth * 1.1;
        const variantRoll = Math.random();
        const spriteIdx: 0 | 1 | 2 = variantRoll < 0.28 ? 0 : variantRoll < 0.78 ? 1 : 2;

        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius,
          baseAlpha: 0.24 + depth * 0.48,
          twinkleSpeed: 0.42 + Math.random() * 0.85,
          twinklePhase: Math.random() * Math.PI * 2,
          driftX: (Math.random() - 0.5) * 0.08 * depth,
          driftY: (0.04 + Math.random() * 0.11) * depth,
          depth,
          spriteIdx,
          hasHalo: depth > 0.5,
        });
      }
    };

    const resize = () => {
      profile = getDevicePerformanceProfile();
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      // Ignore tiny mobile URL-bar height micro-shifts if width is unchanged
      if (nextW === width && Math.abs(nextH - height) < 80 && particles.length > 0) {
        return;
      }
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, profile.maxDpr);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    resize();

    const spawnComet = () => {
      if (comets.length >= profile.maxComets) return;
      const startX = width * (0.16 + Math.random() * 0.78);
      const startY = -16 + Math.random() * height * 0.34;
      const speed = 2.1 + Math.random() * 1.3;
      const angle = Math.PI * (0.64 + Math.random() * 0.12);
      comets.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 62 + Math.random() * 50,
        life: 0,
        maxLife: 108 + Math.random() * 52,
        alpha: 0.42 + Math.random() * 0.2,
      });
    };

    let rafId = 0;
    let resizeTimer = 0;
    let isRunning = true;
    let lastTime = performance.now();
    let targetScrollY = window.scrollY;
    let smoothScrollY = targetScrollY;
    let nextCometCooldown = (2600 + Math.random() * 3000) * profile.cometCooldownMultiplier;

    const handleScroll = () => {
      targetScrollY = window.scrollY;
    };

    const handleResizeDebounced = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 140);
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.globalAlpha = p.baseAlpha * 0.75;
        ctx.fillStyle = coreColors[p.spriteIdx];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const render = (now: number) => {
      if (!isRunning) return;

      const elapsed = now - lastTime;
      if (profile.minFrameIntervalMs > 0 && elapsed < profile.minFrameIntervalMs) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const dt = Math.min(48, elapsed);
      lastTime = now;

      if (prefersReducedMotion) {
        drawStaticFrame();
        return;
      }

      smoothScrollY += (targetScrollY - smoothScrollY) * 0.085;
      ctx.clearRect(0, 0, width, height);

      const timeSec = now * 0.001;
      const stepScale = dt / 16.67;

      // Render fine floating Glacier Blue particles via fast pre-baked sprite blits
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.driftX * stepScale;
        p.y += p.driftY * stepScale;

        if (p.x < -8) p.x = width + 8;
        else if (p.x > width + 8) p.x = -8;
        if (p.y > height + 8) p.y = -8;

        const parallaxOffset = smoothScrollY * (0.06 + p.depth * 0.17);
        let drawY = (p.y - parallaxOffset) % height;
        if (drawY < 0) drawY += height;

        const twinkle = 0.78 + 0.22 * Math.sin(timeSec * p.twinkleSpeed + p.twinklePhase);
        const alpha = p.baseAlpha * twinkle;

        if (p.hasHalo) {
          const drawSize = p.radius * 7.6;
          ctx.globalAlpha = alpha * 0.9;
          ctx.drawImage(
            glowSprites[p.spriteIdx],
            p.x - drawSize * 0.5,
            drawY - drawSize * 0.5,
            drawSize,
            drawSize
          );
        } else {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = coreColors[p.spriteIdx];
          ctx.fillRect(p.x - p.radius, drawY - p.radius, p.radius * 2, p.radius * 2);
        }
      }

      // Occasional slow-moving falling Glacier Blue comet-like light trails
      nextCometCooldown -= dt;
      if (nextCometCooldown <= 0) {
        spawnComet();
        nextCometCooldown = (4800 + Math.random() * 5000) * profile.cometCooldownMultiplier;
      }

      ctx.globalAlpha = 1;
      for (let i = comets.length - 1; i >= 0; i--) {
        const c = comets[i];
        c.x += c.vx * stepScale;
        c.y += c.vy * stepScale;
        c.life += stepScale;

        const progress = c.life / c.maxLife;
        if (progress >= 1 || c.y > height + 120 || c.x < -120) {
          comets.splice(i, 1);
          continue;
        }

        const fade =
          progress < 0.18
            ? progress / 0.18
            : progress > 0.65
              ? (1 - progress) / 0.35
              : 1;
        const currentAlpha = c.alpha * fade;

        const mag = Math.hypot(c.vx, c.vy) || 1;
        const tailX = c.x - (c.vx / mag) * c.length;
        const tailY = c.y - (c.vy / mag) * c.length;

        const trailGrad = ctx.createLinearGradient(c.x, c.y, tailX, tailY);
        trailGrad.addColorStop(0, `rgba(218, 240, 255, ${currentAlpha})`);
        trailGrad.addColorStop(0.28, `rgba(142, 197, 252, ${currentAlpha * 0.62})`);
        trailGrad.addColorStop(1, 'rgba(142, 197, 252, 0)');

        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = 1.15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.globalAlpha = currentAlpha;
        ctx.drawImage(glowSprites[0], c.x - 5, c.y - 5, 10, 10);
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(render);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        isRunning = false;
        cancelAnimationFrame(rafId);
      } else if (!isRunning) {
        isRunning = true;
        lastTime = performance.now();
        if (prefersReducedMotion) {
          drawStaticFrame();
        } else {
          rafId = requestAnimationFrame(render);
        }
      }
    };

    const handleMotionPrefChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      cancelAnimationFrame(rafId);
      if (prefersReducedMotion) {
        drawStaticFrame();
      } else if (isRunning) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResizeDebounced, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotionQuery.addEventListener('change', handleMotionPrefChange);

    if (prefersReducedMotion) {
      drawStaticFrame();
    } else {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      isRunning = false;
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResizeDebounced);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotionQuery.removeEventListener('change', handleMotionPrefChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
