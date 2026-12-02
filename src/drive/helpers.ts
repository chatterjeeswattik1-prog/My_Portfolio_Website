import * as THREE from 'three';
import { L } from '../i18n';

export const PALETTE = {
  sky: 0xf1e4cb,
  ground: 0xead6b0,
  path: 0xdfc396,
  teal: 0x22b39a,
  tealDark: 0x15806e,
  coral: 0xff7a45,
  navy: 0x26314a,
  cream: 0xfff6e6,
  leaf: 0x5fbf8f,
  leafDark: 0x3f9e72,
  rock: 0xc9b79a,
};

export const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.02, ...extra });

export const DISPLAY_FONT = 'Geist, "Segoe UI", system-ui, sans-serif';
export const BODY_FONT = 'Geist, "Segoe UI", system-ui, sans-serif';

function canvasTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Text painted flat on the ground, like road markings. `height` is the world-space height of one line. */
export function floorText(lines: string[], { height = 2, color = '#26314a', font = DISPLAY_FONT, alpha = 0.85, align = 'center' as CanvasTextAlign } = {}) {
  const px = 128, pad = 24;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  ctx.font = `700 ${px}px ${font}`;
  const w = Math.ceil(Math.max(...lines.map(l => ctx.measureText(l).width))) + pad * 2;
  c.width = w; c.height = px * lines.length * 1.05 + pad;
  ctx.font = `700 ${px}px ${font}`;
  ctx.fillStyle = color; ctx.globalAlpha = alpha; ctx.textBaseline = 'top'; ctx.textAlign = align;
  lines.forEach((l, i) => ctx.fillText(l, align === 'center' ? c.width / 2 : pad, pad / 2 + i * px * 1.05 + px * 0.08));
  const scale = (height * lines.length * 1.05) / (c.height - pad) ;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(c.width * scale, c.height * scale),
    new THREE.MeshBasicMaterial({ map: canvasTexture(c), transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.02;
  mesh.renderOrder = 1;
  return mesh;
}

/** Floating label that always faces the camera. */
export function labelSprite(kicker: string, title: string, accent = '#22b39a') {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  const tf = `700 54px ${BODY_FONT}`, kf = `600 30px ${BODY_FONT}`;
  ctx.font = tf;
  const tw = ctx.measureText(title).width;
  ctx.font = kf;
  const kw = ctx.measureText(kicker.toUpperCase()).width;
  const w = Math.ceil(Math.max(tw, kw) + 80), h = 150;
  c.width = w; c.height = h + 24;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 0, 0, w, h, 34); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w / 2 - 20, h); ctx.lineTo(w / 2, h + 22); ctx.lineTo(w / 2 + 20, h); ctx.fill();
  ctx.fillStyle = accent; ctx.font = kf; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText(kicker.toUpperCase(), w / 2, 22);
  ctx.fillStyle = '#0b0c10'; ctx.font = tf;
  ctx.fillText(title, w / 2, 62);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(c), depthTest: true, transparent: true }));
  const k = 0.0072;
  s.scale.set(c.width * k, c.height * k, 1);
  s.center.set(0.5, 0);
  return s;
}

/** Crate face: skill name with an evidence-coloured band. */
export function crateTexture(name: string, levelText: string, band: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b98f5e'; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 256, 2);
  ctx.fillStyle = '#d9c8a6'; ctx.fillRect(108, 0, 40, 256);
  ctx.fillStyle = band; ctx.fillRect(12, 186, 232, 58);
  ctx.fillStyle = '#1d1a16'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let size = 64;
  ctx.font = `700 ${size}px ${DISPLAY_FONT}`;
  while (ctx.measureText(name).width > 220 && size > 26) { size -= 4; ctx.font = `700 ${size}px ${DISPLAY_FONT}`; }
  ctx.fillText(name.toUpperCase(), 128, 100);
  ctx.fillStyle = '#ffffff'; ctx.font = `700 22px ${BODY_FONT}`;
  ctx.fillText(levelText.toUpperCase(), 128, 216);
  return canvasTexture(c);
}

