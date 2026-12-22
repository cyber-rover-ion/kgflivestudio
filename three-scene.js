import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

function outline(w, h, r) {
  const x = -w / 2, y = -h / 2, s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function face(w, h, r) {
  const geometry = new THREE.ShapeGeometry(outline(w, h, r), 24);
  const pos = geometry.attributes.position, uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + .5, pos.getY(i) / h + .5);
  return geometry;
}

function screenTexture(art, mode) {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 1120;
  const c = canvas.getContext("2d");
  c.fillStyle = "#0c1220"; c.fillRect(0, 0, 512, 1120);
  function text(value, x, y, size, color = "#F3F6FC", weight = 500) {
    c.font = `${weight} ${size}px Arial, sans-serif`; c.fillStyle = color; c.fillText(value, x, y);
  }
  function box(x, y, w, h, r, color) {
    c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
  }
  text("9:41", 30, 39, 19, "#dce5f5", 700);
  text("◢  ▰", 427, 39, 18, "#dce5f5");
  box(237, 14, 38, 12, 6, "#050810");
  box(24, 76, 53, 53, 13, "#245BDB"); text("K", 36, 115, 38, "#fff", 800);
  text("Live Studio", 91, 113, 32, "#F3F6FC", 700);
  box(411, 83, 76, 34, 8, "#3b202c"); text("● LIVE", 419, 106, 15, "#FF303B", 700);
  if (mode !== "stream") {
    text(mode === "audio" ? "Audio mixer" : "Live chat", 26, 200, 38, "#F3F6FC", 700);
    text(mode === "audio" ? "Stream audio controls" : "YouTube conversation", 26, 235, 21, "#9AA8C2");
    const rows = mode === "audio"
      ? [["Microphone", "On"], ["Game / media", "On"], ["Volume", "75%"]]
      : [["Viewer A", "Pinned"], ["Viewer B", "Unread"], ["Live chat", "Live"]];
    rows.forEach(([label, value], i) => {
      const y = 270 + i * 150;
      box(24, y, 464, 130, 14, "#162137");
      text(label, 44, y + 45, 24, "#F3F6FC", 700); text(value, 44, y + 90, 20, "#8BDCF5");
      box(320, y + 66, 138, 7, 4, "#245BDB");
    });
  } else {
    text("STREAM PREVIEW", 26, 169, 16, "#9AA8C2", 700);
    box(24, 188, 464, 269, 14, "#1a2b44");
    if (art) {
      c.save(); c.beginPath(); c.roundRect(24, 188, 464, 269, 14); c.clip();
      c.drawImage(art, 24, 188, 464, 269); c.restore();
    }
    box(38, 203, 68, 28, 5, "#FF303B"); text("● LIVE", 45, 223, 14, "#fff", 700);
    box(378, 417, 96, 26, 5, "#111827cc"); text("16:9", 398, 436, 15, "#fff", 700);
    text("Game stream", 26, 505, 34, "#F3F6FC", 700);
    text("YouTube Live · Landscape", 26, 538, 20, "#9AA8C2");
    box(24, 567, 464, 118, 14, "#162137");
    text("STREAM QUALITY", 44, 602, 15, "#9AA8C2", 700); text("Stream settings", 44, 648, 29, "#F3F6FC", 700);
    text("Audio mixer", 26, 743, 27, "#F3F6FC", 700);
    box(24, 766, 464, 190, 14, "#162137");
    text("Microphone", 43, 804, 21, "#d7e1f1", 600); box(420, 779, 49, 27, 14, "#245BDB"); box(443, 782, 21, 21, 11, "#fff");
    text("Game audio", 43, 875, 21, "#d7e1f1", 600); box(420, 850, 49, 27, 14, "#245BDB"); box(443, 853, 21, 21, 11, "#fff");
    for (let i = 0; i < 37; i++) {
      const h = 8 + (Math.sin(i * 1.7) + 1) * 8;
      box(44 + i * 11, 930 - h / 2, 5, h, 2, i < 28 ? "#8BDCF5" : "#334963");
    }
    box(24, 984, 464, 66, 12, "#245BDB"); text("Stream controls", 147, 1025, 23, "#fff", 700);
  }
  box(190, 1091, 132, 5, 3, "#a7b4ca");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;
  return texture;
}

