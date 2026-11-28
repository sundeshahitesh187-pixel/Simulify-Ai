import * as THREE from 'three';
import { addLabBenchFloor, createGlowTexture } from '../threeLabHelpers.js';

export function buildOpticsRay3D(scene, camera, variant) {
  camera.position.set(0.2, 2.4, 7.2);
  addLabBenchFloor(scene, -1.55);
  const root = new THREE.Group();
  scene.add(root);

  const metalMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8, roughness: 0.3 });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.16, 1.1), metalMat);
  rail.position.y = -1.45;
  rail.receiveShadow = true;
  root.add(rail);

  if (variant === 'prism') {
    const shape = new THREE.Shape();
    shape.moveTo(0, 1.05);
    shape.lineTo(-0.95, -0.75);
    shape.lineTo(0.95, -0.75);
    shape.closePath();
    const prismGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03 });
    prismGeo.center();
    const prism = new THREE.Mesh(
      prismGeo,
      new THREE.MeshPhysicalMaterial({
        color: '#bae6fd',
        transparent: true,
        opacity: 0.38,
        roughness: 0.05,
        ior: 1.6,
        transmission: 0.78,
        clearcoat: 1,
      })
    );
    prism.position.set(-0.2, 0.05, 0);
    prism.castShadow = true;
    root.add(prism);

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.4, 1.5),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.6 })
    );
    screen.position.set(3.1, 0, 0);
    root.add(screen);

    const inRayMat = new THREE.MeshBasicMaterial({ color: '#F8FAFC' });
    const inRay = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 12), inRayMat);
    inRay.rotation.z = Math.PI / 2;
    root.add(inRay);

    const spectrumColors = ['#EF4444', '#F97316', '#FACC15', '#34D399', '#22D3EE', '#60A5FA', '#A855F7'];
    const outRays = spectrumColors.map((col) => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 3.2, 10),
        new THREE.MeshBasicMaterial({ color: col, blending: THREE.AdditiveBlending })
      );
      m.rotation.z = Math.PI / 2;
      root.add(m);
      return m;
    });

    return {
      update(st) {
        const inc = ((st.p1 - 35) * Math.PI) / 180;
        const spread = Math.max(0.4, (st.p3 - 1.1) * 1.4);
        inRay.position.set(-2.1, -Math.sin(inc) * 0.9, 0);
        inRay.rotation.z = Math.PI / 2 + inc * 0.5;
        outRays.forEach((ray, i) => {
          const frac = (i - 3) * 0.07 * spread;
          ray.position.set(1.65, -0.15 + frac * 3.0, 0);
          ray.rotation.z = Math.PI / 2 - 0.22 + frac;
        });
      },
      resetCamera(controls) {
        camera.position.set(0.2, 2.4, 7.2);
        controls.target.set(0.2, 0, 0);
        controls.update();
      },
      getAnnotations() {
        return [
          { id: 'source', name: 'White Light / Laser Source', detail: 'Collimated polychromatic beam entering glass prism', anchor: [-3.1, 0, 0], color: '#F8FAFC', dx: -94, dy: -36 },
          { id: 'incident', name: 'Incident Ray', detail: 'Incoming beam striking first refracting face', anchor: [-1.5, -0.1, 0], color: '#E2E8F0', dx: -48, dy: 30 },
          { id: 'prism', name: 'Glass Prism', detail: 'Dispersive optical glass (n depends on wavelength λ)', anchor: [-0.2, 0.75, 0], color: '#7DD3FC', dx: -32, dy: -42 },
          { id: 'dispersed', name: 'Refracted & Dispersed Rays', detail: 'VIBGYOR spectrum split by differential refraction', anchor: [1.55, -0.15, 0], color: '#22D3EE', dx: -20, dy: -46 },
          { id: 'screen', name: 'Detector / Viewing Screen', detail: 'Captures spectral angular separation', anchor: [3.1, 0.7, 0], color: '#A78BFA', dx: -76, dy: -40 },
        ];
      },
    };
  }

  // Convex Lens / Snell Optical Bench
  const lens = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 32, 32),
    new THREE.MeshPhysicalMaterial({
      color: '#7DD3FC',
      transparent: true,
      opacity: 0.35,
      roughness: 0.04,
      transmission: 0.82,
      ior: 1.52,
    })
  );
  lens.scale.set(0.26, 1.0, 1.0);
  lens.position.set(0, 0, 0);
  root.add(lens);

  const objArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.7, 16),
    new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#D97706', emissiveIntensity: 0.3 })
  );
  root.add(objArrow);

  const imgArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.7, 16),
    new THREE.MeshStandardMaterial({ color: '#10B981', emissive: '#059669', emissiveIntensity: 0.3 })
  );
  root.add(imgArrow);

  const rayLineMat = new THREE.LineBasicMaterial({ color: '#22D3EE' });
  const rayGeo1 = new THREE.BufferGeometry();
  const rayGeo2 = new THREE.BufferGeometry();
  rayGeo1.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  rayGeo2.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  root.add(new THREE.Line(rayGeo1, rayLineMat));
  root.add(new THREE.Line(rayGeo2, new THREE.LineBasicMaterial({ color: '#34D399' })));

  return {
    update(st) {
      const u = Math.max(12, st.p1);
      const f = Math.max(6, st.p2);
      const ux = -Math.min(3.4, u / 16);
      const v = Math.abs(u - f) < 1 ? 65 : (u * f) / (u - f);
      const vx = Math.max(-3.2, Math.min(3.5, v / 16));
      const mag = Math.max(-2.2, Math.min(2.2, -v / u));

      objArrow.position.set(ux, 0.35, 0);
      imgArrow.position.set(vx, mag * 0.35, 0);
      imgArrow.scale.set(1, Math.abs(mag), 1);
      imgArrow.rotation.z = mag < 0 ? Math.PI : 0;

      const a1 = rayGeo1.getAttribute('position');
      a1.setXYZ(0, ux, 0.7, 0);
      a1.setXYZ(1, 0, 0.7, 0);
      a1.setXYZ(2, vx, mag * 0.7, 0);
      a1.needsUpdate = true;

      const a2 = rayGeo2.getAttribute('position');
      a2.setXYZ(0, ux, 0.7, 0);
      a2.setXYZ(1, 0, 0, 0);
      a2.setXYZ(2, vx, mag * 0.7, 0);
      a2.needsUpdate = true;
    },
    resetCamera(controls) {
      camera.position.set(0.2, 2.4, 7.2);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    getAnnotations() {
      return [
        { id: 'obj', name: 'Object Arrow', detail: 'Illuminated specimen at distance u from lens', anchor: [objArrow.position.x, 0.72, 0], color: '#F59E0B', dx: -76, dy: -42 },
        { id: 'lens', name: 'Convex Lens', detail: 'Converging biconvex glass element of focal length f', anchor: [0, 0.95, 0], color: '#7DD3FC', dx: -36, dy: -42 },
        { id: 'rays', name: 'Principal & Central Rays', detail: 'Refracted ray intersection locates formed image', anchor: [-0.7, 0.68, 0], color: '#22D3EE', dx: -44, dy: 28 },
        { id: 'img', name: 'Formed Image & Plane', detail: 'Converged image at distance v = uf / (u - f)', anchor: [imgArrow.position.x, imgArrow.position.y, 0], color: '#10B981', dx: 18, dy: -36 },
        { id: 'bench', name: 'Optical Bench Rail', detail: 'Calibrated linear track holding optical mounts', anchor: [0, -1.45, 0], color: '#94A3B8', dx: -44, dy: 24 },
      ];
    },
  };
}

