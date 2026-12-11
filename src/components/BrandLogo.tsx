interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const OFFICIAL_LOGO_SRC = `${import.meta.env.BASE_URL}assets/aistudio/image_a018c9e6.png`;

/**
 * Displays the original uploaded CreateWebStack logo naturally without any square
 * container, box, or aspect-ratio distortion across desktop and mobile.
 * Uses a wide radial perimeter feather + screen blend (without CSS filters that
 * break blend isolation on mobile browsers) so the circular emblem integrates
 * seamlessly into the deep-black cosmic atmosphere.
 */
export function BrandLogo({ size = 'sm', className = '' }: BrandLogoProps) {
  const sizeClass =
    size === 'xl'
      ? 'w-[min(72vw,280px)] sm:w-[300px] md:w-[340px] h-auto aspect-square'
      : size === 'lg'
        ? 'h-16 w-16 sm:h-20 sm:w-20 aspect-square'
        : size === 'md'
          ? 'h-14 w-14 sm:h-16 sm:w-16 aspect-square'
          : size === 'xs'
            ? 'h-5 w-5 aspect-square'
            : 'h-8 w-8 sm:h-9 sm:w-9 aspect-square';

  return (
    <img
      src={OFFICIAL_LOGO_SRC}
      alt="CreateWebStack logo"
      decoding="async"
      referrerPolicy="no-referrer"
      style={{
        maskImage: 'radial-gradient(closest-side, black 88%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(closest-side, black 88%, transparent 100%)',
      }}
      className={`block object-contain select-none shrink-0 mix-blend-screen ${sizeClass} ${className}`}
    />
  );
}
