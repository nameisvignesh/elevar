import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = Math.min(maxAnisotropy, 16);
  tex.needsUpdate = true;
  return tex;
}

export type StudioTextures = {
  contactShadow: THREE.CanvasTexture;
  brushedBump: THREE.CanvasTexture;
  storyboard: THREE.CanvasTexture;
  scriptPage: THREE.CanvasTexture;
  clapper: THREE.CanvasTexture;
  clapperStick: THREE.CanvasTexture;
  editorScreen: THREE.CanvasTexture;
  colorWheelScreen: THREE.CanvasTexture;
  publishHub: THREE.CanvasTexture;
  socialX: THREE.CanvasTexture;
  socialInstagram: THREE.CanvasTexture;
  socialYouTubeShorts: THREE.CanvasTexture;
  socialFacebook: THREE.CanvasTexture;
  metaDashboard: THREE.CanvasTexture;
  audienceCard: THREE.CanvasTexture;
  dispose: () => void;
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createStudioTextures(maxAnisotropy: number): StudioTextures {
  const all: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // 1. Soft radial contact shadow
  const [csC, cs] = makeCanvas(512, 512);
  const csGrad = cs.createRadialGradient(256, 256, 24, 256, 256, 240);
  csGrad.addColorStop(0, 'rgba(11, 13, 18, 0.24)');
  csGrad.addColorStop(0.55, 'rgba(11, 13, 18, 0.09)');
  csGrad.addColorStop(1, 'rgba(11, 13, 18, 0)');
  cs.fillStyle = csGrad;
  cs.fillRect(0, 0, 512, 512);
  const contactShadow = track(finalizeTexture(csC, maxAnisotropy));

  // 2. Brushed aluminum bump map (linear)
  const [bmC, bm] = makeCanvas(512, 512);
  bm.fillStyle = '#808080';
  bm.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const lum = 112 + Math.floor(Math.sin(y * 0.55) * 11 + Math.cos(y * 1.9) * 7);
    bm.fillStyle = `rgb(${lum},${lum},${lum})`;
    bm.fillRect(0, y, 512, 1);
  }
  const brushedBump = track(finalizeTexture(bmC, maxAnisotropy, false));
  brushedBump.wrapS = THREE.RepeatWrapping;
  brushedBump.wrapT = THREE.RepeatWrapping;
  brushedBump.repeat.set(3, 1);

  // 3. Brainstorming / storyboard whiteboard (1024x680 HD)
  const [sbC, sb] = makeCanvas(1024, 680);
  sb.fillStyle = '#ffffff';
  sb.fillRect(0, 0, 1024, 680);
  sb.fillStyle = '#e2e8f0';
  for (let x = 40; x < 1024; x += 40) {
    for (let y = 40; y < 680; y += 40) {
      sb.beginPath();
      sb.arc(x, y, 2.2, 0, Math.PI * 2);
      sb.fill();
    }
  }
  // Header strip
  sb.fillStyle = '#0b0d12';
  sb.font = '700 36px system-ui, -apple-system, sans-serif';
  sb.fillText('STORYBOARD · EP.01', 56, 82);
  sb.fillStyle = '#0066cc';
  drawRoundRect(sb, 56, 100, 160, 7, 3.5);
  sb.fill();
  sb.fillStyle = '#64748b';
  sb.font = '600 20px monospace';
  sb.textAlign = 'right';
  sb.fillText('9:16 REEL · 45s', 968, 82);
  sb.textAlign = 'left';

  const panels = [
    { x: 56, y: 148, title: '01 HOOK', tint: '#dbeafe', accent: '#2563eb', note: 'Tight close-up + bold claim' },
    { x: 368, y: 148, title: '02 PROBLEM', tint: '#f1f5f9', accent: '#475569', note: 'Fast B-roll contrast' },
    { x: 680, y: 148, title: '03 INSIGHT', tint: '#e0f2fe', accent: '#0284c7', note: 'Over-shoulder angle' },
    { x: 56, y: 404, title: '04 PROOF', tint: '#dcfce7', accent: '#16a34a', note: 'Results & client clip' },
    { x: 368, y: 404, title: '05 STORY', tint: '#fef3c7', accent: '#d97706', note: 'Warm key light setup' },
    { x: 680, y: 404, title: '06 CTA', tint: '#ede9fe', accent: '#7c3aed', note: 'Clear next step card' },
  ];
  panels.forEach((p, idx) => {
    drawRoundRect(sb, p.x, p.y, 284, 218, 16);
    sb.fillStyle = p.tint;
    sb.fill();
    sb.strokeStyle = '#cbd5e1';
    sb.lineWidth = 3;
    sb.stroke();

    sb.fillStyle = p.accent;
    sb.font = '700 21px monospace';
    sb.fillText(p.title, p.x + 22, p.y + 42);

    // Frame thumbnail sketch
    drawRoundRect(sb, p.x + 22, p.y + 62, 240, 96, 10);
    sb.fillStyle = '#ffffff';
    sb.fill();
    sb.strokeStyle = '#cbd5e1';
    sb.lineWidth = 2;
    sb.stroke();

    sb.fillStyle = p.accent;
    sb.globalAlpha = 0.2;
    sb.beginPath();
    sb.arc(p.x + 84, p.y + 110, 26, 0, Math.PI * 2);
    sb.fill();
    sb.globalAlpha = 0.85;
    sb.beginPath();
    sb.arc(p.x + 84, p.y + 104, 14, 0, Math.PI * 2);
    sb.fill();
    drawRoundRect(sb, p.x + 128, p.y + 92, 112, 12, 6);
    sb.fill();
    sb.globalAlpha = 0.4;
    drawRoundRect(sb, p.x + 128, p.y + 116, 82, 10, 5);
    sb.fill();
    sb.globalAlpha = 1;

    // Frame index corner tag
    sb.fillStyle = '#0b0d12';
    sb.font = '600 18px system-ui, sans-serif';
    sb.fillText(p.note, p.x + 22, p.y + 194);

    if (idx < 2 || (idx >= 3 && idx < 5)) {
      sb.strokeStyle = '#94a3b8';
      sb.lineWidth = 3;
      sb.beginPath();
      sb.moveTo(p.x + 288, p.y + 109);
      sb.lineTo(p.x + 308, p.y + 109);
      sb.stroke();
    }
  });
  const storyboard = track(finalizeTexture(sbC, maxAnisotropy));

  // 4. Script document page (512x680 HD)
  const [scC, sc] = makeCanvas(512, 680);
  sc.fillStyle = '#ffffff';
  sc.fillRect(0, 0, 512, 680);
  sc.fillStyle = '#0066cc';
  sc.fillRect(0, 0, 512, 16);
  sc.fillStyle = '#0b0d12';
  sc.font = '700 28px monospace';
  sc.fillText('SCRIPT · V2 FINAL', 46, 80);
  sc.fillStyle = '#64748b';
  sc.font = '600 20px monospace';
  sc.fillText('SCENE 01 — STUDIO INT.', 46, 122);
  sc.strokeStyle = '#e2e8f0';
  sc.lineWidth = 2;
  sc.beginPath();
  sc.moveTo(46, 146);
  sc.lineTo(466, 146);
  sc.stroke();
  for (let i = 0; i < 11; i++) {
    const y = 178 + i * 38;
    const w = i % 4 === 3 ? 250 : i % 2 === 0 ? 404 : 340;
    sc.fillStyle = i % 4 === 0 ? '#0b0d12' : '#cbd5e1';
    drawRoundRect(sc, 46, y, w, 12, 6);
    sc.fill();
  }
  sc.fillStyle = '#dbeafe';
  drawRoundRect(sc, 46, 600, 210, 44, 10);
  sc.fill();
  sc.fillStyle = '#0066cc';
  sc.font = '700 20px monospace';
  sc.fillText('HOOK APPROVED', 70, 629);
  const scriptPage = track(finalizeTexture(scC, maxAnisotropy));

  // 5. Clapperboard face (512x400 HD)
  const [clC, cl] = makeCanvas(512, 400);
  cl.fillStyle = '#0f172a';
  cl.fillRect(0, 0, 512, 400);
  // Diagonal black/white top bar
  cl.save();
  cl.beginPath();
  cl.rect(0, 0, 512, 82);
  cl.clip();
  cl.fillStyle = '#f8fafc';
  cl.fillRect(0, 0, 512, 82);
  cl.fillStyle = '#0f172a';
  for (let i = -80; i < 600; i += 88) {
    cl.beginPath();
    cl.moveTo(i, 82);
    cl.lineTo(i + 40, 0);
    cl.lineTo(i + 84, 0);
    cl.lineTo(i + 44, 82);
    cl.closePath();
    cl.fill();
  }
  cl.restore();
  cl.strokeStyle = '#334155';
  cl.lineWidth = 4;
  cl.beginPath();
  cl.moveTo(32, 180);
  cl.lineTo(480, 180);
  cl.moveTo(32, 274);
  cl.lineTo(480, 274);
  cl.moveTo(256, 180);
  cl.lineTo(256, 366);
  cl.stroke();
  cl.fillStyle = '#94a3b8';
  cl.font = '700 22px monospace';
  cl.fillText('PRODUCTION', 36, 128);
  cl.fillText('SCENE', 36, 224);
  cl.fillText('TAKE', 284, 224);
  cl.fillText('DIRECTOR', 36, 316);
  cl.fillText('DATE', 284, 316);
  cl.fillStyle = '#ffffff';
  cl.font = '700 32px system-ui, sans-serif';
  cl.fillText('ELEVAR STUDIO', 196, 134);
  cl.font = '700 42px monospace';
  cl.fillText('03', 164, 256);
  cl.fillText('01', 410, 256);
  cl.font = '600 24px system-ui, sans-serif';
  cl.fillText('K. K.', 36, 354);
  cl.fillText('4K · 24FPS', 284, 354);
  const clapper = track(finalizeTexture(clC, maxAnisotropy));

  // 5b. Matching striped top clapper stick
  const [csStickC, csStick] = makeCanvas(512, 64);
  csStick.fillStyle = '#f8fafc';
  csStick.fillRect(0, 0, 512, 64);
  csStick.fillStyle = '#0f172a';
  for (let i = -80; i < 600; i += 88) {
    csStick.beginPath();
    csStick.moveTo(i, 64);
    csStick.lineTo(i + 40, 0);
    csStick.lineTo(i + 84, 0);
    csStick.lineTo(i + 44, 64);
    csStick.closePath();
    csStick.fill();
  }
  const clapperStick = track(finalizeTexture(csStickC, maxAnisotropy));

  // 6. Post-production editor screen (1024x640 HD)
  const [edC, ed] = makeCanvas(1024, 640);
  ed.fillStyle = '#0b1120';
  ed.fillRect(0, 0, 1024, 640);
  // Top window bar
  ed.fillStyle = '#162032';
  ed.fillRect(0, 0, 1024, 52);
  ['#ef4444', '#f59e0b', '#10b981'].forEach((c, idx) => {
    ed.fillStyle = c;
    ed.beginPath();
    ed.arc(34 + idx * 30, 26, 8, 0, Math.PI * 2);
    ed.fill();
  });
  ed.fillStyle = '#cbd5e1';
  ed.font = '600 20px monospace';
  ed.fillText('ELEVAR_MASTER_CUT_4K.PRPROJ', 146, 33);
  ed.fillStyle = '#38bdf8';
  ed.textAlign = 'right';
  ed.fillText('00:01:14:18', 986, 33);
  ed.textAlign = 'left';

  // Program monitor preview
  const pvGrad = ed.createLinearGradient(44, 78, 636, 392);
  pvGrad.addColorStop(0, '#0f172a');
  pvGrad.addColorStop(0.35, '#1d4ed8');
  pvGrad.addColorStop(0.75, '#0284c7');
  pvGrad.addColorStop(1, '#38bdf8');
  drawRoundRect(ed, 44, 78, 592, 314, 14);
  ed.fillStyle = pvGrad;
  ed.fill();
  // Safe-area rule-of-thirds overlay
  ed.strokeStyle = 'rgba(255,255,255,0.16)';
  ed.lineWidth = 2;
  ed.strokeRect(142, 130, 396, 210);
  // Play button
  ed.fillStyle = 'rgba(255,255,255,0.96)';
  ed.beginPath();
  ed.arc(340, 235, 44, 0, Math.PI * 2);
  ed.fill();
  ed.fillStyle = '#0284c7';
  ed.beginPath();
  ed.moveTo(328, 213);
  ed.lineTo(366, 235);
  ed.lineTo(328, 257);
  ed.closePath();
  ed.fill();
  // Resolution badge inside monitor
  ed.fillStyle = 'rgba(11,13,18,0.68)';
  drawRoundRect(ed, 64, 98, 128, 34, 8);
  ed.fill();
  ed.fillStyle = '#f8fafc';
  ed.font = '700 17px monospace';
  ed.fillText('4K · 60 FPS', 78, 121);

  // Side inspector panel
  drawRoundRect(ed, 662, 78, 318, 314, 14);
  ed.fillStyle = '#151e30';
  ed.fill();
  ed.strokeStyle = '#24324b';
  ed.lineWidth = 2;
  ed.stroke();
  ed.fillStyle = '#f1f5f9';
  ed.font = '700 20px monospace';
  ed.fillText('COLOR & MOTION FX', 690, 124);
  const fxLabels = [
    { name: 'EXPOSURE', val: 0.72, col: '#38bdf8' },
    { name: 'CONTRAST', val: 0.84, col: '#60a5fa' },
    { name: 'MOTION BLUR', val: 0.56, col: '#818cf8' },
    { name: 'MASTER LIMIT', val: 0.91, col: '#34d399' },
  ];
  fxLabels.forEach((f, i) => {
    const sy = 162 + i * 54;
    ed.fillStyle = '#94a3b8';
    ed.font = '600 15px monospace';
    ed.fillText(f.name, 690, sy);
    ed.fillStyle = '#293548';
    drawRoundRect(ed, 690, sy + 12, 260, 14, 7);
    ed.fill();
    ed.fillStyle = f.col;
    drawRoundRect(ed, 690, sy + 12, 260 * f.val, 14, 7);
    ed.fill();
  });

  // Bottom multi-track timeline
  drawRoundRect(ed, 44, 418, 936, 188, 14);
  ed.fillStyle = '#111827';
  ed.fill();
  ed.strokeStyle = '#1f2937';
  ed.lineWidth = 2;
  ed.stroke();

  const trackDefs = [
    { label: 'V2', col: '#3b82f6' },
    { label: 'V1', col: '#6366f1' },
    { label: 'A1', col: '#10b981' },
    { label: 'SFX', col: '#06b6d4' },
  ];
  trackDefs.forEach((tr, row) => {
    const ry = 442 + row * 38;
    ed.fillStyle = '#64748b';
    ed.font = '700 16px monospace';
    ed.fillText(tr.label, 66, ry + 19);
    const widths = [208, 286, 168, 164];
    let rx = 114;
    widths.forEach((rw, idx) => {
      ed.fillStyle = idx === 1 && row === 0 ? '#60a5fa' : tr.col;
      ed.globalAlpha = idx === 2 ? 0.78 : 0.96;
      drawRoundRect(ed, rx, ry, rw, 26, 6);
      ed.fill();
      rx += rw + 10;
    });
    ed.globalAlpha = 1;
  });
  // Crimson playhead line + cap
  ed.fillStyle = '#f43f5e';
  ed.fillRect(420, 422, 5, 180);
  drawRoundRect(ed, 409, 412, 27, 16, 4);
  ed.fill();
  const editorScreen = track(finalizeTexture(edC, maxAnisotropy));

  // 7. Color grading wheels screen (768x480 HD)
  const [cgC, cg] = makeCanvas(768, 480);
  cg.fillStyle = '#0b1120';
  cg.fillRect(0, 0, 768, 480);
  cg.fillStyle = '#f1f5f9';
  cg.font = '700 24px monospace';
  cg.fillText('COLOR GRADE · LIFT / GAMMA / GAIN', 48, 60);
  const wheels = [
    { cx: 148, label: 'LIFT', dot: [128, 238] },
    { cx: 384, label: 'GAMMA', dot: [408, 206] },
    { cx: 620, label: 'GAIN', dot: [604, 224] },
  ];
  wheels.forEach((w) => {
    const cy = 236;
    const r = 88;
    const grad = cg.createRadialGradient(w.cx, cy, 8, w.cx, cy, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#64748b');
    grad.addColorStop(1, '#1e293b');
    cg.beginPath();
    cg.arc(w.cx, cy, r, 0, Math.PI * 2);
    cg.fillStyle = grad;
    cg.fill();
    cg.strokeStyle = '#38bdf8';
    cg.lineWidth = 4;
    cg.stroke();
    // Color wheel spectrum dots
    ['#ef4444', '#f59e0b', '#eab308', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'].forEach(
      (c, i) => {
        const a = (i / 8) * Math.PI * 2;
        cg.fillStyle = c;
        cg.beginPath();
        cg.arc(w.cx + Math.cos(a) * (r + 18), cy + Math.sin(a) * (r + 18), 7, 0, Math.PI * 2);
        cg.fill();
      }
    );
    cg.fillStyle = '#0066cc';
    cg.beginPath();
    cg.arc(w.dot[0], w.dot[1], 12, 0, Math.PI * 2);
    cg.fill();
    cg.strokeStyle = '#ffffff';
    cg.lineWidth = 4;
    cg.stroke();
    cg.fillStyle = '#cbd5e1';
    cg.font = '700 22px monospace';
    cg.textAlign = 'center';
    cg.fillText(w.label, w.cx, 396);
    cg.textAlign = 'left';
  });
  const colorWheelScreen = track(finalizeTexture(cgC, maxAnisotropy));

  // 8. Central Publishing Hub vertical reel screen (560x960 HD)
  const [phC, ph] = makeCanvas(560, 960);
  const phGrad = ph.createLinearGradient(0, 0, 560, 960);
  phGrad.addColorStop(0, '#090d16');
  phGrad.addColorStop(0.5, '#0f2d59');
  phGrad.addColorStop(1, '#0066cc');
  ph.fillStyle = phGrad;
  ph.fillRect(0, 0, 560, 960);
  // Decorative subtle diagonal light band
  ph.fillStyle = 'rgba(255,255,255,0.06)';
  ph.beginPath();
  ph.moveTo(0, 0);
  ph.lineTo(360, 0);
  ph.lineTo(140, 960);
  ph.lineTo(0, 960);
  ph.closePath();
  ph.fill();

  ph.fillStyle = 'rgba(255,255,255,0.16)';
  drawRoundRect(ph, 56, 52, 448, 60, 30);
  ph.fill();
  ph.fillStyle = '#ffffff';
  ph.font = '700 24px monospace';
  ph.textAlign = 'center';
  ph.fillText('FINAL MASTER · 9:16', 280, 91);

  ph.fillStyle = 'rgba(255,255,255,0.96)';
  ph.beginPath();
  ph.arc(280, 420, 88, 0, Math.PI * 2);
  ph.fill();
  ph.fillStyle = '#0066cc';
  ph.beginPath();
  ph.moveTo(256, 378);
  ph.lineTo(330, 420);
  ph.lineTo(256, 462);
  ph.closePath();
  ph.fill();

  ph.fillStyle = '#ffffff';
  ph.font = '700 34px system-ui, -apple-system, sans-serif';
  ph.fillText('READY TO PUBLISH', 280, 624);
  ph.fillStyle = '#93c5fd';
  ph.font = '600 24px monospace';
  ph.fillText('4K · 60 FPS · H.264', 280, 676);

  // Sync progress bar
  ph.fillStyle = 'rgba(255,255,255,0.22)';
  drawRoundRect(ph, 76, 764, 408, 22, 11);
  ph.fill();
  const barGrad = ph.createLinearGradient(76, 764, 460, 764);
  barGrad.addColorStop(0, '#38bdf8');
  barGrad.addColorStop(1, '#ffffff');
  ph.fillStyle = barGrad;
  drawRoundRect(ph, 76, 764, 372, 22, 11);
  ph.fill();
  ph.fillStyle = '#dbeafe';
  ph.font = '600 20px monospace';
  ph.fillText('SYNCING 4 CHANNELS', 280, 838);
  ph.textAlign = 'left';
  const publishHub = track(finalizeTexture(phC, maxAnisotropy));

  // 9. ULTRA-CRISP OFFICIAL VECTOR SOCIAL MEDIA LOGOS (512x512)

  // 9a. X (Official geometric vector mark on glossy obsidian)
  const [xC, xc] = makeCanvas(512, 512);
  const xBg = xc.createLinearGradient(0, 0, 512, 512);
  xBg.addColorStop(0, '#181a20');
  xBg.addColorStop(0.55, '#07080a');
  xBg.addColorStop(1, '#111318');
  xc.fillStyle = xBg;
  xc.fillRect(0, 0, 512, 512);
  // Subtle diagonal glass highlight
  const xSheen = xc.createLinearGradient(0, 0, 320, 320);
  xSheen.addColorStop(0, 'rgba(255,255,255,0.14)');
  xSheen.addColorStop(1, 'rgba(255,255,255,0)');
  xc.fillStyle = xSheen;
  xc.beginPath();
  xc.moveTo(0, 0);
  xc.lineTo(512, 0);
  xc.lineTo(0, 360);
  xc.closePath();
  xc.fill();

  // Official X SVG path scaled cleanly (viewBox 0 0 24 24)
  xc.save();
  xc.translate(106, 106);
  xc.scale(12.5, 12.5);
  const xPath = new Path2D(
    'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z'
  );
  xc.fillStyle = '#ffffff';
  xc.fill(xPath);
  xc.restore();
  const socialX = track(finalizeTexture(xC, maxAnisotropy));

  // 9b. Instagram (Authentic multi-stop brand gradient + exact glyph proportions)
  const [igC, ig] = makeCanvas(512, 512);
  // Layered radial + diagonal gradients matching official Instagram icon palette
  const igBase = ig.createLinearGradient(0, 512, 512, 0);
  igBase.addColorStop(0, '#feda75');
  igBase.addColorStop(0.28, '#fa7e1e');
  igBase.addColorStop(0.55, '#d62976');
  igBase.addColorStop(0.8, '#962fbf');
  igBase.addColorStop(1, '#4f5bd5');
  ig.fillStyle = igBase;
  ig.fillRect(0, 0, 512, 512);

  const igWarmGlow = ig.createRadialGradient(130, 490, 20, 130, 490, 390);
  igWarmGlow.addColorStop(0, 'rgba(255, 221, 130, 0.92)');
  igWarmGlow.addColorStop(0.45, 'rgba(250, 126, 30, 0.35)');
  igWarmGlow.addColorStop(1, 'rgba(250, 126, 30, 0)');
  ig.fillStyle = igWarmGlow;
  ig.fillRect(0, 0, 512, 512);

  const igVioletGlow = ig.createRadialGradient(60, 40, 10, 60, 40, 280);
  igVioletGlow.addColorStop(0, 'rgba(79, 91, 213, 0.85)');
  igVioletGlow.addColorStop(1, 'rgba(79, 91, 213, 0)');
  ig.fillStyle = igVioletGlow;
  ig.fillRect(0, 0, 512, 512);

  // Subtle top specular sheen
  const igSheen = ig.createLinearGradient(0, 0, 280, 240);
  igSheen.addColorStop(0, 'rgba(255,255,255,0.2)');
  igSheen.addColorStop(1, 'rgba(255,255,255,0)');
  ig.fillStyle = igSheen;
  ig.fillRect(0, 0, 512, 260);

  // Exact Instagram camera glyph (rounded square + center lens ring + top-right dot)
  ig.strokeStyle = '#ffffff';
  ig.lineWidth = 30;
  drawRoundRect(ig, 104, 104, 304, 304, 82);
  ig.stroke();

  ig.beginPath();
  ig.arc(256, 256, 74, 0, Math.PI * 2);
  ig.stroke();

  ig.fillStyle = '#ffffff';
  ig.beginPath();
  ig.arc(338, 174, 21, 0, Math.PI * 2);
  ig.fill();
  const socialInstagram = track(finalizeTexture(igC, maxAnisotropy));

  // 9c. YouTube Shorts (Official red + exact Shorts S-ribbon vector mark)
  const [ytC, yt] = makeCanvas(512, 512);
  const ytBg = yt.createLinearGradient(0, 0, 512, 512);
  ytBg.addColorStop(0, '#ff1f1f');
  ytBg.addColorStop(0.5, '#ff0000');
  ytBg.addColorStop(1, '#c40000');
  yt.fillStyle = ytBg;
  yt.fillRect(0, 0, 512, 512);

  const ytSheen = yt.createLinearGradient(0, 0, 320, 260);
  ytSheen.addColorStop(0, 'rgba(255,255,255,0.18)');
  ytSheen.addColorStop(1, 'rgba(255,255,255,0)');
  yt.fillStyle = ytSheen;
  yt.beginPath();
  yt.moveTo(0, 0);
  yt.lineTo(512, 0);
  yt.lineTo(0, 320);
  yt.closePath();
  yt.fill();

  // Official YouTube Shorts S-ribbon path (viewBox 0 0 24 24)
  yt.save();
  yt.translate(92, 92);
  yt.scale(13.66, 13.66);
  const shortsPath = new Path2D(
    'M17.77 10.32l-1.2-.5L18 9.06c1.84-.96 2.53-3.23 1.56-5.06s-3.24-2.53-5.07-1.56L6 6.94c-1.29.68-2.07 2.04-2 3.49.07 1.42.93 2.67 2.22 3.25.03.01 1.2.5 1.2.5L6 14.93c-1.83.97-2.53 3.24-1.56 5.07.97 1.83 3.24 2.53 5.07 1.56l8.5-4.5c1.29-.68 2.06-2.04 1.99-3.49-.07-1.42-.94-2.68-2.23-3.25z'
  );
  yt.fillStyle = '#ffffff';
  yt.fill(shortsPath);
  const shortsPlay = new Path2D('M10 14.65v-5.3L15 12l-5 2.65z');
  yt.fillStyle = '#ff0000';
  yt.fill(shortsPlay);
  yt.restore();
  const socialYouTubeShorts = track(finalizeTexture(ytC, maxAnisotropy));

  // 9d. Facebook (Official blue + exact vector 'f' brand mark)
  const [fbC, fb] = makeCanvas(512, 512);
  const fbBg = fb.createLinearGradient(0, 0, 512, 512);
  fbBg.addColorStop(0, '#1e88ff');
  fbBg.addColorStop(0.55, '#1877f2');
  fbBg.addColorStop(1, '#0d5bd9');
  fb.fillStyle = fbBg;
  fb.fillRect(0, 0, 512, 512);

  const fbSheen = fb.createLinearGradient(0, 0, 300, 260);
  fbSheen.addColorStop(0, 'rgba(255,255,255,0.16)');
  fbSheen.addColorStop(1, 'rgba(255,255,255,0)');
  fb.fillStyle = fbSheen;
  fb.fillRect(0, 0, 512, 260);

  // Official Facebook 'f' vector path (viewBox 0 0 24 24), anchored cleanly at bottom edge
  fb.save();
  fb.translate(46, 80);
  fb.scale(18, 18);
  const fbPath = new Path2D(
    'M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V7.05c0-1.05.28-1.73 1.76-1.73z'
  );
  fb.fillStyle = '#ffffff';
  fb.fill(fbPath);
  fb.restore();
  const socialFacebook = track(finalizeTexture(fbC, maxAnisotropy));

  // 10. Meta Ads Campaign Dashboard (1024x680 HD)
  const [mdC, md] = makeCanvas(1024, 680);
  md.fillStyle = '#ffffff';
  md.fillRect(0, 0, 1024, 680);
  const mdHeader = md.createLinearGradient(0, 0, 1024, 0);
  mdHeader.addColorStop(0, '#0064e0');
  mdHeader.addColorStop(1, '#1877f2');
  md.fillStyle = mdHeader;
  md.fillRect(0, 0, 1024, 104);
  md.fillStyle = '#ffffff';
  md.font = '700 34px system-ui, -apple-system, sans-serif';
  md.fillText('∞  Meta Ads Manager', 48, 64);
  md.fillStyle = '#dcfce7';
  drawRoundRect(md, 788, 28, 188, 48, 24);
  md.fill();
  md.fillStyle = '#15803d';
  md.font = '700 21px monospace';
  md.textAlign = 'center';
  md.fillText('ACTIVE', 882, 59);
  md.textAlign = 'left';

  const kpis = [
    { label: 'REACH', val: '284.6K', col: '#0066cc' },
    { label: 'IMPRESSIONS', val: '612.4K', col: '#0b0d12' },
    { label: 'ENGAGEMENT', val: '9.4%', col: '#15803d' },
    { label: 'ROAS', val: '4.2×', col: '#7c3aed' },
  ];
  kpis.forEach((k, idx) => {
    const x = 44 + idx * 238;
    drawRoundRect(md, x, 144, 222, 148, 16);
    md.fillStyle = '#f8fafc';
    md.fill();
    md.strokeStyle = '#e2e8f0';
    md.lineWidth = 3;
    md.stroke();
    md.fillStyle = '#64748b';
    md.font = '700 19px monospace';
    md.fillText(k.label, x + 24, 190);
    md.fillStyle = k.col;
    md.font = '700 40px monospace';
    md.fillText(k.val, x + 24, 250);
  });

  // Campaign performance chart
  drawRoundRect(md, 44, 330, 936, 304, 16);
  md.fillStyle = '#f8fafc';
  md.fill();
  md.strokeStyle = '#e2e8f0';
  md.lineWidth = 3;
  md.stroke();
  md.fillStyle = '#0b0d12';
  md.font = '700 23px monospace';
  md.fillText('CONVERSIONS & REACH GROWTH', 76, 384);
  md.fillStyle = '#15803d';
  md.textAlign = 'right';
  md.fillText('+142% QoQ', 944, 384);
  md.textAlign = 'left';

  const bars = [42, 56, 70, 88, 106, 126, 148, 174];
  bars.forEach((h, i) => {
    const bx = 88 + i * 108;
    const by = 602 - h;
    md.fillStyle = i >= 6 ? '#0066cc' : '#93c5fd';
    drawRoundRect(md, bx, by, 62, h, 8);
    md.fill();
  });
  const metaDashboard = track(finalizeTexture(mdC, maxAnisotropy));

  // 11. Audience Targeting card (560x360 HD)
  const [acC, ac] = makeCanvas(560, 360);
  ac.fillStyle = '#0b0d12';
  ac.fillRect(0, 0, 560, 360);
  ac.strokeStyle = '#0066cc';
  ac.lineWidth = 8;
  ac.strokeRect(16, 16, 528, 328);
  ac.fillStyle = '#38bdf8';
  ac.font = '700 22px monospace';
  ac.fillText('TARGET AUDIENCE', 48, 76);
  ac.fillStyle = '#ffffff';
  ac.font = '700 40px system-ui, -apple-system, sans-serif';
  ac.fillText('Founders · 25–44', 48, 144);
  ac.fillStyle = '#94a3b8';
  ac.font = '600 26px monospace';
  ac.fillText('Reels · Shorts · Feed', 48, 204);
  ac.fillStyle = '#10b981';
  ac.font = '700 28px monospace';
  ac.fillText('CTR +68%  |  CPA -34%', 48, 286);
  const audienceCard = track(finalizeTexture(acC, maxAnisotropy));

  return {
    contactShadow,
    brushedBump,
    storyboard,
    scriptPage,
    clapper,
    clapperStick,
    editorScreen,
    colorWheelScreen,
    publishHub,
    socialX,
    socialInstagram,
    socialYouTubeShorts,
    socialFacebook,
    metaDashboard,
    audienceCard,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}