export function buildMechanicsKinematics3D(scene, camera, variant) {
  camera.position.set(0.3, 2.4, 7.0);
  addLabBenchFloor(scene, -1.55);
  const root = new THREE.Group();
  scene.add(root);

  if (variant === 'inclined_plane') {
    const rampGroup = new THREE.Group();
    rampGroup.position.set(-1.8, -1.45, 0);
    const ramp = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.14, 1.5),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.35 })
    );
    ramp.position.set(2.3, 0, 0);
    ramp.receiveShadow = true;
    ramp.castShadow = true;
    rampGroup.add(ramp);

    const block = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.45, 0.65),
      new THREE.MeshStandardMaterial({ color: '#F59E0B', metalness: 0.75, roughness: 0.25 })
    );
    block.castShadow = true;
    rampGroup.add(block);

    const forceArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.0, 0x34d399);
    rampGroup.add(forceArrow);
    root.add(rampGroup);

    return {
      update(st, dt, elapsed) {
        const angRad = (Math.min(60, Math.max(5, st.p2)) * Math.PI) / 180;
        rampGroup.rotation.z = angRad;
        const slideU = (elapsed * (0.3 + Math.sin(angRad) * 0.9)) % 1;
        const bx = 4.0 - slideU * 3.4;
        block.position.set(bx, 0.3, 0);
        forceArrow.position.set(bx, 0.3, 0.42);
        forceArrow.setDirection(new THREE.Vector3(-1, 0, 0));
        forceArrow.setLength(0.5 + Math.sin(angRad) * 0.9);
      },
      resetCamera(controls) {
        camera.position.set(0.3, 2.4, 7.0);
        controls.target.set(0, -0.3, 0);
        controls.update();
      },
      getAnnotations(st) {
        const wBlock = new THREE.Vector3();
        block.getWorldPosition(wBlock);
        return [
          { id: 'ramp', name: 'Launch Ramp / Incline', detail: `Tilted plane at θ = ${Math.round(st?.p2 ?? 30)}°`, anchor: [0.3, -0.4, 0], color: '#94A3B8', dx: 16, dy: 30 },
          { id: 'block', name: 'Sliding Mass Block', detail: 'Rigid body acted on by mg sinθ and friction', anchor: [wBlock.x, wBlock.y + 0.2, 0], color: '#F59E0B', dx: -45, dy: -42 },
          { id: 'vec', name: 'Velocity / Force Vector', detail: 'Net tangential acceleration vector along plane', anchor: [wBlock.x - 0.45, wBlock.y + 0.15, 0.42], color: '#34D399', dx: -95, dy: -22 },
          { id: 'angle', name: 'Pivot & Angle θ Scale', detail: 'Hinge base setting inclination angle', anchor: [-1.8, -1.45, 0], color: '#38BDF8', dx: -85, dy: 22 },
        ];
      },
    };
  }

  if (variant === 'spring_mass') {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.16, 1.0),
      new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8, roughness: 0.28 })
    );
    frame.position.set(0, 1.9, 0);
    root.add(frame);

    const springMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.9, roughness: 0.2 });
    let springMesh = null;
    const mass = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.65, 0.75),
      new THREE.MeshStandardMaterial({ color: '#06B6D4', metalness: 0.65, roughness: 0.25 })
    );
    mass.castShadow = true;
    root.add(mass);

    return {
      update(st, dt, elapsed) {
        const freq = Math.max(0.8, st.p1 * 0.12);
        const amp = Math.min(0.85, st.p2 * 0.02);
        const yOff = Math.sin(elapsed * freq * Math.PI) * amp;
        const bottomY = -0.2 + yOff;
        mass.position.set(0, bottomY - 0.32, 0);

        if (springMesh) {
          root.remove(springMesh);
          springMesh.geometry.dispose();
        }
        const pts = [];
        for (let i = 0; i <= 80; i++) {
          const u = i / 80;
          const a = u * 8 * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * 0.22, 1.82 - u * (1.82 - bottomY), Math.sin(a) * 0.22));
        }
        springMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.032, 8, false), springMat);
        root.add(springMesh);
      },
      resetCamera(controls) {
        camera.position.set(0.3, 2.0, 6.2);
        controls.target.set(0, 0.3, 0);
        controls.update();
      },
      getAnnotations() {
        return [
          { id: 'clamp', name: 'Fixed Support & Clamp', detail: 'Rigid top anchor holding helical spring', anchor: [0, 1.9, 0], color: '#94A3B8', dx: -45, dy: -36 },
          { id: 'spring', name: 'Helical Spring (k)', detail: 'Elastic coil exerting restoring force F = -kx', anchor: [0.22, 0.8, 0], color: '#CBD5E1', dx: 24, dy: -16 },
          { id: 'mass', name: 'Oscillating Mass (m)', detail: 'Suspended block executing vertical SHM', anchor: [0, mass.position.y, 0], color: '#06B6D4', dx: 26, dy: 14 },
        ];
      },
    };
  }

  // Projectile Trajectory Bench
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.35, 0.95),
    new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.75, roughness: 0.3 })
  );
  pad.position.set(-2.9, -1.35, 0);
  pad.castShadow = true;
  root.add(pad);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 24, 24),
    new THREE.MeshStandardMaterial({ color: '#F59E0B', metalness: 0.92, roughness: 0.16 })
  );
  ball.castShadow = true;
  root.add(ball);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('#34D399'),
      color: '#34D399',
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.scale.set(0.9, 0.9, 1);
  root.add(halo);

  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(61 * 3), 3));
  root.add(new THREE.Line(arcGeo, new THREE.LineBasicMaterial({ color: '#22D3EE' })));

  return {
    update(st, dt, elapsed) {
      const v0 = Math.max(6, st.p1);
      const rad = (Math.max(10, Math.min(80, st.p2)) * Math.PI) / 180;
      const g = Math.max(1.5, st.p3);
      const vx = v0 * Math.cos(rad);
      const vy = v0 * Math.sin(rad);
      const tFlight = (2 * vy) / g;
      const maxR = Math.max(5, vx * tFlight);
      const maxH = Math.max(2, (vy * vy) / (2 * g));
      const scaleX = 5.8 / maxR;
      const scaleY = 2.7 / maxH;

      const attr = arcGeo.getAttribute('position');
      for (let i = 0; i <= 60; i++) {
        const tf = (i / 60) * tFlight;
        attr.setXYZ(i, -2.9 + vx * tf * scaleX, -1.2 + (vy * tf - 0.5 * g * tf * tf) * scaleY, 0);
      }
      attr.needsUpdate = true;

      const ct = elapsed % tFlight;
      ball.position.set(-2.9 + vx * ct * scaleX, -1.2 + (vy * ct - 0.5 * g * ct * ct) * scaleY, 0);
      halo.position.copy(ball.position);
    },
    resetCamera(controls) {
      camera.position.set(0.3, 2.2, 6.9);
      controls.target.set(0, -0.3, 0);
      controls.update();
    },
    getAnnotations(st) {
      return [
        { id: 'pad', name: 'Launcher Pad', detail: `Initial launch at v₀ = ${st?.p1 ?? 24} m/s, θ = ${st?.p2 ?? 45}°`, anchor: [-2.9, -1.25, 0], color: '#94A3B8', dx: -68, dy: 28 },
        { id: 'ball', name: 'Projectile & Velocity Vector', detail: 'Moving mass under uniform downward gravity', anchor: [ball.position.x, ball.position.y, 0], color: '#F59E0B', dx: -36, dy: -46 },
        { id: 'traj', name: 'Trajectory Path', detail: 'Parabolic path y(x) = x tanθ - gx²/(2v₀²cos²θ)', anchor: [0.2, 0.75, 0], color: '#22D3EE', dx: 18, dy: -36 },
      ];
    },
  };
}

