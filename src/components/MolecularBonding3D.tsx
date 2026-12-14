import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Atom, RotateCw, X } from 'lucide-react';
import { getAtomVisual, getMolecularStructure } from '../data/molecularStructures.ts';
import type { BondEdge3D, MolecularStructure3D } from '../types/chemistry.ts';

interface MolecularBonding3DProps {
  open: boolean;
  onClose: () => void;
  primaryFormula: string;
  relatedItems: string[];
}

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

function createAtomLabelSprite(text: string, charge?: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 192, 96);

  ctx.fillStyle = 'rgba(11, 16, 27, 0.85)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(26, 20, 140, 56, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(charge ? `${text}${charge}` : text, 96, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.1, 0.55, 1);
  return sprite;
}

function createBondMeshes(
  start: THREE.Vector3,
  end: THREE.Vector3,
  order: BondEdge3D['order'],
  bondType: BondEdge3D['bondType'],
): THREE.Group {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = dir.length();
  if (len < 0.001) return group;

  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize(),
  );

  // Perpendicular offset vector for double/triple bonds
  const perp = new THREE.Vector3(0, 0, 1);
  if (Math.abs(dir.clone().normalize().dot(perp)) > 0.9) {
    perp.set(1, 0, 0);
  }
  perp.crossVectors(dir, perp).normalize();
  const perp2 = new THREE.Vector3().crossVectors(dir, perp).normalize();

  if (bondType === 'ionic') {
    // Segmented electrostatic spheres connecting cation & anion
    const dotMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const steps = 6;
    for (let i = 1; i < steps; i++) {
      const p = new THREE.Vector3().lerpVectors(start, end, i / steps);
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), dotMat);
      bead.position.copy(p);
      group.add(bead);
    }
    return group;
  }

  const color =
    bondType === 'metallic' ? 0xfbbf24 : bondType === 'polar-covalent' ? 0x38bdf8 : 0xe2e8f0;
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.28,
    metalness: bondType === 'metallic' ? 0.85 : 0.25,
  });

  const offsets: THREE.Vector3[] =
    order === 1
      ? [new THREE.Vector3(0, 0, 0)]
      : order === 2
        ? [perp.clone().multiplyScalar(0.11), perp.clone().multiplyScalar(-0.11)]
        : [
            perp.clone().multiplyScalar(0.13),
            perp.clone().multiplyScalar(-0.065).add(perp2.clone().multiplyScalar(0.11)),
            perp.clone().multiplyScalar(-0.065).add(perp2.clone().multiplyScalar(-0.11)),
          ];

  const radius = order === 1 ? 0.085 : order === 2 ? 0.058 : 0.048;
  offsets.forEach((off) => {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 16), mat);
    cyl.position.copy(mid).add(off);
    cyl.quaternion.copy(quat);
    group.add(cyl);
  });

  return group;
}

