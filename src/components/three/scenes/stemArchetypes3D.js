import * as THREE from 'three';
import { addLabBenchFloor, createGlowTexture } from '../threeLabHelpers.js';
import {
  buildElectromagnetism3D,
  buildMechanicsKinematics3D,
  buildOpticsRay3D,
  buildThermodynamicsFluid3D,
  buildWaveOscillation3D,
} from './physicsArchetypes3D.js';

export function buildChemistryMolecular3D(scene, camera, variant) {
  camera.position.set(0.2, 2.6, 6.2);
  addLabBenchFloor(scene, -1.55);
  const root = new THREE.Group();
  scene.add(root);

  if (variant === 'titration') {
    const flask = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 2.1, 32, 1, true),
      new THREE.MeshPhysicalMaterial({ color: '#CBD5E1', transparent: true, opacity: 0.25, transmission: 0.78, side: THREE.DoubleSide, depthWrite: false })
    );
    flask.position.y = -0.45;
    root.add(flask);

    const liquidMat = new THREE.MeshPhysicalMaterial({ color: '#10B981', transparent: true, opacity: 0.72, roughness: 0.1 });
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.02, 0.9, 28), liquidMat);
    liquid.position.y = -1.0;
    root.add(liquid);

    const burette = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.08, 1.6, 20),
      new THREE.MeshPhysicalMaterial({ color: '#BAE6FD', transparent: true, opacity: 0.38 })
    );
    burette.position.y = 1.45;
    root.add(burette);

    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: '#38BDF8' }));
    root.add(drop);

    // Compact pH Digital Sensor Probe & Stand Rod
    const standRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 3.6, 12),
      new THREE.MeshStandardMaterial({ color: '#94A3B8', metalness: 0.85, roughness: 0.25 })
    );
    standRod.position.set(-1.35, 0.25, -0.35);
    root.add(standRod);

    const phProbe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 1.5, 12),
      new THREE.MeshStandardMaterial({ color: '#22D3EE', metalness: 0.4, roughness: 0.3 })
    );
    phProbe.position.set(0.45, -0.35, 0.2);
    phProbe.rotation.z = -0.22;
    root.add(phProbe);

    return {
      update(st, dt, elapsed) {
        const concFrac = Math.min(1, st.p2 / 2.5);
        liquidMat.color.setHSL(0.02 + concFrac * 0.7, 0.8, 0.5);
        const dropU = (elapsed * (0.6 + st.p2 * 0.4)) % 1;
        drop.position.set(0, 0.65 - dropU * 1.25, 0);
      },
      resetCamera(controls) {
        camera.position.set(0.2, 2.4, 6.0);
        controls.target.set(0, -0.2, 0);
        controls.update();
      },
      getAnnotations() {
        return [
          { id: 'burette', name: 'Burette & Titrant', detail: 'Graduated glass tube dispensing base drop by drop', anchor: [0, 1.55, 0], color: '#BAE6FD', dx: 20, dy: -20 },
          { id: 'stand', name: 'Retort Stand & Clamp', detail: 'Vertical support gripping burette above flask', anchor: [-1.35, 0.9, -0.35], color: '#94A3B8', dx: -95, dy: -20 },
          { id: 'flask', name: 'Conical / Erlenmeyer Flask', detail: 'Reaction vessel swirling analyte & indicator', anchor: [-0.85, -0.7, 0], color: '#CBD5E1', dx: -95, dy: 12 },
          { id: 'liquid', name: 'Indicator Solution', detail: 'Color shifts sharply near equivalence point pH', anchor: [0, -1.05, 0.45], color: '#10B981', dx: -44, dy: 28 },
          { id: 'ph-probe', name: 'pH / Digital Sensor', detail: 'Electrode monitoring real-time H⁺ ion activity', anchor: [0.65, 0.25, 0.2], color: '#22D3EE', dx: 22, dy: -16 },
        ];
      },
    };
  }

  // Bohr Atom Orbitals / Ball-and-Stick Molecule
  const nucleus = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const nucleon = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 16),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#EF4444' : '#64748B', roughness: 0.3, metalness: 0.2 })
    );
    nucleon.position.set((Math.random() - 0.5) * 0.28, (Math.random() - 0.5) * 0.28, (Math.random() - 0.5) * 0.28);
    nucleus.add(nucleon);
  }
  root.add(nucleus);

  const orbitals = [];
  const electrons = [];
  const eGeo = new THREE.SphereGeometry(0.1, 16, 16);
  const eMat = new THREE.MeshBasicMaterial({ color: '#22D3EE' });
  [1.15, 1.75, 2.35].forEach((rad, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.018, 10, 64),
      new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.4 })
    );
    ring.rotation.set(0.5 * idx, 0.4 * idx, 0.3);
    root.add(ring);
    orbitals.push({ ring, rad });

    const el = new THREE.Mesh(eGeo, eMat);
    ring.add(el);
    electrons.push({ el, rad, speed: 2.2 - idx * 0.45 });
  });

  return {
    update(st, dt, elapsed) {
      const tempBoost = 0.6 + (st.p1 / 350);
      nucleus.rotation.y += dt * 0.6;
      electrons.forEach((obj, idx) => {
        const ang = elapsed * obj.speed * tempBoost + idx * 2.1;
        obj.el.position.set(Math.cos(ang) * obj.rad, Math.sin(ang) * obj.rad, 0);
      });
    },
    resetCamera(controls) {
      camera.position.set(0.2, 2.6, 6.2);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    getAnnotations() {
      const ePos = new THREE.Vector3();
      electrons[1].el.getWorldPosition(ePos);
      return [
        { id: 'nucleus', name: 'Atomic Nucleus', detail: 'Positively charged protons & neutrons at center', anchor: [0, 0.15, 0], color: '#EF4444', dx: -68, dy: -42 },
        { id: 'shells', name: 'Electron Shells / Orbitals', detail: 'Quantized energy levels (n = 1, 2, 3)', anchor: [0, 1.75, 0], color: '#38BDF8', dx: 18, dy: -26 },
        { id: 'electrons', name: 'Orbiting Valence Electrons', detail: 'Negatively charged electrons & bonding shells', anchor: [ePos.x, ePos.y, ePos.z], color: '#22D3EE', dx: 18, dy: 16 },
      ];
    },
  };
}

