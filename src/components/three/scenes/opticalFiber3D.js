import * as THREE from 'three';
import { addLabBenchFloor, createGlowTexture } from '../threeLabHelpers.js';

export function buildOpticalFiberScene(scene, camera) {
  camera.position.set(0.6, 2.35, 8.2);
  addLabBenchFloor(scene, -1.65);

  const root = new THREE.Group();
  scene.add(root);

  const fiberStartX = -2.6;
  const fiberEndX = 3.4;
  const fiberLen = fiberEndX - fiberStartX;
  const fiberMidX = (fiberStartX + fiberEndX) / 2;
  const coreRadius = 0.42;
  const cladRadius = 0.78;

  // Optical bench base rail & pedestals
  const railMat = new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.75, roughness: 0.35 });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 1.4), railMat);
  rail.position.set(0.2, -1.56, 0);
  rail.receiveShadow = true;
  rail.castShadow = true;
  root.add(rail);

  const metalMat = new THREE.MeshStandardMaterial({ color: '#94A3B8', metalness: 0.9, roughness: 0.22 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.82, roughness: 0.32 });

  // Pedestals supporting ferrule connectors
  [-2.4, 3.2].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.45, 20), metalMat);
    post.position.set(px, -0.78, 0);
    post.castShadow = true;
    root.add(post);

    const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.36, 28), darkMetalMat);
    clamp.rotation.z = Math.PI / 2;
    clamp.position.set(px, 0, 0);
    clamp.castShadow = true;
    root.add(clamp);
  });

  // Left & Right SMA/FC Metallic Ferrule Connectors
  [fiberStartX - 0.18, fiberEndX + 0.18].forEach((fx) => {
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.46, 32), metalMat);
    ferrule.rotation.z = Math.PI / 2;
    ferrule.position.set(fx, 0, 0);
    ferrule.castShadow = true;
    root.add(ferrule);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.04, 12, 32), darkMetalMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(fx, 0, 0);
    root.add(ring);
  });

  // Translucent Glass Cladding (n2)
  const cladGeo = new THREE.CylinderGeometry(cladRadius, cladRadius, fiberLen, 36, 1, true);
  const cladMat = new THREE.MeshPhysicalMaterial({
    color: '#6366F1',
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.0,
    ior: 1.42,
    transmission: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cladMesh = new THREE.Mesh(cladGeo, cladMat);
  cladMesh.rotation.z = Math.PI / 2;
  cladMesh.position.set(fiberMidX, 0, 0);
  root.add(cladMesh);

  // Translucent High-Index Glass Core (n1)
  const coreGeo = new THREE.CylinderGeometry(coreRadius, coreRadius, fiberLen, 36, 1, true);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: '#22D3EE',
    transparent: true,
    opacity: 0.28,
    roughness: 0.05,
    ior: 1.52,
    transmission: 0.7,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.rotation.z = Math.PI / 2;
  coreMesh.position.set(fiberMidX, 0, 0);
  root.add(coreMesh);

  // Outer Protective Polymer Jacket (cutaway sleeve on right section so inner layers stay visible)
  const jacketGeo = new THREE.CylinderGeometry(0.88, 0.88, 2.1, 32, 1, false, 0, Math.PI * 1.42);
  const jacketMat = new THREE.MeshStandardMaterial({
    color: '#0F172A',
    roughness: 0.72,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const jacketMesh = new THREE.Mesh(jacketGeo, jacketMat);
  jacketMesh.rotation.z = Math.PI / 2;
  jacketMesh.rotation.x = 0.55;
  jacketMesh.position.set(2.05, 0, 0);
  jacketMesh.castShadow = true;
  root.add(jacketMesh);

  // Optical Detector / Power Meter housing at fiber output
  const detGroup = new THREE.Group();
  detGroup.position.set(4.15, -0.15, 0);
  const detBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.35, 1.05),
    new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.65, roughness: 0.35 })
  );
  detBody.castShadow = true;
  const detSensor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: '#0284C7', emissive: '#0EA5E9', emissiveIntensity: 0.6 })
  );
  detSensor.rotation.z = Math.PI / 2;
  detSensor.position.set(-0.38, 0.15, 0);
  detGroup.add(detBody, detSensor);
  root.add(detGroup);

  // Acceptance Cone wireframe/sheath at entry face
  const coneMat = new THREE.MeshBasicMaterial({
    color: '#10B981',
    transparent: true,
    opacity: 0.14,
    wireframe: true,
  });
  const acceptanceCone = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.7, 24, 1, true), coneMat);
  acceptanceCone.rotation.z = -Math.PI / 2;
  acceptanceCone.position.set(fiberStartX - 0.85, 0, 0);
  root.add(acceptanceCone);

  // Laser Emitter Diode Assembly
  const laserGroup = new THREE.Group();
  const diodeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.55, 20), darkMetalMat);
  diodeBody.rotation.z = Math.PI / 2;
  diodeBody.castShadow = true;
  laserGroup.add(diodeBody);
  const diodeTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.08, 16),
    new THREE.MeshBasicMaterial({ color: '#34D399' })
  );
  diodeTip.rotation.z = Math.PI / 2;
  diodeTip.position.x = 0.28;
  laserGroup.add(diodeTip);
  root.add(laserGroup);

  // Dynamic ray group (rebuilt smoothly when parameters change)
  const rayGroup = new THREE.Group();
  root.add(rayGroup);

  const glowTex = createGlowTexture('#6EE7B7');
  const sparkPool = [];
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#A7F3D0',
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.visible = false;
    root.add(sp);
    sparkPool.push(sp);
  }

  // Optical dust motes inside core
  const moteCount = 60;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = fiberStartX + Math.random() * fiberLen;
    const ang = Math.random() * Math.PI * 2;
    const r = Math.random() * (coreRadius * 0.85);
    motePositions[i * 3 + 1] = Math.cos(ang) * r;
    motePositions[i * 3 + 2] = Math.sin(ang) * r;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    size: 0.08,
    map: glowTex,
    color: '#BAE6FD',
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  root.add(motes);

  // Moving wavepacket photon orb
  const packetSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#FFFFFF',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  packetSprite.scale.set(0.45, 0.45, 1);
  root.add(packetSprite);

  let lastSig = '';
  let cachedPoints = [];

  function rebuildBeam(op) {
    while (rayGroup.children.length) {
      const c = rayGroup.children.pop();
      if (c.geometry) c.geometry.dispose();
      if (c.material) c.material.dispose();
    }
    sparkPool.forEach((s) => (s.visible = false));

    const srcDist = 1.65;
    const srcX = fiberStartX - Math.cos(op.iRad) * srcDist;
    const srcY = -Math.sin(op.iRad) * srcDist;
    laserGroup.position.set(srcX, srcY, 0);
    laserGroup.rotation.z = op.iRad;
    diodeTip.material.color.set(op.isTIR ? '#34D399' : '#F59E0B');

    const pts = [new THREE.Vector3(srcX, srcY, 0), new THREE.Vector3(fiberStartX, 0, 0)];
    const bounces = [];

    let cx = fiberStartX;
    let cy = 0;
    const slope = Math.tan(op.rRad);

    if (Math.abs(slope) < 0.004) {
      pts.push(new THREE.Vector3(fiberEndX, 0, 0));
    } else if (op.isTIR) {
      let dir = 1;
      for (let s = 0; s < 16; s++) {
        const targetY = dir * coreRadius;
        const dx = Math.abs((targetY - cy) / slope);
        if (cx + dx >= fiberEndX) {
          const rem = fiberEndX - cx;
          pts.push(new THREE.Vector3(fiberEndX, cy + dir * rem * slope, 0));
          break;
        }
        cx += dx;
        cy = targetY;
        const p = new THREE.Vector3(cx, cy, 0);
        pts.push(p);
        bounces.push(p);
        dir *= -1;
      }
    } else {
      const dx = Math.abs(coreRadius / slope);
      const hitX = Math.min(fiberEndX, fiberStartX + dx);
      const hitY = coreRadius;
      pts.push(new THREE.Vector3(hitX, hitY, 0));
      if (hitX < fiberEndX && op.validCore) {
        const sinRefract = Math.min(0.98, (op.n1 / op.n2) * Math.sin(Math.PI / 2 - op.rRad));
        const refractAng = Math.asin(sinRefract);
        const exitSlope = 1 / Math.max(0.2, Math.tan(refractAng));
        const leakLen = 1.05;
        pts.push(new THREE.Vector3(Math.min(fiberEndX, hitX + leakLen), hitY + leakLen * exitSlope, 0));
      }
    }

    cachedPoints = pts;
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.02);

    // Inner bright laser filament + outer volumetric glow sheath
    const coreBeamColor = op.isTIR ? '#6EE7B7' : '#FCD34D';
    const sheathColor = op.isTIR ? '#10B981' : '#F59E0B';

    const innerGeo = new THREE.TubeGeometry(curve, Math.max(24, pts.length * 10), 0.026, 8, false);
    const innerMat = new THREE.MeshBasicMaterial({
      color: coreBeamColor,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    rayGroup.add(new THREE.Mesh(innerGeo, innerMat));

    const outerGeo = new THREE.TubeGeometry(curve, Math.max(24, pts.length * 10), 0.085, 8, false);
    const outerMat = new THREE.MeshBasicMaterial({
      color: sheathColor,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    rayGroup.add(new THREE.Mesh(outerGeo, outerMat));

    bounces.slice(0, sparkPool.length).forEach((bp, i) => {
      sparkPool[i].position.copy(bp);
      sparkPool[i].visible = true;
      sparkPool[i].material.color.set(op.isTIR ? '#A7F3D0' : '#FBBF24');
    });
  }

  return {
    update(op, dt, elapsed) {
      // Update acceptance cone opening
      const coneScaleR = Math.max(0.15, Math.tan(Math.min(1.25, op.acceptRad)) * 1.7);
      acceptanceCone.scale.set(coneScaleR, 1, coneScaleR);
      acceptanceCone.visible = op.validCore;

      const sig = `${op.n1.toFixed(2)}_${op.n2.toFixed(2)}_${op.thetaI.toFixed(2)}`;
      if (sig !== lastSig) {
        lastSig = sig;
        rebuildBeam(op);
      }

      // Pulse TIR reflection sparks
      sparkPool.forEach((sp, idx) => {
        if (!sp.visible) return;
        const s = 0.28 + 0.14 * Math.sin(elapsed * 8 - idx * 0.9);
        sp.scale.set(s, s, 1);
      });

      // Animate photon packet along ray segments
      if (cachedPoints.length >= 2) {
        let total = 0;
        const segs = [];
        for (let i = 1; i < cachedPoints.length; i++) {
          const d = cachedPoints[i].distanceTo(cachedPoints[i - 1]);
          segs.push({ a: cachedPoints[i - 1], b: cachedPoints[i], d });
          total += d;
        }
        const travel = (elapsed * 3.8) % Math.max(0.1, total);
        let acc = 0;
        for (const sg of segs) {
          if (acc + sg.d >= travel) {
            const u = (travel - acc) / Math.max(0.001, sg.d);
            packetSprite.position.lerpVectors(sg.a, sg.b, u);
            break;
          }
          acc += sg.d;
        }
      }

      // Subtle drift of optical motes
      const attr = moteGeo.getAttribute('position');
      for (let i = 0; i < moteCount; i++) {
        let x = attr.getX(i) + dt * 0.18;
        if (x > fiberEndX) x = fiberStartX;
        attr.setX(i, x);
      }
      attr.needsUpdate = true;
    },
    resetCamera(controls) {
      camera.position.set(0.6, 2.35, 8.2);
      controls.target.set(0.6, 0, 0);
      controls.update();
    },
    getAnnotations(op) {
      const midPt = cachedPoints.length > 2 ? cachedPoints[Math.min(2, cachedPoints.length - 1)] : new THREE.Vector3(0.2, 0.25, 0);
      return [
        {
          id: 'laser',
          name: 'Laser Source',
          detail: `Coherent diode launched at θᵢ = ${op?.thetaI ?? 22}°`,
          anchor: [laserGroup.position.x, laserGroup.position.y + 0.16, 0],
          color: '#34D399',
          dx: -54,
          dy: -54,
        },
        {
          id: 'ferrule',
          name: 'Input Coupler / Ferrule',
          detail: 'Precision SMA/FC metallic alignment collar',
          anchor: [fiberStartX - 0.18, 0.92, 0],
          color: '#94A3B8',
          dx: -55,
          dy: -48,
        },
        {
          id: 'cone',
          name: 'Acceptance Cone (θa)',
          detail: `Light-gathering cone 2θa = ${((op?.acceptDeg ?? 32.8) * 2).toFixed(1)}°`,
          anchor: [fiberStartX - 0.85, -0.52, 0],
          color: '#10B981',
          dx: -68,
          dy: 32,
        },
        {
          id: 'core',
          name: `Core (n₁ = ${(op?.n1 ?? 1.52).toFixed(2)})`,
          detail: 'High-index silica glass waveguide guiding light via TIR',
          anchor: [-0.85, 0.16, 0],
          color: '#22D3EE',
          dx: -36,
          dy: -52,
        },
        {
          id: 'cladding',
          name: `Cladding (n₂ = ${(op?.n2 ?? 1.42).toFixed(2)})`,
          detail: 'Lower-index glass surround creating critical angle θc',
          anchor: [-0.15, -0.78, 0],
          color: '#818CF8',
          dx: -24,
          dy: 34,
        },
        {
          id: 'ray',
          name: op?.isTIR ? 'Incident & Reflected Ray (TIR)' : 'Refracted Leak Ray',
          detail: op?.isTIR ? 'Total internal reflection zig-zag bounces' : 'Ray exceeds acceptance cone and refracts out',
          anchor: [midPt.x, midPt.y, 0],
          color: op?.isTIR ? '#6EE7B7' : '#FBBF24',
          dx: 12,
          dy: -52,
        },
        {
          id: 'jacket',
          name: 'Protective Jacket',
          detail: 'Opaque polymer buffer sheath shielding glass cladding',
          anchor: [2.05, 0.88, 0],
          color: '#CBD5E1',
          dx: -16,
          dy: -48,
        },
        {
          id: 'detector',
          name: 'Detector / Power Meter',
          detail: `Photodiode receiver (${op?.eff ?? 100}% coupled output)`,
          anchor: [4.15, 0.54, 0],
          color: '#38BDF8',
          dx: -92,
          dy: -46,
        },
      ];
    },
  };
}
