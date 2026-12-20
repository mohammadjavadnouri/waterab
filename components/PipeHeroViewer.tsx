"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Layers3, RotateCcw, RotateCw, ZoomIn, ZoomOut, RefreshCcw, Hand } from "lucide-react";
import styles from "./PipeHeroViewer.module.css";

type ViewMode = "stack" | "single";
type ViewerApi = {
  rotate: (azimuth: number, elevation?: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
  setMode: (mode: ViewMode) => void;
};

export default function PipeHeroViewer({ poster }: { poster: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ViewerApi | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [mode, setMode] = useState<ViewMode>("stack");

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let cancelled = false;
    let started = false;
    let cleanup = () => {};
    let startTimer: number | undefined;
    let idleId: number | undefined;
    let observer: IntersectionObserver | undefined;

    const initialize = async () => {
      if (started || cancelled) return;
      started = true;
      observer?.disconnect();

      // Keep the optimized SSR poster visible until the first WebGL frame is ready.
      try {
        const [THREE, { OrbitControls }] = await Promise.all([
          import("three"),
          import("three/addons/controls/OrbitControls.js"),
        ]);
        if (cancelled) return;

        let renderer: InstanceType<typeof THREE.WebGLRenderer> | undefined;
        const disposables: { dispose: () => void }[] = [];
        const dispose = () => {
          disposables.reverse().forEach((item) => item.dispose());
          if (renderer) {
            renderer.dispose();
            renderer.domElement.remove();
          }
        };
        cleanup = dispose;

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        const canvas = renderer.domElement;
        canvas.className = styles.canvas;
        canvas.tabIndex = 0;
        canvas.setAttribute("aria-label", "مدل سه‌بعدی تعاملی لوله کاروگیت؛ کلیدهای جهت‌نما برای چرخش و + و - برای زوم");
        canvas.setAttribute("role", "img");
        stage.appendChild(canvas);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

        // A lightweight studio setup avoids environment maps and their GPU startup cost.
        scene.add(new THREE.HemisphereLight(0xdff8ff, 0x173b40, 1.5));
        const key = new THREE.DirectionalLight(0xfff5e1, 2.0);
        key.position.set(6, 8, 5);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xbdeef5, 0.9);
        fill.position.set(-5, 3, 5);
        scene.add(fill);
        const rimLight = new THREE.DirectionalLight(0xa6e9ff, 1.8);
        rimLight.position.set(-3, 4, -7);
        scene.add(rimLight);

        const outerMaterial = new THREE.MeshPhysicalMaterial({
          color: 0x252c2f,
          roughness: 0.39,
          metalness: 0.02,
          clearcoat: 0.12,
          clearcoatRoughness: 0.36,
          side: THREE.DoubleSide,
        });
        const liningMaterial = new THREE.MeshStandardMaterial({
          color: 0xffb51c,
          roughness: 0.51,
          vertexColors: true,
          metalness: 0,
          side: THREE.DoubleSide,
        });
        const rimMaterial = new THREE.MeshStandardMaterial({
          color: 0x303b3d,
          roughness: 0.38,
          side: THREE.DoubleSide,
        });
        disposables.push(outerMaterial, liningMaterial, rimMaterial);

        // Lathe a genuinely hollow, double-walled pipe with rounded annular ribs.
        // Proportions are illustrative rather than engineering/CAD measurements.
        const segments = 64;
        const length = 5.35;
        const half = length / 2;
        const bore = 0.765;
        const collar = 0.865;
        const ribs = 14;
        const usableLength = length - 0.24;
        const smooth = (n: number) => n * n * (3 - 2 * n);
        const profile: InstanceType<typeof THREE.Vector2>[] = [
          new THREE.Vector2(collar, -half),
          new THREE.Vector2(0.912, -half + 0.025),
          new THREE.Vector2(0.912, -half + 0.075),
          new THREE.Vector2(0.842, -half + 0.12),
        ];
        for (let i = 1; i <= ribs * 12; i++) {
          const t = i / (ribs * 12);
          const phase = ((t * ribs) % 1 + 1) % 1;
          const distance = Math.abs(phase - 0.5);
          const ramp = Math.max(0, Math.min(1, (0.32 - distance) / 0.18));
          profile.push(new THREE.Vector2(0.842 + 0.15 * smooth(ramp), -half + 0.12 + usableLength * t));
        }
        profile.push(
          new THREE.Vector2(0.912, half - 0.075),
          new THREE.Vector2(0.912, half - 0.025),
          new THREE.Vector2(collar, half),
        );
        const shell = new THREE.LatheGeometry(profile, segments);
        // Darken the lining away from either open end to reveal the bore's depth.
        // This is a lightweight baked ambient-occlusion approximation, not a closed cap.
        const linerProfile = Array.from({ length: 49 }, (_, i) =>
          new THREE.Vector2(bore, half - length * i / 48)
        );
        const liner = new THREE.LatheGeometry(linerProfile, segments);
        const linerPositions = liner.getAttribute("position");
        const linerColors = new Float32Array(linerPositions.count * 3);
        for (let i = 0; i < linerPositions.count; i++) {
          const depth = Math.max(0, half - Math.abs(linerPositions.getY(i)));
          const brightness = 0.075 + 0.925 * Math.exp(-depth * 2.1);
          linerColors[i * 3] = brightness;
          linerColors[i * 3 + 1] = brightness;
          linerColors[i * 3 + 2] = brightness;
        }
        liner.setAttribute("color", new THREE.BufferAttribute(linerColors, 3));
        const endA = new THREE.LatheGeometry([
          new THREE.Vector2(bore, -half),
          new THREE.Vector2(collar, -half),
        ], segments);
        const endB = new THREE.LatheGeometry([
          new THREE.Vector2(collar, half),
          new THREE.Vector2(bore, half),
        ], segments);
        disposables.push(shell, liner, endA, endB);

        const createPipe = () => {
          const pipe = new THREE.Group();
          pipe.add(
            new THREE.Mesh(shell, outerMaterial),
            new THREE.Mesh(liner, liningMaterial),
            new THREE.Mesh(endA, rimMaterial),
            new THREE.Mesh(endB, rimMaterial),
          );
          pipe.rotation.z = Math.PI / 2;
          return pipe;
        };

        const stack = new THREE.Group();
        const lowerNear = createPipe();
        const lowerFar = createPipe();
        const upper = createPipe();
        lowerNear.position.set(0.15, -0.75, 1.0);
        lowerFar.position.set(-0.2, -0.75, -1.0);
        upper.position.set(0.03, 0.95, 0);
        stack.add(lowerFar, lowerNear, upper);
        const single = createPipe();
        single.visible = false;
        scene.add(stack, single);

        const controls = new OrbitControls(camera, canvas);
        controls.enablePan = false;
        controls.enableDamping = false;
        controls.rotateSpeed = 0.72;
        controls.zoomSpeed = 0.85;
        controls.minPolarAngle = 0.025;
        controls.maxPolarAngle = Math.PI - 0.025;
        controls.minDistance = 4;
        controls.maxDistance = 20;
        controls.target.set(0, 0, 0);
        disposables.push(controls);

        let currentMode: ViewMode = "stack";
        let initialDistance = 10.2;
        let frame = 0;
        let invalid = false;
        const draw = () => {
          frame = 0;
          if (cancelled || invalid || !renderer) return;
          controls.update();
          renderer.render(scene, camera);
        };
        const requestRender = () => {
          if (!frame && !cancelled && !invalid) frame = requestAnimationFrame(draw);
        };
        controls.addEventListener("change", requestRender);

        const initialDirection = new THREE.Vector3(7.5, 4.1, 7.8).normalize();
        const fit = () => {
          const width = Math.max(1, stage.clientWidth);
          const height = Math.max(1, stage.clientHeight);
          camera.aspect = width / height;
          const horizontalHalf = Math.atan(Math.tan(Math.PI * camera.fov / 360) * camera.aspect);
          const limitingHalf = Math.min(Math.PI * camera.fov / 360, horizontalHalf);
          const radius = currentMode === "stack" ? 3.28 : 2.79;
          initialDistance = radius / Math.sin(limitingHalf) * 0.96;
          camera.updateProjectionMatrix();
          renderer!.setSize(width, height, false);
          controls.maxDistance = initialDistance * 1.85;
          controls.minDistance = currentMode === "stack" ? 3.8 : 3.1;
        };
        const reset = () => {
          controls.target.set(0, 0, 0);
          camera.position.copy(initialDirection).multiplyScalar(initialDistance);
          controls.update();
          requestRender();
        };

        const rotate = (azimuth: number, elevation = 0) => {
          const polar = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
          polar.theta += azimuth;
          polar.phi = Math.max(controls.minPolarAngle, Math.min(controls.maxPolarAngle, polar.phi + elevation));
          camera.position.setFromSpherical(polar).add(controls.target);
          controls.update();
          requestRender();
        };
        const zoom = (factor: number) => {
          const offset = camera.position.clone().sub(controls.target);
          const distance = Math.max(controls.minDistance, Math.min(controls.maxDistance, offset.length() * factor));
          camera.position.copy(offset.normalize().multiplyScalar(distance)).add(controls.target);
          controls.update();
          requestRender();
        };
        const setViewMode = (next: ViewMode) => {
          currentMode = next;
          stack.visible = next === "stack";
          single.visible = next === "single";
          fit();
          reset();
        };
        apiRef.current = { rotate, zoom, reset, setMode: setViewMode };

        const keyboard = (event: KeyboardEvent) => {
          const step = Math.PI / 12;
          switch (event.key) {
            case "ArrowLeft": rotate(step); break;
            case "ArrowRight": rotate(-step); break;
            case "ArrowUp": rotate(0, -step); break;
            case "ArrowDown": rotate(0, step); break;
            case "+": case "=": zoom(0.83); break;
            case "-": zoom(1.2); break;
            case "Home": reset(); break;
            default: return;
          }
          event.preventDefault();
        };
        canvas.addEventListener("keydown", keyboard);
        const contextLost = (event: Event) => {
          event.preventDefault();
          invalid = true;
          if (frame) cancelAnimationFrame(frame);
          apiRef.current = null;
          setStatus("fallback");
        };
        canvas.addEventListener("webglcontextlost", contextLost, false);
        const resize = new ResizeObserver(() => {
          if (invalid) return;
          const oldInitial = initialDistance;
          fit();
          // Preserve the user's orbit and relative zoom across responsive resizes.
          const offset = camera.position.clone().sub(controls.target);
          const nextDistance = Math.max(controls.minDistance, Math.min(controls.maxDistance, offset.length() * initialDistance / oldInitial));
          camera.position.copy(offset.normalize().multiplyScalar(nextDistance)).add(controls.target);
          controls.update();
          requestRender();
        });
        resize.observe(stage);

        cleanup = () => {
          resize.disconnect();
          controls.removeEventListener("change", requestRender);
          canvas.removeEventListener("keydown", keyboard);
          canvas.removeEventListener("webglcontextlost", contextLost);
          if (frame) cancelAnimationFrame(frame);
          dispose();
        };
        fit();
        reset();
        // Render once before fading away the poster.
        renderer.render(scene, camera);
        if (!cancelled) setStatus("ready");
      } catch {
        cleanup();
        apiRef.current = null;
        if (!cancelled) setStatus("fallback");
      }
    };
    const schedule = () => {
      if (started || cancelled) return;
      observer?.disconnect();
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(() => void initialize(), { timeout: 1200 });
      } else {
        startTimer = window.setTimeout(() => void initialize(), 160);
      }
    };
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) schedule();
      }, { rootMargin: "150px" });
      observer.observe(stage);
    } else {
      schedule();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (startTimer !== undefined) window.clearTimeout(startTimer);
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      apiRef.current = null;
      cleanup();
    };
  }, []);

  const ready = status === "ready";
  const toggleMode = () => {
    const next = mode === "stack" ? "single" : "stack";
    apiRef.current?.setMode(next);
    setMode(next);
  };
  return (
    <div className={styles.viewer} aria-label="نمای سه‌بعدی لوله‌های کاروگیت">
      <div className={styles.viewport} data-testid="pipe-viewer" data-status={status}>
        <img
          src={poster}
          className={`${styles.poster} ${ready ? styles.hiddenPoster : ""}`}
          width={1200}
          height={920}
          fetchPriority="high"
          alt="لوله‌های کاروگیت مشکی دوجداره با جداره داخلی زرد"
        />
        <div ref={stageRef} className={`${styles.stage} ${ready ? styles.activeStage : ""}`} />
        <div className={styles.viewerTag}><Box size={15} /> <span>نمای سه‌بعدی</span></div>
      </div>
      <div className={styles.toolbar}>
        <p className={styles.hint} aria-live="polite">
          {status === "loading" && "در حال آماده‌سازی مدل سه‌بعدی…"}
          {ready && <><Hand size={17} /> <span>بکشید تا لوله‌ها بچرخند</span></>}
          {status === "fallback" && "مدل تعاملی در این مرورگر در دسترس نیست؛ تصویر نمونه نمایش داده می‌شود."}
        </p>
        {ready && (
          <div className={styles.controls} role="group" aria-label="کنترل‌های مدل سه‌بعدی">
            <button type="button" className={styles.mode} onClick={toggleMode} title={mode === "stack" ? "بررسی یک لوله از همه زاویه‌ها" : "نمایش مجموعه لوله‌ها"}>
              {mode === "stack" ? <Box size={17} /> : <Layers3 size={17} />}
              <span>{mode === "stack" ? "نمای تکی" : "نمای مجموعه"}</span>
            </button>
            <div className={styles.iconGroup}>
              <button type="button" title="چرخش به راست" aria-label="چرخش به راست" onClick={() => apiRef.current?.rotate(-Math.PI / 6)}><RotateCw size={18}/></button>
              <button type="button" title="چرخش به چپ" aria-label="چرخش به چپ" onClick={() => apiRef.current?.rotate(Math.PI / 6)}><RotateCcw size={18}/></button>
              <button type="button" title="بزرگ‌نمایی" aria-label="بزرگ‌نمایی" onClick={() => apiRef.current?.zoom(0.83)}><ZoomIn size={18}/></button>
              <button type="button" title="کوچک‌نمایی" aria-label="کوچک‌نمایی" onClick={() => apiRef.current?.zoom(1.2)}><ZoomOut size={18}/></button>
              <button type="button" title="بازگشت به نمای اولیه" aria-label="بازگشت به نمای اولیه" onClick={() => apiRef.current?.reset()}><RefreshCcw size={17}/></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