export function buildBiologyCellular3D(scene, camera, variant) {
  camera.position.set(0.3, 2.6, 6.3);
  addLabBenchFloor(scene, -1.6);
  const root = new THREE.Group();
  scene.add(root);

  if (variant === 'neuron') {
    const soma = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 24, 24),
      new THREE.MeshStandardMaterial({ color: '#8B5CF6', roughness: 0.35 })
    );
    soma.position.set(-2.2, 0, 0);
    root.add(soma);

    const axon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 4.6, 20),
      new THREE.MeshStandardMaterial({ color: '#38BDF8', transparent: true, opacity: 0.45 })
    );
    axon.rotation.z = Math.PI / 2;
    axon.position.set(0.3, 0, 0);
    root.add(axon);

    for (let i = 0; i < 4; i++) {
      const myelin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.72, 20),
        new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.3 })
      );
      myelin.rotation.z = Math.PI / 2;
      myelin.position.set(-1.0 + i * 1.0, 0, 0);
      root.add(myelin);
    }

    const impulse = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture('#FACC15'),
        color: '#FDE047',
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    impulse.scale.set(0.95, 0.95, 1);
    root.add(impulse);

    return {
      update(st, dt, elapsed) {
        const spd = 0.5 + (st.p1 / 100) * 1.8 * st.p3;
        const u = (elapsed * spd) % 1;
        impulse.position.set(-2.0 + u * 4.6, 0, 0);
      },
      resetCamera(controls) {
        camera.position.set(0.2, 2.2, 6.2);
        controls.target.set(0.1, 0, 0);
        controls.update();
      },
      getAnnotations() {
        return [
          { id: 'soma', name: 'Cell Body (Soma)', detail: 'Integrates incoming synaptic potentials near nucleus', anchor: [-2.2, 0.65, 0], color: '#8B5CF6', dx: -76, dy: -36 },
          { id: 'myelin', name: 'Myelin Sheath', detail: 'Insulating glial segments enabling saltatory conduction', anchor: [-0.5, 0.24, 0], color: '#E2E8F0', dx: -36, dy: -42 },
          { id: 'axon', name: 'Axon Fiber', detail: 'Conductive nerve fiber propagating depolarization wave', anchor: [1.5, -0.11, 0], color: '#38BDF8', dx: 12, dy: 28 },
          { id: 'impulse', name: 'Action Potential Spike', detail: 'Travelling Na⁺/K⁺ electrochemical depolarization pulse', anchor: [impulse.position.x, 0.15, 0], color: '#FDE047', dx: -20, dy: -44 },
          { id: 'terminal', name: 'Synaptic Terminal', detail: 'Distal output releasing neurotransmitters', anchor: [2.6, 0, 0], color: '#34D399', dx: -76, dy: 24 },
        ];
      },
    };
  }

  // 3D DNA Double Helix (default for biology_cellular when not chloroplast/neuron)
  const helixGroup = new THREE.Group();
  const strand1Pts = [];
  const strand2Pts = [];
  const turns = 2.5;
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const ang = u * turns * Math.PI * 2;
    const y = -1.6 + u * 3.2;
    strand1Pts.push(new THREE.Vector3(Math.cos(ang) * 0.75, y, Math.sin(ang) * 0.75));
    strand2Pts.push(new THREE.Vector3(Math.cos(ang + Math.PI) * 0.75, y, Math.sin(ang + Math.PI) * 0.75));
  }
  helixGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strand1Pts), 80, 0.065, 10, false),
      new THREE.MeshStandardMaterial({ color: '#06B6D4', metalness: 0.4, roughness: 0.25 })
    )
  );
  helixGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strand2Pts), 80, 0.065, 10, false),
      new THREE.MeshStandardMaterial({ color: '#10B981', metalness: 0.4, roughness: 0.25 })
    )
  );

  for (let i = 2; i < steps; i += 4) {
    const pA = strand1Pts[i];
    const pB = strand2Pts[i];
    const rungGeo = new THREE.CylinderGeometry(0.035, 0.035, pA.distanceTo(pB), 8);
    const rung = new THREE.Mesh(
      rungGeo,
      new THREE.MeshStandardMaterial({ color: i % 8 === 2 ? '#F59E0B' : '#A78BFA', roughness: 0.3 })
    );
    rung.position.copy(pA).add(pB).multiplyScalar(0.5);
    rung.lookAt(pB);
    rung.rotateX(Math.PI / 2);
    helixGroup.add(rung);
  }
  root.add(helixGroup);

  return {
    update(st, dt) {
      helixGroup.rotation.y += dt * (0.4 + (st.p1 / 100) * 1.2 * st.p3);
    },
    resetCamera(controls) {
      camera.position.set(0.3, 2.2, 6.2);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    getAnnotations() {
      return [
        { id: 's1', name: "Sugar-Phosphate Strand (5'→3')", detail: 'Antiparallel deoxyribose-phosphate double backbone', anchor: [-0.75, 0.9, 0], color: '#06B6D4', dx: -95, dy: -24 },
        { id: 's2', name: "Complementary Strand (3'→5')", detail: 'Opposing coiled polynucleotide chain', anchor: [0.75, -0.7, 0], color: '#10B981', dx: 20, dy: 18 },
        { id: 'rungs', name: 'Base Pairs (A-T / G-C)', detail: 'Hydrogen-bonded purine-pyrimidine genetic rungs', anchor: [0, 0.1, 0], color: '#F59E0B', dx: 22, dy: -26 },
      ];
    },
  };
}

