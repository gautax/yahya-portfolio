import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

// Bake Three.js's procedural room once, rather than compile/filter it on visitors' devices.
const browser = await chromium.launch({
  executablePath:
    process.env.PORTFOLIO_QA_CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:5173/yahya-portfolio/", {
    waitUntil: "networkidle",
  });
  const baked = await page.evaluate(async () => {
    const THREE =
      await import("/yahya-portfolio/node_modules/three/build/three.module.js");
    const { RoomEnvironment } =
      await import("/yahya-portfolio/node_modules/three/examples/jsm/environments/RoomEnvironment.js");
    const renderer = new THREE.WebGLRenderer();
    const generator = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    const levels = target.texture.mipmaps.length;
    const chunks = [];
    const gl = renderer.getContext();
    for (let level = 0; level < levels; level++) {
      const size = target.width >> level;
      for (let face = 0; face < 6; face++) {
        renderer.setRenderTarget(target, face, level);
        const values = new Float32Array(size * size * 4);
        gl.readPixels(0, 0, size, size, gl.RGBA, gl.FLOAT, values);
        if (gl.getError() !== gl.NO_ERROR)
          throw new Error("Environment readback failed");
        const half = Uint16Array.from(values, THREE.DataUtils.toHalfFloat);
        chunks.push(new Uint8Array(half.buffer));
      }
    }
    const bytes = new Uint8Array(
      chunks.reduce((n, chunk) => n + chunk.length, 0),
    );
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    let encoded = "";
    for (let i = 0; i < bytes.length; i += 32768)
      encoded += String.fromCharCode(...bytes.subarray(i, i + 32768));
    const result = {
      base64: btoa(encoded),
      width: target.width,
      height: target.height,
      levels,
      type: target.texture.type,
      colorSpace: target.texture.colorSpace,
      mapping: target.texture.mapping,
      format: target.texture.format,
      minFilter: target.texture.minFilter,
      magFilter: target.texture.magFilter,
      flipY: target.texture.flipY,
    };
    target.dispose();
    room.dispose();
    generator.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    return result;
  });
  const { base64, ...metadata } = baked;
  await mkdir("assets", { recursive: true });
  const bytes = gzipSync(Buffer.from(base64, "base64"), { level: 9 });
  await writeFile("assets/studio-environment.bin.gz", bytes);
  await writeFile(
    "assets/studio-environment.json",
    JSON.stringify(metadata, null, 2) + "\n",
  );
  console.log(JSON.stringify({ ...metadata, bytes: bytes.length }));
} finally {
  await browser.close();
}
