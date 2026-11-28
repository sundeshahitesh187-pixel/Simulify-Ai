/**
 * Deterministic Blueprint Normalizer & Exact Mathematical/Scientific Evaluator
 * Maps any STEM topic + Groq scene_blueprint into one of 10 rich 3D archetypes,
 * domain-exact sliders, live telemetry metrics, and synchronized graph curves.
 */

export const ARCHETYPES = [
  'optics_ray',
  'mechanics_kinematics',
  'electromagnetism_circuit',
  'wave_oscillation',
  'thermodynamics_fluid',
  'chemistry_molecular',
  'biology_cellular',
  'astronomy_gravity',
  'math_3d_geometry',
  'cs_data_structure',
];

const ARCHETYPE_DEFAULTS = {
  optics_ray: {
    variant: 'convex_lens',
    sliders: [
      { id: 'p1', label: 'Object Distance u', unit: 'cm', min: 15, max: 80, step: 1, default: 36 },
      { id: 'p2', label: 'Focal Length f', unit: 'cm', min: 8, max: 30, step: 1, default: 16 },
      { id: 'p3', label: 'Refractive Index n', unit: '', min: 1.2, max: 2.0, step: 0.05, default: 1.5 },
    ],
    graph: {
      title: 'Image Distance v vs Object Distance u',
      x_label: 'Object Distance u (cm)',
      y_label: 'Image Distance v (cm)',
      x_min: 15,
      x_max: 80,
      y_min: 0,
      y_max: 100,
      formula_kind: 'lens_image',
      formula_display: '1/v = 1/f - 1/u',
    },
    metrics: [
      { label: 'Image Distance v', unit: 'cm', kind: 'lens_v' },
      { label: 'Magnification m', unit: '×', kind: 'lens_m' },
      { label: 'Optical Power', unit: 'D', kind: 'lens_power' },
    ],
  },
  mechanics_kinematics: {
    variant: 'projectile',
    sliders: [
      { id: 'p1', label: 'Launch Speed v₀', unit: 'm/s', min: 8, max: 45, step: 1, default: 24 },
      { id: 'p2', label: 'Launch Angle θ', unit: '°', min: 10, max: 80, step: 1, default: 45 },
      { id: 'p3', label: 'Gravity g', unit: 'm/s²', min: 1.6, max: 20, step: 0.2, default: 9.8 },
    ],
    graph: {
      title: 'Trajectory Height y(x) vs Range x',
      x_label: 'Horizontal Range x (m)',
      y_label: 'Height y (m)',
      x_min: 0,
      x_max: 120,
      y_min: 0,
      y_max: 55,
      formula_kind: 'projectile_y',
      formula_display: 'y = x tanθ - gx²/(2v₀²cos²θ)',
    },
    metrics: [
      { label: 'Max Range R', unit: 'm', kind: 'proj_range' },
      { label: 'Max Height H', unit: 'm', kind: 'proj_height' },
      { label: 'Flight Time T', unit: 's', kind: 'proj_time' },
    ],
  },
  electromagnetism_circuit: {
    variant: 'solenoid',
    sliders: [
      { id: 'p1', label: 'Current I', unit: 'A', min: 0.5, max: 10, step: 0.5, default: 4.0 },
      { id: 'p2', label: 'Coil Turns N', unit: '', min: 50, max: 500, step: 25, default: 200 },
      { id: 'p3', label: 'Magnet Speed v', unit: 'm/s', min: 0.5, max: 5.0, step: 0.25, default: 2.0 },
    ],
    graph: {
      title: 'Magnetic Flux B & Induced EMF vs Current',
      x_label: 'Coil Current I (A)',
      y_label: 'Field B (mT)',
      x_min: 0,
      x_max: 10,
      y_min: 0,
      y_max: 30,
      formula_kind: 'solenoid_b',
      formula_display: 'B = μ₀ · n · I',
    },
    metrics: [
      { label: 'Magnetic Field B', unit: 'mT', kind: 'mag_b' },
      { label: 'Peak EMF ε', unit: 'V', kind: 'emf_peak' },
      { label: 'Magnetic Energy', unit: 'mJ', kind: 'mag_energy' },
    ],
  },
  wave_oscillation: {
    variant: 'standing_wave',
    sliders: [
      { id: 'p1', label: 'Frequency f', unit: 'Hz', min: 1, max: 12, step: 0.5, default: 4.0 },
      { id: 'p2', label: 'Amplitude A', unit: 'cm', min: 2, max: 20, step: 1, default: 10 },
      { id: 'p3', label: 'Wave Speed v', unit: 'm/s', min: 5, max: 40, step: 1, default: 16 },
    ],
    graph: {
      title: 'Wave Profile y(x) = A sin(kx - ωt)',
      x_label: 'Position x (m)',
      y_label: 'Displacement y (cm)',
      x_min: 0,
      x_max: 10,
      y_min: -22,
      y_max: 22,
      formula_kind: 'shm_wave',
      formula_display: 'λ = v / f,  y = A sin(2πx/λ)',
    },
    metrics: [
      { label: 'Wavelength λ', unit: 'm', kind: 'wave_lambda' },
      { label: 'Period T', unit: 's', kind: 'wave_period' },
      { label: 'Angular ω', unit: 'rad/s', kind: 'wave_omega' },
    ],
  },
  thermodynamics_fluid: {
    variant: 'piston_gas',
    sliders: [
      { id: 'p1', label: 'Temperature T', unit: 'K', min: 200, max: 600, step: 10, default: 320 },
      { id: 'p2', label: 'Volume V', unit: 'L', min: 1.0, max: 10.0, step: 0.5, default: 4.0 },
      { id: 'p3', label: 'Moles n', unit: 'mol', min: 0.5, max: 3.0, step: 0.25, default: 1.0 },
    ],
    graph: {
      title: 'Isotherm Pressure P vs Volume V (PV = nRT)',
      x_label: 'Volume V (L)',
      y_label: 'Pressure P (atm)',
      x_min: 1,
      x_max: 10,
      y_min: 0,
      y_max: 50,
      formula_kind: 'ideal_gas_pv',
      formula_display: 'P = nRT / V',
    },
    metrics: [
      { label: 'Pressure P', unit: 'atm', kind: 'gas_p' },
      { label: 'Avg KE', unit: 'kJ/mol', kind: 'gas_ke' },
      { label: 'RMS Speed Factor', unit: '×', kind: 'gas_vrms' },
    ],
  },
  chemistry_molecular: {
    variant: 'atom_orbitals',
    sliders: [
      { id: 'p1', label: 'Temperature T', unit: 'K', min: 250, max: 500, step: 10, default: 310 },
      { id: 'p2', label: 'Reactant Conc [A]', unit: 'M', min: 0.2, max: 2.5, step: 0.1, default: 1.2 },
      { id: 'p3', label: 'Activation Ea', unit: 'kJ', min: 15, max: 60, step: 2, default: 30 },
    ],
    graph: {
      title: 'Reaction Rate k vs Temperature (Arrhenius)',
      x_label: 'Temperature T (K)',
      y_label: 'Reaction Rate (M/s)',
      x_min: 250,
      x_max: 500,
      y_min: 0,
      y_max: 3.5,
      formula_kind: 'arrhenius_rate',
      formula_display: 'Rate = A[A] exp(-Ea / RT)',
    },
    metrics: [
      { label: 'Rate v', unit: 'M/s', kind: 'chem_rate' },
      { label: 'Half-Life t½', unit: 's', kind: 'chem_half' },
      { label: 'Boltzmann Factor', unit: '%', kind: 'chem_boltz' },
    ],
  },
  biology_cellular: {
    variant: 'dna_helix',
    sliders: [
      { id: 'p1', label: 'Substrate / Stimulus', unit: '%', min: 5, max: 100, step: 5, default: 65 },
      { id: 'p2', label: 'Temperature', unit: '°C', min: 10, max: 45, step: 1, default: 30 },
      { id: 'p3', label: 'Enzyme / Rate Gain', unit: '×', min: 0.4, max: 2.0, step: 0.1, default: 1.2 },
    ],
    graph: {
      title: 'Physiological Activity vs Stimulus (Michaelis-Menten)',
      x_label: 'Stimulus / Substrate (%)',
      y_label: 'Activity Rate (u/s)',
      x_min: 0,
      x_max: 100,
      y_min: 0,
      y_max: 100,
      formula_kind: 'michaelis_menten',
      formula_display: 'v = Vmax · [S] / (Km + [S])',
    },
    metrics: [
      { label: 'Activity Rate', unit: 'u/s', kind: 'bio_rate' },
      { label: 'Thermal Efficiency', unit: '%', kind: 'bio_eff' },
      { label: 'Flux Yield', unit: 'u', kind: 'bio_yield' },
    ],
  },
  astronomy_gravity: {
    variant: 'planetary_orbit',
    sliders: [
      { id: 'p1', label: 'Semi-Major Axis a', unit: 'AU', min: 0.4, max: 5.0, step: 0.1, default: 1.5 },
      { id: 'p2', label: 'Central Mass M', unit: 'M☉', min: 0.5, max: 3.0, step: 0.1, default: 1.0 },
      { id: 'p3', label: 'Eccentricity e', unit: '', min: 0.0, max: 0.65, step: 0.05, default: 0.25 },
    ],
    graph: {
      title: 'Orbital Speed v vs Distance r (Kepler / Vis-Viva)',
      x_label: 'Orbital Radius a (AU)',
      y_label: 'Orbital Speed (km/s)',
      x_min: 0.4,
      x_max: 5.0,
      y_min: 0,
      y_max: 80,
      formula_kind: 'kepler_velocity',
      formula_display: 'v = √(GM/r),  T² = a³/M',
    },
    metrics: [
      { label: 'Orbital Speed', unit: 'km/s', kind: 'astro_v' },
      { label: 'Period T', unit: 'yr', kind: 'astro_t' },
      { label: 'Gravity Ratio', unit: 'g⊕', kind: 'astro_g' },
    ],
  },
  math_3d_geometry: {
    variant: 'surface_plot',
    sliders: [
      { id: 'p1', label: 'Coefficient a', unit: '', min: -3.0, max: 3.0, step: 0.2, default: 1.0 },
      { id: 'p2', label: 'Coefficient b', unit: '', min: -6.0, max: 6.0, step: 0.5, default: -2.0 },
      { id: 'p3', label: 'Inspect x₀', unit: '', min: -5.0, max: 5.0, step: 0.25, default: 1.5 },
    ],
    graph: {
      title: 'Function y = ax² + bx & Slope dy/dx',
      x_label: 'x',
      y_label: 'f(x)',
      x_min: -5,
      x_max: 5,
      y_min: -12,
      y_max: 16,
      formula_kind: 'quadratic_parabola',
      formula_display: "f(x) = ax² + bx,  f'(x) = 2ax + b",
    },
    metrics: [
      { label: 'f(x₀)', unit: '', kind: 'math_fx' },
      { label: "Slope f'(x₀)", unit: '', kind: 'math_dfx' },
      { label: 'Vertex x', unit: '', kind: 'math_vx' },
    ],
  },
  cs_data_structure: {
    variant: 'binary_tree',
    sliders: [
      { id: 'p1', label: 'Input Size N', unit: 'items', min: 4, max: 32, step: 2, default: 14 },
      { id: 'p2', label: 'Step Speed', unit: '×', min: 0.5, max: 3.0, step: 0.25, default: 1.25 },
      { id: 'p3', label: 'Branch / Load', unit: '', min: 0.2, max: 1.0, step: 0.1, default: 0.7 },
    ],
    graph: {
      title: 'Operations O(n log n) vs O(n²) Scaling',
      x_label: 'Input Size N',
      y_label: 'Operations',
      x_min: 4,
      x_max: 32,
      y_min: 0,
      y_max: 520,
      formula_kind: 'complexity_nlogn',
      formula_display: 'T(N) ≈ N log₂(N)',
    },
    metrics: [
      { label: 'N log₂N Ops', unit: 'ops', kind: 'cs_ops' },
      { label: 'Tree Depth', unit: 'lvls', kind: 'cs_depth' },
      { label: 'Throughput', unit: 'ops/s', kind: 'cs_tp' },
    ],
  },
};

