import * as THREE from 'three';
import { addLabBenchFloor } from '../threeLabHelpers.js';

export function buildPhotosynthesis3DScene(scene, camera) {
  camera.position.set(0.3, 3.0, 6.4);
  addLabBenchFloor(scene, -1.55);

  const root = new THREE.Group();
  scene.add(root);

  // Delicate translucent Leaf Lamina cross-section stage (Cuticle, Epidermis, Palisade & Stomata)
  const laminaStage = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 0.14, 3.6),
    new THREE.MeshPhysicalMaterial({ color: '#064E3B', transparent: true, opacity: 0.42, roughness: 0.35 })
  );
  laminaStage.position.set(0, -1.45, 0);
  laminaStage.receiveShadow = true;
  root.add(laminaStage);

  const cuticleRim = new THREE.Mesh(
    new THREE.BoxGeometry(6.64, 0.05, 3.64),
    new THREE.MeshPhysicalMaterial({ color: '#A7F3D0', transparent: true, opacity: 0.24, roughness: 0.1 })
  );
  cuticleRim.position.set(0, -1.35, 0);
  root.add(cuticleRim);

  // Stomata guard-cell pore ring on front-left of lamina
  const stomataRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.075, 12, 28),
    new THREE.MeshStandardMaterial({ color: '#34D399', roughness: 0.35 })
  );
  stomataRing.rotation.x = Math.PI / 2;
  stomataRing.position.set(-2.35, -1.32, 1.15);
  root.add(stomataRing);

  // Palisade Mesophyll vertical cell pillars behind chloroplast
  for (let i = 0; i < 4; i++) {
    const palCell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 1.25, 18),
      new THREE.MeshPhysicalMaterial({ color: '#10B981', transparent: true, opacity: 0.16, roughness: 0.2 })
    );
    palCell.position.set(-2.65 + i * 0.62, -0.75, -1.35);
    root.add(palCell);
  }

  const envMat = new THREE.MeshPhysicalMaterial({
    color: '#10B981',
    transparent: true,
    opacity: 0.2,
    roughness: 0.12,
    transmission: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const chloroplast = new THREE.Mesh(new THREE.SphereGeometry(2.2, 40, 28), envMat);
  chloroplast.scale.set(1.35, 0.78, 0.92);
  root.add(chloroplast);

  const thylakoidMat = new THREE.MeshStandardMaterial({
    color: '#059669',
    roughness: 0.35,
    metalness: 0.1,
    emissive: new THREE.Color('#10B981'),
    emissiveIntensity: 0.35,
  });
  [-1.35, -0.55].forEach((gx) => {
    for (let d = 0; d < 5; d++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.11, 28), thylakoidMat);
      disc.position.set(gx, -0.55 + d * 0.16, 0.12);
      disc.castShadow = true;
      root.add(disc);
    }
  });

  const sunBeamMat = new THREE.MeshBasicMaterial({
    color: '#FACC15',
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  [-1.6, -1.0, -0.4].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.2, 20, 1, true), sunBeamMat);
    beam.position.set(bx - 0.3, 1.2, 0.1);
    beam.rotation.z = -0.25;
    root.add(beam);
  });

  const calvinTorus = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.06, 16, 48),
    new THREE.MeshStandardMaterial({
      color: '#22D3EE',
      emissive: new THREE.Color('#06B6D4'),
      emissiveIntensity: 0.6,
      roughness: 0.25,
    })
  );
  calvinTorus.position.set(1.15, 0, 0);
  root.add(calvinTorus);

  const carrierGroup = new THREE.Group();
  carrierGroup.position.set(1.15, 0, 0);
  const carrierMat = new THREE.MeshBasicMaterial({ color: '#67E8F9' });
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), carrierMat);
    const a = (i / 4) * Math.PI * 2;
    s.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0);
    carrierGroup.add(s);
  }
  root.add(carrierGroup);

  const o2Mat = new THREE.MeshPhysicalMaterial({
    color: '#38BDF8',
    transparent: true,
    opacity: 0.72,
    roughness: 0.05,
  });
  const o2Bubbles = [];
  for (let i = 0; i < 16; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.08 + (i % 3) * 0.02, 14, 14), o2Mat);
    b.position.set(-1.3 + Math.random() * 2.2, -0.4 + Math.random() * 2.2, (Math.random() - 0.5) * 0.8);
    root.add(b);
    o2Bubbles.push(b);
  }

  return {
    update(b, dt) {
      const rateNorm = Math.min(1, b.rate / 36);
      thylakoidMat.emissiveIntensity = 0.1 + b.lightFac * 0.85;
      sunBeamMat.opacity = (b.L / 100) * 0.26;
      envMat.color.set(b.T >= 38 ? '#F59E0B' : '#10B981');

      carrierGroup.rotation.z += dt * (0.4 + rateNorm * 2.8);
      calvinTorus.rotation.y = Math.sin(performance.now() / 1200) * 0.25;

      const activeN = Math.round(rateNorm * o2Bubbles.length);
      o2Bubbles.forEach((bub, idx) => {
        bub.visible = idx < activeN;
        if (bub.visible) {
          bub.position.y += dt * (0.45 + rateNorm * 1.4);
          if (bub.position.y > 2.2) bub.position.y = -0.35;
        }
      });
    },
    resetCamera(controls) {
      camera.position.set(0.3, 3.0, 6.4);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    getAnnotations(b) {
      return [
        {
          id: 'sunlight',
          name: `Sunlight Rays (${b?.L ?? 70}%)`,
          detail: 'Photons excite chlorophyll electrons in PS-II & PS-I',
          anchor: [-1.25, 1.55, 0.1],
          color: '#FACC15',
          dx: -84,
          dy: -24,
        },
        {
          id: 'chloroplast',
          name: 'Chloroplast Envelope',
          detail: 'Double-membrane plastid hosting light & dark reactions',
          anchor: [-2.3, 0.6, 0],
          color: '#10B981',
          dx: -96,
          dy: -16,
        },
        {
          id: 'thylakoid',
          name: 'Thylakoid / Grana',
          detail: 'Stacked chlorophyll discs producing ATP, NADPH & O₂',
          anchor: [-0.95, 0.12, 0.12],
          color: '#34D399',
          dx: -54,
          dy: -48,
        },
        {
          id: 'stroma',
          name: 'Stroma & Calvin Cycle',
          detail: `Fluid matrix fixing ${b?.C ?? 420} ppm CO₂ into Glucose`,
          anchor: [1.15, 0.68, 0],
          color: '#22D3EE',
          dx: 16,
          dy: -38,
        },
        {
          id: 'o2-out',
          name: 'O₂ / Glucose Output',
          detail: `Photolysis gas release + sugar yield (${(b?.rate ?? 12).toFixed(1)} u)`,
          anchor: [0.25, 1.35, 0.1],
          color: '#38BDF8',
          dx: 22,
          dy: -24,
        },
        {
          id: 'stomata',
          name: 'Stomata & CO₂ / H₂O Intake',
          detail: 'Guard-cell pore regulating CO₂ entry into mesophyll',
          anchor: [-2.35, -1.32, 1.15],
          color: '#6EE7B7',
          dx: -88,
          dy: 20,
        },
        {
          id: 'lamina',
          name: 'Cuticle, Epidermis & Palisade',
          detail: 'Leaf lamina tissue layers shielding photosynthetic cells',
          anchor: [2.25, -1.35, 1.1],
          color: '#A7F3D0',
          dx: 12,
          dy: 20,
        },
      ];
    },
  };
}
