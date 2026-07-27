import { describe, expect, it } from 'vitest';
import { decideLayout } from '../../src/content/layout-controller';
import { clampToViewport } from '../../src/content/drag-controller';
import { createShadowHost, HOST_ID } from '../../src/content/mount';

describe('decideLayout', () => {
  it('auto embeds in sidebar when anchored and expanded', () => {
    expect(decideLayout('auto', 'expanded', true)).toEqual({ placement: 'sidebar', forceMini: false });
  });
  it('auto falls back to floating when no anchor', () => {
    expect(decideLayout('auto', 'expanded', false)).toEqual({ placement: 'floating', forceMini: false });
  });
  it('collapsed sidebar becomes a mini floating card', () => {
    expect(decideLayout('auto', 'collapsed', true)).toEqual({ placement: 'floating', forceMini: true });
  });
  it('explicit floating mode is always floating', () => {
    expect(decideLayout('floating', 'expanded', true)).toEqual({ placement: 'floating', forceMini: false });
  });
  it('explicit sidebar mode falls back to floating without an anchor', () => {
    expect(decideLayout('sidebar', 'expanded', false).placement).toBe('floating');
  });
});

describe('clampToViewport', () => {
  it('keeps the card fully on screen', () => {
    // jsdom default innerWidth/innerHeight are 1024x768.
    expect(clampToViewport({ x: -50, y: -50 }, 280, 120)).toEqual({ x: 0, y: 0 });
    const clamped = clampToViewport({ x: 99999, y: 99999 }, 280, 120);
    expect(clamped.x).toBe(1024 - 280);
    expect(clamped.y).toBe(768 - 120);
  });
});

describe('createShadowHost', () => {
  it('creates one isolated Shadow-DOM host and refuses duplicates', () => {
    document.body.innerHTML = '';
    document.getElementById(HOST_ID)?.remove();
    const first = createShadowHost();
    expect(first).not.toBeNull();
    expect(first!.shadow.mode).toBe('open');
    expect(document.getElementById(HOST_ID)).toBeTruthy();
    // Second call must return null (guards against double injection).
    expect(createShadowHost()).toBeNull();
  });
});
