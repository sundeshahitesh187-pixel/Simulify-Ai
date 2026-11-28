import * as THREE from 'three';
import { addLabBenchFloor, createGlowTexture } from '../threeLabHelpers.js';

export function buildSimplePendulumScene(scene, camera) {
  camera.position.set(0.4, 1.9, 6.2);
  addLabBenchFloor(scene, -1.7);

  const root = new THREE.Group();
  scene.add(root);

  const steelMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.9, roughness: 0.24 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.65, roughness: 0.55 });
  const clampMat = new THREE.MeshStandardMaterial({ color: '#0284C7', metalness: 0.55, roughness: 0.3 });

  // Heavy calibrated base plate receiving live bob shadow
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 2.2), ironMat);
  basePlate.position.set(0, -1.62, 0);
  basePlate.receiveShadow = true;
  basePlate.castShadow = true;
  root.add(basePlate);

  // Protractor angular calibration arcs painted onto base plate
  const arcGeo = new THREE.RingGeometry(0.95, 1.0, 48, 1, Math.PI * 0.15, Math.PI * 0.7);
  const arcMat = new THREE.MeshBasicMaterial({ color: '#38BDF8', side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
  const baseArc = new THREE.Mesh(arcGeo, arcMat);
  baseArc.rotation.x = -Math.PI / 2;
  baseArc.rotation.z = Math.PI;
  baseArc.position.set(0.35, -1.545, 0);
  root.add(baseArc);

  // Vertical brushed-steel retort rod & bosshead clamp
  const standX = -1.35;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.85, 20), steelMat);
  rod.position.set(standX, 0.3, -0.15);
  rod.castShadow = true;
  root.add(rod);

  const pivotY = 1.95;
  const pivotX = 0.35;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, pivotX - standX + 0.15, 16), steelMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set((standX + pivotX) / 2, pivotY, -0.08);
  arm.castShadow = true;
  root.add(arm);

  const bosshead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.26), clampMat);
  bosshead.position.set(standX, pivotY, -0.12);
  bosshead.castShadow = true;
  root.add(bosshead);

  const pivotNut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16), steelMat);
  pivotNut.rotation.x = Math.PI / 2;
  pivotNut.position.set(pivotX, pivotY, 0);
  root.add(pivotNut);

  // Upper protractor scale ring at pivot
  const pivArc = new THREE.Mesh(
    new THREE.RingGeometry(0.48, 0.52, 40, 1, -Math.PI * 0.75, Math.PI * 0.5),
    new THREE.MeshBasicMaterial({ color: '#94A3B8', side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
  );
  pivArc.position.set(pivotX, pivotY, -0.02);
  root.add(pivArc);

  // Braided taut cable + Reflective Brass Spherical Bob
  const pivotGroup = new THREE.Group();
  pivotGroup.position.set(pivotX, pivotY, 0);
  root.add(pivotGroup);

  const wireGeo = new THREE.CylinderGeometry(0.016, 0.016, 1, 12);
  const wireMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.85, roughness: 0.25 });
  const wire = new THREE.Mesh(wireGeo, wireMat);
  wire.castShadow = true;
  pivotGroup.add(wire);

  const brassMat = new THREE.MeshStandardMaterial({
    color: '#F59E0B',
    metalness: 0.94,
    roughness: 0.15,
  });
  const bob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 32), brassMat);
  bob.castShadow = true;
  pivotGroup.add(bob);

  // Glowing 3D motion trail
  const maxTrail = 42;
  const trailPos = new Float32Array(maxTrail * 3);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  const trailMat = new THREE.LineBasicMaterial({
    color: '#22D3EE',
    transparent: true,
    opacity: 0.75,
  });
  const trailLine = new THREE.Line(trailGeo, trailMat);
  root.add(trailLine);

  const glowTex = createGlowTexture('#38BDF8');
  const bobHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#38BDF8',
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  bobHalo.scale.set(0.95, 0.95, 1);
  root.add(bobHalo);

  const trailHistory = [];
  const bobPosCache = new THREE.Vector3(pivotX, 0.2, 0);
  const strMidCache = new THREE.Vector3(pivotX, 1.1, 0);

  return {
    update(p) {
      // Scale L (0.25..3.0m) -> 1.1..3.15 world units cleanly above base plate
      const visualLen = 1.05 + ((p.L - 0.25) / 2.75) * 2.05;
      wire.scale.set(1, visualLen, 1);
      wire.position.set(0, -visualLen / 2, 0);
      bob.position.set(0, -visualLen, 0);
      pivotGroup.rotation.z = p.theta;

      const worldBob = new THREE.Vector3();
      bob.getWorldPosition(worldBob);
      bobPosCache.copy(worldBob);
      strMidCache.set((pivotX + worldBob.x) * 0.5, (pivotY + worldBob.y) * 0.5, 0);
      bobHalo.position.copy(worldBob);

      if (!p.paused) {
        trailHistory.push(worldBob.clone());
        if (trailHistory.length > maxTrail) trailHistory.shift();
      }
      if (trailHistory.length > 1) {
        const attr = trailGeo.getAttribute('position');
        for (let i = 0; i < maxTrail; i++) {
          const pt = trailHistory[Math.min(i, trailHistory.length - 1)];
          attr.setXYZ(i, pt.x, pt.y, pt.z);
        }
        attr.needsUpdate = true;
      }
    },
    resetTrail() {
      trailHistory.length = 0;
    },
    resetCamera(controls) {
      camera.position.set(0.4, 1.9, 6.2);
      controls.target.set(0.1, 0.3, 0);
      controls.update();
    },
    getAnnotations(p) {
      return [
        {
          id: 'stand',
          name: 'Retort Stand',
          detail: 'Heavy steel vertical support post & calibrated base',
          anchor: [standX, -0.1, -0.15],
          color: '#CBD5E1',
          dx: -96,
          dy: 0,
        },
        {
          id: 'clamp',
          name: 'Bosshead Clamp',
          detail: 'Locks horizontal suspension arm rigidly to stand',
          anchor: [standX, pivotY, -0.12],
          color: '#38BDF8',
          dx: -98,
          dy: -34,
        },
        {
          id: 'pivot',
          name: 'Pivot',
          detail: 'Low-friction suspension fulcrum bearing',
          anchor: [pivotX, pivotY + 0.08, 0],
          color: '#22D3EE',
          dx: -18,
          dy: -38,
        },
        {
          id: 'protractor',
          name: 'Protractor Scale',
          detail: `Measures angular displacement θ(t), max ±${p?.ampDeg ?? 22}°`,
          anchor: [pivotX + 0.44, pivotY - 0.34, 0],
          color: '#94A3B8',
          dx: 24,
          dy: -24,
        },
        {
          id: 'string',
          name: `String / Rod (L = ${(p?.L ?? 1.2).toFixed(2)} m)`,
          detail: 'Inextensible taut suspension cable setting period T = 2π√(L/g)',
          anchor: [strMidCache.x, strMidCache.y, 0],
          color: '#E2E8F0',
          dx: 24,
          dy: -16,
        },
        {
          id: 'bob',
          name: 'Brass Bob',
          detail: 'Spherical pendulum mass executing SHM',
          anchor: [bobPosCache.x, bobPosCache.y, bobPosCache.z],
          color: '#F59E0B',
          dx: 24,
          dy: 12,
        },
        {
          id: 'trail',
          name: 'Trajectory Arc',
          detail: 'Circular SHM path swept across equilibrium',
          anchor: [pivotX + 0.9, bobPosCache.y - 0.22, 0],
          color: '#22D3EE',
          dx: 16,
          dy: 28,
        },
      ];
    },
  };
}
