import { useEffect, useState } from 'react';

const cutoutCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

/**
 * Removes pure/near-white outer background pixels from full-body watercolor
 * character illustrations via perimeter BFS flood-fill + soft edge feathering.
 * Preserves all interior whites (fur, ivory cloth, weapon glints) at 100% opacity!
 */
async function processWatercolorCutout(src: string): Promise<string> {
  if (cutoutCache.has(src)) return cutoutCache.get(src)!;
  if (inflightCache.has(src)) return inflightCache.get(src)!;

  const task = new Promise<string>((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(src);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 560;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const visited = new Uint8Array(w * h);
        const bgMask = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isNearWhiteBg = (idx4: number): boolean => {
          const r = data[idx4];
          const g = data[idx4 + 1];
          const b = data[idx4 + 2];
          const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
          const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
          // Pure/warm white paper backdrop with low chroma
          return minC >= 224 && maxC - minC <= 26;
        };

        const enqueueIfBg = (x: number, y: number) => {
          const pos = y * w + x;
          if (visited[pos]) return;
          visited[pos] = 1;
          if (isNearWhiteBg(pos * 4)) {
            bgMask[pos] = 1;
            queue[tail++] = pos;
          }
        };

        // Seed BFS from all 4 outer borders
        for (let x = 0; x < w; x++) {
          enqueueIfBg(x, 0);
          enqueueIfBg(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueueIfBg(0, y);
          enqueueIfBg(w - 1, y);
        }

        // Flood-fill contiguous exterior white pixels
        while (head < tail) {
          const pos = queue[head++];
          const x = pos % w;
          const y = (pos - x) / w;
          if (x > 0) enqueueIfBg(x - 1, y);
          if (x < w - 1) enqueueIfBg(x + 1, y);
          if (y > 0) enqueueIfBg(x, y - 1);
          if (y < h - 1) enqueueIfBg(x, y + 1);
        }

        // Clear exterior white pixels and smoothly feather immediate boundary pixels
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const pos = y * w + x;
            const idx4 = pos * 4;
            if (bgMask[pos]) {
              data[idx4 + 3] = 0;
              continue;
            }
            // Check if adjacent to cleared background for soft painterly anti-aliasing
            let touchesBg = false;
            if (x > 0 && bgMask[pos - 1]) touchesBg = true;
            else if (x < w - 1 && bgMask[pos + 1]) touchesBg = true;
            else if (y > 0 && bgMask[pos - w]) touchesBg = true;
            else if (y < h - 1 && bgMask[pos + w]) touchesBg = true;

            if (touchesBg) {
              const r = data[idx4];
              const g = data[idx4 + 1];
              const b = data[idx4 + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              if (lum > 205) {
                const t = Math.max(0, Math.min(1, (246 - lum) / 41));
                data[idx4 + 3] = Math.round(data[idx4 + 3] * t);
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const resultUrl = canvas.toDataURL('image/png');
        cutoutCache.set(src, resultUrl);
        resolve(resultUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  inflightCache.set(src, task);
  return task;
}

export function useTransparentCutout(src: string): { cutoutSrc: string; ready: boolean } {
  const cached = cutoutCache.get(src);
  const [cutoutSrc, setCutoutSrc] = useState<string>(cached ?? src);
  const [ready, setReady] = useState<boolean>(Boolean(cached));

  useEffect(() => {
    const existing = cutoutCache.get(src);
    if (existing) {
      setCutoutSrc(existing);
      setReady(true);
      return;
    }

    let cancelled = false;
    setCutoutSrc(src);
    setReady(false);

    processWatercolorCutout(src).then((processed) => {
      if (!cancelled) {
        setCutoutSrc(processed);
        setReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src]);

  return { cutoutSrc, ready };
}
