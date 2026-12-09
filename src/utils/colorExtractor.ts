const colorCache = new Map<string, string>();

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, l];
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0');
  const num = parseInt(full.slice(0, 6), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Samples an image on an offscreen canvas and extracts the dominant vibrant/warm
 * accent color suitable for OLED ambient background glows and active border rings.
 */
export async function extractDominantColor(
  imageSrc: string,
  fallbackHex = '#E88D4F'
): Promise<string> {
  if (!imageSrc) return fallbackHex;
  const cached = colorCache.get(imageSrc);
  if (cached) return cached;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    img.onload = () => {
      try {
        const w = 40;
        const h = 54;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(fallbackHex);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);

        // Quantize into 18 hue buckets + weighted RGB sum
        const buckets: Array<{ r: number; g: number; b: number; weight: number }> = Array.from(
          { length: 18 },
          () => ({ r: 0, g: 0, b: 0, weight: 0 })
        );

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const [hue, sat, lig] = rgbToHsl(r, g, b);

          // Ignore pitch blacks and blown-out whites
          if (lig < 0.1 || lig > 0.9) continue;
          if (sat < 0.14) continue;

          // Favor vibrant midtones & subtle warmth boost for portraits/golden hour
          const lumScore = 1 - Math.abs(lig - 0.5) * 1.4;
          const warmBoost = hue <= 0.14 || hue >= 0.92 ? 1.25 : 1.0;
          const weight = Math.max(0.05, sat * sat * Math.max(0.1, lumScore) * warmBoost);
          const idx = Math.min(17, Math.floor(hue * 18));

          buckets[idx].r += r * weight;
          buckets[idx].g += g * weight;
          buckets[idx].b += b * weight;
          buckets[idx].weight += weight;
        }

        let best = buckets[0];
        for (const bucket of buckets) {
          if (bucket.weight > best.weight) best = bucket;
        }

        if (best.weight <= 0.01) {
          colorCache.set(imageSrc, fallbackHex);
          resolve(fallbackHex);
          return;
        }

        // Lift slightly if too dark so it glows nicely on pure OLED black
        let r = best.r / best.weight;
        let g = best.g / best.weight;
        let b = best.b / best.weight;
        const maxCh = Math.max(r, g, b);
        if (maxCh < 155 && maxCh > 10) {
          const lift = 175 / maxCh;
          r = Math.min(245, r * lift);
          g = Math.min(245, g * lift);
          b = Math.min(245, b * lift);
        }

        const hex = rgbToHex(r, g, b);
        colorCache.set(imageSrc, hex);
        resolve(hex);
      } catch {
        colorCache.set(imageSrc, fallbackHex);
        resolve(fallbackHex);
      }
    };

    img.onerror = () => {
      resolve(fallbackHex);
    };

    img.src = imageSrc;
  });
}
