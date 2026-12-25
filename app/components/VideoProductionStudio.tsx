'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { createStudioTextures } from './studio-scene/textures';
import { buildStudioWorld, STAGE_METADATA } from './studio-scene/stages';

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

const STAGE_COUNT = STAGE_METADATA.length;

// Pre-allocated scratch vectors for zero GC inside the render loop
const _targetCam = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3();
const _stageCamA = new THREE.Vector3();
const _stageCamB = new THREE.Vector3();
const _stageLookA = new THREE.Vector3();
const _stageLookB = new THREE.Vector3();

function computeStageCamera(
  progress: number,
  aspect: number,
  outCam: THREE.Vector3,
  outLook: THREE.Vector3
) {
  const clamped = THREE.MathUtils.clamp(progress, 0, 1);
  const scaled = clamped * (STAGE_COUNT - 1);
  const idxA = Math.min(Math.floor(scaled), STAGE_COUNT - 1);
  const idxB = Math.min(idxA + 1, STAGE_COUNT - 1);
  const localT = scaled - idxA;
  // Smoothstep easing for cinematic stage-to-stage transitions
  const t = localT * localT * (3 - 2 * localT);

  const a = STAGE_METADATA[idxA];
  const b = STAGE_METADATA[idxB];

  // Pull back gently on narrow viewports so side props remain framed
  const distScale = aspect < 0.8 ? 1.48 : aspect < 1.15 ? 1.24 : 1.0;

  _stageCamA.set(a.x + a.camOffset[0], a.camOffset[1], a.camOffset[2] * distScale);
  _stageCamB.set(b.x + b.camOffset[0], b.camOffset[1], b.camOffset[2] * distScale);
  outCam.lerpVectors(_stageCamA, _stageCamB, t);

  _stageLookA.set(a.x + a.lookOffset[0], a.lookOffset[1], a.lookOffset[2]);
  _stageLookB.set(b.x + b.lookOffset[0], b.lookOffset[1], b.lookOffset[2]);
  outLook.lerpVectors(_stageLookA, _stageLookB, t);
}