function studioEnvironment() {
  const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 256;
  const c = canvas.getContext("2d"), g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#b5d7ff"); g.addColorStop(.28, "#536888"); g.addColorStop(.5, "#182338");
  g.addColorStop(.7, "#0b1424"); g.addColorStop(1, "#334b7d");
  c.fillStyle = g; c.fillRect(0, 0, 512, 256);
  c.fillStyle = "#e5f6ff"; c.fillRect(55, 35, 22, 130);
  c.fillStyle = "#8BDCF5"; c.fillRect(309, 45, 14, 150);
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping; texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Demand rendering keeps the GPU idle between input and short settling transitions.
export function createPhoneScene(host, { showcase = false, onReady, onFailure } = {}) {
  const mount = document.createElement("div"); mount.className = "three-host";
  host.append(mount);
  let renderer;
  try {
    const mobile = matchMedia("(max-width: 760px)").matches;
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !mobile, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    mount.append(renderer.domElement);
  } catch (error) { mount.remove(); onFailure?.(error); return null; }

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .1, 50);
  camera.position.z = 10.5;
  const pmrem = new THREE.PMREMGenerator(renderer), source = studioEnvironment();
  const environment = pmrem.fromEquirectangular(source);
  scene.environment = environment.texture; scene.environmentIntensity = 1.2;
  const group = new THREE.Group(); scene.add(group);
  const metal = new THREE.MeshPhysicalMaterial({ color: "#9cabc2", metalness: .95, roughness: .23, clearcoat: 1 });
  const dark = new THREE.MeshPhysicalMaterial({ color: "#080D1A", metalness: .35, roughness: .22, clearcoat: 1 });
  const bodyGeo = new THREE.ExtrudeGeometry(outline(2.44, 5.3, .25), {
    depth: .18, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 3, curveSegments: 20
  });
  bodyGeo.translate(0, 0, -.11); group.add(new THREE.Mesh(bodyGeo, metal));
  const bezelGeo = face(2.42, 5.27, .24), bezel = new THREE.Mesh(bezelGeo, dark);
  bezel.position.z = .108; group.add(bezel);
  const screenGeo = face(2.26, 5.04, .18);
  let mode = "stream", art = null, pending = null, fadeStart = 0;
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture(null, mode), toneMapped: false });
  const screen = new THREE.Mesh(screenGeo, screenMat); screen.position.z = .115; group.add(screen);
  const fadeMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const fade = new THREE.Mesh(screenGeo, fadeMat); fade.position.z = .117; fade.visible = false; fade.renderOrder = 1; group.add(fade);
  const reflectionMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { phase: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `uniform float phase; varying vec2 vUv;
      void main(){
        float stripe=vUv.x+vUv.y*0.55-phase*0.18;
        float light=smoothstep(0.72,0.76,stripe)*(1.0-smoothstep(0.76,1.05,stripe));
        gl_FragColor=vec4(0.65,0.83,1.0,light*0.075);
        #include <colorspace_fragment>
      }`
  });
  const reflection = new THREE.Mesh(screenGeo, reflectionMat);
  reflection.position.z = .119; reflection.renderOrder = 2; group.add(reflection);
  const buttonGeo = new RoundedBoxGeometry(.055, .49, .095, 3, .025);
  for (const y of [1.15, .48]) {
    const button = new THREE.Mesh(buttonGeo, metal); button.position.set(1.257, y, -.01); group.add(button);
  }
  scene.add(new THREE.AmbientLight("#b1c8ff", 1.1));
  for (const [color, intensity, x, y, z] of [
    ["#e2efff", 3.2, -4, 6, 5], ["#8BDCF5", 3, 4, 1, -2], ["#245BDB", 2, -3, -3, 1]
  ]) {
    const light = new THREE.DirectionalLight(color, intensity); light.position.set(x, y, z); scene.add(light);
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const baseY = showcase ? -.2 : -.32, baseZ = showcase ? -.05 : -.19;
  group.rotation.set(.075, baseY, baseZ);
  let visible = false, disposed = false, frame = 0, angle = 0, scroll = 0, distance = 10.5;
  let entered = 0, ready = false, announced = false, resizeFrame = 0;
  function request() {
    if (visible && !disposed && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(time) {
    frame = 0;
    if (!visible || disposed) return;
    const motion = !reduced.matches;
    const t = motion ? Math.min(1, Math.max(0, (time - entered) / 900)) : 1;
    const settle = (1 - t) ** 3;
    const y = baseY + angle + (motion ? scroll * .15 : 0) - settle * .12;
    const z = baseZ + (motion ? scroll * .045 : 0);
    const posY = settle * .24 + (motion ? scroll * .12 : 0);
    const scale = 1 - (motion && !showcase ? scroll * .045 : 0);
    const cameraX = motion ? scroll * .12 : 0, cameraZ = distance + (motion ? scroll * .18 : 0);
    const delta = Math.abs(group.rotation.y-y)+Math.abs(group.rotation.z-z)+Math.abs(group.position.y-posY)
      +Math.abs(group.scale.x-scale)+Math.abs(camera.position.x-cameraX)+Math.abs(camera.position.z-cameraZ);
    group.rotation.y += (y-group.rotation.y)*.2; group.rotation.z += (z-group.rotation.z)*.2;
    group.position.y += (posY-group.position.y)*.2; group.scale.setScalar(group.scale.x+(scale-group.scale.x)*.2);
    camera.position.x += (cameraX-camera.position.x)*.2; camera.position.z += (cameraZ-camera.position.z)*.2;
    camera.lookAt(0, 0, 0); reflectionMat.uniforms.phase.value = motion ? scroll + settle : 0;
    if (pending) {
      const progress = motion ? Math.min(1, (time-fadeStart)/240) : 1;
      fadeMat.opacity = Math.max(0, progress);
      if (progress >= 1) {
        screenMat.map.dispose(); screenMat.map = pending; screenMat.needsUpdate = true;
        pending = null; fadeMat.map = null; fade.visible = false;
      }
    }
    renderer.render(scene, camera);
    if (ready && !announced) { announced = true; onReady?.(); }
    if (t < 1 || delta > .0005 || pending) request();
  }
  function updateScreen() {
    if (disposed) return;
    const next = screenTexture(art, mode);
    pending?.dispose(); pending = next; fadeStart = performance.now();
    fadeMat.map = next; fadeMat.opacity = 0; fadeMat.needsUpdate = true; fade.visible = true; request();
  }
  function resize() {
    resizeFrame = 0;
    if (disposed) return;
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h); camera.aspect = w/h;
    distance = Math.max(10.5, 6.6 / camera.aspect);
    camera.position.z = distance; camera.updateProjectionMatrix(); request();
  }
  const observer = new ResizeObserver(() => { if (!resizeFrame) resizeFrame = requestAnimationFrame(resize); });
  observer.observe(host); resize();
  const image = new Image();
  image.onload = () => { if (!disposed) { art = image; ready = true; updateScreen(); } };
  image.onerror = () => { if (!disposed) onFailure?.(new Error("Preview artwork unavailable")); };
  image.src = "assets/images/arena.svg";
  const lost = event => { event.preventDefault(); onFailure?.(new Error("WebGL unavailable")); };
  renderer.domElement.addEventListener("webglcontextlost", lost);
  reduced.addEventListener("change", request);
  return {
    setVisible(value) {
      if (visible === value) return;
      visible = value;
      if (value) { entered = performance.now(); request(); }
      else { cancelAnimationFrame(frame); frame = 0; }
    },
    setMode(value) { if (mode !== value) { mode = value; updateScreen(); } },
    setAngle(value) { angle = value; request(); },
    setProgress(value) { scroll = value; request(); },
    dispose() {
      disposed = true; cancelAnimationFrame(frame); cancelAnimationFrame(resizeFrame); observer.disconnect();
      image.onload = null; image.onerror = null; reduced.removeEventListener("change", request);
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      bodyGeo.dispose(); bezelGeo.dispose(); screenGeo.dispose(); buttonGeo.dispose();
      metal.dispose(); dark.dispose(); screenMat.map.dispose(); screenMat.dispose(); pending?.dispose();
      fadeMat.dispose(); reflectionMat.dispose(); environment.dispose(); source.dispose(); pmrem.dispose(); renderer.dispose(); mount.remove();
    }
  };
}
