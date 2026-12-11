import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { ParametricGeometry } from "three/addons/geometries/ParametricGeometry.js";
import { sampleForecast } from "../data/projects.ts";
import { ScenePoster } from "../studio/ScenePoster.tsx";
import { assetUrl } from "../lib/urls.ts";
import environmentInfo from "../../assets/studio-environment.json";

export function IntelligenceScene({
  mode = 0,
  paused = false,
  light = false,
  centered = false,
  reduced = false,
}: {
  mode?: number;
  paused?: boolean;
  light?: boolean;
  centered?: boolean;
  reduced?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const settings = useRef({ mode, paused, reduced });
  const invalidate = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [lighting, setLighting] = useState<ArrayBuffer | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const response = await fetch(assetUrl("studio-environment.bin.gz"), {
        signal: controller.signal,
      });
      if (!response.ok) return;
      const compressed = await response.arrayBuffer();
      const header = new Uint8Array(
        compressed,
        0,
        Math.min(2, compressed.byteLength),
      );
      const data =
        header[0] === 0x1f && header[1] === 0x8b
          ? await new Response(
              new Blob([compressed])
                .stream()
                .pipeThrough(new DecompressionStream("gzip")),
            ).arrayBuffer()
          : compressed;
      const values = Array.from(
        { length: environmentInfo.levels },
        (_, level) => (environmentInfo.width >> level) ** 2 * 6 * 4 * 2,
      ).reduce((sum, count) => sum + count, 0);
      if (!controller.signal.aborted && data.byteLength === values)
        setLighting(data);
    }
    void load().catch(() => {
      /* The pre-rendered sculpture remains available. */
    });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    settings.current = { mode, paused, reduced };
    invalidate.current();
  }, [mode, paused, reduced]);

  useEffect(() => {
    const element = host.current;
    if (!element || !lighting) return;
    let renderer: THREE.WebGLRenderer;
    const canvas = document.createElement("canvas");
    try {
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (!context) return;
      renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = light ? 1.25 : 1.05;
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "img");
    canvas.setAttribute(
      "aria-label",
      "Interactive intelligence sculpture. Drag or use arrow keys to rotate.",
    );
    element.append(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 10);
    // The complete GGX-filtered cube/mip chain is baked by the local capture utility.
    let offset = 0;
    const levels = Array.from(
      { length: environmentInfo.levels },
      (_, level) => {
        const size = environmentInfo.width >> level;
        return Array.from({ length: 6 }, () => {
          const data = new Uint16Array(lighting, offset, size * size * 4);
          offset += data.byteLength;
          return new THREE.DataTexture(
            data,
            size,
            size,
            THREE.RGBAFormat,
            THREE.HalfFloatType,
          );
        });
      },
    );
    const environment = new THREE.CubeTexture(levels[0]);
    environment.mipmaps = levels
      .slice(1)
      .map((images) => new THREE.CubeTexture(images));
    environment.type = THREE.HalfFloatType;
    environment.colorSpace = THREE.LinearSRGBColorSpace;
    environment.minFilter = THREE.LinearMipmapLinearFilter;
    environment.magFilter = THREE.LinearFilter;
    environment.generateMipmaps = false;
    environment.isPMREMTexture = true;
    environment.isRenderTargetTexture = true;
    environment.needsUpdate = true;
    scene.environment = environment;

    const group = new THREE.Group();
    const sculpture = new THREE.Group();
    group.add(sculpture);
    scene.add(group);
    const forecastRibbon = new ParametricGeometry(
      (u, v, target) => {
        const index = Math.min(22, Math.floor(u * 23));
        const blend = u * 23 - index;
        const value =
          sampleForecast[index]! * (1 - blend) +
          sampleForecast[index + 1]! * blend;
        target.set(
          (u - 0.5) * 4.7,
          (value - 20) * 0.16 + (v - 0.5) * 0.8,
          Math.sin(v * Math.PI) * 0.65,
        );
      },
      100,
      24,
    );
    forecastRibbon.rotateX(0.3);
    const geometries = light
      ? [forecastRibbon, forecastRibbon, forecastRibbon]
      : [
          new THREE.TorusKnotGeometry(1.24, 0.28, 240, 28, 2, 3),
          forecastRibbon,
          new THREE.TorusGeometry(1.3, 0.31, 36, 150),
        ];
    const metal = new THREE.MeshPhysicalMaterial({
      color: light ? 0x345de7 : 0xced9e1,
      metalness: 1,
      roughness: 0.19,
      clearcoat: 1,
      clearcoatRoughness: 0.14,
      side: THREE.DoubleSide,
    });
    const core = new THREE.Mesh(geometries[0], metal);
    sculpture.add(core);
    const accent = new THREE.MeshPhysicalMaterial({
      color: light ? 0x99c7ff : 0x7bcbff,
      metalness: 0.65,
      roughness: 0.16,
      clearcoat: 1,
    });
    const orbitGeometry = new THREE.TorusGeometry(2.03, 0.018, 10, 180);
    const orbits: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const orbit = new THREE.Mesh(orbitGeometry, i === 1 ? accent : metal);
      orbit.rotation.set(0.7 + i * 0.67, 0.5 + i * 0.45, i * 0.3);
      sculpture.add(orbit);
      orbit.visible = !light;
      orbits.push(orbit);
    }
    const dots = new THREE.Group();
    const dotGeometry = new THREE.SphereGeometry(0.065, 16, 12);
    const lamps: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const dot = new THREE.Mesh(dotGeometry, i % 3 === 0 ? accent : metal);
      dots.add(dot);
      lamps.push(dot);
    }
    sculpture.add(dots);
    dots.visible = !light;
    scene.add(
      new THREE.HemisphereLight(light ? 0xffffff : 0x88baff, 0x101018, 2.4),
    );
    const key = new THREE.DirectionalLight(0xffffff, 5);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const edge = new THREE.DirectionalLight(0x6aafff, 6);
    edge.position.set(4, -1, 2);
    scene.add(edge);

    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = false;
    controls.rotateSpeed = 0.4;
    let frame = 0;
    let visible = true;
    let previous = performance.now();
    let time = 0;
    let oldMode = -1;
    let rendered = false;
    let compiled = false;
    let disposed = false;
    function draw(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      const state = settings.current;
      const moving = !state.paused && !state.reduced;
      const elapsed = (now - previous) / 1000;
      if (rendered && moving && elapsed < 1 / 30) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const delta = Math.min(elapsed, 0.05);
      previous = now;
      if (moving) {
        time += delta;
        sculpture.rotation.y += delta * 0.105;
      }
      if (state.mode !== oldMode) {
        oldMode = state.mode;
        core.geometry = geometries[Math.max(0, Math.min(2, state.mode))]!;
        core.rotation.set(
          state.mode === 2 ? 0.7 : 0.1,
          0.2,
          state.mode === 1 ? 0.3 : -0.28,
        );
      }
      lamps.forEach((dot, i) => {
        const angle = time * 0.25 + (i * Math.PI * 2) / 9;
        dot.position.set(
          Math.cos(angle) * 2.03,
          Math.sin(angle) * 1.4,
          Math.sin(angle + i) * 0.9,
        );
      });
      sculpture.rotation.z = -0.13;
      renderer.render(scene, camera);
      if (!rendered) {
        rendered = true;
        setReady(true);
      }
      if (moving) frame = requestAnimationFrame(draw);
    }
    const request = () => {
      if (!frame && compiled && !disposed) {
        previous = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    invalidate.current = request;
    function resize() {
      const width = element!.clientWidth,
        height = element!.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      renderer.setSize(width, height);
      const compact = width < 900;
      const offsetX = compact || centered ? 0 : width < 1200 ? 1.4 : 1.85;
      const offsetY = compact ? -1.08 : 0.02;
      const visibleHeight =
        2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 10;
      // Off-axis projection keeps the sculpture framed while OrbitControls rotates it.
      camera.setViewOffset(
        width,
        height,
        (-offsetX / (visibleHeight * camera.aspect)) * width,
        (offsetY / visibleHeight) * height,
        width,
        height,
      );
      camera.updateProjectionMatrix();
      group.scale.setScalar(
        compact
          ? width < 700
            ? 0.46
            : 0.44
          : centered
            ? 0.91
            : width < 1200
              ? 0.78
              : 1.02,
      );
      request();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      request();
    });
    intersection.observe(element);
    const keydown = (event: KeyboardEvent) => {
      if (
        !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
      )
        return;
      event.preventDefault();
      sculpture.rotation.y +=
        event.key === "ArrowLeft"
          ? -0.18
          : event.key === "ArrowRight"
            ? 0.18
            : 0;
      sculpture.rotation.x +=
        event.key === "ArrowUp" ? -0.18 : event.key === "ArrowDown" ? 0.18 : 0;
      request();
    };
    controls.addEventListener("change", request);
    canvas.addEventListener("keydown", keydown);
    document.addEventListener("visibilitychange", request);
    const lost = (event: Event) => {
      event.preventDefault();
      setReady(false);
      cancelAnimationFrame(frame);
      frame = 0;
    };
    canvas.addEventListener("webglcontextlost", lost);
    resize();
    void renderer.compileAsync(scene, camera).then(
      () => {
        compiled = true;
        request();
      },
      () => {
        if (!disposed) setReady(false);
      },
    );
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      invalidate.current = () => {};
      observer.disconnect();
      intersection.disconnect();
      controls.dispose();
      canvas.removeEventListener("keydown", keydown);
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", request);
      new Set([...geometries, forecastRibbon]).forEach((g) => g.dispose());
      orbitGeometry.dispose();
      dotGeometry.dispose();
      metal.dispose();
      accent.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [light, centered, lighting]);
  return (
    <div
      ref={host}
      className={`intelligence-scene${ready ? " scene-ready" : ""}`}
      data-scene="intelligence"
    >
      <ScenePoster />
    </div>
  );
}
