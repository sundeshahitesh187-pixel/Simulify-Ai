import * as THREE from 'three';

const _vec = new THREE.Vector3();

/**
 * Projects a 3D world position into viewport pixel coordinates.
 * Returns { x, y, visible } where visible is false if clipped behind the camera.
 */
export function projectWorldToScreen(anchor, camera, width, height) {
  if (!anchor || !camera || width <= 0 || height <= 0) {
    return { x: 0, y: 0, visible: false };
  }
  if (Array.isArray(anchor)) {
    _vec.set(anchor[0] || 0, anchor[1] || 0, anchor[2] || 0);
  } else {
    _vec.copy(anchor);
  }
  _vec.project(camera);

  const visible = _vec.z >= -1 && _vec.z <= 1;
  const x = (_vec.x * 0.5 + 0.5) * width;
  const y = (-_vec.y * 0.5 + 0.5) * height;

  return {
    x,
    y,
    visible: visible && x >= -40 && x <= width + 40 && y >= -40 && y <= height + 40,
  };
}

/**
 * Computes crisp, non-overlapping 2D pill positions and leader-line attach points
 * for a list of 3D apparatus annotations.
 */
export function resolveLabelLayout(annotations, camera, width, height) {
  if (!Array.isArray(annotations) || !annotations.length || !camera || width <= 0 || height <= 0) {
    return [];
  }

  const placed = annotations.map((item, idx) => {
    const pt = projectWorldToScreen(item.anchor, camera, width, height);
    const labelText = String(item.name || `Part ${idx + 1}`);
    const boxW = Math.min(186, Math.max(72, Math.round(24 + labelText.length * 6.3)));
    const boxH = 21;

    // Preferred screen offset away from center or caller hint
    const hintDx = typeof item.dx === 'number' ? item.dx : pt.x < width * 0.48 ? -boxW - 14 : 18;
    const hintDy = typeof item.dy === 'number' ? item.dy : pt.y < height * 0.45 ? -34 : 16;

    const boxX = Math.max(8, Math.min(width - boxW - 8, pt.x + hintDx));
    const boxY = Math.max(8, Math.min(height - boxH - 8, pt.y + hintDy));

    return {
      id: item.id || `lbl-${idx}`,
      index: idx + 1,
      name: labelText,
      detail: item.detail || '',
      color: item.color || '#22D3EE',
      ax: pt.x,
      ay: pt.y,
      boxX,
      boxY,
      boxW,
      boxH,
      visible: pt.visible,
    };
  });

  // Sort top-to-bottom for deterministic collision separation
  const active = placed.filter((p) => p.visible).sort((a, b) => a.boxY - b.boxY);
  const padX = 6;
  const padY = 5;

  for (let pass = 0; pass < 7; pass++) {
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const a = active[i];
        const b = active[j];

        const overlapX = Math.min(a.boxX + a.boxW + padX, b.boxX + b.boxW + padX) - Math.max(a.boxX, b.boxX);
        const overlapY = Math.min(a.boxY + a.boxH + padY, b.boxY + b.boxH + padY) - Math.max(a.boxY, b.boxY);

        if (overlapX > 0 && overlapY > 0) {
          if (overlapY <= overlapX * 0.7 || pass < 4) {
            const push = overlapY * 0.55 + 1;
            a.boxY = Math.max(8, a.boxY - push);
            b.boxY = Math.min(height - b.boxH - 8, b.boxY + push);
          } else {
            const pushX = overlapX * 0.52 + 1;
            if (a.boxX <= b.boxX) {
              a.boxX = Math.max(8, a.boxX - pushX);
              b.boxX = Math.min(width - b.boxW - 8, b.boxX + pushX);
            } else {
              b.boxX = Math.max(8, b.boxX - pushX);
              a.boxX = Math.min(width - a.boxW - 8, a.boxX + pushX);
            }
          }
        }
      }
    }
  }

  // Clamp and compute crisp nearest border attach point (lx, ly) for leader line
  placed.forEach((p) => {
    p.boxX = Math.round(Math.max(8, Math.min(width - p.boxW - 8, p.boxX)));
    p.boxY = Math.round(Math.max(8, Math.min(height - p.boxH - 8, p.boxY)));
    p.lx = Math.max(p.boxX, Math.min(p.boxX + p.boxW, p.ax));
    p.ly = Math.max(p.boxY, Math.min(p.boxY + p.boxH, p.ay));
  });

  return placed;
}