export function windowsTexture(seed: number, sign?: string) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#26314a'; ctx.fillRect(0, 0, 256, 512);
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let y = sign ? 90 : 24; y < 490; y += 46) for (let x = 20; x < 240; x += 56) {
    ctx.fillStyle = r() > 0.35 ? '#ffe3a8' : '#3a4664';
    ctx.fillRect(x, y, 38, 28);
  }
  if (sign) {
    ctx.fillStyle = '#ff7a45'; ctx.fillRect(0, 0, 256, 70);
    ctx.fillStyle = '#fff'; ctx.font = `700 44px ${DISPLAY_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sign.toUpperCase(), 128, 38);
  }
  return canvasTexture(c);
}

export function medalTexture(text: string, earned: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = earned ? '#22b39a' : '#c9b79a'; ctx.beginPath(); ctx.arc(128, 128, 128, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(128, 128, 104, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let size = 84; ctx.font = `700 ${size}px ${DISPLAY_FONT}`;
  while (ctx.measureText(text).width > 170) { size -= 6; ctx.font = `700 ${size}px ${DISPLAY_FONT}`; }
  ctx.fillText(text, 128, 136);
  return canvasTexture(c);
}

export function billboardTexture(title: string, sub: string, lines: string[]) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 1024, 512);
  g.addColorStop(0, '#26314a'); g.addColorStop(1, '#15806e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#ff7a45'; ctx.fillRect(0, 0, 18, 512);
  ctx.fillStyle = '#fff'; ctx.font = `700 96px ${DISPLAY_FONT}`; ctx.textBaseline = 'top';
  ctx.fillText(title.toUpperCase(), 60, 50);
  ctx.fillStyle = '#7ff3dc'; ctx.font = `600 40px ${BODY_FONT}`;
  ctx.fillText(sub, 64, 210);
  ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.font = `34px ${BODY_FONT}`;
  lines.forEach((l, i) => ctx.fillText(l, 64, 290 + i * 50));
  return canvasTexture(c);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function shieldShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 1); s.quadraticCurveTo(0.55, 0.82, 0.95, 0.9); s.lineTo(0.92, 0.1);
  s.quadraticCurveTo(0.8, -0.72, 0, -1.15); s.quadraticCurveTo(-0.8, -0.72, -0.92, 0.1);
  s.lineTo(-0.95, 0.9); s.quadraticCurveTo(-0.55, 0.82, 0, 1);
  return s;
}
export function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.95); s.bezierCurveTo(-1.5, 0, -0.95, 1.15, 0, 0.45); s.bezierCurveTo(0.95, 1.15, 1.5, 0, 0, -0.95);
  return s;
}
export function extrude(shape: THREE.Shape, depth = 0.35) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 3, curveSegments: 18 });
  g.center();
  return g;
}


// ------------------------------------------------------------ data center

/** Seeded random, so the hall looks the same on every visit. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Front door of a rack: perforated steel with the shapes of mounted devices behind it. */
export function rackFrontTexture(seed: number, label?: string) {
  const r = seeded(seed);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#121417'; ctx.fillRect(0, 0, 256, 512);
  let y = 40;
  while (y < 480) {
    const h = [14, 14, 28, 28, 42][Math.floor(r() * 5)];
    if (r() < 0.82) {
      ctx.fillStyle = r() < 0.5 ? '#23272c' : '#1c1f23'; ctx.fillRect(22, y, 212, h - 2);
      ctx.fillStyle = '#0b0c0e'; ctx.fillRect(150, y + 3, 70, h - 8);
    }
    y += h;
  }
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  for (let yy = 0; yy < 512; yy += 6) for (let xx = (yy / 6) % 2 ? 3 : 0; xx < 256; xx += 6) ctx.fillRect(xx, yy, 2, 2);
  ctx.strokeStyle = '#2d3136'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 248, 504);
  ctx.fillStyle = '#5a6069'; ctx.fillRect(232, 220, 8, 70);
  if (label) {
    ctx.fillStyle = '#ecebe4'; ctx.fillRect(24, 14, 120, 20);
    ctx.fillStyle = '#121314'; ctx.font = `700 13px ${BODY_FONT}`; ctx.textBaseline = 'middle';
    ctx.fillText(label, 30, 25);
  }
  return canvasTexture(c);
}

/** Back of a rack: cable bundles and a PDU strip. */
export function rackBackTexture(seed: number) {
  const r = seeded(seed + 99);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0d0f11'; ctx.fillRect(0, 0, 256, 512);
  const cols = ['#2563eb', '#0ea5e9', '#eab308', '#22c55e', '#e5e7eb', '#f97316'];
  for (let i = 0; i < 26; i++) {
    ctx.strokeStyle = cols[Math.floor(r() * cols.length)]; ctx.globalAlpha = .55; ctx.lineWidth = 3;
    const x = 40 + r() * 170;
    ctx.beginPath(); ctx.moveTo(x, 30 + r() * 420); ctx.bezierCurveTo(x + 20, 200, x - 20, 300, 26 + r() * 10, 500); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.fillStyle = '#1b1e22'; ctx.fillRect(14, 20, 16, 470);
  ctx.strokeStyle = '#2d3136'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 248, 504);
  return canvasTexture(c);
}

/** Raised-floor tiles; cold-aisle tiles are perforated. */
export function floorTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) {
    const x = tx * 128, y = ty * 128;
    ctx.fillStyle = '#2a2e33'; ctx.fillRect(x, y, 128, 128);
    ctx.fillStyle = '#31363c'; ctx.fillRect(x + 3, y + 3, 122, 122);
    if ((tx + ty) % 2 === 0) { ctx.fillStyle = '#1c1f23'; for (let i = 12; i < 120; i += 9) for (let j = 12; j < 120; j += 9) ctx.fillRect(x + i, y + j, 3, 3); }
  }
  const t = canvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** The big video wall in the NOC. */
export function videoWallTexture(name: string, title: string, line: string, incident = false) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 512;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 2048, 512);
  g.addColorStop(0, '#05141a'); g.addColorStop(1, '#0b1a2e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 2048, 512);
  ctx.strokeStyle = 'rgba(94,234,212,.08)'; ctx.lineWidth = 1;
  for (let x = 0; x < 2048; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
  for (let y = 0; y < 512; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(2048, y); ctx.stroke(); }
  ctx.fillStyle = '#000'; for (let x = 512; x < 2048; x += 512) ctx.fillRect(x - 3, 0, 6, 512);
  if (incident) { ctx.fillStyle = 'rgba(255,40,40,.16)'; ctx.fillRect(0, 0, 2048, 512); }
  ctx.fillStyle = incident ? '#ff5a5a' : '#5eead4'; ctx.font = `600 34px ${BODY_FONT}`; ctx.textBaseline = 'top';
  ctx.fillText(incident ? L('● INCIDENT IN PROGRESS · INC-3107 · PRODUCTION DOWN', '● STÖRUNG · INC-3107 · PRODUKTION AUSGEFALLEN') : L('● ALL SYSTEMS OPERATIONAL', '● ALLE SYSTEME IN BETRIEB'), 70, 60);
  ctx.fillStyle = '#ffffff'; ctx.font = `800 150px ${BODY_FONT}`;
  ctx.fillText(name, 66, 120);
  ctx.fillStyle = '#9fb3c8'; ctx.font = `500 52px ${BODY_FONT}`;
  ctx.fillText(`${title}  ·  ${line}`, 72, 310);
  return canvasTexture(c);
}

/** A floating sign plate (company name etc.). */
export function signTexture(title: string, sub: string, accent = '#5eead4') {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 320;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(6,14,18,.92)'; ctx.fillRect(0, 0, 1024, 320);
  ctx.strokeStyle = accent; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 1018, 314);
  ctx.fillStyle = accent; ctx.font = `600 40px ${BODY_FONT}`; ctx.textBaseline = 'top';
  ctx.fillText(sub.toUpperCase(), 50, 50);
  ctx.fillStyle = '#ffffff';
  let size = 112; ctx.font = `800 ${size}px ${BODY_FONT}`;
  while (ctx.measureText(title).width > 930 && size > 50) { size -= 6; ctx.font = `800 ${size}px ${BODY_FONT}`; }
  ctx.fillText(title, 46, 120);
  return canvasTexture(c);
}
