import * as THREE from 'three';
import type { StudioTextures } from './textures';

export type StudioStageMeta = {
  id: string;
  step: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  x: number;
  camOffset: [number, number, number];
  lookOffset: [number, number, number];
};

export const STAGE_METADATA: StudioStageMeta[] = [
  {
    id: 'prep',
    step: '01',
    shortLabel: 'Prep',
    title: 'Content Preparation',
    subtitle: 'Storyboards, scripts, creative boards, and shot plans assemble into a clear blueprint.',
    x: -14,
    camOffset: [-0.6, 1.05, 5.5],
    lookOffset: [0, 0.25, 0],
  },
  {
    id: 'shoot',
    step: '02',
    shortLabel: 'Shoot',
    title: 'Video Production',
    subtitle: 'Cinema camera rig, softbox studio lighting, and shotgun audio capture every frame.',
    x: -7,
    camOffset: [0.95, 1.0, 5.55],
    lookOffset: [0, 0.25, 0],
  },
  {
    id: 'edit',
    step: '03',
    shortLabel: 'Edit',
    title: 'Post-Production',
    subtitle: 'Floating timelines, live audio waveforms, and color-grading consoles shape the final cut.',
    x: 0,
    camOffset: [-0.45, 1.0, 5.75],
    lookOffset: [0, 0.22, 0],
  },
  {
    id: 'publish',
    step: '04',
    shortLabel: 'Publish',
    title: 'Social Distribution',
    subtitle: 'Your finished reel streams outward to X, Instagram, YouTube Shorts, and Facebook.',
    x: 7,
    camOffset: [0.35, 0.98, 5.85],
    lookOffset: [0, 0.34, 0],
  },
  {
    id: 'ads',
    step: '05',
    shortLabel: 'Ads',
    title: 'Digital Marketing & Meta Ads',
    subtitle: 'Campaign dashboards, live analytics growth, and audience targeting turn views into leads.',
    x: 14,
    camOffset: [-0.5, 1.05, 5.85],
    lookOffset: [0, 0.3, 0],
  },
];

export type BuiltStudioWorld = {
  root: THREE.Group;
  update: (time: number, focusProgress: number) => void;
  dispose: () => void;
};

const _dummy = new THREE.Object3D();
const _tmpVec = new THREE.Vector3();

function createRoundedBoxShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export function buildStudioWorld(textures: StudioTextures): BuiltStudioWorld {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Shared PBR Materials Library (varied roughness & metalness)
  const matObsidian = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.42, metalness: 0.25 })
  );
  const matMatteRubber = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.85, metalness: 0.05 })
  );
  const matAnodized = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.44,
      metalness: 0.68,
      bumpMap: textures.brushedBump,
      bumpScale: 0.004,
    })
  );
  const matWhiteFrame = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65, metalness: 0.04 })
  );
  const matCobalt = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0066cc,
      roughness: 0.48,
      metalness: 0.16,
      emissive: 0x0044aa,
      emissiveIntensity: 0.08,
    })
  );
  const matBrass = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcba14a, roughness: 0.42, metalness: 0.72 })
  );
  const matRecRed = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.85,
      roughness: 0.4,
    })
  );
  const matWarmBulb = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfef0b8,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.42,
      roughness: 0.34,
      metalness: 0,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
      transparent: true,
      opacity: 0.92,
    })
  );
  const matShadowPool = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );

  const root = new THREE.Group();

  // Continuous workflow spine sweeping through all 5 stages
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-16.5, -1.55, -0.8),
    new THREE.Vector3(-14, -1.45, -0.2),
    new THREE.Vector3(-10.5, -1.52, -1.1),
    new THREE.Vector3(-7, -1.45, -0.1),
    new THREE.Vector3(-3.5, -1.52, -0.9),
    new THREE.Vector3(0, -1.45, 0.05),
    new THREE.Vector3(3.5, -1.52, -0.85),
    new THREE.Vector3(7, -1.45, -0.1),
    new THREE.Vector3(10.5, -1.52, -1.0),
    new THREE.Vector3(14, -1.45, -0.2),
    new THREE.Vector3(16.5, -1.55, -0.7),
  ]);
  const spineGeo = trackGeo(new THREE.TubeGeometry(spineCurve, 128, 0.032, 10, false));
  const spineMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.65 })
  );
  root.add(new THREE.Mesh(spineGeo, spineMat));

  // Traveling glowing signal pulses along the spine
  const pulseGeo = trackGeo(new THREE.SphereGeometry(0.085, 16, 16));
  const pulseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0066cc,
      emissiveIntensity: 0.72,
      roughness: 0.38,
    })
  );
  const spinePulses: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(pulseGeo, pulseMat);
    root.add(p);
    spinePulses.push(p);
  }

  // Contact shadow disc geometry reused under all 5 stages
  const shadowPlaneGeo = trackGeo(new THREE.PlaneGeometry(5.2, 2.4));
  const pedestalGeo = trackGeo(new THREE.CylinderGeometry(1.7, 1.85, 0.06, 48));
  const pedestalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6, metalness: 0.12 })
  );
  const pedestalRimGeo = trackGeo(new THREE.TorusGeometry(1.76, 0.014, 12, 64));

  const stageGroups: THREE.Group[] = [];
  STAGE_METADATA.forEach((meta) => {
    const stageGroup = new THREE.Group();
    stageGroup.position.set(meta.x, 0, 0);

    // Subtle grounded studio plinth + contact shadow
    const plinth = new THREE.Mesh(pedestalGeo, pedestalMat);
    plinth.position.y = -1.48;
    plinth.receiveShadow = true;
    stageGroup.add(plinth);

    const rim = new THREE.Mesh(pedestalRimGeo, matAnodized);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -1.45;
    stageGroup.add(rim);

    const shadow = new THREE.Mesh(shadowPlaneGeo, matShadowPool);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.52;
    stageGroup.add(shadow);

    root.add(stageGroup);
    stageGroups.push(stageGroup);
  });

  /* =========================================================
     SCENE 01 — CONTENT PREPARATION
  ========================================================= */
  const prepGroup = stageGroups[0];
  const prepBoard = new THREE.Group();
  prepBoard.position.set(-0.2, 0.45, -0.35);
  prepBoard.rotation.y = 0.22;

  const boardFrameGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedBoxShape(2.9, 1.98, 0.1), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    })
  );
  boardFrameGeo.center();
  const boardFrame = new THREE.Mesh(boardFrameGeo, matAnodized);
  boardFrame.castShadow = true;
  prepBoard.add(boardFrame);

  const boardFaceGeo = trackGeo(new THREE.PlaneGeometry(2.68, 1.78));
  const boardFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.storyboard,
      emissive: 0xffffff,
      emissiveMap: textures.storyboard,
      emissiveIntensity: 0.06,
      roughness: 0.78,
      metalness: 0,
    })
  );
  const boardFace = new THREE.Mesh(boardFaceGeo, boardFaceMat);
  boardFace.position.z = 0.068;
  prepBoard.add(boardFace);

  // Marker tray at bottom of whiteboard
  const tray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 0.06, 0.14)), matObsidian);
  tray.position.set(0, -1.03, 0.1);
  prepBoard.add(tray);

  const markerBlue = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 12)),
    matCobalt
  );
  markerBlue.rotation.z = Math.PI / 2;
  markerBlue.position.set(-0.2, -0.98, 0.12);
  prepBoard.add(markerBlue);

  prepGroup.add(prepBoard);

  // Floating fanned script pages
  const scriptMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.scriptPage,
      emissive: 0xffffff,
      emissiveMap: textures.scriptPage,
      emissiveIntensity: 0.05,
      roughness: 0.82,
      metalness: 0,
    })
  );
  const pageGeo = trackGeo(new THREE.BoxGeometry(0.92, 1.24, 0.018));
  const scriptCards: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const page = new THREE.Mesh(pageGeo, i === 0 ? scriptMat : matWhiteFrame);
    page.position.set(-1.35 + i * 0.16, -0.15 - i * 0.08, 0.72 - i * 0.14);
    page.rotation.set(-0.08, 0.36 - i * 0.14, 0.08 - i * 0.07);
    page.castShadow = true;
    prepGroup.add(page);
    scriptCards.push(page);
  }

  // Sculpted creative idea lightbulb (LatheGeometry + brass screw base + glow ring)
  const bulbGroup = new THREE.Group();
  bulbGroup.position.set(1.48, 1.15, 0.45);
  const bulbPoints = [
    new THREE.Vector2(0.0, 0.42),
    new THREE.Vector2(0.16, 0.4),
    new THREE.Vector2(0.28, 0.28),
    new THREE.Vector2(0.32, 0.1),
    new THREE.Vector2(0.24, -0.09),
    new THREE.Vector2(0.14, -0.2),
    new THREE.Vector2(0.12, -0.28),
  ];
  const bulbGlass = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(bulbPoints, 28)), matWarmBulb);
  bulbGroup.add(bulbGlass);

  const bulbBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.13, 0.11, 0.2, 20)),
    matBrass
  );
  bulbBase.position.y = -0.35;
  bulbGroup.add(bulbBase);

  const bulbFilament = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.08, 0.015, 8, 20)),
    matWarmBulb
  );
  bulbFilament.position.y = 0.08;
  bulbGroup.add(bulbFilament);

  const ideaHalo = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.48, 0.012, 10, 48)),
    matCobalt
  );
  ideaHalo.rotation.x = Math.PI / 2.6;
  bulbGroup.add(ideaHalo);
  prepGroup.add(bulbGroup);

  // Floating clapperboard (shot planning element)
  const clapperGroup = new THREE.Group();
  clapperGroup.position.set(1.22, -0.58, 0.65);
  clapperGroup.rotation.set(-0.08, -0.35, -0.06);
  const clapBodyMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.clapper,
      emissive: 0xffffff,
      emissiveMap: textures.clapper,
      emissiveIntensity: 0.09,
      roughness: 0.72,
      metalness: 0.04,
    })
  );
  const clapBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.72, 0.05)), clapBodyMat);
  clapBody.castShadow = true;
  clapperGroup.add(clapBody);

  const clapStickPivot = new THREE.Group();
  clapStickPivot.position.set(-0.47, 0.36, 0);
  const clapStickMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.clapperStick,
      roughness: 0.7,
      metalness: 0.04,
    })
  );
  const clapStick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.11, 0.058)), clapStickMat);
  clapStick.position.set(0.47, 0.05, 0);
  clapStickPivot.add(clapStick);
  clapperGroup.add(clapStickPivot);
  prepGroup.add(clapperGroup);

  /* =========================================================
     SCENE 02 — VIDEO PRODUCTION / SHOOTING
  ========================================================= */
  const shootGroup = stageGroups[1];

  // Tripod & Cinema Camera Rig
  const cameraRig = new THREE.Group();
  cameraRig.position.set(-0.15, -1.45, 0.1);

  const legGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.022, 1.85, 12));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(legGeo, matObsidian);
    leg.position.set(Math.cos(a) * 0.44, 0.85, Math.sin(a) * 0.44);
    leg.lookAt(0, 1.72, 0);
    leg.rotateX(Math.PI / 2);
    leg.castShadow = true;
    cameraRig.add(leg);
  }
  const tripodHead = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.22, 24)),
    matAnodized
  );
  tripodHead.position.y = 1.72;
  cameraRig.add(tripodHead);

  const cameraHead = new THREE.Group();
  cameraHead.position.set(0, 2.02, 0);

  // Camera body (beveled ExtrudeGeometry)
  const camBodyGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedBoxShape(0.68, 0.56, 0.08), {
      depth: 0.92,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    })
  );
  camBodyGeo.center();
  const camBody = new THREE.Mesh(camBodyGeo, matObsidian);
  camBody.castShadow = true;
  cameraHead.add(camBody);

  // Top handle
  const topHandle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.08, 0.68)), matAnodized);
  topHandle.position.set(0, 0.44, 0.05);
  cameraHead.add(topHandle);
  const handlePostF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.16, 0.08)), matAnodized);
  handlePostF.position.set(0, 0.35, 0.32);
  const handlePostB = handlePostF.clone();
  handlePostB.position.z = -0.22;
  cameraHead.add(handlePostF, handlePostB);

  // Cinema lens barrel (LatheGeometry stepped telephoto)
  const lensPts = [
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0.24, 0.32),
    new THREE.Vector2(0.27, 0.36),
    new THREE.Vector2(0.27, 0.62),
    new THREE.Vector2(0.22, 0.64),
  ];
  const lensBarrel = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(lensPts, 28)), matMatteRubber);
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.set(0, 0.02, 0.46);
  lensBarrel.castShadow = true;
  cameraHead.add(lensBarrel);

  const lensRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.248, 0.018, 12, 32)),
    matCobalt
  );
  lensRing.position.set(0, 0.02, 0.72);
  cameraHead.add(lensRing);

  const lensMountRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.215, 0.016, 12, 32)),
    matBrass
  );
  lensMountRing.position.set(0, 0.02, 0.5);
  cameraHead.add(lensMountRing);

  const lensGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.04,
      metalness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    })
  );
  const lensGlass = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.21, 28)), lensGlassMat);
  lensGlass.position.set(0, 0.02, 1.1);
  cameraHead.add(lensGlass);

  // Matte box hood + angled French top flag
  const matteBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.56, 0.14)), matObsidian);
  matteBox.position.set(0, 0.02, 1.14);
  cameraHead.add(matteBox);

  const topFlag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.025, 0.36)), matObsidian);
  topFlag.position.set(0, 0.33, 1.28);
  topFlag.rotation.x = -0.35;
  cameraHead.add(topFlag);

  // Side flip monitor with subtle emissive screen
  const sideMonFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.3, 0.032)), matObsidian);
  sideMonFrame.position.set(0.56, 0.1, 0.08);
  sideMonFrame.rotation.y = 0.25;
  const sideMonScreen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.4, 0.24)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.editorScreen,
        emissive: 0xffffff,
        emissiveMap: textures.editorScreen,
        emissiveIntensity: 0.14,
        roughness: 0.62,
      })
    )
  );
  sideMonScreen.position.z = 0.018;
  sideMonFrame.add(sideMonScreen);
  cameraHead.add(sideMonFrame);

  // Glowing REC tally indicator
  const recLight = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 16, 16)), matRecRed);
  recLight.position.set(-0.24, 0.34, 0.44);
  cameraHead.add(recLight);

  cameraRig.add(cameraHead);
  shootGroup.add(cameraRig);

  // Studio Softbox Light on stand
  const softboxGroup = new THREE.Group();
  softboxGroup.position.set(-1.72, -1.45, 0.35);
  const standPole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.03, 0.038, 2.35, 12)),
    matObsidian
  );
  standPole.position.y = 1.18;
  softboxGroup.add(standPole);

  const standBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.06, 0.52, 0.16, 3)),
    matObsidian
  );
  standBase.position.y = 0.08;
  softboxGroup.add(standBase);

  const lampHead = new THREE.Group();
  lampHead.position.set(0, 2.42, 0);
  lampHead.lookAt(1.6, 1.2, -0.2);

  const boxBack = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.68, 0.62, 4)), matObsidian);
  boxBack.rotation.x = Math.PI / 2;
  boxBack.rotation.z = Math.PI / 4;
  boxBack.position.z = -0.2;
  lampHead.add(boxBack);

  const diffuserMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xfff7ed,
      emissiveIntensity: 0.38,
      roughness: 0.92,
    })
  );
  const diffuser = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.92, 0.92)), diffuserMat);
  diffuser.position.z = 0.12;
  lampHead.add(diffuser);

  // Subtle light cone
  const coneMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.045,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const lightCone = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(1.15, 2.5, 24, 1, true)),
    coneMat
  );
  lightCone.rotation.x = -Math.PI / 2;
  lightCone.position.z = 1.38;
  lampHead.add(lightCone);
  softboxGroup.add(lampHead);
  shootGroup.add(softboxGroup);

  // Shotgun Microphone + Shock Mount Boom
  const micGroup = new THREE.Group();
  micGroup.position.set(1.48, -1.45, -0.15);
  const micStand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.025, 0.032, 2.05, 10)),
    matObsidian
  );
  micStand.position.y = 1.02;
  micGroup.add(micStand);

  const micBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 24)),
    matAnodized
  );
  micBase.position.y = 0.04;
  micGroup.add(micBase);

  const boomArm = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 10)),
    matAnodized
  );
  boomArm.position.set(-0.42, 2.25, 0.12);
  boomArm.rotation.z = 1.15;
  micGroup.add(boomArm);

  const shotgunMic = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.65, 16)),
    matMatteRubber
  );
  shotgunMic.position.set(-0.98, 2.38, 0.16);
  shotgunMic.rotation.z = 1.45;
  micGroup.add(shotgunMic);

  const micShockRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.085, 0.01, 10, 20)),
    matCobalt
  );
  micShockRing.position.set(-0.88, 2.36, 0.16);
  micShockRing.rotation.y = Math.PI / 2;
  micGroup.add(micShockRing);
  shootGroup.add(micGroup);

  /* =========================================================
     SCENE 03 — POST-PRODUCTION / EDITING
  ========================================================= */
  const editGroup = stageGroups[2];

  // Primary floating studio monitor
  const mainMonitor = new THREE.Group();
  mainMonitor.position.set(-0.25, 0.55, -0.35);
  const monFrameGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedBoxShape(3.05, 1.9, 0.08), {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    })
  );
  monFrameGeo.center();
  const monFrame = new THREE.Mesh(monFrameGeo, matAnodized);
  monFrame.castShadow = true;
  mainMonitor.add(monFrame);

  const monScreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.editorScreen,
      emissive: 0xffffff,
      emissiveMap: textures.editorScreen,
      emissiveIntensity: 0.14,
      roughness: 0.65,
      metalness: 0.02,
    })
  );
  const monScreen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.86, 1.72)), monScreenMat);
  monScreen.position.z = 0.058;
  mainMonitor.add(monScreen);
  editGroup.add(mainMonitor);

  // Secondary floating color-grading monitor angled beside it
  const gradeMon = new THREE.Group();
  gradeMon.position.set(1.52, 0.92, 0.28);
  gradeMon.rotation.set(-0.04, -0.44, 0.03);
  const gmFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.58, 1.02, 0.05)), matObsidian);
  gmFrame.castShadow = true;
  gradeMon.add(gmFrame);
  const gmFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.colorWheelScreen,
      emissive: 0xffffff,
      emissiveMap: textures.colorWheelScreen,
      emissiveIntensity: 0.14,
      roughness: 0.65,
      metalness: 0.02,
    })
  );
  const gmFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.46, 0.9)), gmFaceMat);
  gmFace.position.z = 0.028;
  gradeMon.add(gmFace);
  editGroup.add(gradeMon);

  // Floating 3D multi-track timeline clips + moving cobalt playhead
  const timelineGroup = new THREE.Group();
  timelineGroup.position.set(-0.2, -0.68, 0.55);
  timelineGroup.rotation.x = -0.22;
  const tlBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.85, 0.04, 0.85)), matObsidian);
  timelineGroup.add(tlBase);

  const clipColors = [0x3b82f6, 0x8b5cf6, 0x10b981];
  const timelineClips: { mesh: THREE.Mesh; baseX: number; speed: number }[] = [];
  clipColors.forEach((hex, trackIdx) => {
    const clipMat = trackMat(
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.32, metalness: 0.15 })
    );
    for (let c = 0; c < 3; c++) {
      const w = 0.52 + ((c + trackIdx) % 2) * 0.26;
      const clip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.06, 0.16)), clipMat);
      const bx = -0.92 + c * 0.86;
      clip.position.set(bx, 0.05, -0.24 + trackIdx * 0.24);
      timelineGroup.add(clip);
      timelineClips.push({ mesh: clip, baseX: bx, speed: 0.12 + trackIdx * 0.04 });
    }
  });

  const playhead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.24, 0.82)), matRecRed);
  playhead.position.set(0, 0.11, 0);
  timelineGroup.add(playhead);
  editGroup.add(timelineGroup);

  // Animated 3D audio waveform (InstancedMesh bars)
  const waveCount = 24;
  const waveBarGeo = trackGeo(new THREE.BoxGeometry(0.06, 1, 0.08));
  const waveBarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0066cc,
      roughness: 0.3,
      metalness: 0.25,
      emissive: 0x0044aa,
      emissiveIntensity: 0.25,
    })
  );
  const waveformInst = new THREE.InstancedMesh(waveBarGeo, waveBarMat, waveCount);
  waveformInst.position.set(-0.2, -1.16, 0.92);
  waveformInst.frustumCulled = false;
  editGroup.add(waveformInst);

  // Color grading console with 3 rotary trackball wheels
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(1.42, -0.62, 0.72);
  consoleGroup.rotation.set(0.24, -0.35, 0);
  const consoleDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.09, 0.54)), matObsidian);
  consoleGroup.add(consoleDeck);
  for (let i = 0; i < 3; i++) {
    const ball = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 18, 18)), matAnodized);
    ball.position.set(-0.36 + i * 0.36, 0.09, 0);
    consoleGroup.add(ball);
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.13, 0.015, 8, 24)), matCobalt);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.36 + i * 0.36, 0.055, 0);
    consoleGroup.add(ring);
  }
  editGroup.add(consoleGroup);

  /* =========================================================
     SCENE 04 — SOCIAL MEDIA DISTRIBUTION
  ========================================================= */
  const publishGroup = stageGroups[3];

  // Central vertical 9:16 Publishing Hub monolith
  const hubGroup = new THREE.Group();
  hubGroup.position.set(0, 0.38, -0.05);
  const hubFrameGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedBoxShape(1.34, 2.24, 0.14), {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    })
  );
  hubFrameGeo.center();
  const hubFrame = new THREE.Mesh(hubFrameGeo, matObsidian);
  hubFrame.castShadow = true;
  hubGroup.add(hubFrame);

  const hubScreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.publishHub,
      emissive: 0xffffff,
      emissiveMap: textures.publishHub,
      emissiveIntensity: 0.14,
      roughness: 0.62,
      metalness: 0.02,
    })
  );
  const hubScreen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.18, 2.04)), hubScreenMat);
  hubScreen.position.z = 0.088;
  hubGroup.add(hubScreen);

  const hubHalo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.58, 0.018, 12, 64)), matCobalt);
  hubHalo.rotation.x = Math.PI / 2.2;
  hubGroup.add(hubHalo);
  publishGroup.add(hubGroup);

  // 4 High-Clarity Realistic Social Platform Plaques: X, Instagram, YouTube Shorts, Facebook
  const platforms = [
    { tex: textures.socialX, pos: [-2.02, 1.16, 0.36] as [number, number, number], rotY: 0.24 },
    { tex: textures.socialInstagram, pos: [2.02, 1.16, 0.36] as [number, number, number], rotY: -0.24 },
    { tex: textures.socialYouTubeShorts, pos: [-2.08, -0.44, 0.5] as [number, number, number], rotY: 0.2 },
    { tex: textures.socialFacebook, pos: [2.08, -0.44, 0.5] as [number, number, number], rotY: -0.2 },
  ];

  const plaqueGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedBoxShape(1.04, 1.04, 0.2), {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.028,
      bevelSegments: 3,
    })
  );
  plaqueGeo.center();

  // Rounded mask shape matching the icon bezel for authentic app-tile look
  const plaqueFaceShape = createRoundedBoxShape(0.92, 0.92, 0.16);
  const plaqueFaceGeo = trackGeo(new THREE.ShapeGeometry(plaqueFaceShape, 16));
  // Normalize UVs of ShapeGeometry to 0..1 so CanvasTexture maps edge-to-edge cleanly
  const uvAttr = plaqueFaceGeo.attributes.uv;
  const posAttr = plaqueFaceGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const u = (posAttr.getX(i) + 0.46) / 0.92;
    const v = (posAttr.getY(i) + 0.46) / 0.92;
    uvAttr.setXY(i, u, v);
  }
  uvAttr.needsUpdate = true;

  const platformNodes: {
    group: THREE.Group;
    basePos: [number, number, number];
    curve: THREE.CatmullRomCurve3;
    packet: THREE.Mesh;
  }[] = [];

  platforms.forEach((pf) => {
    const g = new THREE.Group();
    g.position.set(pf.pos[0], pf.pos[1], pf.pos[2]);
    g.rotation.y = pf.rotY;

    const frame = new THREE.Mesh(plaqueGeo, matAnodized);
    frame.castShadow = true;
    g.add(frame);

    const faceMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: pf.tex,
        emissive: 0xffffff,
        emissiveMap: pf.tex,
        emissiveIntensity: 0.1,
        roughness: 0.58,
        metalness: 0.02,
      })
    );
    const face = new THREE.Mesh(plaqueFaceGeo, faceMat);
    face.position.z = 0.078;
    g.add(face);
    publishGroup.add(g);

    const midX = pf.pos[0] * 0.52;
    const midY = (pf.pos[1] + 0.38) * 0.5 + 0.28;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.38, 0.02),
      new THREE.Vector3(midX, midY, 0.48),
      new THREE.Vector3(pf.pos[0], pf.pos[1], pf.pos[2]),
    ]);
    const tube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 32, 0.016, 8, false)),
      spineMat
    );
    publishGroup.add(tube);

    const packet = new THREE.Mesh(pulseGeo, pulseMat);
    packet.scale.setScalar(0.85);
    publishGroup.add(packet);

    platformNodes.push({ group: g, basePos: pf.pos, curve, packet });
  });

  /* =========================================================
     SCENE 05 — DIGITAL MARKETING / META ADS
  ========================================================= */
  const adsGroup = stageGroups[4];

  // Tilted Meta Ads Campaign Dashboard
  const adsBoard = new THREE.Group();
  adsBoard.position.set(-0.25, 0.58, -0.35);
  adsBoard.rotation.y = -0.14;
  const adsFrameGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedBoxShape(3.05, 2.02, 0.1), {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    })
  );
  adsFrameGeo.center();
  const adsFrame = new THREE.Mesh(adsFrameGeo, matAnodized);
  adsFrame.castShadow = true;
  adsBoard.add(adsFrame);

  const adsFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.metaDashboard,
      emissive: 0xffffff,
      emissiveMap: textures.metaDashboard,
      emissiveIntensity: 0.06,
      roughness: 0.78,
      metalness: 0,
    })
  );
  const adsFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.86, 1.84)), adsFaceMat);
  adsFace.position.z = 0.064;
  adsBoard.add(adsFace);
  adsGroup.add(adsBoard);

  // Floating 3D Rising Analytics Bars
  const barTargets = [0.35, 0.58, 0.78, 1.05, 1.38];
  const barGeo = trackGeo(new THREE.BoxGeometry(0.24, 1, 0.24));
  const analyticsBars: { mesh: THREE.Mesh; targetH: number }[] = [];
  barTargets.forEach((h, idx) => {
    const isPeak = idx >= 3;
    const bar = new THREE.Mesh(barGeo, isPeak ? matCobalt : matAnodized);
    bar.position.set(-1.35 + idx * 0.42, -1.35 + h / 2, 0.78);
    bar.castShadow = true;
    adsGroup.add(bar);
    analyticsBars.push({ mesh: bar, targetH: h });
  });

  // Rising 3D growth trend curve
  const growthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, -0.95, 0.96),
    new THREE.Vector3(-0.93, -0.72, 0.96),
    new THREE.Vector3(-0.51, -0.45, 0.96),
    new THREE.Vector3(-0.09, -0.14, 0.96),
    new THREE.Vector3(0.33, 0.18, 0.96),
  ]);
  const growthTube = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(growthCurve, 40, 0.025, 10, false)),
    matCobalt
  );
  adsGroup.add(growthTube);

  // Audience targeting concentric rings + orbiting target nodes
  const targetGroup = new THREE.Group();
  targetGroup.position.set(1.52, -0.25, 0.65);
  targetGroup.rotation.y = -0.35;
  const tRing1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.62, 0.024, 10, 48)), matCobalt);
  const tRing2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.4, 0.02, 10, 40)), matAnodized);
  const tCenter = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 18, 18)), matCobalt);
  targetGroup.add(tRing1, tRing2, tCenter);

  const audienceNodes: THREE.Mesh[] = [];
  const nodeGeo = trackGeo(new THREE.SphereGeometry(0.065, 14, 14));
  for (let i = 0; i < 6; i++) {
    const n = new THREE.Mesh(nodeGeo, matAnodized);
    targetGroup.add(n);
    audienceNodes.push(n);
  }
  adsGroup.add(targetGroup);

  // Floating Target Audience KPI Card
  const audCard = new THREE.Group();
  audCard.position.set(1.42, 1.05, 0.45);
  audCard.rotation.set(-0.06, -0.32, 0);
  const audBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 0.88, 0.045)), matObsidian);
  audBack.castShadow = true;
  audCard.add(audBack);
  const audFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.audienceCard,
      emissive: 0xffffff,
      emissiveMap: textures.audienceCard,
      emissiveIntensity: 0.12,
      roughness: 0.65,
      metalness: 0.02,
    })
  );
  const audFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.3, 0.82)), audFaceMat);
  audFace.position.z = 0.026;
  audCard.add(audFace);
  adsGroup.add(audCard);

  /* =========================================================
     UPDATE LOOP (ZERO GC ALLOCATIONS)
  ========================================================= */
  const update = (time: number, focusProgress: number) => {
    // Traveling signal pulses along the continuous storytelling spine
    for (let i = 0; i < spinePulses.length; i++) {
      const u = (time * 0.09 + i / spinePulses.length) % 1;
      spineCurve.getPointAt(u, _tmpVec);
      spinePulses[i].position.copy(_tmpVec);
    }

    // Scene 01 — Content Preparation
    prepBoard.position.y = 0.45 + Math.sin(time * 0.9) * 0.06;
    scriptCards.forEach((card, i) => {
      card.position.y = -0.15 - i * 0.08 + Math.sin(time * 1.1 + i * 0.8) * 0.05;
      card.rotation.z = 0.08 - i * 0.07 + Math.sin(time * 0.6 + i) * 0.025;
    });
    bulbGroup.position.y = 1.15 + Math.sin(time * 1.25) * 0.09;
    bulbGroup.rotation.y = time * 0.45;
    ideaHalo.rotation.z = time * 0.55;
    clapperGroup.position.y = -0.58 + Math.sin(time * 1.0 + 1.2) * 0.05;
    clapStickPivot.rotation.z = 0.28 + Math.max(0, Math.sin(time * 1.5)) * 0.16;

    // Scene 02 — Video Shooting
    cameraHead.rotation.y = Math.sin(time * 0.55) * 0.38;
    cameraHead.rotation.x = Math.sin(time * 0.38) * 0.08;
    recLight.visible = Math.floor(time * 2) % 2 === 0;
    lampHead.rotation.z = Math.sin(time * 0.4) * 0.04;
    shotgunMic.position.y = 2.38 + Math.sin(time * 0.9) * 0.025;

    // Scene 03 — Post-Production
    mainMonitor.position.y = 0.55 + Math.sin(time * 0.85) * 0.05;
    gradeMon.position.y = 0.92 + Math.sin(time * 1.05 + 0.8) * 0.06;
    playhead.position.x = Math.sin(time * 0.75) * 1.22;
    timelineClips.forEach((c, idx) => {
      c.mesh.position.x = c.baseX + Math.sin(time * 0.8 + idx * 0.7) * 0.09;
    });
    for (let i = 0; i < waveCount; i++) {
      const x = -1.15 + (i / (waveCount - 1)) * 2.3;
      const h = 0.14 + Math.abs(Math.sin(time * 3.1 + i * 0.48)) * 0.42;
      _dummy.position.set(x, h * 0.5, 0);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, h, 1);
      _dummy.updateMatrix();
      waveformInst.setMatrixAt(i, _dummy.matrix);
    }
    waveformInst.instanceMatrix.needsUpdate = true;

    // Scene 04 — Distribution
    hubGroup.position.y = 0.38 + Math.sin(time * 0.9) * 0.06;
    hubHalo.rotation.z = time * 0.35;
    platformNodes.forEach((pn, idx) => {
      pn.group.position.y = pn.basePos[1] + Math.sin(time * 1.1 + idx * 1.1) * 0.09;
      const u = (time * 0.45 + idx * 0.25) % 1;
      pn.curve.getPointAt(u, _tmpVec);
      pn.packet.position.copy(_tmpVec);
    });

    // Scene 05 — Meta Ads
    adsBoard.position.y = 0.58 + Math.sin(time * 0.8) * 0.05;
    audCard.position.y = 1.05 + Math.sin(time * 1.0 + 0.6) * 0.06;
    const adsActivation = THREE.MathUtils.clamp((focusProgress - 0.62) / 0.35, 0.42, 1);
    analyticsBars.forEach((b, idx) => {
      const breathe = 1 + Math.sin(time * 1.6 + idx * 0.55) * 0.06;
      const h = b.targetH * adsActivation * breathe;
      b.mesh.scale.set(1, h, 1);
      b.mesh.position.y = -1.35 + h / 2;
    });
    tRing1.rotation.z = time * 0.35;
    tRing2.rotation.z = -time * 0.52;
    audienceNodes.forEach((node, i) => {
      const a = time * 0.7 + (i / audienceNodes.length) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.62 : 0.4;
      node.position.set(Math.cos(a) * r, Math.sin(a) * r, Math.sin(a * 2) * 0.04);
    });
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return { root, update, dispose };
}
