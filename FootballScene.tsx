import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Procedurally draws a classic truncated-icosahedron soccer-ball pattern
 * (black pentagons on a white field) onto a 2:1 equirectangular canvas.
 */
function makeBallTexture(size = 1024, anisotropy = 1): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = Math.floor(size / 2);
  const ctx = canvas.getContext("2d")!;
  const W = canvas.width;
  const H = canvas.height;

  // White leather base
  ctx.fillStyle = "#f2f4f7";
  ctx.fillRect(0, 0, W, H);

  // Faint seam grid hint (very subtle hexagon-ish mottling)
  ctx.fillStyle = "rgba(0,0,0,0.015)";
  for (let i = 0; i < 400; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 26 + 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 12 icosahedron vertices = pentagon centres
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: Array<[number, number, number]> = [
    [0, 1, phi],
    [0, -1, phi],
    [0, 1, -phi],
    [0, -1, -phi],
    [1, phi, 0],
    [-1, phi, 0],
    [1, -phi, 0],
    [-1, -phi, 0],
    [phi, 0, 1],
    [-phi, 0, 1],
    [phi, 0, -1],
    [-phi, 0, -1],
  ];

  const radius = W * 0.043;

  const drawPentagon = (cx: number, cy: number, r: number, rotation: number, latScale: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(latScale, 1);
    ctx.rotate(rotation);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const px = r * Math.cos(a);
      const py = r * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, -r, 0, r);
    grad.addColorStop(0, "#2b2b2f");
    grad.addColorStop(0.5, "#0b0b0d");
    grad.addColorStop(1, "#000000");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = r * 0.16;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(0,0,0,0.65)";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -r * 0.2, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fill();

    ctx.restore();
  };

  for (const [x, y, z] of raw) {
    const len = Math.sqrt(x * x + y * y + z * z);
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;
    const lat = Math.asin(ny);
    const lon = Math.atan2(nz, nx);
    const px = ((lon + Math.PI) / (2 * Math.PI)) * W;
    const py = ((Math.PI / 2 - lat) / Math.PI) * H;
    // Counter equirectangular horizontal compression near poles
    const latScale = 1 / Math.max(Math.cos(lat), 0.3);
    const rotation = lon + 0.55;

    drawPentagon(px, py, radius, rotation, latScale);
    // Seam wrap
    if (px < radius) drawPentagon(px + W, py, radius, rotation, latScale);
    if (px > W - radius) drawPentagon(px - W, py, radius, rotation, latScale);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

export default function FootballScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    camera.position.set(0, 0, 6.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = "block";
    mount.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const aniso = Math.min(8, maxAniso);

    const setSize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    setSize();

    // ---- Lights ----
    scene.add(new THREE.AmbientLight(0x8a97c0, 1.5));

    const key = new THREE.DirectionalLight(0xffffff, 2.7);
    key.position.set(4, 5, 6);
    scene.add(key);

    const rimBlue = new THREE.PointLight(0x1d6ecb, 60, 22);
    rimBlue.position.set(-6, 2, -2);
    scene.add(rimBlue);

    const rimGarnet = new THREE.PointLight(0xa50044, 55, 22);
    rimGarnet.position.set(6, -2, -2);
    scene.add(rimGarnet);

    // ---- Group (floats + parallax tilt) ----
    const group = new THREE.Group();
    scene.add(group);

    const ballTexture = makeBallTexture(1024, aniso);
    const ballGeo = new THREE.SphereGeometry(1.5, 72, 72);
    const ballMat = new THREE.MeshStandardMaterial({
      map: ballTexture,
      bumpMap: ballTexture,
      bumpScale: 0.035,
      roughness: 0.38,
      metalness: 0.05,
    });
    const ball = new THREE.Mesh(ballGeo, ballMat);
    group.add(ball);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.016, 16, 160),
      new THREE.MeshBasicMaterial({ color: 0x1d6ecb, transparent: true, opacity: 0.5 })
    );
    ring1.rotation.x = Math.PI / 2.4;
    group.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.012, 16, 160),
      new THREE.MeshBasicMaterial({ color: 0xa50044, transparent: true, opacity: 0.42 })
    );
    ring2.rotation.x = -Math.PI / 2.8;
    ring2.rotation.y = 0.4;
    group.add(ring2);

    // ---- Orbiting blaugrana particles ----
    const particleCount = 520;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x1d6ecb),
      new THREE.Color(0xa50044),
      new THREE.Color(0xedbb00),
      new THREE.Color(0xffffff),
    ];
    for (let i = 0; i < particleCount; i++) {
      const r = 2.35 + Math.random() * 2.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pPositions[i * 3 + 2] = r * Math.cos(phi);
      const c = palette[Math.floor(Math.random() * palette.length)];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.04,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // ---- Background stars ----
    const starCount = 700;
    const sPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 7 + Math.random() * 9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      sPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      sPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      sPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    const sMat = new THREE.PointsMaterial({
      size: 0.03,
      color: 0x9fb3d9,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const stars = new THREE.Points(sGeo, sMat);
    scene.add(stars);

    // ---- Interaction ----
    const mouse = { x: 0, y: 0 };
    const drag = { x: 0, y: 0 };
    let dragging = false;
    let prev = { x: 0, y: 0 };
    let autoSpin = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      dragging = true;
      prev = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      if (rect.width === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (dragging) {
        drag.y += (e.clientX - prev.x) * 0.006;
        drag.x += (e.clientY - prev.y) * 0.006;
        prev = { x: e.clientX, y: e.clientY };
      } else {
        mouse.x = nx;
        mouse.y = ny;
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // ---- Animate ----
    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      const t = clock.getElapsedTime();

      autoSpin += 0.0035;
      ball.rotation.y = autoSpin + drag.y;
      ball.rotation.x = drag.x * 0.6;

      group.position.y = Math.sin(t * 0.8) * 0.12;
      ring1.rotation.z += 0.0022;
      ring2.rotation.z -= 0.0016;

      particles.rotation.y += 0.0006;
      particles.rotation.x += 0.00025;
      stars.rotation.y -= 0.00015;

      group.rotation.y += (mouse.x * 0.34 - group.rotation.y) * 0.05;
      group.rotation.x += (-mouse.y * 0.24 - group.rotation.x) * 0.05;

      camera.position.x += (mouse.x * 0.28 - camera.position.x) * 0.03;
      camera.position.y += (-mouse.y * 0.22 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    const onResize = () => setSize();
    window.addEventListener("resize", onResize);

    // ---- Cleanup ----
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      ballGeo.dispose();
      ballMat.dispose();
      ballTexture.dispose();
      pGeo.dispose();
      pMat.dispose();
      sGeo.dispose();
      sMat.dispose();
      ring1.geometry.dispose();
      ring2.geometry.dispose();
      (ring1.material as THREE.Material).dispose();
      (ring2.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 z-0" aria-hidden="true" />;
}