export function buildElectromagnetism3D(scene, camera, variant) {
  camera.position.set(0.2, 3.2, 6.5);
  addLabBenchFloor(scene, -1.35);
  const root = new THREE.Group();
  scene.add(root);

  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.2, 4.0),
    new THREE.MeshStandardMaterial({ color: '#141C29', roughness: 0.6, metalness: 0.25 })
  );
  bench.position.y = -1.24;
  bench.receiveShadow = true;
  root.add(bench);

  // Copper helical coil
  const helixPts = [];
  for (let i = 0; i <= 140; i++) {
    const u = i / 140;
    const a = u * 8 * Math.PI * 2;
    helixPts.push(new THREE.Vector3(-1.1 + u * 2.2, Math.sin(a) * 0.48, Math.cos(a) * 0.48));
  }
  const coil = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 140, 0.05, 10, false),
    new THREE.MeshStandardMaterial({ color: '#EA580C', metalness: 0.92, roughness: 0.2 })
  );
  coil.castShadow = true;
  root.add(coil);

  // Moving Bar Magnet (North Red / South Blue)
  const magnet = new THREE.Group();
  const north = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.34, 0.34),
    new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.35 })
  );
  north.position.x = 0.375;
  const south = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.34, 0.34),
    new THREE.MeshStandardMaterial({ color: '#3B82F6', roughness: 0.35 })
  );
  south.position.x = -0.375;
  magnet.add(north, south);
  root.add(magnet);

  const fluxRings = [-0.7, 0, 0.7].map((x) => {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.022, 10, 36),
      new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending })
    );
    r.rotation.y = Math.PI / 2;
    r.position.x = x;
    root.add(r);
    return r;
  });

  return {
    update(st, dt, elapsed) {
      const speed = Math.max(0.5, st.p3);
      magnet.position.x = variant === 'dc_loop' ? 0 : Math.sin(elapsed * speed * 1.4) * 1.4;
      const intensity = Math.min(1, st.p1 / 8);
      fluxRings.forEach((r, idx) => {
        const s = 0.85 + intensity * 0.4 + 0.08 * Math.sin(elapsed * 6 + idx);
        r.scale.set(s, s, 1);
        r.material.opacity = 0.2 + intensity * 0.55;
      });
    },
    resetCamera(controls) {
      camera.position.set(0.2, 3.2, 6.5);
      controls.target.set(0, -0.3, 0);
      controls.update();
    },
    getAnnotations() {
      return [
        { id: 'coil', name: 'Inductor Coil / Solenoid', detail: 'Copper helical winding carrying current & induced EMF', anchor: [0, 0.48, 0], color: '#EA580C', dx: -52, dy: -48 },
        { id: 'magnet', name: 'Bar Magnet (N / S)', detail: 'Translating dipole changing magnetic flux dΦ/dt', anchor: [magnet.position.x, 0, 0.2], color: '#EF4444', dx: -44, dy: 30 },
        { id: 'flux', name: 'Magnetic Field Lines (Φ)', detail: 'Circular magnetic flux tubes encircling solenoid', anchor: [0.7, 0.72, 0], color: '#38BDF8', dx: 24, dy: -36 },
        { id: 'bench', name: 'Insulated Bench & Circuit Load', detail: 'Oscilloscope / galvanometer measurement plane', anchor: [2.2, -1.14, 0.8], color: '#34D399', dx: 12, dy: 24 },
      ];
    },
  };
}