function inferArchetypeAndVariant(topic = '', subject = '') {
  const hay = `${topic} ${subject}`.toLowerCase();

  if (/photo|chloroplast|leaf/.test(hay)) return { archetype: 'biology_cellular', variant: 'chloroplast' };
  if (/dna|helix|rna|gene|replicat/.test(hay)) return { archetype: 'biology_cellular', variant: 'dna_helix' };
  if (/neuron|synapse|axon|action potential|brain/.test(hay)) return { archetype: 'biology_cellular', variant: 'neuron' };
  if (/heart|cardiac|blood|pump|circulat/.test(hay)) return { archetype: 'biology_cellular', variant: 'heart_pump' };
  if (/bio|cell|enzyme|osmosis|mitosis|respir/.test(hay)) return { archetype: 'biology_cellular', variant: 'dna_helix' };

  if (/doppler|siren|redshift/.test(hay)) return { archetype: 'wave_oscillation', variant: 'doppler' };
  if (/wave|standing|interference|harmonic|sound|oscillat|frequency/.test(hay)) return { archetype: 'wave_oscillation', variant: 'standing_wave' };

  if (/prism|dispers|rainbow/.test(hay)) return { archetype: 'optics_ray', variant: 'prism' };
  if (/lens|focal|magnif|camera|microscope/.test(hay)) return { archetype: 'optics_ray', variant: 'convex_lens' };
  if (/mirror|reflect|snell|refract|sky|ray|optic|laser|light/.test(hay)) return { archetype: 'optics_ray', variant: 'snell' };

  if (/bernoulli|venturi|fluid|pipe|flow|streamline/.test(hay)) return { archetype: 'thermodynamics_fluid', variant: 'bernoulli_pipe' };
  if (/gas|boyle|charles|ideal|piston|thermo|heat|carnot|entropy|pressure/.test(hay)) return { archetype: 'thermodynamics_fluid', variant: 'piston_gas' };

  if (/titrat|acid|base|ph\b/.test(hay)) return { archetype: 'chemistry_molecular', variant: 'titration' };
  if (/bohr|atom|orbital|electron|quantum|hydrogen/.test(hay)) return { archetype: 'chemistry_molecular', variant: 'atom_orbitals' };
  if (/h2o|water|co2|molecule|bond|chem|react|catalyst|mole/.test(hay)) return { archetype: 'chemistry_molecular', variant: 'molecule_h2o' };

  if (/kepler|orbit|planet|solar|star|gravity well|black hole|satellite|moon|earth/.test(hay)) {
    return { archetype: 'astronomy_gravity', variant: /well|black/.test(hay) ? 'gravity_well' : 'planetary_orbit' };
  }

  if (/incline|ramp|friction|pulley/.test(hay)) return { archetype: 'mechanics_kinematics', variant: 'inclined_plane' };
  if (/spring|hooke|shm/.test(hay)) return { archetype: 'mechanics_kinematics', variant: 'spring_mass' };
  if (/projectile|force|newton|momentum|kinematic|torque|motion|accel|velocity|gravity/.test(hay)) {
    return { archetype: 'mechanics_kinematics', variant: 'projectile' };
  }

  if (/faraday|solenoid|induct|magnet|flux|transformer|motor/.test(hay)) return { archetype: 'electromagnetism_circuit', variant: 'solenoid' };
  if (/circuit|volt|current|ohm|resist|capacit|diode|kirchhoff|electric/.test(hay)) return { archetype: 'electromagnetism_circuit', variant: 'dc_loop' };

  if (/pythag|triangle|hypotenuse/.test(hay)) return { archetype: 'math_3d_geometry', variant: 'pythagoras' };
  if (/conic|ellipse|hyperbola|parabola cone/.test(hay)) return { archetype: 'math_3d_geometry', variant: 'conic' };
  if (/math|solve|equat|deriv|integr|calc|sin|cos|tan|trig|graph|poly|matrix|vector|x²/.test(hay) || subject === 'Maths') {
    return { archetype: 'math_3d_geometry', variant: 'surface_plot' };
  }

  if (/tree|bst|avl|heap/.test(hay)) return { archetype: 'cs_data_structure', variant: 'binary_tree' };
  if (/graph|dijkstra|bfs|dfs|network|packet|router/.test(hay)) return { archetype: 'cs_data_structure', variant: 'graph_network' };
  if (/sort|search|array|algo|hash|stack|queue/.test(hay) || subject === 'CS') return { archetype: 'cs_data_structure', variant: 'sorting_bars' };

  return { archetype: 'mechanics_kinematics', variant: 'projectile' };
}