export default function VideoProductionStudio() {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  const scrollToStage = useCallback((index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const sectionTop = rect.top + window.scrollY;
    const scrollable = Math.max(section.offsetHeight - window.innerHeight, 1);
    const ratio = STAGE_COUNT > 1 ? index / (STAGE_COUNT - 1) : 0;
    const targetY = sectionTop + ratio * scrollable;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: targetY,
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const container = mountRef.current;
    if (!section || !container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    let inView = false;
    let tabVisible = !document.hidden;
    let currentStageIdx = 0;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f7fa);
    scene.fog = new THREE.Fog(0xf5f7fa, 18, 42);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    if (!isSoftwareGl) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.4;
    pmrem.dispose();

    // Soft glare-free studio lighting balanced for bright editorial backdrop
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0xdbe4ee, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.45);
    keyLight.position.set(STAGE_METADATA[0].x + 5, 8.5, 6.5);
    keyLight.target.position.set(STAGE_METADATA[0].x, -0.5, 0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 28;
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.62);
    rimLight.position.set(-4, 4, -7);
    scene.add(rimLight);

    // Subtle seamless studio floor beneath all 5 plinths
    const groundGeo = new THREE.PlaneGeometry(88, 48);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.92,
      metalness: 0.02,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.53;
    ground.receiveShadow = !isSoftwareGl;
    scene.add(ground);

    const applyTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      const bgHex = isDark ? 0x0b111b : 0xf5f7fa;
      (scene.background as THREE.Color).setHex(bgHex);
      if (scene.fog) {
        (scene.fog as THREE.Fog).color.setHex(bgHex);
      }
      groundMat.color.setHex(isDark ? 0x0f172a : 0xf1f5f9);
      hemiLight.color.setHex(isDark ? 0xcbd5e1 : 0xf1f5f9);
      hemiLight.groundColor.setHex(isDark ? 0x1e293b : 0xdbe4ee);
      hemiLight.intensity = isDark ? 0.95 : 0.85;
      keyLight.intensity = isDark ? 1.65 : 1.45;
      rimLight.color.setHex(isDark ? 0x60a5fa : 0x93c5fd);
      rimLight.intensity = isDark ? 1.15 : 0.62;
      scene.environmentIntensity = isDark ? 0.6 : 0.4;
    };
    applyTheme();

    // Build procedural textures and 5-stage 3D studio world
    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const world = buildStudioWorld(textures);
    scene.add(world.root);

    // Scroll progress reader
    const readScrollProgress = (): number => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(section.offsetHeight - window.innerHeight, 1);
      return THREE.MathUtils.clamp(-rect.top / scrollable, 0, 1);
    };

    let targetProgress = readScrollProgress();
    let smoothProgress = targetProgress;

    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    // Sync initial camera pose immediately
    computeStageCamera(smoothProgress, camera.aspect, _targetCam, _targetLook);
    camera.position.copy(_targetCam);
    _currentLook.copy(_targetLook);
    camera.lookAt(_currentLook);
    keyLight.position.x = _currentLook.x + 5;
    keyLight.target.position.x = _currentLook.x;
    keyLight.target.updateMatrixWorld();

    const syncUiFromProgress = (p: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      const nextIdx = Math.min(Math.round(p * (STAGE_COUNT - 1)), STAGE_COUNT - 1);
      if (nextIdx !== currentStageIdx) {
        currentStageIdx = nextIdx;
        setActiveIndex(nextIdx);
      }
    };

    const renderFrame = (time: number) => {
      world.update(time, smoothProgress);
      renderer.render(scene, camera);
    };

    const handleScroll = () => {
      targetProgress = readScrollProgress();
      syncUiFromProgress(targetProgress);
      if (reducedMotion) {
        smoothProgress = targetProgress;
        computeStageCamera(smoothProgress, camera.aspect, _targetCam, _targetLook);
        camera.position.copy(_targetCam);
        _currentLook.copy(_targetLook);
        camera.lookAt(_currentLook);
        keyLight.position.x = _currentLook.x + 5;
        keyLight.target.position.x = _currentLook.x;
        keyLight.target.updateMatrixWorld();
        renderFrame(0.9);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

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
      computeStageCamera(smoothProgress, camera.aspect, _targetCam, _targetLook);
      camera.position.copy(_targetCam);
      _currentLook.copy(_targetLook);
      camera.lookAt(_currentLook);
      if (reducedMotion || !running) {
        renderFrame(elapsed || 0.9);
      }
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
    let elapsed = 0.9;

    const applyCameraDamping = (dt: number) => {
      smoothProgress = THREE.MathUtils.damp(smoothProgress, targetProgress, 4.5, dt);
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 3.0, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 3.0, dt);

      computeStageCamera(smoothProgress, camera.aspect, _targetCam, _targetLook);
      _targetCam.x += smoothPointerX * 0.42;
      _targetCam.y -= smoothPointerY * 0.22;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 5.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 5.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 5.2, dt);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, 5.5, dt);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, 5.5, dt);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, 5.5, dt);
      camera.lookAt(_currentLook);

      keyLight.position.x = _currentLook.x + 5;
      keyLight.target.position.x = _currentLook.x;
      keyLight.target.updateMatrixWorld();
      rimLight.position.x = _currentLook.x - 4;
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

      applyCameraDamping(dt);
      renderFrame(elapsed);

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

    // Draw initial frame cleanly
    syncUiFromProgress(targetProgress);
    renderFrame(elapsed);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView) startLoop();
        else stopLoop();
      },
      { rootMargin: '120px 0px', threshold: 0.02 }
    );
    intersectionObserver.observe(section);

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
        renderFrame(0.9);
      } else {
        startLoop();
      }
    };
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    const themeObserver = new MutationObserver(() => {
      applyTheme();
      if (reducedMotion || !running) {
        renderFrame(elapsed || 0.9);
      }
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
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);

      world.dispose();
      textures.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeStage = STAGE_METADATA[activeIndex] || STAGE_METADATA[0];

  if (webglFailed) {
    return (
      <section
        id="studio-3d"
        className="py-20 lg:py-24 bg-[#f5f7fa] border-t border-[#e5e7eb]"
        aria-label="Our workflow"
      >
        <div className="site-container">
          <p className="text-xs font-medium text-[#667085] mb-3">
            Our Workflow
          </p>
          <h2 className="text-3xl lg:text-4xl font-semibold tracking-[-0.03em] text-[#0b0d12]">
            From idea to digital growth
          </h2>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {STAGE_METADATA.map((stage) => (
              <div
                key={stage.id}
                className="rounded-lg border border-[#e5e7eb] bg-white p-5"
              >
                <p className="font-mono text-xs text-[#0066cc] mb-2">{stage.step}</p>
                <h3 className="text-base font-semibold text-[#0b0d12]">{stage.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4b5563]">
                  {stage.subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="studio-3d"
      ref={sectionRef}
      aria-label="Our workflow 3D production experience"
      className="relative h-[300vh] bg-[#f5f7fa] border-t border-[#e5e7eb]"
    >
      <div className="sticky top-16 h-[calc(100vh-4rem)] min-h-[600px] w-full flex flex-col">
        {/* Top unobstructed 3D Studio viewport */}
        <div className="relative flex-1 min-h-[360px] w-full overflow-hidden border-b border-[#e5e7eb] bg-[#f5f7fa]">
          {/* Isolated WebGL canvas mount point */}
          <div ref={mountRef} className="absolute inset-0 w-full h-full" />

          {/* Subtle top fade for crisp typography over bright 3D horizon */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#f5f7fa] via-[#f5f7fa]/85 to-transparent pointer-events-none"
          />

          {/* Minimal top editorial caption */}
          <div className="absolute inset-x-0 top-0 z-10 pointer-events-none">
            <div className="site-container pt-5 sm:pt-7 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#667085]">
                  Our Workflow
                </p>
                <p className="mt-1 font-mono text-[11px] sm:text-xs tracking-[0.06em] text-[#0b0d12]/80">
                  IDEA → PREP → SHOOT → EDIT → PUBLISH → PROMOTE
                </p>
              </div>
              <p className="font-mono tabular-nums text-xs font-medium text-[#0066cc] pt-0.5 shrink-0">
                {activeStage.step} / 05
              </p>
            </div>
          </div>
        </div>

        {/* Collapsible Controls box positioned neatly below the 3D stage */}
        <div className="relative z-20 w-full bg-[#fafafb] px-4 py-3 sm:py-4 shrink-0">
          <div className="mx-auto w-full max-w-2xl rounded-xl border border-[#e5e7eb] bg-white shadow-[0_6px_22px_rgba(11,13,18,0.06)]">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-semibold text-[#0b0d12] truncate">
                  <span className="font-mono tabular-nums text-xs text-[#0066cc]">
                    {activeStage.step}
                  </span>
                  <span className="truncate">{activeStage.title}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setControlsOpen((prev) => !prev)}
                aria-expanded={controlsOpen}
                aria-controls="studio-3d-controls"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#e5e7eb] bg-[#fafafb] px-2.5 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#f2f3f5] hover:text-[#0b0d12] shrink-0 transition-colors"
              >
                {controlsOpen ? (
                  <>
                    Hide Controls
                    <ChevronDown size={14} aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Show Controls
                    <ChevronUp size={14} aria-hidden="true" />
                  </>
                )}
              </button>
            </div>

            {controlsOpen && (
              <div
                id="studio-3d-controls"
                className="px-4 pb-3.5 sm:px-5 border-t border-[#f1f5f9] pt-2.5"
              >
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#4b5563]">
                  {activeStage.subtitle}
                </p>

                <div className="mt-2.5 h-1 w-full rounded-full bg-[#e5e7eb] overflow-hidden">
                  <div
                    ref={progressBarRef}
                    className="h-full w-full bg-[#0066cc] origin-left"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </div>

                <div
                  className="mt-2.5 flex flex-wrap items-center gap-1.5 sm:gap-2"
                  role="tablist"
                  aria-label="Production workflow stages"
                >
                  {STAGE_METADATA.map((stage, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => scrollToStage(idx)}
                        className={`flex-1 min-w-[68px] rounded-md px-2 py-1.5 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap border ${
                          active
                            ? 'bg-[#0b0d12] text-white border-[#0b0d12]'
                            : 'bg-[#fafafb] text-[#4b5563] border-[#e5e7eb] hover:bg-[#f2f3f5] hover:text-[#0b0d12]'
                        }`}
                      >
                        <span
                          className={`font-mono mr-1 ${
                            active ? 'text-[#93c5fd]' : 'text-[#667085]'
                          }`}
                        >
                          {stage.step}
                        </span>
                        {stage.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