export function buildWaveOscillation3D(scene, camera, variant) {
  camera.position.set(0.3, 3.4, 6.4);
  addLabBenchFloor(scene, -1.45);
  const root = new THREE.Group();
  scene.add(root);

  if (variant === 'doppler') {
    const emitter = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 24),
      new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#D97706', emissiveIntensity: 0.5 })
    );
    root.add(emitter);

    const rings = [];
    for (let i = 0; i < 12; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1, 0.025, 10, 48),
        new THREE.MeshBasicMaterial({ color: '#22D3EE', transparent: true, opacity: 0.6 })
      );
      ring.rotation.x = Math.PI / 2;
      root.add(ring);
      rings.push({ mesh: ring, birthTime: -i * 0.35, originX: -i * 0.2 });
    }

    let lastEmit = 0;
    let ringIdx = 0;
    return {
      update(st, dt, elapsed) {
        const vSrc = Math.min(2.6, (st.p3 / 20));
        const ex = ((elapsed * vSrc) % 5.6) - 2.8;
        emitter.position.set(ex, -0.2, 0);

        const interval = Math.max(0.18, 1.2 / Math.max(1, st.p1));
        if (elapsed - lastEmit >= interval) {
          lastEmit = elapsed;
          const rObj = rings[ringIdx % rings.length];
          rObj.birthTime = elapsed;
          rObj.originX = ex;
          ringIdx++;
        }

        rings.forEach((r) => {
          const age = Math.max(0.05, elapsed - r.birthTime);
          const rad = age * 1.4;
          r.mesh.position.set(r.originX, -0.2, 0);
          r.mesh.scale.set(rad, rad, 1);
          r.mesh.material.opacity = Math.max(0, 0.75 - rad * 0.18);
        });
      },
      resetCamera(controls) {
        camera.position.set(0.3, 4.4, 5.4);
        controls.target.set(0, -0.2, 0);
        controls.update();
      },
      getAnnotations() {
        return [
          { id: 'emitter', name: 'Wave Generator / Emitter', detail: 'Moving harmonic source emitting spherical wavefronts', anchor: [emitter.position.x, -0.1, 0], color: '#F59E0B', dx: -46, dy: -44 },
          { id: 'waves', name: 'Doppler Wavefronts', detail: 'Compressed ahead (higher f) & stretched behind source', anchor: [emitter.position.x + 1.0, -0.2, 0.6], color: '#22D3EE', dx: 18, dy: -30 },
          { id: 'obs', name: 'Stationary Receiver / Observer', detail: 'Measures shifted frequency f\' = f · v / (v ± v_s)', anchor: [2.9, -0.2, 0], color: '#34D399', dx: -95, dy: 24 },
        ];
      },
    };
  }

  // Standing / Transverse Wave Array of 34 glowing nodes
  const nodes = [];
  const geo = new THREE.SphereGeometry(0.11, 16, 16);
  for (let i = 0; i < 34; i++) {
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color: '#22D3EE', emissive: '#06B6D4', emissiveIntensity: 0.45 })
    );
    m.position.set(-3.3 + (i / 33) * 6.6, 0, 0);
    m.castShadow = true;
    root.add(m);
    nodes.push(m);
  }

  return {
    update(st, dt, elapsed) {
      const f = Math.max(0.5, st.p1);
      const amp = Math.min(1.3, st.p2 * 0.06);
      const k = (2 * Math.PI * f) / Math.max(4, st.p3);
      nodes.forEach((n, idx) => {
        const x = (idx / 33) * 10;
        const y = variant === 'standing_wave'
          ? amp * Math.sin(k * x) * Math.cos(elapsed * f * 2)
          : amp * Math.sin(k * x - elapsed * f * 2);
        n.position.y = y;
        n.material.color.set(Math.abs(y) > amp * 0.65 ? '#34D399' : '#22D3EE');
      });
    },
    resetCamera(controls) {
      camera.position.set(0.3, 2.2, 6.4);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    getAnnotations() {
      return [
        { id: 'gen', name: 'Wave Generator / Transmitter', detail: 'Drives transverse oscillation at frequency f', anchor: [nodes[0].position.x, nodes[0].position.y, 0], color: '#F59E0B', dx: -70, dy: -40 },
        { id: 'crest', name: 'Antinode / Oscillating Nodes', detail: 'Harmonic medium elements moving in phase with y(x,t)', anchor: [nodes[16].position.x, nodes[16].position.y, 0], color: '#34D399', dx: -36, dy: -44 },
        { id: 'rx', name: 'Receiver / Boundary End', detail: 'Reflective or absorbing termination node', anchor: [nodes[33].position.x, nodes[33].position.y, 0], color: '#22D3EE', dx: -68, dy: 26 },
      ];
    },
  };
}