const VARIANT_DEFAULTS = {
  prism: {
    sliders: [
      { id: 'p1', label: 'Incident Angle θᵢ', unit: '°', min: 10, max: 80, step: 1, default: 42 },
      { id: 'p2', label: 'Refractive Index n', unit: '', min: 1.2, max: 2.2, step: 0.05, default: 1.52 },
      { id: 'p3', label: 'Dispersion Strength', unit: '×', min: 0.5, max: 3.0, step: 0.1, default: 1.4 },
    ],
    graph: {
      title: "Snell's Law Refracted Angle θᵣ vs θᵢ",
      x_label: 'Incident θᵢ (°)',
      y_label: 'Refracted θᵣ (°)',
      x_min: 0,
      x_max: 85,
      y_min: 0,
      y_max: 65,
      formula_kind: 'snell',
      formula_display: 'n₁ sin(θᵢ) = n₂ sin(θᵣ)',
    },
  },
  snell: {
    sliders: [
      { id: 'p1', label: 'Incident Angle θᵢ', unit: '°', min: 5, max: 85, step: 1, default: 38 },
      { id: 'p2', label: 'Refractive Index n₂', unit: '', min: 1.1, max: 2.4, step: 0.05, default: 1.5 },
      { id: 'p3', label: 'Beam Intensity', unit: '%', min: 20, max: 100, step: 5, default: 85 },
    ],
    graph: {
      title: "Snell's Law Refracted Angle θᵣ vs θᵢ",
      x_label: 'Incident θᵢ (°)',
      y_label: 'Refracted θᵣ (°)',
      x_min: 0,
      x_max: 85,
      y_min: 0,
      y_max: 65,
      formula_kind: 'snell',
      formula_display: 'n₁ sin(θᵢ) = n₂ sin(θᵣ)',
    },
  },
  titration: {
    sliders: [
      { id: 'p1', label: 'Base Added Vb', unit: 'mL', min: 0, max: 50, step: 0.5, default: 25 },
      { id: 'p2', label: 'Base Molarity Mb', unit: 'M', min: 0.05, max: 0.5, step: 0.05, default: 0.1 },
      { id: 'p3', label: 'Equiv. Volume Veq', unit: 'mL', min: 15, max: 35, step: 1, default: 25 },
    ],
    graph: {
      title: 'Acid-Base Titration Curve pH vs Base Added',
      x_label: 'Base Volume Vb (mL)',
      y_label: 'Solution pH',
      x_min: 0,
      x_max: 50,
      y_min: 0,
      y_max: 14,
      formula_kind: 'titration_ph',
      formula_display: 'pH = pKₐ + log([A⁻]/[HA])',
    },
  },
  pythagoras: {
    sliders: [
      { id: 'p1', label: 'Side a', unit: 'u', min: 1, max: 12, step: 0.5, default: 3 },
      { id: 'p2', label: 'Side b', unit: 'u', min: 1, max: 12, step: 0.5, default: 4 },
      { id: 'p3', label: 'Scale Factor k', unit: '×', min: 0.5, max: 2.0, step: 0.1, default: 1.0 },
    ],
    graph: {
      title: 'Hypotenuse c = √(a² + b²) vs Side a',
      x_label: 'Side a (u)',
      y_label: 'Hypotenuse c (u)',
      x_min: 1,
      x_max: 12,
      y_min: 0,
      y_max: 18,
      formula_kind: 'pythagoras_hyp',
      formula_display: 'c² = a² + b²',
    },
  },
};