export const MolecularBonding3D: React.FC<MolecularBonding3DProps> = ({
  open,
  onClose,
  primaryFormula,
  relatedItems,
}) => {
  const candidates = useMemo(() => {
    const list = [primaryFormula, ...relatedItems]
      .map((s) => s.trim())
      .filter((s) => s && s !== 'Empty');
    return Array.from(new Set(list));
  }, [primaryFormula, relatedItems]);

  const [selectedFormula, setSelectedFormula] = useState<string>(candidates[0] || 'H2O');
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    if (candidates.length > 0 && !candidates.includes(selectedFormula)) {
      setSelectedFormula(candidates[0]);
    } else if (primaryFormula && primaryFormula !== 'Empty') {
      setSelectedFormula(primaryFormula);
    }
  }, [primaryFormula, candidates]);

  const structure: MolecularStructure3D = useMemo(
    () => getMolecularStructure(selectedFormula || 'H2O'),
    [selectedFormula],
  );

  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);

    const w = container.clientWidth || 560;
    const h = container.clientHeight || 380;
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(0, 1.4, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.65));
    const key = new THREE.DirectionalLight(0xfffbeb, 1.35);
    key.position.set(5, 7, 6);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rim.position.set(-5, -3, -5);
    scene.add(rim);

    const molGroup = new THREE.Group();
    scene.add(molGroup);

    const atomMap = new Map<string, THREE.Vector3>();
    structure.atoms.forEach((a) => {
      const vis = getAtomVisual(a.element);
      const pos = new THREE.Vector3(a.position[0], a.position[1], a.position[2]);
      atomMap.set(a.id, pos);

      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(vis.radius, 32, 32),
        new THREE.MeshPhysicalMaterial({
          color: vis.color,
          roughness: 0.18,
          metalness: 0.15,
          clearcoat: 0.85,
          clearcoatRoughness: 0.1,
        }),
      );
      sphere.position.copy(pos);
      molGroup.add(sphere);

      const label = createAtomLabelSprite(a.element, a.formalCharge);
      label.position.set(pos.x, pos.y + vis.radius + 0.36, pos.z);
      molGroup.add(label);
    });

    structure.bonds.forEach((b) => {
      const p1 = atomMap.get(b.from);
      const p2 = atomMap.get(b.to);
      if (p1 && p2) {
        molGroup.add(createBondMeshes(p1, p2, b.order, b.bondType));
      }
    });

    // Add subtle orbital valence ring if monatomic
    if (structure.atoms.length === 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.025, 12, 48),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 }),
      );
      ring.rotation.x = Math.PI / 3;
      molGroup.add(ring);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.minDistance = 2.5;
    controls.maxDistance = 12;

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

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
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      if (autoRotateRef.current) {
        molGroup.rotation.y += dt * 0.65;
      }
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 560;
      const nh = container.clientHeight || 380;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [open, structure]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b101b] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Atom className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                3D Molecular Bonding & Atomic Structure
              </h2>
              <p className="text-xs text-slate-400">
                Inspect covalent, polar, ionic, and metallic bondings for elements and synthesized compounds
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 p-2 text-slate-300 transition-colors hover:border-cyan-400 hover:text-cyan-300"
            aria-label="Close 3D Molecular Bonding Viewer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selector strip for Created Compound + Constituent Elements/Reagents */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/80 bg-slate-900/60 px-5 py-2.5">
          <span className="text-xs font-medium text-slate-400">Inspect Structure:</span>
          {candidates.map((item, idx) => (
            <button
              key={item}
              type="button"
              onClick={() => setSelectedFormula(item)}
              className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-mono transition-colors ${
                selectedFormula === item
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/60'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {idx === 0 ? `Product: ${item}` : item}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`ml-auto flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs transition-colors ${
              autoRotate
                ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                : 'border-slate-700 bg-slate-800 text-slate-400'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>{autoRotate ? 'Auto-Orbit On' : 'Auto-Orbit Off'}</span>
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
          <div className="relative min-h-[340px] bg-[#090d16] md:col-span-7">
            <div ref={canvasMountRef} className="h-full min-h-[340px] w-full" />
            <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-slate-800 bg-[#0b101b]/90 px-2.5 py-1 text-[11px] text-slate-400">
              Drag to orbit · Scroll to zoom · Solid cylinder = covalent · Dotted blue = ionic
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-800 p-5 md:col-span-5 md:border-t-0 md:border-l">
            <div>
              <div className="font-mono text-xl font-bold text-cyan-300">{structure.formula}</div>
              <div className="text-sm font-medium text-slate-100">{structure.name}</div>
            </div>

            <div className="space-y-2 border-y border-slate-800 py-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Bonding Type</span>
                <span className="text-right font-medium text-slate-200">{structure.bondTypeSummary}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">3D Geometry</span>
                <span className="text-right font-medium text-slate-200">{structure.geometry}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Bond Angle</span>
                <span className="font-mono text-slate-200">{structure.bondAngle}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Hybridization</span>
                <span className="font-mono text-slate-200">{structure.hybridization}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Polarity</span>
                <span className="text-slate-200">{structure.polarity}</span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">{structure.description}</p>

            <div className="mt-auto rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-[11px] text-slate-300">
              <div className="mb-1 font-semibold text-slate-200">Bonding Legend</div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span>1 Cylinder: Single (σ)</span>
                <span>2 Cylinders: Double (σ+π)</span>
                <span>3 Cylinders: Triple (σ+2π)</span>
                <span>Dotted Spheres: Ionic Lattice</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
