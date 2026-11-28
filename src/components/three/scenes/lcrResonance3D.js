import * as THREE from 'three';
import { addLabBenchFloor, createGlowTexture } from '../threeLabHelpers.js';

export function buildLcrResonanceScene(scene, camera) {
  camera.position.set(0.1, 3.6, 6.7);
  addLabBenchFloor(scene, -1.35);

  const root = new THREE.Group();
  scene.add(root);

  // Bench deck
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 0.22, 4.4),
    new THREE.MeshStandardMaterial({ color: '#141C29', roughness: 0.62, metalness: 0.25 })
  );
  deck.position.set(0, -1.24, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  root.add(deck);

  // 1) 3D Ceramic Resistor R (front-left)
  const rGroup = new THREE.Group();
  rGroup.position.set(-2.1, -0.75, 1.25);
  const rBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 1.1, 24),
    new THREE.MeshStandardMaterial({ color: '#D6C4A4', roughness: 0.45 })
  );
  rBody.rotation.z = Math.PI / 2;
  rBody.castShadow = true;
  rGroup.add(rBody);
  ['#EF4444', '#A855F7', '#F59E0B', '#EAB308'].forEach((col, idx) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.228, 0.228, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
    );
    band.rotation.z = Math.PI / 2;
    band.position.x = -0.32 + idx * 0.2;
    rGroup.add(band);
  });
  root.add(rGroup);

  // 2) 3D Copper Solenoid Inductor Coil L (front-center) with Magnetic Field Rings
  const lGroup = new THREE.Group();
  lGroup.position.set(0, -0.75, 1.25);
  const ferrite = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 1.5, 24),
    new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.35 })
  );
  ferrite.rotation.z = Math.PI / 2;
  ferrite.castShadow = true;
  lGroup.add(ferrite);

  const helixPts = [];
  const turns = 7;
  for (let i = 0; i <= 140; i++) {
    const u = i / 140;
    const ang = u * turns * Math.PI * 2;
    helixPts.push(new THREE.Vector3(-0.68 + u * 1.36, Math.sin(ang) * 0.27, Math.cos(ang) * 0.27));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const coilMesh = new THREE.Mesh(
    new THREE.TubeGeometry(helixCurve, 140, 0.042, 10, false),
    new THREE.MeshStandardMaterial({ color: '#EA580C', metalness: 0.92, roughness: 0.2 })
  );
  coilMesh.castShadow = true;
  lGroup.add(coilMesh);

  // Pulsing 3D Magnetic Field Torus Rings around solenoid
  const magRings = [];
  [-0.4, 0, 0.4].forEach((mx) => {
    const mMat = new THREE.MeshBasicMaterial({
      color: '#38BDF8',
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.018, 10, 36), mMat);
    mRing.rotation.y = Math.PI / 2;
    mRing.position.x = mx;
    lGroup.add(mRing);
    magRings.push(mRing);
  });
  root.add(lGroup);

  // 3) 3D Parallel-Plate Dielectric Capacitor C (front-right)
  const cGroup = new THREE.Group();
  cGroup.position.set(2.15, -0.75, 1.25);
  const plateMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.9, roughness: 0.2 });
  const plateL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.76), plateMat);
  plateL.position.x = -0.22;
  plateL.castShadow = true;
  const plateR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.76), plateMat);
  plateR.position.x = 0.22;
  plateR.castShadow = true;
  cGroup.add(plateL, plateR);

  const dielectric = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.68, 0.68),
    new THREE.MeshPhysicalMaterial({
      color: '#8B5CF6',
      transparent: true,
      opacity: 0.32,
      roughness: 0.1,
      transmission: 0.6,
      depthWrite: false,
    })
  );
  cGroup.add(dielectric);

  // Electric field lines between capacitor plates
  const eFieldMat = new THREE.MeshBasicMaterial({
    color: '#C4B5FD',
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
  });
  const eFieldBars = [];
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), eFieldMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, row * 0.2, col * 0.2);
      cGroup.add(bar);
      eFieldBars.push(bar);
    }
  }
  root.add(cGroup);

  // 4) AC Function Generator Unit (rear-center)
  const acGroup = new THREE.Group();
  acGroup.position.set(0, -0.62, -1.15);
  const acChassis = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.0, 1.0),
    new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.6, roughness: 0.4 })
  );
  acChassis.castShadow = true;
  acGroup.add(acChassis);
  const acGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.4),
    new THREE.MeshBasicMaterial({ color: '#06B6D4' })
  );
  acGlow.position.set(0, 0.15, 0.51);
  acGroup.add(acGlow);
  root.add(acGroup);

  // Transparent glass conductor loop + glowing charge particles
  const loopPts = [
    new THREE.Vector3(-2.95, -0.75, -1.15),
    new THREE.Vector3(-2.95, -0.75, 1.25),
    new THREE.Vector3(2.95, -0.75, 1.25),
    new THREE.Vector3(2.95, -0.75, -1.15),
    new THREE.Vector3(-2.95, -0.75, -1.15),
  ];
  const loopCurve = new THREE.CatmullRomCurve3(loopPts, false, 'catmullrom', 0.08);
  root.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(loopCurve, 90, 0.085, 12, false),
      new THREE.MeshPhysicalMaterial({
        color: '#94A3B8',
        transparent: true,
        opacity: 0.22,
        roughness: 0.08,
        transmission: 0.72,
        depthWrite: false,
      })
    )
  );

  const chargeCount = 28;
  const chargeGroup = new THREE.Group();
  const chargeMat = new THREE.MeshBasicMaterial({ color: '#22D3EE' });
  const chargeGeo = new THREE.SphereGeometry(0.055, 12, 12);
  for (let i = 0; i < chargeCount; i++) {
    chargeGroup.add(new THREE.Mesh(chargeGeo, chargeMat));
  }
  root.add(chargeGroup);

  const glowTex = createGlowTexture('#10B981');
  const resonanceHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#10B981',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  resonanceHalo.position.set(0, -0.6, 1.25);
  resonanceHalo.scale.set(5.5, 2.2, 1);
  root.add(resonanceHalo);

  let chargePhase = 0;

  return {
    update(p, dt, elapsed) {
      const iNorm = Math.min(1, p.I / Math.max(80, (10 / p.R) * 1000));
      const activeCol = p.isResonant ? '#10B981' : '#22D3EE';
      chargeMat.color.set(activeCol);
      acGlow.material.color.set(activeCol);
      resonanceHalo.material.opacity = p.isResonant ? 0.35 + 0.1 * Math.sin(elapsed * 6) : 0;

      // Magnetic rings pulse with current
      magRings.forEach((ring, idx) => {
        const s = 0.85 + iNorm * 0.45 + 0.08 * Math.sin(elapsed * 8 + idx);
        ring.scale.set(s, s, 1);
        ring.material.color.set(p.isResonant ? '#34D399' : '#38BDF8');
        ring.material.opacity = 0.18 + iNorm * 0.55;
      });

      // Capacitor electric field oscillates smoothly
      eFieldMat.opacity = 0.25 + 0.55 * Math.abs(Math.sin(elapsed * (2 + p.f / 300)));

      // Charge particles drift faster as I increases
      chargePhase = (chargePhase + dt * (0.08 + iNorm * 0.55)) % 1;
      chargeGroup.children.forEach((m, idx) => {
        const u = (chargePhase + idx / chargeCount) % 1;
        m.position.copy(loopCurve.getPointAt(u));
      });
    },
    resetCamera(controls) {
      camera.position.set(0.1, 3.6, 6.7);
      controls.target.set(0, -0.5, 0.2);
      controls.update();
    },
    getAnnotations(p) {
      const chargeAnchor = chargeGroup.children[0]?.position || new THREE.Vector3(-2.95, -0.75, 0);
      return [
        {
          id: 'ac-gen',
          name: `AC Signal Generator (${p?.f ?? 450} Hz)`,
          detail: 'Variable-frequency 10 V RMS sinusoidal AC source',
          anchor: [0, -0.12, -1.15],
          color: '#06B6D4',
          dx: -55,
          dy: -42,
        },
        {
          id: 'resistor',
          name: `Resistor R (${p?.R ?? 50} Ω · Color Bands)`,
          detail: 'Ohmic element setting minimum impedance at resonance',
          anchor: [-2.1, -0.5, 1.25],
          color: '#F59E0B',
          dx: -84,
          dy: 30,
        },
        {
          id: 'inductor',
          name: `Inductor Coil L (${p?.L ?? 50} mH)`,
          detail: 'Copper solenoid opposing current change (+90° phase lead)',
          anchor: [0, -0.42, 1.25],
          color: '#EA580C',
          dx: -24,
          dy: 32,
        },
        {
          id: 'mag-field',
          name: 'Magnetic Field Lines',
          detail: 'Alternating magnetic flux rings Φ = L·I around coil',
          anchor: [0.4, -0.18, 1.25],
          color: '#38BDF8',
          dx: 16,
          dy: -38,
        },
        {
          id: 'capacitor',
          name: `Capacitor Plates C (${(p?.C ?? 0.9).toFixed(2)} μF)`,
          detail: 'Parallel metallic plates with dielectric (-90° phase lag)',
          anchor: [2.15, -0.35, 1.25],
          color: '#CBD5E1',
          dx: 14,
          dy: 28,
        },
        {
          id: 'efield',
          name: 'Electric Field Lines',
          detail: 'Oscillating electrostatic field E stored between plates',
          anchor: [2.15, -0.75, 1.45],
          color: '#C4B5FD',
          dx: 24,
          dy: -24,
        },
        {
          id: 'flow',
          name: 'AC Charge Flow',
          detail: `Oscillating current amplitude I = ${(p?.I ?? 50).toFixed(0)} mA`,
          anchor: [chargeAnchor.x, chargeAnchor.y, chargeAnchor.z],
          color: p?.isResonant ? '#10B981' : '#22D3EE',
          dx: -88,
          dy: -24,
        },
      ];
    },
  };
}