export function buildAstronomyGravity3D(scene, camera) {
  camera.position.set(0.2, 4.2, 6.6);
  const root = new THREE.Group();
  scene.add(root);

  // Warped Spacetime Gravity Well Mesh
  const wellGeo = new THREE.PlaneGeometry(8, 8, 36, 36);
  wellGeo.rotateX(-Math.PI / 2);
  const pos = wellGeo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const r = Math.max(0.45, Math.hypot(pos.getX(i), pos.getZ(i)));
    pos.setY(i, -1.6 / Math.pow(r, 0.75) - 0.2);
  }
  wellGeo.computeVertexNormals();
  const well = new THREE.Mesh(
    wellGeo,
    new THREE.MeshBasicMaterial({ color: '#1E293B', wireframe: true })
  );
  root.add(well);

  // Emissive Central Star + Corona
  const star = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 32, 32),
    new THREE.MeshBasicMaterial({ color: '#FACC15' })
  );
  root.add(star);

  const corona = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('#F59E0B'),
      color: '#F59E0B',
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  corona.scale.set(2.4, 2.4, 1);
  root.add(corona);

  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 24, 24),
    new THREE.MeshStandardMaterial({ color: '#38BDF8', roughness: 0.35 })
  );
  root.add(planet);

  const orbitLineGeo = new THREE.BufferGeometry();
  orbitLineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(65 * 3), 3));
  root.add(new THREE.Line(orbitLineGeo, new THREE.LineBasicMaterial({ color: '#22D3EE', transparent: true, opacity: 0.6 })));

  return {
    update(st, dt, elapsed) {
      const a = 1.1 + (st.p1 / 5) * 2.2;
      const e = Math.min(0.65, Math.max(0, st.p3));
      const b = a * Math.sqrt(1 - e * e);
      const starScale = 0.8 + st.p2 * 0.2;
      star.scale.setScalar(starScale);
      corona.scale.set(2.4 * starScale, 2.4 * starScale, 1);

      const attr = orbitLineGeo.getAttribute('position');
      for (let i = 0; i <= 64; i++) {
        const ang = (i / 64) * Math.PI * 2;
        attr.setXYZ(i, Math.cos(ang) * a - a * e, 0.1, Math.sin(ang) * b);
      }
      attr.needsUpdate = true;

      const omega = Math.sqrt(st.p2) / Math.pow(Math.max(0.5, st.p1), 1.2) * 2.2;
      const tAng = elapsed * omega;
      planet.position.set(Math.cos(tAng) * a - a * e, 0.1, Math.sin(tAng) * b);
    },
    resetCamera(controls) {
      camera.position.set(0.2, 4.2, 6.6);
      controls.target.set(0, -0.3, 0);
      controls.update();
    },
    getAnnotations(st) {
      return [
        { id: 'star', name: `Central Star (${(st?.p2 ?? 1).toFixed(1)} M☉)`, detail: 'Gravitational attractor warping surrounding spacetime', anchor: [0, 0.55, 0], color: '#FACC15', dx: -72, dy: -38 },
        { id: 'well', name: 'Spacetime Gravity Well', detail: 'Curved gravitational potential grid Φ(r) = -GM / r', anchor: [-2.4, -0.8, 1.8], color: '#94A3B8', dx: -85, dy: 16 },
        { id: 'planet', name: 'Orbiting Body (v)', detail: 'Sweeps equal areas in equal times (Kepler II)', anchor: [planet.position.x, 0.25, planet.position.z], color: '#38BDF8', dx: 18, dy: -28 },
        { id: 'orbit', name: 'Elliptical Orbit Path', detail: 'Closed conic trajectory of semi-major axis a', anchor: [1.8, 0.1, 1.2], color: '#22D3EE', dx: 14, dy: 24 },
      ];
    },
  };
}

