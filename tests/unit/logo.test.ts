import { describe, it, expect } from 'vitest';
import sharp from 'sharp';
import { resolve } from 'node:path';

const LOGO = resolve(process.cwd(), 'public/logo.png');

async function pixel(x: number, y: number) {
  const { data, info } = await sharp(LOGO).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const i = (y * info.width + x) * info.channels;
  return { r: data[i], g: data[i + 1], b: data[i + 2], a: data[i + 3], w: info.width, h: info.height };
}

describe('public/logo.png', () => {
  it('has a transparent outer background at (0,0)', async () => {
    expect((await pixel(0, 0)).a).toBe(0);
  });

  it('keeps the black blob opaque outside the lettering at (190,520)', async () => {
    const p = await pixel(190, 520);
    expect(p.a).toBe(255);
    expect(Math.max(p.r, p.g, p.b)).toBeLessThan(40);
  });

  it('keeps 1024x1024 dimensions', async () => {
    const p = await pixel(0, 0);
    expect([p.w, p.h]).toEqual([1024, 1024]);
  });
});