export function normalizeBlueprint(rawBp, topic = '', subject = '') {
  const inferred = inferArchetypeAndVariant(topic, subject);
  const archetype = ARCHETYPES.includes(rawBp?.archetype) ? rawBp.archetype : inferred.archetype;
  const variant = rawBp?.variant || inferred.variant;
  const baseArch = ARCHETYPE_DEFAULTS[archetype];
  const variantOverride = !rawBp?.graph?.formula_kind ? VARIANT_DEFAULTS[variant] : null;
  const base = variantOverride
    ? {
        ...baseArch,
        sliders: variantOverride.sliders || baseArch.sliders,
        graph: variantOverride.graph || baseArch.graph,
      }
    : baseArch;

  const sliders =
    Array.isArray(rawBp?.sliders) && rawBp.sliders.length >= 2
      ? rawBp.sliders.slice(0, 4).map((s, idx) => {
          const min = Number.isFinite(Number(s.min)) ? Number(s.min) : 0;
          const max = Number.isFinite(Number(s.max)) && Number(s.max) > min ? Number(s.max) : min + 100;
          const def = Number.isFinite(Number(s.default)) ? Math.min(max, Math.max(min, Number(s.default))) : (min + max) / 2;
          return {
            id: `p${idx + 1}`,
            label: String(s.label || `Parameter ${idx + 1}`),
            unit: String(s.unit || ''),
            min,
            max,
            step: Number(s.step) > 0 ? Number(s.step) : Number(((max - min) / 40).toFixed(2)) || 1,
            default: def,
          };
        })
      : base.sliders;

  const graph = {
    title: rawBp?.graph?.title || base.graph.title,
    x_label: rawBp?.graph?.x_label || base.graph.x_label,
    y_label: rawBp?.graph?.y_label || base.graph.y_label,
    x_min: Number.isFinite(Number(rawBp?.graph?.x_min)) ? Number(rawBp.graph.x_min) : base.graph.x_min,
    x_max: Number.isFinite(Number(rawBp?.graph?.x_max)) ? Number(rawBp.graph.x_max) : base.graph.x_max,
    y_min: Number.isFinite(Number(rawBp?.graph?.y_min)) ? Number(rawBp.graph.y_min) : base.graph.y_min,
    y_max: Number.isFinite(Number(rawBp?.graph?.y_max)) ? Number(rawBp.graph.y_max) : base.graph.y_max,
    formula_kind: rawBp?.graph?.formula_kind || base.graph.formula_kind,
    formula_display: rawBp?.graph?.formula_display || base.graph.formula_display,
  };

  const metrics =
    Array.isArray(rawBp?.metrics) && rawBp.metrics.length >= 2
      ? rawBp.metrics.slice(0, 4)
      : base.metrics;

  const apparatus_labels = Array.isArray(rawBp?.apparatus_labels)
    ? rawBp.apparatus_labels
        .slice(0, 8)
        .filter((item) => item && item.name)
        .map((item) => ({
          name: String(item.name).slice(0, 42),
          role: String(item.role || '').slice(0, 96),
        }))
    : [];

  return {
    archetype,
    variant,
    accent_color: rawBp?.accent_color || '#06B6D4',
    sliders,
    graph,
    metrics,
    apparatus_labels,
  };
}

