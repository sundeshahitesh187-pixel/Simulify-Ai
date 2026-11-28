import * as THREE from 'three';
import { addLabBenchFloor, createGlowTexture } from '../threeLabHelpers.js';

export function buildOhmsLawScene(scene, camera) {
  camera.position.set(0, 3.8, 6.4);
  addLabBenchFloor(scene, -1.25);

  const root = new THREE.Group();
  scene.add(root);

  // Dark phenolic breadboard lab bench platform
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.22, 4.4),
    new THREE.MeshStandardMaterial({ color: '#141C29', roughness: 0.6, metalness: 0.25 })
  );
  bench.position.set(0, -1.14, 0);
  bench.receiveShadow = true;
  bench.castShadow = true;
  root.add(bench);

  // 3D DC Bench Power Supply Unit (back-left)
  const psuGroup = new THREE.Group();
  psuGroup.position.set(-2.0, -0.45, -1.05);
  const psuChassis = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 1.15, 1.15),
    new THREE.MeshStandardMaterial({ color: '#273449', metalness: 0.55, roughness: 0.42 })
  );
  psuChassis.castShadow = true;
  psuGroup.add(psuChassis);
  const ledScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.36),
    new THREE.MeshBasicMaterial({ color: '#06B6D4' })
  );
  ledScreen.position.set(-0.22, 0.22, 0.585);
  psuGroup.add(ledScreen);
  const postRed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.3 })
  );
  postRed.rotation.x = Math.PI / 2;
  postRed.position.set(0.45, -0.25, 0.6);
  psuGroup.add(postRed);
  const postBlk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.4 })
  );
  postBlk.rotation.x = Math.PI / 2;
  postBlk.position.set(-0.45, -0.25, 0.6);
  psuGroup.add(postBlk);
  root.add(psuGroup);

  // 3D Ceramic Axial Resistor with 4 color bands & dynamic I²R thermal glow
  const resGroup = new THREE.Group();
  resGroup.position.set(0.25, -0.68, 1.25);
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: '#D6C4A4',
    roughness: 0.45,
    metalness: 0.1,
    emissive: new THREE.Color('#FF4500'),
    emissiveIntensity: 0,
  });
  const resBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.35, 28), ceramicMat);
  resBody.rotation.z = Math.PI / 2;
  resBody.castShadow = true;
  resGroup.add(resBody);

  ['#EF4444', '#A855F7', '#06B6D4', '#EAB308'].forEach((col, i) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.268, 0.268, 0.09, 24),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
    );
    band.rotation.z = Math.PI / 2;
    band.position.x = -0.36 + i * 0.22;
    resGroup.add(band);
  });
  root.add(resGroup);

  // 3D Analog Bench Ammeter (right) & Voltmeter (center) with moving needles
  function makeGauge(x, z, accentColor) {
    const g = new THREE.Group();
    g.position.set(x, -0.58, z);
    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.9, 0.72),
      new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.6, roughness: 0.4 })
    );
    housing.castShadow = true;
    g.add(housing);
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 32),
      new THREE.MeshBasicMaterial({ color: '#090D15' })
    );
    face.position.set(0, 0.04, 0.37);
    g.add(face);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.34, 0.37, 32),
      new THREE.MeshBasicMaterial({ color: accentColor })
    );
    ring.position.set(0, 0.04, 0.375);
    g.add(ring);

    const needlePivot = new THREE.Group();
    needlePivot.position.set(0, -0.14, 0.38);
    const needle = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.34, 0.02),
      new THREE.MeshBasicMaterial({ color: '#FBBF24' })
    );
    needle.position.y = 0.16;
    needlePivot.add(needle);
    g.add(needlePivot);

    root.add(g);
    return needlePivot;
  }

  const ammeterNeedle = makeGauge(2.25, 0.1, '#34D399');
  const voltmeterNeedle = makeGauge(0.25, -1.05, '#A78BFA');

  // Transparent Glass/Acrylic Conductor Loop Tubes
  const loopPts = [
    new THREE.Vector3(-2.3, -0.68, -0.4),
    new THREE.Vector3(-2.3, -0.68, 1.25),
    new THREE.Vector3(2.25, -0.68, 1.25),
    new THREE.Vector3(2.25, -0.68, -0.4),
    new THREE.Vector3(-2.3, -0.68, -0.4),
  ];
  const loopCurve = new THREE.CatmullRomCurve3(loopPts, false, 'catmullrom', 0.08);
  const tubeGeo = new THREE.TubeGeometry(loopCurve, 80, 0.09, 14, false);
  const tubeMat = new THREE.MeshPhysicalMaterial({
    color: '#94A3B8',
    transparent: true,
    opacity: 0.25,
    roughness: 0.08,
    transmission: 0.75,
    depthWrite: false,
  });
  root.add(new THREE.Mesh(tubeGeo, tubeMat));

  // Animated 3D Electron Spheres inside transparent conductor tubes
  const electronCount = 26;
  const electronGroup = new THREE.Group();
  const eMat = new THREE.MeshBasicMaterial({ color: '#34D399' });
  const eGeo = new THREE.SphereGeometry(0.055, 12, 12);
  for (let i = 0; i < electronCount; i++) {
    electronGroup.add(new THREE.Mesh(eGeo, eMat));
  }
  root.add(electronGroup);

  const glowTex = createGlowTexture('#F97316');
  const thermalHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#FF5500',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  thermalHalo.position.set(0.25, -0.68, 1.25);
  thermalHalo.scale.set(2.2, 1.5, 1);
  root.add(thermalHalo);

  let electronOffset = 0;
  let smoothI = 0.3;
  let smoothV = 12;

  return {
    update(st, dt) {
      smoothI += (st.I - smoothI) * 0.16;
      smoothV += (st.V - smoothV) * 0.16;

      // Orange-red thermal glow proportional to P = I²R
      const heat = Math.min(1, st.P / 24);
      ceramicMat.emissiveIntensity = heat * 2.1;
      thermalHalo.material.opacity = heat * 0.55;

      // Analog gauge needle rotation (-0.95 rad .. +0.95 rad)
      const iFrac = Math.min(1, smoothI / 2.5);
      ammeterNeedle.rotation.z = 0.95 - iFrac * 1.9;
      const vFrac = Math.min(1, smoothV / 24);
      voltmeterNeedle.rotation.z = 0.95 - vFrac * 1.9;

      // Electron speed & color
      electronOffset = (electronOffset + dt * (st.I * 0.35)) % 1;
      eMat.color.set(st.P > 15 ? '#FBBF24' : '#34D399');
      electronGroup.children.forEach((m, idx) => {
        const u = (electronOffset + idx / electronCount) % 1;
        m.position.copy(loopCurve.getPointAt(u));
        m.visible = st.I > 0.005;
      });
    },
    resetCamera(controls) {
      camera.position.set(0, 3.8, 6.4);
      controls.target.set(0, -0.4, 0.1);
      controls.update();
    },
    getAnnotations(st) {
      const electronAnchor = electronGroup.children[0]?.position || new THREE.Vector3(-2.3, -0.68, 0.4);
      return [
        {
          id: 'psu',
          name: `DC Power Supply (${(st?.V ?? 12).toFixed(1)} V)`,
          detail: 'Regulated DC source supplying EMF across terminals',
          anchor: [-2.0, 0.12, -1.05],
          color: '#06B6D4',
          dx: -85,
          dy: -40,
        },
        {
          id: 'voltmeter',
          name: 'Voltmeter (V)',
          detail: 'Connected in parallel to measure potential difference',
          anchor: [0.25, -0.1, -1.05],
          color: '#A78BFA',
          dx: -24,
          dy: -42,
        },
        {
          id: 'ammeter',
          name: `Ammeter (${(st?.I ?? 0.3).toFixed(2)} A)`,
          detail: 'Connected in series to measure circuit current I = V/R',
          anchor: [2.25, -0.1, 0.1],
          color: '#34D399',
          dx: 16,
          dy: -38,
        },
        {
          id: 'resistor',
          name: `Resistor (${Math.round(st?.R ?? 40)} Ω · Color Bands)`,
          detail: 'Ceramic axial resistor dissipating heat P = I²R',
          anchor: [0.25, -0.42, 1.25],
          color: '#F59E0B',
          dx: -36,
          dy: 32,
        },
        {
          id: 'electrons',
          name: 'Electron Flow',
          detail: 'Drift velocity scales proportionally with voltage V',
          anchor: [electronAnchor.x, electronAnchor.y, electronAnchor.z],
          color: '#34D399',
          dx: -92,
          dy: 22,
        },
        {
          id: 'loop',
          name: 'Insulated Conductor Loop',
          detail: 'Low-resistance closed current path around test bench',
          anchor: [1.65, -0.68, 1.25],
          color: '#94A3B8',
          dx: 22,
          dy: 28,
        },
      ];
    },
  };
}
