export type PerformanceTier = 'low' | 'medium' | 'high';

export interface DevicePerformanceProfile {
  tier: PerformanceTier;
  isMobileViewport: boolean;
  isTouchDevice: boolean;
  maxDpr: number;
  particleDensity: number;
  maxComets: number;
  cometCooldownMultiplier: number;
  minFrameIntervalMs: number;
  prefersReducedMotion: boolean;
}

/**
 * Lightweight, non-blocking runtime capability detector so animations stay
 * smooth across macOS, Windows laptops, older Android/iOS smartphones, and tablets
 * without removing the signature cinematic experience.
 */
export function getDevicePerformanceProfile(): DevicePerformanceProfile {
  if (typeof window === 'undefined') {
    return {
      tier: 'high',
      isMobileViewport: false,
      isTouchDevice: false,
      maxDpr: 1.75,
      particleDensity: 0.95,
      maxComets: 2,
      cometCooldownMultiplier: 1,
      minFrameIntervalMs: 0,
      prefersReducedMotion: false,
    };
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches ||
    (navigator.maxTouchPoints ?? 0) > 0;
  const isMobileViewport = window.innerWidth < 768;

  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 6;
  const highDprMobile = isMobileViewport && (window.devicePixelRatio || 1) >= 2.5;

  let tier: PerformanceTier = 'high';
  if (
    cores <= 2 ||
    memory <= 3 ||
    (isTouchDevice && isMobileViewport && (cores <= 4 || memory <= 4))
  ) {
    tier = 'low';
  } else if (cores <= 4 || memory <= 4 || (isTouchDevice && isMobileViewport) || highDprMobile) {
    tier = 'medium';
  }

  if (tier === 'low') {
    return {
      tier,
      isMobileViewport,
      isTouchDevice,
      maxDpr: 1.0,
      particleDensity: 0.32,
      maxComets: 1,
      cometCooldownMultiplier: 1.85,
      minFrameIntervalMs: 33, // ~30fps ambient canvas keeps touch scrolling & 3D cards 60fps
      prefersReducedMotion,
    };
  }

  if (tier === 'medium') {
    return {
      tier,
      isMobileViewport,
      isTouchDevice,
      maxDpr: isMobileViewport ? 1.2 : 1.4,
      particleDensity: isMobileViewport ? 0.48 : 0.62,
      maxComets: 1,
      cometCooldownMultiplier: 1.35,
      minFrameIntervalMs: isMobileViewport ? 16 : 0,
      prefersReducedMotion,
    };
  }

  return {
    tier,
    isMobileViewport,
    isTouchDevice,
    maxDpr: 1.75,
    particleDensity: 0.92,
    maxComets: 2,
    cometCooldownMultiplier: 1,
    minFrameIntervalMs: 0,
    prefersReducedMotion,
  };
}