export function evaluateBlueprint(bp, vals) {
  const p1 = Number(vals.p1 ?? bp.sliders[0]?.default ?? 10);
  const p2 = Number(vals.p2 ?? bp.sliders[1]?.default ?? 10);
  const p3 = Number(vals.p3 ?? bp.sliders[2]?.default ?? 10);
  const kind = bp.graph.formula_kind;

  // Compute exact curve points y = f(x) + operating dot + telemetry metrics
  let curveFn;
  let opX = p1;
  let metricsOut = [];

  if (kind === 'lens_image') {
    const f = Math.max(1, p2);
    curveFn = (u) => {
      const denom = u - f;
      return Math.abs(denom) < 0.8 ? 95 : Math.min(100, Math.max(-40, (u * f) / denom));
    };
    const v = Math.abs(p1 - f) < 0.4 ? 999 : (p1 * f) / (p1 - f);
    const m = -v / Math.max(1, p1);
    const power = 100 / f;
    metricsOut = [
      { label: 'Image Dist v', value: `${v.toFixed(1)} cm` },
      { label: 'Magnification', value: `${m.toFixed(2)}×` },
      { label: 'Power', value: `${power.toFixed(1)} D` },
    ];
  } else if (kind === 'snell') {
    const n = Math.max(1.01, p2);
    curveFn = (angDeg) => (Math.asin(Math.min(0.999, Math.sin((angDeg * Math.PI) / 180) / n)) * 180) / Math.PI;
    const rDeg = curveFn(p1);
    const crit = n > 1 ? (Math.asin(1 / n) * 180) / Math.PI : 90;
    metricsOut = [
      { label: 'Refracted θᵣ', value: `${rDeg.toFixed(1)}°` },
      { label: 'Critical θc', value: `${crit.toFixed(1)}°` },
      { label: 'Speed v', value: `${(3.0 / n).toFixed(2)}×10⁸ m/s` },
    ];
  } else if (kind === 'projectile_y') {
    const v0 = Math.max(2, p1);
    const rad = (Math.max(5, Math.min(85, p2)) * Math.PI) / 180;
    const g = Math.max(1, p3);
    const vx = v0 * Math.cos(rad);
    const vy = v0 * Math.sin(rad);
    const tFlight = (2 * vy) / g;
    const range = vx * tFlight;
    const maxH = (vy * vy) / (2 * g);
    curveFn = (x) => Math.max(0, x * Math.tan(rad) - (g * x * x) / (2 * vx * vx));
    opX = range * 0.5;
    metricsOut = [
      { label: 'Max Range R', value: `${range.toFixed(1)} m` },
      { label: 'Max Height H', value: `${maxH.toFixed(1)} m` },
      { label: 'Flight Time T', value: `${tFlight.toFixed(2)} s` },
    ];
  } else if (kind === 'solenoid_b') {
    const turns = Math.max(10, p2);
    curveFn = (curr) => curr * (turns / 200) * 2.5;
    const B = curveFn(p1);
    const emf = 0.05 * turns * p3 * 0.02;
    metricsOut = [
      { label: 'Field B', value: `${B.toFixed(2)} mT` },
      { label: 'Induced EMF', value: `${emf.toFixed(2)} V` },
      { label: 'Flux Φ', value: `${(B * 0.4).toFixed(2)} mWb` },
    ];
  } else if (kind === 'shm_wave' || kind === 'doppler_shift' || kind === 'trig_wave') {
    const f = Math.max(0.5, p1);
    const A = p2;
    const v = Math.max(1, p3);
    const lambda = v / f;
    curveFn = (x) => A * Math.sin((2 * Math.PI * x) / Math.max(0.5, lambda));
    opX = lambda * 0.25;
    metricsOut = [
      { label: 'Wavelength λ', value: `${lambda.toFixed(2)} m` },
      { label: 'Period T', value: `${(1 / f).toFixed(3)} s` },
      { label: 'Angular ω', value: `${(2 * Math.PI * f).toFixed(1)} rad/s` },
    ];
  } else if (kind === 'ideal_gas_pv' || kind === 'bernoulli_v') {
    const T = Math.max(100, p1);
    const n = Math.max(0.2, p3);
    const R = 0.0821;
    curveFn = (vol) => (n * R * T) / Math.max(0.4, vol);
    opX = p2;
    const P = curveFn(p2);
    metricsOut = [
      { label: 'Pressure P', value: `${P.toFixed(2)} atm` },
      { label: 'Avg KE', value: `${(1.5 * 8.314 * T / 1000).toFixed(2)} kJ` },
      { label: 'PV Product', value: `${(P * p2).toFixed(1)} L·atm` },
    ];
  } else if (kind === 'arrhenius_rate') {
    const conc = Math.max(0.1, p2);
    const Ea = Math.max(5, p3);
    curveFn = (tempK) => 4.2 * conc * Math.exp(-Ea / (0.008314 * Math.max(180, tempK) * 3.5));
    const rate = curveFn(p1);
    metricsOut = [
      { label: 'Rate v', value: `${rate.toFixed(3)} M/s` },
      { label: 'Half-Life t½', value: `${(0.693 / Math.max(0.01, rate)).toFixed(1)} s` },
      { label: 'Temp T', value: `${p1.toFixed(0)} K` },
    ];
  } else if (kind === 'titration_ph') {
    const conc = Math.max(0.02, p2);
    const veq = Math.max(5, p3);
    const steepness = 0.55 + conc * 2.2;
    curveFn = (vb) => 1.4 + 11.2 / (1 + Math.exp(-steepness * (vb - veq)));
    const ph = curveFn(p1);
    metricsOut = [
      { label: 'Solution pH', value: ph.toFixed(2) },
      { label: 'Equiv. Vol', value: `${veq.toFixed(1)} mL` },
      { label: 'State', value: ph < 6.5 ? 'Acidic' : ph > 7.5 ? 'Basic' : 'Neutral' },
    ];
  } else if (kind === 'michaelis_menten') {
    const tempFac = Math.exp(-Math.pow((p2 - 30) / 14, 2));
    curveFn = (s) => Math.min(100, (s / (s + 22)) * 95 * tempFac * Math.max(0.3, p3 * 0.6));
    const rate = curveFn(p1);
    metricsOut = [
      { label: 'Activity Rate', value: `${rate.toFixed(1)} u/s` },
      { label: 'Thermal Eff.', value: `${Math.round(tempFac * 100)}%` },
      { label: 'Yield', value: `${(rate * 0.16).toFixed(2)} u` },
    ];
  } else if (kind === 'kepler_velocity') {
    const M = Math.max(0.2, p2);
    curveFn = (rAU) => 29.78 * Math.sqrt(M / Math.max(0.25, rAU));
    const vOrb = curveFn(p1);
    const period = Math.sqrt(Math.pow(p1, 3) / M);
    metricsOut = [
      { label: 'Orbital Speed', value: `${vOrb.toFixed(2)} km/s` },
      { label: 'Period T', value: `${period.toFixed(2)} yr` },
      { label: 'Eccentricity', value: p3.toFixed(2) },
    ];
  } else if (kind === 'quadratic_parabola') {
    const a = Math.abs(p1) < 0.05 ? 0.2 : p1;
    const b = p2;
    curveFn = (x) => a * x * x + b * x;
    opX = p3;
    const fx = curveFn(p3);
    const dfx = 2 * a * p3 + b;
    metricsOut = [
      { label: 'f(x₀)', value: fx.toFixed(2) },
      { label: "Slope f'(x₀)", value: dfx.toFixed(2) },
      { label: 'Vertex x', value: (-b / (2 * a)).toFixed(2) },
    ];
  } else if (kind === 'pythagoras_hyp') {
    const b = Math.max(0.5, p2);
    const k = Math.max(0.2, p3);
    curveFn = (a) => k * Math.hypot(a, b);
    const hyp = curveFn(p1);
    metricsOut = [
      { label: 'Hypotenuse c', value: `${hyp.toFixed(2)} u` },
      { label: 'Area (½ab)', value: `${(0.5 * p1 * b * k * k).toFixed(2)} u²` },
      { label: 'Angle θ', value: `${((Math.atan2(b, Math.max(0.1, p1)) * 180) / Math.PI).toFixed(1)}°` },
    ];
  } else if (kind === 'complexity_nlogn') {
    curveFn = (n) => Math.max(1, n * Math.log2(Math.max(2, n)));
    const ops = curveFn(p1);
    metricsOut = [
      { label: 'N log₂N Ops', value: `${Math.round(ops)}` },
      { label: 'Tree Depth', value: `${Math.ceil(Math.log2(Math.max(2, p1)))}` },
      { label: 'Throughput', value: `${Math.round(p2 * p3 * 120)} /s` },
    ];
  } else {
    // Fallback proportional curve
    curveFn = (x) => (p1 * 0.5 + x * 0.6) * (p3 / 10);
    metricsOut = [
      { label: 'Output A', value: curveFn(p1).toFixed(2) },
      { label: 'Param 2', value: String(p2) },
      { label: 'Param 3', value: String(p3) },
    ];
  }

  // Auto-fit y bounds cleanly if curve exceeds static defaults
  const xMin = bp.graph.x_min;
  const xMax = bp.graph.x_max > xMin ? bp.graph.x_max : xMin + 10;
  const samples = [];
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i <= 72; i++) {
    const x = xMin + (i / 72) * (xMax - xMin);
    const y = curveFn(x);
    if (Number.isFinite(y)) {
      samples.push({ x, y });
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (!Number.isFinite(minY) || !Number.isFinite(maxY)) {
    minY = 0;
    maxY = 10;
  }
  const padY = Math.max(1, (maxY - minY) * 0.15);
  const clampedOpX = Math.max(xMin, Math.min(xMax, opX));
  const opY = curveFn(clampedOpX);

  return {
    samples,
    xMin,
    xMax,
    yMin: minY >= 0 && minY < maxY * 0.25 ? 0 : minY - padY,
    yMax: maxY + padY,
    opX: clampedOpX,
    opY: Number.isFinite(opY) ? opY : 0,
    metrics: metricsOut,
  };
}