export function buildMathGeometry3D(scene, camera, variant) {
  camera.position.set(3.2, 3.4, 5.4);
  addLabBenchFloor(scene, -1.45);
  const root = new THREE.Group();
  scene.add(root);

  if (variant === 'pythagoras') {
    const sqA = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.18, 1),
      new THREE.MeshStandardMaterial({ color: '#06B6D4', roughness: 0.3 })
    );
    const sqB = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.18, 1),
      new THREE.MeshStandardMaterial({ color: '#8B5CF6', roughness: 0.3 })
    );
    const sqC = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.18, 1),
      new THREE.MeshStandardMaterial({ color: '#10B981', roughness: 0.3 })
    );
    root.add(sqA, sqB, sqC);

    return {
      update(st) {
        const a = Math.max(0.8, Math.min(2.2, Math.abs(st.p1)));
        const b = Math.max(0.8, Math.min(2.2, Math.abs(st.p2) * 0.4 + 0.8));
        const c = Math.hypot(a, b);
        sqA.scale.set(a, 1, a);
        sqA.position.set(-a / 2 - 0.1, -1.2, 0);
        sqB.scale.set(b, 1, b);
        sqB.position.set(0.1, -1.2, b / 2 + 0.1);
        sqC.scale.set(c, 1, c);
        sqC.rotation.y = Math.atan2(b, a);
        sqC.position.set(0.6, -0.7, -0.6);
      },
      resetCamera(controls) {
        camera.position.set(3.2, 3.4, 5.4);
        controls.target.set(0, -0.8, 0);
        controls.update();
      },
      getAnnotations() {
        return [
          { id: 'sqa', name: 'Perpendicular Square a²', detail: 'Area built along vertical triangle leg a', anchor: [sqA.position.x, -1.0, 0], color: '#06B6D4', dx: -84, dy: -24 },
          { id: 'sqb', name: 'Base Square b²', detail: 'Area built along horizontal triangle leg b', anchor: [sqB.position.x, -1.0, sqB.position.z], color: '#8B5CF6', dx: -64, dy: 24 },
          { id: 'sqc', name: 'Hypotenuse Square c²', detail: 'Combined area c² = a² + b² on hypotenuse', anchor: [sqC.position.x, -0.5, sqC.position.z], color: '#10B981', dx: 20, dy: -28 },
        ];
      },
    };
  }

  // Coordinate Axes (X, Y, Z) & Origin (O)
  const axesHelper = new THREE.AxesHelper(2.35);
  root.add(axesHelper);
  const originDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#F8FAFC' })
  );
  root.add(originDot);

  // 3D Surface z = f(x, y)
  const seg = 28;
  const surfGeo = new THREE.PlaneGeometry(4.2, 4.2, seg, seg);
  const surf = new THREE.Mesh(
    surfGeo,
    new THREE.MeshStandardMaterial({ color: '#06B6D4', roughness: 0.25, metalness: 0.4, side: THREE.DoubleSide })
  );
  surf.rotation.x = -Math.PI / 2;
  root.add(surf);

  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 20, 20),
    new THREE.MeshBasicMaterial({ color: '#34D399' })
  );
  root.add(marker);

  return {
    update(st) {
      const pos = surfGeo.getAttribute('position');
      const a = st.p1, b = st.p2;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        const z = Math.max(-1.2, Math.min(1.8, a * 0.22 * (x * x - y * y) + b * 0.12 * x));
        pos.setZ(i, z);
      }
      pos.needsUpdate = true;
      surfGeo.computeVertexNormals();
      const mx = Math.max(-2, Math.min(2, st.p3 * 0.4));
      const mz = Math.max(-1.2, Math.min(1.8, a * 0.22 * mx * mx + b * 0.12 * mx));
      marker.position.set(mx, mz + 0.14, 0);
    },
    resetCamera(controls) {
      camera.position.set(3.8, 3.6, 4.6);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    getAnnotations() {
      return [
        { id: 'origin', name: 'Origin O(0,0,0) & Axes (X,Y,Z)', detail: '3D Cartesian reference frame', anchor: [0, 0.1, 0], color: '#F8FAFC', dx: -95, dy: -32 },
        { id: 'surf', name: 'Function Surface z = f(x,y)', detail: 'Interactive parameter-driven 3D manifold mesh', anchor: [-1.4, 0.5, 1.4], color: '#06B6D4', dx: -92, dy: 16 },
        { id: 'marker', name: 'Evaluated Point (x₀, f(x₀))', detail: 'Active point tracking function value & slope', anchor: [marker.position.x, marker.position.y + 0.1, 0], color: '#34D399', dx: 18, dy: -34 },
      ];
    },
  };
}