export function buildThermodynamicsFluid3D(scene, camera, variant) {
  camera.position.set(0.3, 2.8, 6.4);
  addLabBenchFloor(scene, -1.55);
  const root = new THREE.Group();
  scene.add(root);

  if (variant === 'bernoulli_pipe') {
    const wideL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.85, 2.2, 28, 1, true),
      new THREE.MeshPhysicalMaterial({ color: '#38BDF8', transparent: true, opacity: 0.22, transmission: 0.72, side: THREE.DoubleSide, depthWrite: false })
    );
    wideL.rotation.z = Math.PI / 2;
    wideL.position.x = -1.9;
    const throat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.8, 28, 1, true),
      new THREE.MeshPhysicalMaterial({ color: '#22D3EE', transparent: true, opacity: 0.28, transmission: 0.72, side: THREE.DoubleSide, depthWrite: false })
    );
    throat.rotation.z = Math.PI / 2;
    const wideR = wideL.clone();
    wideR.position.x = 1.9;
    root.add(wideL, throat, wideR);

    const tracers = [];
    const tGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const tMat = new THREE.MeshBasicMaterial({ color: '#34D399' });
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(tGeo, tMat);
      m.userData = { u: i / 28, rFrac: (Math.random() - 0.5) * 0.65 };
      root.add(m);
      tracers.push(m);
    }

    return {
      update(st, dt) {
        const baseSpeed = 0.12 + (st.p1 / 600) * 0.25;
        tracers.forEach((m) => {
          const x = -3.0 + m.userData.u * 6.0;
          const inThroat = Math.abs(x) < 1.0;
          m.userData.u = (m.userData.u + dt * baseSpeed * (inThroat ? 2.4 : 1.0)) % 1;
          m.position.set(x, m.userData.rFrac * (inThroat ? 0.35 : 0.75), 0);
        });
      },
      resetCamera(controls) {
        camera.position.set(0.2, 2.4, 6.4);
        controls.target.set(0, 0, 0);
        controls.update();
      },
      getAnnotations() {
        return [
          { id: 'inlet', name: 'Wide Inlet Cylinder', detail: 'Higher cross-section area A₁ → lower velocity, higher P', anchor: [-1.9, 0.85, 0], color: '#38BDF8', dx: -70, dy: -40 },
          { id: 'throat', name: 'Venturi Throat', detail: 'Narrow constriction A₂ → accelerated flow & Bernoulli drop', anchor: [0, 0.42, 0], color: '#22D3EE', dx: -38, dy: -44 },
          { id: 'tracers', name: 'Fluid Streamline Tracers', detail: 'Flow particles obeying Continuity Equation A₁v₁ = A₂v₂', anchor: [0.3, 0, 0], color: '#34D399', dx: 16, dy: 30 },
          { id: 'outlet', name: 'Pressure Recovery Outlet', detail: 'Diverging diffuser restoring static fluid pressure', anchor: [1.9, 0.85, 0], color: '#94A3B8', dx: -24, dy: -40 },
        ];
      },
    };
  }

  // Piston-Cylinder Gas Apparatus
  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.25, 2.7, 36, 1, true),
    new THREE.MeshPhysicalMaterial({ color: '#94A3B8', transparent: true, opacity: 0.24, transmission: 0.72, side: THREE.DoubleSide, depthWrite: false })
  );
  cyl.position.y = -0.1;
  root.add(cyl);

  // Side-mounted Dial Pressure Gauge on cylinder wall
  const gaugeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 12), new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.9 }));
  gaugeStem.rotation.z = Math.PI / 2;
  gaugeStem.position.set(1.45, -0.5, 0);
  const gaugeDial = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 24), new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.7, roughness: 0.3 }));
  gaugeDial.rotation.x = Math.PI / 2;
  gaugeDial.position.set(1.78, -0.5, 0);
  const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), new THREE.MeshBasicMaterial({ color: '#22D3EE' }));
  gaugeFace.position.set(1.78, -0.5, 0.08);
  root.add(gaugeStem, gaugeDial, gaugeFace);

  const burner = new THREE.Mesh(
    new THREE.CylinderGeometry(1.28, 1.32, 0.2, 32),
    new THREE.MeshStandardMaterial({ color: '#1E293B', emissive: '#FF4500', emissiveIntensity: 0.4 })
  );
  burner.position.y = -1.48;
  root.add(burner);

  const piston = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 0.22, 32),
    new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.9, roughness: 0.2 })
  );
  piston.castShadow = true;
  root.add(piston);

  const gasSpheres = [];
  const gGeo = new THREE.SphereGeometry(0.085, 12, 12);
  const gMat = new THREE.MeshStandardMaterial({ color: '#38BDF8', emissive: '#0284C7', emissiveIntensity: 0.4 });
  for (let i = 0; i < 28; i++) {
    const s = new THREE.Mesh(gGeo, gMat);
    s.position.set((Math.random() - 0.5) * 1.7, -1.1 + Math.random() * 1.2, (Math.random() - 0.5) * 1.7);
    s.userData = { vx: (Math.random() - 0.5) * 2.2, vy: (Math.random() - 0.5) * 2.2, vz: (Math.random() - 0.5) * 2.2 };
    root.add(s);
    gasSpheres.push(s);
  }

  return {
    update(st, dt) {
      const volFrac = Math.min(1, Math.max(0.18, st.p2 / 10));
      const pistonY = -1.0 + volFrac * 2.1;
      piston.position.y = pistonY;

      const tempNorm = Math.min(1, Math.max(0, (st.p1 - 200) / 400));
      burner.material.emissiveIntensity = 0.2 + tempNorm * 1.8;
      gMat.color.setHSL(0.56 - tempNorm * 0.48, 0.85, 0.58);

      const spd = 0.7 + tempNorm * 2.4;
      const activeN = Math.max(8, Math.round((st.p3 / 3) * gasSpheres.length));
      gasSpheres.forEach((s, idx) => {
        s.visible = idx < activeN;
        if (!s.visible) return;
        s.position.x += s.userData.vx * spd * dt;
        s.position.y += s.userData.vy * spd * dt;
        s.position.z += s.userData.vz * spd * dt;
        if (Math.hypot(s.position.x, s.position.z) > 1.0) { s.userData.vx *= -1; s.userData.vz *= -1; }
        if (s.position.y > pistonY - 0.16 || s.position.y < -1.3) {
          s.position.y = Math.max(-1.28, Math.min(pistonY - 0.18, s.position.y));
          s.userData.vy *= -1;
        }
      });
    },
    resetCamera(controls) {
      camera.position.set(0.3, 2.8, 6.4);
      controls.target.set(0, -0.2, 0);
      controls.update();
    },
    getAnnotations(st) {
      return [
        { id: 'piston', name: 'Movable Piston', detail: `Sets enclosed gas volume V = ${(st?.p2 ?? 4).toFixed(1)} L`, anchor: [0, piston.position.y + 0.12, 0], color: '#CBD5E1', dx: -48, dy: -42 },
        { id: 'cylinder', name: 'Glass Cylinder', detail: 'Transparent chamber containing ideal gas sample', anchor: [-1.25, 0.1, 0], color: '#94A3B8', dx: -95, dy: -16 },
        { id: 'molecules', name: 'Gas Molecules', detail: 'Kinetic speed v_rms ∝ √T determines wall collisions', anchor: [gasSpheres[0].position.x, gasSpheres[0].position.y, gasSpheres[0].position.z], color: '#38BDF8', dx: -92, dy: 16 },
        { id: 'gauge', name: 'Pressure Gauge', detail: 'Manometer reading real-time pressure P = nRT / V', anchor: [1.78, -0.5, 0], color: '#22D3EE', dx: 18, dy: -20 },
        { id: 'burner', name: 'Heat Source / Burner', detail: `Thermal bath controlling temperature T = ${Math.round(st?.p1 ?? 320)} K`, anchor: [0, -1.48, 0.8], color: '#F97316', dx: 18, dy: 20 },
      ];
    },
  };
}
