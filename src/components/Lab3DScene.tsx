import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { DualVesselState, LabState, SolidMorphology } from '../types/chemistry.ts';

interface Lab3DSceneProps {
  labState: LabState;
  dualMode: boolean;
  dualLeft: DualVesselState;
  dualMiddle: DualVesselState;
  dualRight: DualVesselState;
  mixAnimationTick: number;
}

const _vec3 = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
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

function createGraduationTexture(maxAnisotropy: number, labelText?: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Subtle vertical white enamel graduations centered on front face (u ~ 0.5)
  const cx = 256;
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';

  const marks = [
    { ml: '250 mL', y: 95 },
    { ml: '200', y: 165 },
    { ml: '150', y: 235 },
    { ml: '100', y: 305 },
    { ml: '50', y: 375 },
  ];

  marks.forEach((m) => {
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 32, m.y);
    ctx.lineTo(cx + 12, m.y);
    ctx.stroke();
    ctx.fillText(m.ml, cx + 20, m.y);
  });

  // Fine minor ticks
  ctx.lineWidth = 1.5;
  for (let y = 112; y <= 410; y += 17.5) {
    ctx.beginPath();
    ctx.moveTo(cx - 22, y);
    ctx.lineTo(cx - 4, y);
    ctx.stroke();
  }

  if (labelText) {
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.95)';
    ctx.textAlign = 'center';
    ctx.fillText(labelText, cx, 45);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGasWispTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  const hash = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const vnoise = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const fbm = (x: number, y: number) => {
    let v = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < 4; i++) {
      v += amp * vnoise(x * freq, y * freq);
      freq *= 2.02;
      amp *= 0.5;
    }
    return v;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x / size) * 2 - 1;
      const ny = (y / size) * 2 - 1;
      const dist = Math.sqrt(nx * nx + ny * ny);
      const radial = Math.max(0, 1 - dist);
      const n = fbm((x / size) * 5.0 + 1.3, (y / size) * 5.0 + 2.7);
      const alpha = Math.pow(radial, 1.8) * (0.45 + 0.55 * n);
      const idx = (y * size + x) * 4;
      img.data[idx] = 230;
      img.data[idx + 1] = 236;
      img.data[idx + 2] = 244;
      img.data[idx + 3] = Math.min(255, Math.floor(alpha * 255));
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface BeakerRig {
  root: THREE.Group;
  vesselGroup: THREE.Group;
  liquidMesh: THREE.Mesh;
  meniscusMesh: THREE.Mesh;
  precipitateMesh: THREE.Mesh;
  solidGroup: THREE.Group;
  lidMesh: THREE.Mesh;
  stirBarMesh: THREE.Mesh;
  thermometerMercury: THREE.Mesh;
  thermometerGroup: THREE.Group;
  tripodGroup: THREE.Group;
  burnerGroup: THREE.Group;
  coolingPad: THREE.Mesh;
  outerFlame: THREE.Mesh;
  innerFlame: THREE.Mesh;
  gasWisps: THREE.InstancedMesh;
  gasShaderUniforms: { uTime: { value: number }; uColor: { value: THREE.Color }; uOpacity: { value: number } };
  vaporHaze: THREE.Mesh;
  vaporHazeUniforms: { uTime: { value: number }; uColor: { value: THREE.Color }; uOpacity: { value: number } };
  gasSeed: Array<{ rx: number; rz: number; phase: number; speed: number; scale: number; spin: number }>;
  currentHeightOffset: number;
  pourStream?: THREE.Mesh;
  pourDir: number;
  pourProgress: number;
}