export function buildCSDataStructure3D(scene, camera, variant) {
  camera.position.set(0.2, 2.4, 6.4);
  addLabBenchFloor(scene, -1.55);
  const root = new THREE.Group();
  scene.add(root);

  if (variant === 'binary_tree' || variant === 'graph_network') {
    const coords = [
      [0, 1.4, 0],
      [-1.5, 0.4, 0], [1.5, 0.4, 0],
      [-2.2, -0.6, 0.3], [-0.8, -0.6, -0.3], [0.8, -0.6, 0.3], [2.2, -0.6, -0.3],
    ];
    const edges = [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]];
    const nodes = coords.map(([x, y, z]) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 24, 24),
        new THREE.MeshStandardMaterial({ color: '#22D3EE', metalness: 0.4, roughness: 0.25 })
      );
      m.position.set(x, y, z);
      m.castShadow = true;
      root.add(m);
      return m;
    });
    edges.forEach(([a, b]) => {
      const pA = new THREE.Vector3(...coords[a]);
      const pB = new THREE.Vector3(...coords[b]);
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, pA.distanceTo(pB), 8),
        new THREE.MeshStandardMaterial({ color: '#475569' })
      );
      cyl.position.copy(pA).add(pB).multiplyScalar(0.5);
      cyl.lookAt(pB);
      cyl.rotateX(Math.PI / 2);
      root.add(cyl);
    });

    return {
      update(st, dt, elapsed) {
        const activeIdx = Math.floor(elapsed * st.p2 * 1.5) % nodes.length;
        nodes.forEach((n, idx) => {
          const on = idx === activeIdx;
          n.material.color.set(on ? '#34D399' : '#22D3EE');
          n.scale.setScalar(on ? 1.25 : 1.0);
        });
      },
      resetCamera(controls) {
        camera.position.set(0.2, 2.2, 6.4);
        controls.target.set(0, 0.2, 0);
        controls.update();
      },
      getAnnotations(st, elapsed = 0) {
        const activeIdx = Math.floor(elapsed * (st?.p2 ?? 1.25) * 1.5) % nodes.length;
        const activeNode = nodes[activeIdx] || nodes[0];
        return [
          { id: 'root', name: 'Root / Source Node', detail: 'Entry vertex initializing traversal or search', anchor: [0, 1.4, 0], color: '#22D3EE', dx: -44, dy: -40 },
          { id: 'edges', name: 'Directed Edges / Links', detail: 'Parent-child or network adjacency pointers', anchor: [-0.75, 0.9, 0], color: '#94A3B8', dx: -95, dy: -16 },
          { id: 'ptr', name: `Active Pointer (Node #${activeIdx})`, detail: 'Currently visited node along search step', anchor: [activeNode.position.x, activeNode.position.y, activeNode.position.z], color: '#34D399', dx: 18, dy: -26 },
          { id: 'leaf', name: 'Leaf / Child Nodes', detail: 'Terminal elements at tree depth', anchor: [2.2, -0.6, -0.3], color: '#38BDF8', dx: 12, dy: 20 },
        ];
      },
    };
  }

  // 3D Sorting Bars
  const bars = [];
  const barGeo = new THREE.BoxGeometry(0.32, 1, 0.32);
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(barGeo, new THREE.MeshStandardMaterial({ color: '#22D3EE', roughness: 0.25 }));
    m.position.set(-2.2 + i * 0.4, -1.0, 0);
    m.castShadow = true;
    root.add(m);
    bars.push(m);
  }
  return {
    update(st, dt, elapsed) {
      const count = Math.max(4, Math.min(12, Math.round(st.p1 / 2.8)));
      const activeIdx = Math.floor(elapsed * st.p2 * 3) % count;
      bars.forEach((b, idx) => {
        b.visible = idx < count;
        const h = 0.4 + 2.2 * Math.abs(Math.sin(idx * 0.7 + Math.floor(elapsed * st.p2) * 0.45));
        b.scale.y = h;
        b.position.y = -1.55 + h / 2;
        b.material.color.set(idx === activeIdx ? '#F59E0B' : '#22D3EE');
      });
    },
    resetCamera(controls) {
      camera.position.set(0, 2.2, 6.2);
      controls.target.set(0, -0.3, 0);
      controls.update();
    },
    getAnnotations(st, elapsed = 0) {
      const count = Math.max(4, Math.min(12, Math.round((st?.p1 ?? 14) / 2.8)));
      const activeIdx = Math.floor(elapsed * (st?.p2 ?? 1.25) * 3) % count;
      const activeBar = bars[activeIdx] || bars[0];
      return [
        { id: 'arr', name: `Array Indices [0..${count - 1}]`, detail: 'Contiguous memory slots ordered by step pass', anchor: [-1.8, -1.5, 0], color: '#94A3B8', dx: -76, dy: 22 },
        { id: 'ptr', name: `Active Pointer j = ${activeIdx}`, detail: 'Highlighted comparison cursor stepping across array', anchor: [activeBar.position.x, activeBar.position.y + activeBar.scale.y * 0.5, 0], color: '#F59E0B', dx: 12, dy: -38 },
        { id: 'bars', name: 'Element Magnitudes (Values)', detail: '3D bar heights representing numeric keys to sort', anchor: [0.8, 0.2, 0], color: '#22D3EE', dx: 20, dy: -28 },
      ];
    },
  };
}

