'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/* =========================================================
   PROCEDURAL MACHINED METAL & RADIAL BRUSH TEXTURES
========================================================= */
function createBrushedMetalTexture(
  baseHex: string,
  streakLight: string,
  streakDark: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const wave = Math.sin(y * 0.42) * 0.5 + Math.cos(y * 1.7) * 0.5;
    if (wave > 0.15) {
      ctx.fillStyle = streakLight;
      ctx.fillRect(0, y, size, 1);
    } else if (wave < -0.25) {
      ctx.fillStyle = streakDark;
      ctx.fillRect(0, y, size, 1);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

function createConcentricHubTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, size, size);

  for (let r = 8; r < size / 2; r += 6) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 18 === 0 ? 'rgba(148, 163, 184, 0.34)' : 'rgba(30, 41, 59, 0.55)';
    ctx.lineWidth = r % 18 === 0 ? 1.8 : 1.1;
    ctx.stroke();
  }

  // Cobalt precision crosshair markings
  ctx.strokeStyle = 'rgba(0, 102, 204, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 132, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

function createSoftHaloTexture(isDark = false): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  if (isDark) {
    grad.addColorStop(0, 'rgba(37, 99, 235, 0.34)');
    grad.addColorStop(0.45, 'rgba(29, 78, 216, 0.14)');
    grad.addColorStop(0.78, 'rgba(15, 23, 42, 0.04)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  } else {
    grad.addColorStop(0, 'rgba(186, 224, 255, 0.42)');
    grad.addColorStop(0.45, 'rgba(147, 197, 253, 0.16)');
    grad.addColorStop(0.78, 'rgba(219, 234, 254, 0.05)');
    grad.addColorStop(1, 'rgba(219, 234, 254, 0)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a machined chamfered flat ring lying in the XY plane
 * centered at (0, 0, 0). Revolving around Y then rotating X by 90°
 * places the circular aperture facing the camera (+Z).
 */
function createBeveledRingGeometry(
  innerR: number,
  outerR: number,
  depth: number,
  chamfer: number,
  segments = 96
): THREE.LatheGeometry {
  const h = depth / 2;
  const c = Math.min(chamfer, (outerR - innerR) * 0.25, h * 0.45);
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(innerR + c, -h),
    new THREE.Vector2(outerR - c, -h),
    new THREE.Vector2(outerR, -h + c),
    new THREE.Vector2(outerR, h - c),
    new THREE.Vector2(outerR - c, h),
    new THREE.Vector2(innerR + c, h),
    new THREE.Vector2(innerR, h - c),
    new THREE.Vector2(innerR, -h + c),
    new THREE.Vector2(innerR + c, -h),
  ];
  const geo = new THREE.LatheGeometry(profile, segments);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    let inView = true;
    let tabVisible = !document.hidden;

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);

    const applyCameraDistance = () => {
      const aspect = Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1);
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const halfHeightFactor = Math.tan(vFovRad / 2);
      const halfWidthFactor = halfHeightFactor * aspect;
      // Full bounds for scaled gyroscope (orbit 2.30 * 1.06 = 2.44) plus float/tilt breathing room
      const boundingRadius = 2.66;
      const distV = boundingRadius / halfHeightFactor;
      const distH = boundingRadius / halfWidthFactor;
      const z = Math.max(distV, distH);
      camera.position.set(0, 0, z);
      camera.lookAt(0, 0, 0);
    };
    applyCameraDistance();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.44;
    pmrem.dispose();

    // Balanced glare-free warm/cool studio 3-point lighting
    const hemiLight = new THREE.HemisphereLight(0xf3f6fc, 0xcbd5e1, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.55);
    keyLight.position.set(5.2, 6.2, 5.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    fillLight.position.set(-5.0, -2.5, 4.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.85);
    rimLight.position.set(-4.5, 3.8, -5.0);
    scene.add(rimLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const darkBrushTex = createBrushedMetalTexture(
      '#263142',
      'rgba(148, 163, 184, 0.09)',
      'rgba(15, 23, 42, 0.16)',
      maxAniso
    );
    const silverBrushTex = createBrushedMetalTexture(
      '#cbd5e1',
      'rgba(255, 255, 255, 0.16)',
      'rgba(71, 85, 105, 0.12)',
      maxAniso
    );
    const hubTex = createConcentricHubTexture(maxAniso);
    const haloTexLight = createSoftHaloTexture(false);
    const haloTexDark = createSoftHaloTexture(true);
    textures.push(darkBrushTex, silverBrushTex, hubTex, haloTexLight, haloTexDark);

    // Subtle atmospheric backdrop disc framing the silhouette in light & dark mode
    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: haloTexLight,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      })
    );
    const haloPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(5.8, 5.8)),
      haloMat
    );
    haloPlane.position.set(0, 0, -2.5);
    scene.add(haloPlane);

    /* =========================================================
       PRECISION PBR MATERIALS (Varied roughness & metalness)
    ========================================================= */
    const matDarkTitanium = trackMat(
      new THREE.MeshStandardMaterial({
        map: darkBrushTex,
        roughness: 0.38,
        metalness: 0.84,
      })
    );
    const matBrushedSilver = trackMat(
      new THREE.MeshStandardMaterial({
        map: silverBrushTex,
        roughness: 0.28,
        metalness: 0.88,
      })
    );
    const matGunmetal = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.44,
        metalness: 0.76,
      })
    );
    const matCobaltAnodized = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0066cc,
        roughness: 0.32,
        metalness: 0.62,
      })
    );
    const matWarmBrass = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb89660,
        roughness: 0.34,
        metalness: 0.82,
      })
    );
    const matHubFace = trackMat(
      new THREE.MeshStandardMaterial({
        map: hubTex,
        roughness: 0.36,
        metalness: 0.68,
      })
    );
    const matMatteCore = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.66,
        metalness: 0.24,
      })
    );

    /* =========================================================
       HIERARCHICAL PRECISION GYROSCOPE ASSEMBLY
       Every axle physically locks into its parent gimbal ring:
       - frameGroup (fixed reference collar, pins on ±Y)
         └─ outerGimbal (rotates around Y, pins on ±X)
            └─ middleGimbal (rotates around X, pins on ±Y)
               └─ innerGimbal (rotates around Y, spindle on ±X)
                  └─ rotorGroup (spins smoothly around X axis)
    ========================================================= */
    const heroRoot = new THREE.Group();
    heroRoot.scale.setScalar(1.06);
    heroRoot.rotation.set(0.28, -0.44, 0.16);
    scene.add(heroRoot);

    // Helper: creates a machined bearing housing + trunnion pin + brass collar
    const pinGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.044, 0.26, 20));
    const collarGeo = trackGeo(new THREE.CylinderGeometry(0.088, 0.098, 0.075, 24));
    const capGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.055, 20));

    const addAxisJoints = (
      parent: THREE.Group,
      axis: 'x' | 'y',
      innerRadius: number,
      outerRadius: number,
      pinLength: number,
      collarMat: THREE.Material
    ) => {
      const midR = (innerRadius + outerRadius) / 2;
      [-1, 1].forEach((dir) => {
        const joint = new THREE.Group();
        const pin = new THREE.Mesh(pinGeo, matBrushedSilver);
        pin.scale.y = pinLength / 0.26;
        const innerCollar = new THREE.Mesh(collarGeo, collarMat);
        const outerCap = new THREE.Mesh(capGeo, matDarkTitanium);

        if (axis === 'y') {
          joint.position.set(0, dir * midR, 0);
          pin.position.set(0, -dir * (midR - innerRadius + pinLength * 0.5 - 0.02), 0);
          innerCollar.position.set(0, -dir * (midR - innerRadius + 0.015), 0);
          outerCap.position.set(0, dir * (outerRadius - midR + 0.018), 0);
        } else {
          joint.position.set(dir * midR, 0, 0);
          pin.rotation.z = Math.PI / 2;
          innerCollar.rotation.z = Math.PI / 2;
          outerCap.rotation.z = Math.PI / 2;
          pin.position.set(-dir * (midR - innerRadius + pinLength * 0.5 - 0.02), 0, 0);
          innerCollar.position.set(-dir * (midR - innerRadius + 0.015), 0, 0);
          outerCap.position.set(dir * (outerRadius - midR + 0.018), 0, 0);
        }
        joint.add(pin, innerCollar, outerCap);
        parent.add(joint);
      });
    };

    // 1. OUTER REFERENCE COLLAR (innerR 2.04, outerR 2.16)
    const frameRing = new THREE.Mesh(
      trackGeo(createBeveledRingGeometry(2.04, 2.16, 0.14, 0.024, 96)),
      matGunmetal
    );
    heroRoot.add(frameRing);

    // Fine cobalt inlay rim orbiting inside reference collar
    const frameInlay = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.042, 0.012, 12, 96)),
      matCobaltAnodized
    );
    heroRoot.add(frameInlay);

    // 60 radial graduation tick marks via InstancedMesh on reference collar
    const tickCount = 60;
    const tickGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.055, 0.018));
    const ticksMesh = new THREE.InstancedMesh(tickGeo, matBrushedSilver, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 5 === 0;
      const r = 2.10;
      dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.075);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.scale.set(isMajor ? 1.55 : 0.85, isMajor ? 1.35 : 0.65, 1);
      dummy.updateMatrix();
      ticksMesh.setMatrixAt(i, dummy.matrix);
    }
    ticksMesh.instanceMatrix.needsUpdate = true;
    ticksMesh.computeBoundingSphere();
    heroRoot.add(ticksMesh);

    // Bearing pins connecting reference collar → outerGimbal along ±Y
    addAxisJoints(heroRoot, 'y', 2.04, 2.16, 0.22, matCobaltAnodized);

    // 2. OUTER GIMBAL RING (innerR 1.72, outerR 1.88, pivots around Y)
    const outerGimbal = new THREE.Group();
    heroRoot.add(outerGimbal);

    const outerMesh = new THREE.Mesh(
      trackGeo(createBeveledRingGeometry(1.72, 1.88, 0.19, 0.032, 96)),
      matDarkTitanium
    );
    outerGimbal.add(outerMesh);

    // Recessed brushed silver twin trim rings on front & back faces
    [-0.097, 0.097].forEach((zOff) => {
      const trim = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(1.8, 0.011, 10, 96)),
        matBrushedSilver
      );
      trim.position.z = zOff;
      outerGimbal.add(trim);
    });

    // Subtle bolt heads spaced around outer gimbal face (InstancedMesh)
    const boltGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 6));
    boltGeo.rotateX(Math.PI / 2);
    const boltCount = 12;
    const outerBolts = new THREE.InstancedMesh(boltGeo, matBrushedSilver, boltCount);
    for (let i = 0; i < boltCount; i++) {
      const a = (i / boltCount) * Math.PI * 2 + Math.PI / 12;
      dummy.position.set(Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0.098);
      dummy.rotation.set(0, 0, a);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      outerBolts.setMatrixAt(i, dummy.matrix);
    }
    outerBolts.instanceMatrix.needsUpdate = true;
    outerBolts.computeBoundingSphere();
    outerGimbal.add(outerBolts);

    // Bearing pins connecting outerGimbal → middleGimbal along ±X
    addAxisJoints(outerGimbal, 'x', 1.72, 1.88, 0.24, matWarmBrass);

    // 3. MIDDLE GIMBAL RING (innerR 1.38, outerR 1.54, pivots around X)
    const middleGimbal = new THREE.Group();
    outerGimbal.add(middleGimbal);

    const middleMesh = new THREE.Mesh(
      trackGeo(createBeveledRingGeometry(1.38, 1.54, 0.17, 0.028, 96)),
      matBrushedSilver
    );
    middleGimbal.add(middleMesh);

    // Recessed cobalt equatorial groove band wrapping outer rim
    const midGroove = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.542, 0.015, 12, 96)),
      matCobaltAnodized
    );
    middleGimbal.add(midGroove);

    // Bearing pins connecting middleGimbal → innerGimbal along ±Y
    addAxisJoints(middleGimbal, 'y', 1.38, 1.54, 0.24, matWarmBrass);

    // 4. INNER GIMBAL RING (innerR 1.04, outerR 1.20, pivots around Y)
    const innerGimbal = new THREE.Group();
    middleGimbal.add(innerGimbal);

    const innerMesh = new THREE.Mesh(
      trackGeo(createBeveledRingGeometry(1.04, 1.2, 0.15, 0.026, 96)),
      matDarkTitanium
    );
    innerGimbal.add(innerMesh);

    // Thin warm brass accent line on inner rim
    const innerTrim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.042, 0.011, 10, 96)),
      matWarmBrass
    );
    innerGimbal.add(innerTrim);

    // Precision bearing bosses along ±X that carry the rotor spindle
    [-1, 1].forEach((dir) => {
      const boss = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.125, 0.09, 24)),
        matCobaltAnodized
      );
      boss.rotation.z = Math.PI / 2;
      boss.position.set(dir * 1.055, 0, 0);
      innerGimbal.add(boss);

      const nut = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.05, 6)),
        matBrushedSilver
      );
      nut.rotation.z = Math.PI / 2;
      nut.position.set(dir * 1.21, 0, 0);
      innerGimbal.add(nut);
    });

    // 5. CENTRAL HEAVY FLYWHEEL ROTOR (spindle along X, flywheel disc in YZ plane)
    const rotorGroup = new THREE.Group();
    innerGimbal.add(rotorGroup);

    // Central machined steel spindle axle spanning between ±1.06 bearing bosses
    const spindle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.058, 0.058, 2.12, 24)),
      matBrushedSilver
    );
    spindle.rotation.z = Math.PI / 2;
    rotorGroup.add(spindle);

    // Heavy stepped flywheel rim (Lathe profile around Y rotated onto X spindle)
    const wheelProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.64, -0.075),
      new THREE.Vector2(0.7, -0.075),
      new THREE.Vector2(0.73, -0.14),
      new THREE.Vector2(0.87, -0.14),
      new THREE.Vector2(0.9, -0.1),
      new THREE.Vector2(0.9, 0.1),
      new THREE.Vector2(0.87, 0.14),
      new THREE.Vector2(0.73, 0.14),
      new THREE.Vector2(0.7, 0.075),
      new THREE.Vector2(0.64, 0.075),
      new THREE.Vector2(0.64, -0.075),
    ];
    const flywheelGeo = trackGeo(new THREE.LatheGeometry(wheelProfile, 84));
    flywheelGeo.rotateZ(Math.PI / 2);
    flywheelGeo.computeVertexNormals();
    const flywheelRim = new THREE.Mesh(flywheelGeo, matBrushedSilver);
    rotorGroup.add(flywheelRim);

    // Twin cobalt balance rings recessed along flywheel rim shoulders
    [-0.142, 0.142].forEach((xOff) => {
      const band = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.8, 0.015, 12, 84)),
        matCobaltAnodized
      );
      band.rotation.y = Math.PI / 2;
      band.position.x = xOff;
      rotorGroup.add(band);
    });

    // Sculpted 3-spoke radial struts connecting hub to heavy flywheel rim
    const spokeGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.52, 0.14));
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2;
      const spoke = new THREE.Mesh(spokeGeo, matDarkTitanium);
      spoke.position.set(0, Math.cos(angle) * 0.44, Math.sin(angle) * 0.44);
      spoke.rotation.x = angle;
      rotorGroup.add(spoke);

      // Machined brass counterweight collar at outer tip of each spoke
      const weight = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.15, 18)),
        matWarmBrass
      );
      weight.rotation.z = Math.PI / 2;
      weight.position.set(0, Math.cos(angle) * 0.64, Math.sin(angle) * 0.64);
      rotorGroup.add(weight);
    }

    // Central machined hub core with concentric groove face plates
    const hubBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 48)),
      matMatteCore
    );
    hubBody.rotation.z = Math.PI / 2;
    rotorGroup.add(hubBody);

    const hubPlateGeo = trackGeo(new THREE.CircleGeometry(0.26, 48));
    [-0.123, 0.123].forEach((xOff) => {
      const plate = new THREE.Mesh(hubPlateGeo, matHubFace);
      plate.rotation.y = xOff > 0 ? Math.PI / 2 : -Math.PI / 2;
      plate.position.x = xOff;
      rotorGroup.add(plate);
    });

    // Twin warm brass thrust washers on spindle shoulders
    [-0.24, 0.24].forEach((xOff) => {
      const washer = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.045, 28)),
        matWarmBrass
      );
      washer.rotation.z = Math.PI / 2;
      washer.position.x = xOff;
      rotorGroup.add(washer);
    });

    // Delicate orbital reference hairline ring circling outside the instrument
    const orbitPts: THREE.Vector3[] = [];
    const orbitSegs = 96;
    for (let i = 0; i <= orbitSegs; i++) {
      const a = (i / orbitSegs) * Math.PI * 2;
      orbitPts.push(new THREE.Vector3(Math.cos(a) * 2.30, Math.sin(a) * 2.30, 0));
    }
    const orbitMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x0066cc,
        transparent: true,
        opacity: 0.22,
      })
    );
    const orbitLine = new THREE.LineLoop(
      trackGeo(new THREE.BufferGeometry().setFromPoints(orbitPts)),
      orbitMat
    );
    heroRoot.add(orbitLine);

    const applyTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      haloMat.map = isDark ? haloTexDark : haloTexLight;
      haloMat.opacity = isDark ? 0.92 : 0.72;
      haloMat.needsUpdate = true;
      orbitMat.color.setHex(isDark ? 0x60a5fa : 0x0066cc);
      orbitMat.opacity = isDark ? 0.34 : 0.22;
      scene.environmentIntensity = isDark ? 0.68 : 0.44;
      hemiLight.groundColor.setHex(isDark ? 0x1e293b : 0xcbd5e1);
      hemiLight.intensity = isDark ? 1.05 : 0.85;
      keyLight.intensity = isDark ? 1.75 : 1.55;
      fillLight.intensity = isDark ? 0.95 : 0.65;
      rimLight.color.setHex(isDark ? 0x93c5fd : 0x60a5fa);
      rimLight.intensity = isDark ? 1.35 : 0.85;
    };
    applyTheme();

    // Subtle pointer parallax
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      applyCameraDistance();
      if (reducedMotion) renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let running = false;
    let lastTime = performance.now();
    let elapsed = 0;

    // Start in an expressive multi-axis gimbal pose
    outerGimbal.rotation.y = 0.42;
    middleGimbal.rotation.x = 0.56;
    innerGimbal.rotation.y = -0.35;
    rotorGroup.rotation.x = 0.4;

    const stepSimulation = (t: number, dt: number) => {
      smoothX = THREE.MathUtils.damp(smoothX, pointerX, 2.5, dt);
      smoothY = THREE.MathUtils.damp(smoothY, pointerY, 2.5, dt);

      // Gentle levitation + smooth pointer parallax on whole instrument
      heroRoot.position.y = Math.sin(t * 0.55) * 0.06;
      heroRoot.rotation.x = 0.28 + smoothY * 0.14 + Math.sin(t * 0.3) * 0.04;
      heroRoot.rotation.y = -0.44 + smoothX * 0.18 + Math.cos(t * 0.24) * 0.05;
      heroRoot.rotation.z = 0.16 - smoothX * 0.05;

      // Calm, meditative, physically coupled multi-axis gimbal rotation
      outerGimbal.rotation.y += dt * 0.16;
      middleGimbal.rotation.x += dt * 0.24;
      innerGimbal.rotation.y += dt * 0.18;
      rotorGroup.rotation.x += dt * 0.62;
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed || reducedMotion || !inView || !tabVisible) {
        running = false;
        return;
      }
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      stepSimulation(elapsed, dt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || running || reducedMotion || !inView || !tabVisible) return;
      running = true;
      lastTime = performance.now();
      tick();
    };

    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };

    // Draw initial crisp frame immediately
    renderer.render(scene, camera);

    if (!reducedMotion) {
      startLoop();
    }

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        renderer.render(scene, camera);
      } else {
        startLoop();
      }
    };
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    const themeObserver = new MutationObserver(() => {
      applyTheme();
      if (reducedMotion || !running) renderer.render(scene, camera);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      disposed = true;
      stopLoop();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="Slowly spinning precision 3D gyroscope with nested gimbal rings"
      className="w-full h-full min-h-[380px] sm:min-h-[440px] lg:min-h-[540px] relative select-none"
    />
  );
}