function buildBeakerRig(
  isSoftwareGl: boolean,
  maxAniso: number,
  wispTex: THREE.CanvasTexture,
  includeThermometer: boolean,
  labelText?: string,
): BeakerRig {
  const root = new THREE.Group();

  // Silicone cooling pad resting at y = 0
  const padGeo = new THREE.CylinderGeometry(3.1, 3.25, 0.22, 36);
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.85,
    metalness: 0.08,
  });
  const coolingPad = new THREE.Mesh(padGeo, padMat);
  coolingPad.position.y = 0.11;
  coolingPad.receiveShadow = true;
  root.add(coolingPad);

  // Cast-iron tripod + ceramic-centered wire gauze + Bunsen burner
  const tripodGroup = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x27303f, roughness: 0.45, metalness: 0.75 });
  const ringGeo = new THREE.TorusGeometry(2.75, 0.14, 12, 36);
  const ring = new THREE.Mesh(ringGeo, ironMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 4.25;
  tripodGroup.add(ring);

  // Wire gauze + ceramic center pad
  const gauzeGeo = new THREE.CylinderGeometry(2.65, 2.65, 0.06, 32);
  const gauzeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6, metalness: 0.7, wireframe: false });
  const gauze = new THREE.Mesh(gauzeGeo, gauzeMat);
  gauze.position.y = 4.35;
  tripodGroup.add(gauze);

  const ceramicGeo = new THREE.CylinderGeometry(1.4, 1.4, 0.09, 28);
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, metalness: 0.02 });
  const ceramic = new THREE.Mesh(ceramicGeo, ceramicMat);
  ceramic.position.y = 4.37;
  tripodGroup.add(ceramic);

  // 3 outward-splayed tripod legs grounded at y = 0
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const legGeo = new THREE.CylinderGeometry(0.11, 0.14, 4.55, 12);
    const leg = new THREE.Mesh(legGeo, ironMat);
    leg.position.set(Math.cos(angle) * 2.85, 2.18, Math.sin(angle) * 2.85);
    leg.rotation.z = Math.cos(angle) * 0.14;
    leg.rotation.x = -Math.sin(angle) * 0.14;
    leg.castShadow = true;
    tripodGroup.add(leg);
  }
  tripodGroup.visible = false;
  root.add(tripodGroup);

  // Bunsen burner beneath tripod (leaves clear open-air gap above chimney)
  const burnerGroup = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.85 });
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.22, 24), ironMat);
  basePlate.position.y = 0.11;
  burnerGroup.add(basePlate);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.38, 20), brassMat);
  collar.position.y = 0.4;
  burnerGroup.add(collar);

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 1.3, 20), brassMat);
  chimney.position.y = 1.22;
  burnerGroup.add(chimney);

  const outerFlameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.85, 18), outerFlameMat);
  outerFlame.position.y = 2.75;
  burnerGroup.add(outerFlame);

  const innerFlameMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.05, 16), innerFlameMat);
  innerFlame.position.y = 2.38;
  burnerGroup.add(innerFlame);

  burnerGroup.visible = false;
  root.add(burnerGroup);

  // Main Beaker Group (translates vertically between pad y=0.22 and tripod y=4.42)
  const vesselGroup = new THREE.Group();
  vesselGroup.position.y = 0.22;
  root.add(vesselGroup);

  // Glass beaker profile via LatheGeometry
  const lathePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(2.42, 0),
    new THREE.Vector2(2.55, 0.18),
    new THREE.Vector2(2.55, 6.2),
    new THREE.Vector2(2.74, 6.48),
    new THREE.Vector2(2.64, 6.52),
    new THREE.Vector2(2.44, 6.22),
    new THREE.Vector2(2.44, 0.18),
    new THREE.Vector2(0, 0.18),
  ];
  const beakerGeo = new THREE.LatheGeometry(lathePts, 48);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef6ff,
    roughness: 0.06,
    metalness: 0.02,
    transmission: isSoftwareGl ? 0 : 0.92,
    transparent: true,
    opacity: isSoftwareGl ? 0.28 : 1,
    ior: 1.5,
    thickness: 0.35,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beakerMesh = new THREE.Mesh(beakerGeo, glassMat);
  beakerMesh.renderOrder = 5;
  vesselGroup.add(beakerMesh);

  // Front-facing crisp graduation overlay cylinder
  const gradTex = createGraduationTexture(maxAniso, labelText);
  const gradGeo = new THREE.CylinderGeometry(2.57, 2.57, 5.8, 36, 1, true, -Math.PI * 0.4, Math.PI * 0.8);
  const gradMat = new THREE.MeshBasicMaterial({
    map: gradTex,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const gradOverlay = new THREE.Mesh(gradGeo, gradMat);
  gradOverlay.position.y = 3.2;
  gradOverlay.rotation.y = -Math.PI * 0.1;
  gradOverlay.renderOrder = 6;
  vesselGroup.add(gradOverlay);

  // Liquid volume cylinder (unit height 1, scaled by vol)
  const liquidGeo = new THREE.CylinderGeometry(2.38, 2.38, 1, 36);
  liquidGeo.translate(0, 0.5, 0);
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.78,
    clearcoat: 0.8,
  });
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.position.y = 0.2;
  liquidMesh.visible = false;
  liquidMesh.renderOrder = 2;
  vesselGroup.add(liquidMesh);

  // Meniscus rim highlight
  const meniscusGeo = new THREE.TorusGeometry(2.34, 0.05, 10, 36);
  const meniscusMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    transparent: true,
    opacity: 0.55,
  });
  const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
  meniscusMesh.rotation.x = Math.PI / 2;
  meniscusMesh.visible = false;
  meniscusMesh.renderOrder = 3;
  vesselGroup.add(meniscusMesh);

  // Precipitate settled layer at beaker floor
  const precipGeo = new THREE.CylinderGeometry(2.35, 2.36, 0.42, 32);
  const precipMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.85,
    metalness: 0.08,
  });
  const precipitateMesh = new THREE.Mesh(precipGeo, precipMat);
  precipitateMesh.position.y = 0.42;
  precipitateMesh.visible = false;
  precipitateMesh.renderOrder = 1;
  vesselGroup.add(precipitateMesh);

  // Solid morphology group (crystals, metallic chunks, powder mound, ice)
  const solidGroup = new THREE.Group();
  solidGroup.position.y = 0.22;
  solidGroup.visible = false;
  vesselGroup.add(solidGroup);

  // Magnetic PTFE stirrer pill bar
  const stirGeo = new THREE.CapsuleGeometry(0.16, 1.05, 8, 16);
  const stirMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.05 });
  const stirBarMesh = new THREE.Mesh(stirGeo, stirMat);
  stirBarMesh.rotation.z = Math.PI / 2;
  stirBarMesh.position.y = 0.36;
  stirBarMesh.visible = false;
  vesselGroup.add(stirBarMesh);

  // Watch Glass Lid on rim
  const lidGeo = new THREE.SphereGeometry(2.95, 36, 16, 0, Math.PI * 2, 0, 0.48);
  const lidMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const lidMesh = new THREE.Mesh(lidGeo, lidMat);
  lidMesh.position.y = 4.08;
  lidMesh.rotation.x = Math.PI;
  lidMesh.visible = false;
  lidMesh.renderOrder = 7;
  vesselGroup.add(lidMesh);

  // Submerged Thermometer
  const thermometerGroup = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 6.8, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.15, transparent: true, opacity: 0.65 }),
  );
  stem.position.set(1.55, 4.1, -0.55);
  stem.rotation.z = -0.14;
  thermometerGroup.add(stem);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 }),
  );
  bulb.position.set(1.12, 0.72, -0.55);
  thermometerGroup.add(bulb);

  const mercuryGeo = new THREE.CylinderGeometry(0.04, 0.04, 1, 10);
  mercuryGeo.translate(0, 0.5, 0);
  const thermometerMercury = new THREE.Mesh(
    mercuryGeo,
    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  );
  thermometerMercury.position.set(1.14, 0.85, -0.55);
  thermometerMercury.rotation.z = -0.14;
  thermometerMercury.scale.y = 1.4;
  thermometerGroup.add(thermometerMercury);
  thermometerGroup.visible = includeThermometer;
  vesselGroup.add(thermometerGroup);

  // Volumetric Gas Wisps (120 instanced camera-facing shader billboards)
  const wispCount = 120;
  const gasShaderUniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(0xdce3ec) },
    uOpacity: { value: 0 },
  };
  const gasWispGeo = new THREE.PlaneGeometry(1.4, 1.4);
  const gasWispMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: gasShaderUniforms.uTime,
      uColor: gasShaderUniforms.uColor,
      uOpacity: gasShaderUniforms.uOpacity,
      uTex: { value: wispTex },
    },
    vertexShader: `
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        vUv = uv;
        vec4 mvCenter = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float scaleX = length(vec3(instanceMatrix[0].xyz));
        vSeed = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;
        mvCenter.xy += position.xy * scaleX;
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTex;
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        vec2 centered = vUv - 0.5;
        float angle = uTime * 0.25 + vSeed;
        float c = cos(angle);
        float s = sin(angle);
        vec2 rotUv = vec2(centered.x * c - centered.y * s, centered.x * s + centered.y * c) + 0.5;
        vec4 texA = texture2D(uTex, rotUv);
        vec4 texB = texture2D(uTex, vUv + vec2(sin(uTime * 0.4 + vSeed) * 0.05, -uTime * 0.08));
        float alpha = texA.a * texB.a * 1.45 * uOpacity;
        if (alpha < 0.015) discard;
        gl_FragColor = vec4(uColor * (0.85 + 0.15 * texA.r), clamp(alpha, 0.0, 0.42));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const gasWisps = new THREE.InstancedMesh(gasWispGeo, gasWispMat, wispCount);
  gasWisps.frustumCulled = false;
  gasWisps.renderOrder = 4;
  gasWisps.visible = false;
  vesselGroup.add(gasWisps);

  const gasSeed = Array.from({ length: wispCount }, () => ({
    rx: (Math.random() - 0.5) * 3.4,
    rz: (Math.random() - 0.5) * 3.4,
    phase: Math.random(),
    speed: 0.22 + Math.random() * 0.28,
    scale: 0.75 + Math.random() * 0.9,
    spin: Math.random() * Math.PI * 2,
  }));

  // Interior Fresnel Vapor Column
  const vaporHazeUniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(0xdce3ec) },
    uOpacity: { value: 0 },
  };
  const vaporHazeGeo = new THREE.CylinderGeometry(2.25, 2.25, 5.4, 28, 1, true);
  const vaporHazeMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: vaporHazeUniforms.uTime,
      uColor: vaporHazeUniforms.uColor,
      uOpacity: vaporHazeUniforms.uOpacity,
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 v = normalize(vViewPos);
        float rim = 1.0 - abs(dot(v, normalize(vNormal)));
        float swirl = 0.7 + 0.3 * sin(vUv.y * 8.0 - uTime * 1.4 + vUv.x * 6.283);
        float verticalFade = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
        float alpha = (0.35 + 0.65 * pow(rim, 1.2)) * swirl * verticalFade * uOpacity * 0.24;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const vaporHaze = new THREE.Mesh(vaporHazeGeo, vaporHazeMat);
  vaporHaze.position.y = 3.2;
  vaporHaze.visible = false;
  vaporHaze.renderOrder = 3;
  vesselGroup.add(vaporHaze);

  return {
    root,
    vesselGroup,
    liquidMesh,
    meniscusMesh,
    precipitateMesh,
    solidGroup,
    lidMesh,
    stirBarMesh,
    thermometerMercury,
    thermometerGroup,
    tripodGroup,
    burnerGroup,
    coolingPad,
    outerFlame,
    innerFlame,
    gasWisps,
    gasShaderUniforms,
    vaporHaze,
    vaporHazeUniforms,
    gasSeed,
    currentHeightOffset: 0.22,
    pourDir: 0,
    pourProgress: 0,
  };
}

function rebuildSolidGeometry(
  solidGroup: THREE.Group,
  morphology: SolidMorphology,
  colorHex: string,
  massG: number,
) {
  while (solidGroup.children.length > 0) {
    const child = solidGroup.children[0] as THREE.Mesh;
    child.geometry?.dispose();
    if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
    else child.material?.dispose();
    solidGroup.remove(child);
  }

  const col = new THREE.Color(colorHex || '#cbd5e1');
  const scaleBoost = Math.min(1.5, 0.65 + Math.sqrt(Math.max(1, massG)) * 0.14);

  if (morphology === 'crystals' || morphology === 'salt') {
    const mat = new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.15,
      metalness: 0.05,
      clearcoat: 0.9,
      flatShading: true,
    });
    const count = Math.min(18, Math.max(6, Math.round(massG * 1.4)));
    for (let i = 0; i < count; i++) {
      const geo =
        morphology === 'salt'
          ? new THREE.BoxGeometry(0.45 * scaleBoost, 0.45 * scaleBoost, 0.45 * scaleBoost)
          : new THREE.OctahedronGeometry(0.42 * scaleBoost, 0);
      const m = new THREE.Mesh(geo, mat.clone());
      const a = (i / count) * Math.PI * 2 + i * 0.4;
      const r = (0.35 + (i % 3) * 0.45) * Math.min(1.2, scaleBoost);
      m.position.set(Math.cos(a) * r, 0.28 + (i % 2) * 0.22, Math.sin(a) * r);
      m.rotation.set(i * 0.6, i * 0.9, i * 0.3);
      solidGroup.add(m);
    }
  } else if (morphology === 'metallic') {
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.22,
      metalness: 0.92,
    });
    const count = Math.min(12, Math.max(4, Math.round(massG)));
    for (let i = 0; i < count; i++) {
      const geo = new THREE.DodecahedronGeometry(0.38 * scaleBoost, 0);
      const m = new THREE.Mesh(geo, mat.clone());
      const a = (i / count) * Math.PI * 2;
      const r = 0.45 + (i % 2) * 0.55;
      m.position.set(Math.cos(a) * r, 0.32, Math.sin(a) * r);
      m.rotation.set(i * 0.5, i * 1.1, 0.2);
      solidGroup.add(m);
    }
  } else if (morphology === 'ice') {
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.02,
      transparent: true,
      opacity: 0.78,
      clearcoat: 1.0,
    });
    for (let i = 0; i < 6; i++) {
      const geo = new THREE.BoxGeometry(0.82, 0.78, 0.82);
      const m = new THREE.Mesh(geo, mat.clone());
      const a = (i / 6) * Math.PI * 2;
      m.position.set(Math.cos(a) * 0.85, 0.45 + (i % 2) * 0.38, Math.sin(a) * 0.85);
      m.rotation.set(0.15 * i, 0.4 * i, 0.1 * i);
      solidGroup.add(m);
    }
  } else {
    // Granular powder mound
    const geo = new THREE.ConeGeometry(1.95 * Math.min(1.15, scaleBoost), 0.95 * scaleBoost, 28);
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.92,
      metalness: 0.02,
    });
    const mound = new THREE.Mesh(geo, mat);
    mound.position.y = 0.48 * scaleBoost;
    solidGroup.add(mound);
  }
}

function applyStateToRig(
  rig: BeakerRig,
  state: {
    volumeMl: number;
    massG: number;
    temperature: number;
    phase: string;
    colorHex: string;
    solidColorHex: string;
    solidMorphology: SolidMorphology | null;
    hasPrecipitate: boolean;
    gasActive: boolean;
    gasColorHex: string;
    gasIntensity: number;
    burnerOn: boolean;
    lidOn: boolean;
    stirrerOn: boolean;
  },
  prevSolidSigRef: { current: string },
) {
  const showHeating = state.burnerOn || state.temperature >= 45;
  rig.tripodGroup.visible = showHeating;
  rig.burnerGroup.visible = showHeating;
  rig.coolingPad.visible = !showHeating;
  rig.outerFlame.visible = showHeating;
  rig.innerFlame.visible = showHeating;

  // Flame intensity scales with temperature up to 1500°C
  if (showHeating) {
    const heatFactor = Math.min(1.65, 0.75 + state.temperature / 600);
    rig.outerFlame.scale.set(heatFactor, heatFactor, heatFactor);
    rig.innerFlame.scale.set(heatFactor * 0.9, heatFactor, heatFactor * 0.9);
    const flameColor =
      state.temperature >= 900 ? 0xfbbf24 : state.temperature >= 500 ? 0x60a5fa : 0x38bdf8;
    (rig.outerFlame.material as THREE.MeshBasicMaterial).color.setHex(flameColor);
  }

  // Lid & Stirrer
  rig.lidMesh.visible = state.lidOn;
  rig.stirBarMesh.visible = state.stirrerOn && state.phase !== 'Empty';

  // Thermometer mercury scale (-20 to 1500°C mapped smoothly)
  const normTemp = THREE.MathUtils.clamp((state.temperature + 10) / 350, 0.25, 4.6);
  rig.thermometerMercury.scale.y = normTemp;

  // Liquid height scaled accurately to mL (0 mL = hidden, 1 mL = thin base pool, 250 mL = 5.4 units)
  const hasLiquid =
    state.volumeMl > 0 &&
    (state.phase === 'Liquid' || state.phase === 'Mixed' || (state.phase === 'Gas' && state.volumeMl > 0));
  if (hasLiquid) {
    rig.liquidMesh.visible = true;
    (rig.liquidMesh.material as THREE.MeshPhysicalMaterial).color.set(state.colorHex || '#38bdf8');
    // Ensure 1 mL is distinctly visible (~0.16 units) and scales smoothly up to 5.4 units at 250 mL
    const heightUnits = THREE.MathUtils.clamp(0.14 + (state.volumeMl / 250) * 5.2, 0.15, 5.45);
    rig.liquidMesh.scale.y = heightUnits;
    rig.meniscusMesh.visible = true;
    rig.meniscusMesh.position.y = 0.2 + heightUnits;
  } else {
    rig.liquidMesh.visible = false;
    rig.meniscusMesh.visible = false;
  }

  // Precipitate sediment
  rig.precipitateMesh.visible = state.hasPrecipitate && state.phase !== 'Empty';
  if (rig.precipitateMesh.visible) {
    (rig.precipitateMesh.material as THREE.MeshStandardMaterial).color.set(state.solidColorHex || '#f8fafc');
  }

  // Dry solid morphologies when phase === 'Solid'
  if (state.phase === 'Solid' && state.solidMorphology) {
    rig.solidGroup.visible = true;
    const sig = `${state.solidMorphology}:${state.solidColorHex}:${Math.round(state.massG)}`;
    if (prevSolidSigRef.current !== sig) {
      prevSolidSigRef.current = sig;
      rebuildSolidGeometry(rig.solidGroup, state.solidMorphology, state.solidColorHex, state.massG);
    }
  } else {
    rig.solidGroup.visible = false;
    prevSolidSigRef.current = '';
  }

  // Volumetric neutral gas wisps
  rig.gasWisps.visible = state.gasActive && state.phase !== 'Empty';
  rig.vaporHaze.visible = state.gasActive && state.phase !== 'Empty';
  rig.gasShaderUniforms.uColor.value.set(state.gasColorHex || '#dce3ec');
  rig.vaporHazeUniforms.uColor.value.set(state.gasColorHex || '#dce3ec');
  rig.gasShaderUniforms.uOpacity.value = state.gasActive ? Math.max(0.45, state.gasIntensity) : 0;
  rig.vaporHazeUniforms.uOpacity.value = state.gasActive ? Math.max(0.4, state.gasIntensity) : 0;
}

export const Lab3DScene: React.FC<Lab3DSceneProps> = ({
  labState,
  dualMode,
  dualLeft,
  dualMiddle,
  dualRight,
  mixAnimationTick,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ labState, dualMode, dualLeft, dualMiddle, dualRight });
  stateRef.current = { labState, dualMode, dualLeft, dualMiddle, dualRight };

  const solidSigSingle = useRef('');
  const solidSigLeft = useRef('');
  const solidSigMiddle = useRef('');
  const solidSigRight = useRef('');
  const pourTriggerRef = useRef(0);
  const lastHandledMixTick = useRef(mixAnimationTick);

  if (mixAnimationTick !== lastHandledMixTick.current) {
    lastHandledMixTick.current = mixAnimationTick;
    pourTriggerRef.current = 1.0;
  }

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090e);
    scene.fog = new THREE.FogExp2(0x07090e, 0.014);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 150);
    camera.position.set(0, 10.5, 20.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // 3-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x0f172a, 0.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.35);
    keyLight.position.set(8, 16, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -14;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-10, 10, -12);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 8;
    controls.maxDistance = 36;
    controls.target.set(0, 3.2, 0);

    // Chemical-resistant epoxy laboratory bench
    const benchGeo = new THREE.BoxGeometry(38, 1.2, 22);
    const benchMat = new THREE.MeshStandardMaterial({
      color: 0x111722,
      roughness: 0.48,
      metalness: 0.14,
    });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.y = -0.6;
    bench.receiveShadow = true;
    scene.add(bench);

    // Subtle bench grid surface line accent
    const gridHelper = new THREE.GridHelper(34, 34, 0x1e293b, 0x141c2b);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const wispTex = createGasWispTexture();

    // Single Workbench Rig
    const singleGroup = new THREE.Group();
    const singleRig = buildBeakerRig(isSoftwareGl, maxAniso, wispTex, true);
    singleGroup.add(singleRig.root);
    scene.add(singleGroup);

    // 3-Beaker Dual Reaction Group (Left Compound 1, Middle Reaction Vessel, Right Compound 2)
    const dualGroup = new THREE.Group();
    const leftRig = buildBeakerRig(isSoftwareGl, maxAniso, wispTex, false, 'A: Compound 1');
    leftRig.root.position.x = -6.4;
    leftRig.pourDir = 1;

    const middleRig = buildBeakerRig(isSoftwareGl, maxAniso, wispTex, true, 'Reaction Vessel');
    middleRig.root.position.x = 0;
    middleRig.pourDir = 0;

    const rightRig = buildBeakerRig(isSoftwareGl, maxAniso, wispTex, false, 'B: Compound 2');
    rightRig.root.position.x = 6.4;
    rightRig.pourDir = -1;

    // Pouring stream arcs from Left -> Middle and Right -> Middle
    const makeStream = (startX: number, endX: number) => {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(startX, 6.2, 0),
        new THREE.Vector3((startX + endX) * 0.45, 7.6, 0),
        new THREE.Vector3(endX, 4.2, 0),
      );
      const geo = new THREE.TubeGeometry(curve, 24, 0.13, 10, false);
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.78,
        roughness: 0.1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      dualGroup.add(mesh);
      return mesh;
    };
    leftRig.pourStream = makeStream(-4.2, -0.7);
    rightRig.pourStream = makeStream(4.2, 0.7);

    dualGroup.add(leftRig.root, middleRig.root, rightRig.root);
    dualGroup.visible = false;
    scene.add(dualGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const animateGasAndRig = (
      rig: BeakerRig,
      gasActive: boolean,
      gasDensity: 'light' | 'heavy',
      lidOn: boolean,
      burnerOn: boolean,
      temp: number,
      stirrerOn: boolean,
      dt: number,
      elapsed: number,
    ) => {
      const targetY = burnerOn || temp >= 45 ? 4.44 : 0.22;
      rig.currentHeightOffset = THREE.MathUtils.damp(rig.currentHeightOffset, targetY, 7, dt);
      rig.vesselGroup.position.y = rig.currentHeightOffset;

      if (stirrerOn && rig.stirBarMesh.visible) {
        rig.stirBarMesh.rotation.y += dt * 11.5;
      }

      if (rig.outerFlame.visible) {
        const flicker = 0.92 + Math.sin(elapsed * 22) * 0.08;
        rig.outerFlame.scale.y *= flicker;
      }

      if (gasActive && rig.gasWisps.visible) {
        rig.gasShaderUniforms.uTime.value = elapsed;
        rig.vaporHazeUniforms.uTime.value = elapsed;

        const maxH = lidOn ? 5.65 : gasDensity === 'heavy' ? 6.8 : 9.4;
        for (let i = 0; i < rig.gasSeed.length; i++) {
          const s = rig.gasSeed[i];
          const life = (s.phase + elapsed * s.speed) % 1;
          const y = 0.7 + life * maxH;
          const isAboveRim = !lidOn && y > 6.3;
          const spread = isAboveRim
            ? gasDensity === 'heavy'
              ? 1.2 + (y - 6.3) * 1.15
              : 1.0 + (y - 6.3) * 0.55
            : 0.78;
          const x = s.rx * spread * 0.55 + Math.sin(elapsed * 1.1 + s.spin) * 0.25;
          const z = s.rz * spread * 0.55 + Math.cos(elapsed * 0.9 + s.spin) * 0.25;

          _dummy.position.set(x, y, z);
          const sc = s.scale * (0.55 + life * 0.95);
          _dummy.scale.set(sc, sc, sc);
          _dummy.updateMatrix();
          rig.gasWisps.setMatrixAt(i, _dummy.matrix);
        }
        rig.gasWisps.instanceMatrix.needsUpdate = true;
      }
    };

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      singleGroup.visible = !s.dualMode;
      dualGroup.visible = s.dualMode;

      // Smoothly adjust camera target when switching between 1-beaker and 3-beaker views
      if (s.dualMode) {
        _vec3.set(0, 3.2, 0);
        controls.target.lerp(_vec3, 1 - Math.exp(-5 * dt));

        applyStateToRig(
          leftRig,
          { ...s.dualLeft, burnerOn: false, lidOn: false, stirrerOn: false },
          solidSigLeft,
        );
        applyStateToRig(
          middleRig,
          {
            ...s.dualMiddle,
            burnerOn: s.labState.burnerOn,
            lidOn: s.labState.lidOn,
            stirrerOn: s.labState.stirrerOn,
          },
          solidSigMiddle,
        );
        applyStateToRig(
          rightRig,
          { ...s.dualRight, burnerOn: false, lidOn: false, stirrerOn: false },
          solidSigRight,
        );

        // Twin pour animation into Middle Beaker
        if (pourTriggerRef.current > 0.01) {
          pourTriggerRef.current = Math.max(0, pourTriggerRef.current - dt * 0.75);
          const tilt = Math.sin(pourTriggerRef.current * Math.PI) * 0.42;
          leftRig.vesselGroup.rotation.z = -tilt;
          rightRig.vesselGroup.rotation.z = tilt;
          if (leftRig.pourStream) {
            leftRig.pourStream.visible = s.dualLeft.volumeMl > 0 || pourTriggerRef.current > 0.15;
            (leftRig.pourStream.material as THREE.MeshPhysicalMaterial).color.set(
              s.dualLeft.colorHex || '#38bdf8',
            );
          }
          if (rightRig.pourStream) {
            rightRig.pourStream.visible = s.dualRight.volumeMl > 0 || pourTriggerRef.current > 0.15;
            (rightRig.pourStream.material as THREE.MeshPhysicalMaterial).color.set(
              s.dualRight.colorHex || '#38bdf8',
            );
          }
        } else {
          leftRig.vesselGroup.rotation.z = THREE.MathUtils.damp(leftRig.vesselGroup.rotation.z, 0, 8, dt);
          rightRig.vesselGroup.rotation.z = THREE.MathUtils.damp(rightRig.vesselGroup.rotation.z, 0, 8, dt);
          if (leftRig.pourStream) leftRig.pourStream.visible = false;
          if (rightRig.pourStream) rightRig.pourStream.visible = false;
        }

        animateGasAndRig(leftRig, s.dualLeft.gasActive, s.dualLeft.gasDensity, false, false, s.dualLeft.temperature, false, dt, elapsed);
        animateGasAndRig(middleRig, s.dualMiddle.gasActive, s.dualMiddle.gasDensity, s.labState.lidOn, s.labState.burnerOn, s.dualMiddle.temperature, s.labState.stirrerOn, dt, elapsed);
        animateGasAndRig(rightRig, s.dualRight.gasActive, s.dualRight.gasDensity, false, false, s.dualRight.temperature, false, dt, elapsed);
      } else {
        applyStateToRig(singleRig, s.labState, solidSigSingle);
        animateGasAndRig(
          singleRig,
          s.labState.gasActive,
          s.labState.gasDensity,
          s.labState.lidOn,
          s.labState.burnerOn,
          s.labState.temperature,
          s.labState.stirrerOn,
          dt,
          elapsed,
        );
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      wispTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 h-full w-full" />;
};