export function buildBlueprint3DScene(scene, camera, blueprint, photosynthBuilder) {
  const { archetype, variant, apparatus_labels } = blueprint;
  let ctrl;
  switch (archetype) {
    case 'optics_ray':
      ctrl = buildOpticsRay3D(scene, camera, variant);
      break;
    case 'mechanics_kinematics':
      ctrl = buildMechanicsKinematics3D(scene, camera, variant);
      break;
    case 'electromagnetism_circuit':
      ctrl = buildElectromagnetism3D(scene, camera, variant);
      break;
    case 'wave_oscillation':
      ctrl = buildWaveOscillation3D(scene, camera, variant);
      break;
    case 'thermodynamics_fluid':
      ctrl = buildThermodynamicsFluid3D(scene, camera, variant);
      break;
    case 'chemistry_molecular':
      ctrl = buildChemistryMolecular3D(scene, camera, variant);
      break;
    case 'biology_cellular':
      ctrl = variant === 'chloroplast' && photosynthBuilder
        ? photosynthBuilder(scene, camera)
        : buildBiologyCellular3D(scene, camera, variant);
      break;
    case 'astronomy_gravity':
      ctrl = buildAstronomyGravity3D(scene, camera);
      break;
    case 'math_3d_geometry':
      ctrl = buildMathGeometry3D(scene, camera, variant);
      break;
    case 'cs_data_structure':
      ctrl = buildCSDataStructure3D(scene, camera, variant);
      break;
    default:
      ctrl = buildMechanicsKinematics3D(scene, camera, 'projectile');
  }

  if (Array.isArray(apparatus_labels) && apparatus_labels.length > 0 && ctrl?.getAnnotations) {
    const baseGet = ctrl.getAnnotations.bind(ctrl);
    ctrl.getAnnotations = (st, elapsed) => {
      const anchors = baseGet(st, elapsed);
      return anchors.map((item, idx) => {
        const ai = apparatus_labels[idx];
        return ai
          ? {
              ...item,
              name: ai.name,
              detail: ai.role || item.detail,
            }
          : item;
      });
    };
  }

  return ctrl;
}
