import katex from 'katex';

/**
 * Common scientific variable definitions and SI units dictionary.
 * Used to auto-generate crisp variable legends when not explicitly provided.
 */
const VARIABLE_DEFINITIONS = {
  f: 'Frequency (Hz)',
  fr: 'Resonant Frequency (Hz)',
  L: 'Inductance (H / mH)',
  C: 'Capacitance (F / μF)',
  R: 'Resistance (Ω)',
  Z: 'Total Impedance (Ω)',
  XL: 'Inductive Reactance (Ω)',
  XC: 'Capacitive Reactance (Ω)',
  V: 'Voltage / Potential Difference (V)',
  I: 'Electric Current (A / mA)',
  P: 'Power (W)',
  G: 'Conductance (mS / S)',
  Q: 'Quality Factor (Selectivity)',
  n1: 'Core Refractive Index',
  n2: 'Cladding Refractive Index',
  NA: 'Numerical Aperture',
  theta: 'Angle (° / rad)',
  thetaI: 'Launch / Incident Angle (°)',
  thetaR: 'Refracted Angle (°)',
  thetaA: 'Acceptance Half-Angle (°)',
  thetaC: 'Critical Angle (°)',
  phi: 'Internal Wall Angle (°)',
  T: 'Time Period (s) or Temperature (K / °C)',
  g: 'Acceleration Due to Gravity (m/s²)',
  omega: 'Angular Frequency (rad/s)',
  v: 'Velocity / Speed (m/s)',
  vMax: 'Maximum Velocity (m/s)',
  lambda: 'Wavelength (m / nm)',
  k: 'Wave Number or Rate Constant',
  A: 'Amplitude or Area or Apex Angle',
  a: 'Leading Coefficient or Semi-Major Axis',
  b: 'Linear Coefficient or Semi-Minor Axis',
  c: 'Constant Term or Speed of Light (m/s)',
  Delta: 'Discriminant (b² - 4ac)',
  x: 'Horizontal Coordinate / Position',
  y: 'Vertical Coordinate / Function Value',
  t: 'Time Elapsed (s)',
  m: 'Mass (kg) or Magnification',
  N: 'Number of Turns or Input Size',
  B: 'Magnetic Flux Density (T / mT)',
  E: 'Electric Field (V/m) or Energy (J)',
  n: 'Number of Moles or Input Size',
  Rate: 'Reaction / Fixation Rate',
  CO2: 'Carbon Dioxide Concentration (ppm)',
  H2O: 'Water Molecules',
  O2: 'Oxygen Output Gas',
  pH: 'Potential of Hydrogen (-log[H⁺])',
};

/**
 * Built-in dictionary of well-known STEM formulas with textbook-grade LaTeX
 * and human-readable titles, variable legends, and substitution formats.
 */
const KNOWN_FORMULA_PATTERNS = [
  // Series LCR Resonance
  {
    matches: (s) => /xl\s*=\s*2.*f.*l/i.test(s),
    title: 'Inductive Reactance',
    latex: 'X_L = 2\\pi f L',
    variables: 'f: Frequency (Hz) · L: Inductance (H) · X_L: Reactance (Ω)',
  },
  {
    matches: (s) => /xc\s*=\s*1\s*\/\s*\(?2.*f.*c\)?/i.test(s),
    title: 'Capacitive Reactance',
    latex: 'X_C = \\frac{1}{2\\pi f C}',
    variables: 'f: Frequency (Hz) · C: Capacitance (F) · X_C: Reactance (Ω)',
  },
  {
    matches: (s) => /z\s*=\s*.*r.*xl.*xc/i.test(s),
    title: 'Total Circuit Impedance',
    latex: 'Z = \\sqrt{R^2 + (X_L - X_C)^2}',
    variables: 'R: Resistance (Ω) · X_L, X_C: Reactances (Ω) · Z: Impedance (Ω)',
  },
  {
    matches: (s) => /fr\s*=\s*1\s*\/\s*\(?2.*lc\)?/i.test(s),
    title: 'Natural Resonant Frequency',
    latex: 'f_r = \\frac{1}{2\\pi\\sqrt{LC}}',
    variables: 'L: Inductance (H) · C: Capacitance (F) · f_r: Resonant Frequency (Hz)',
  },
  {
    matches: (s) => /q\s*=\s*\(?1\s*\/\s*r\)?.*l\s*\/\s*c/i.test(s),
    title: 'Quality Factor (Selectivity)',
    latex: 'Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}}',
    variables: 'R: Resistance (Ω) · L, C: Tank Parameters · Q: Quality Factor',
  },
  {
    matches: (s) => /i\s*=\s*\(?v\s*\/\s*z\)?/i.test(s),
    title: 'Circuit Current Amplitude',
    latex: 'I = \\frac{V}{Z}',
    variables: 'V: Source Voltage (V) · Z: Impedance (Ω) · I: Current (mA / A)',
  },

  // Optical Fiber & TIR
  {
    matches: (s) => /na\s*=\s*.*n1.*n2/i.test(s),
    title: 'Numerical Aperture (NA)',
    latex: '\\text{NA} = \\sqrt{n_1^2 - n_2^2}',
    variables: 'n_1: Core Index · n_2: Cladding Index · \\text{NA}: Light-Gathering Power',
  },
  {
    matches: (s) => /theta.*a\s*=\s*arcsin.*na/i.test(s) || /θa\s*=\s*arcsin/i.test(s),
    title: 'Acceptance Angle Cone',
    latex: '\\theta_a = \\arcsin(\\text{NA})',
    variables: '\\text{NA}: Numerical Aperture · \\theta_a: Maximum Air Launch Half-Angle (°)',
  },
  {
    matches: (s) => /theta.*c\s*=\s*arcsin/i.test(s) || /θc\s*=\s*arcsin/i.test(s),
    title: 'Critical Angle for TIR',
    latex: '\\theta_c = \\arcsin\\left(\\frac{n_2}{n_1}\\right)',
    variables: 'n_1, n_2: Core & Cladding Indices · \\theta_c: Boundary Critical Angle (°)',
  },
  {
    matches: (s) => /sin\(θi\)|sin\(theta.*i\)/i.test(s),
    title: "Snell's Law & Waveguide TIR Condition",
    latex: 'n_0 \\sin(\\theta_i) = n_1 \\sin(\\theta_r),\\quad \\phi = 90^\\circ - \\theta_r \\ge \\theta_c',
    variables: '\\theta_i: Launch Angle · \\theta_r: Core Refracted Angle · \\phi: Internal Wall Angle',
  },

  // Ohm's Law
  {
    matches: (s) => /v\s*=\s*i\s*[x×*]\s*r/i.test(s),
    title: "Ohm's Law Proportionality",
    latex: 'V = I \\cdot R',
    variables: 'V: Potential Difference (V) · I: Current (A) · R: Resistance (Ω)',
  },
  {
    matches: (s) => /i\s*=\s*v\s*\/\s*r/i.test(s),
    title: 'Calculated Circuit Current',
    latex: 'I = \\frac{V}{R}',
    variables: 'V: Applied DC Voltage (V) · R: Load Resistance (Ω) · I: Current (A)',
  },
  {
    matches: (s) => /p\s*=\s*v\s*[x×*]\s*i|p\s*=\s*i[²2]r/i.test(s),
    title: 'Joule Thermal Power Dissipation',
    latex: 'P = V \\cdot I = I^2 R = \\frac{V^2}{R}',
    variables: 'P: Power (W) · I: Current (A) · V: Voltage (V) · R: Resistance (Ω)',
  },
  {
    matches: (s) => /g\s*=\s*1\s*\/\s*r/i.test(s),
    title: 'Electrical Conductance',
    latex: 'G = \\frac{1}{R}',
    variables: 'G: Conductance (Siemens / mS) · R: Resistance (Ω)',
  },

  // Simple Pendulum
  {
    matches: (s) => /t\s*=\s*2.*l\s*\/\s*g/i.test(s),
    title: 'SHM Oscillation Time Period',
    latex: 'T = 2\\pi\\sqrt{\\frac{L}{g}}',
    variables: 'L: String Length (m) · g: Gravity (m/s²) · T: Period (s)',
  },
  {
    matches: (s) => /omega\s*=\s*.*g\s*\/\s*l|ω\s*=\s*.*g\s*\/\s*l/i.test(s),
    title: 'Natural Angular Frequency',
    latex: '\\omega = \\sqrt{\\frac{g}{L}}',
    variables: '\\omega: Angular Frequency (rad/s) · L: Length (m) · g: Gravity (m/s²)',
  },
  {
    matches: (s) => /θ\(t\)|theta\(t\)/i.test(s),
    title: 'Angular Displacement Waveform',
    latex: '\\theta(t) = \\theta_0 \\cos(\\omega t + \\phi)',
    variables: '\\theta_0: Amplitude (rad / °) · \\omega: Angular Freq (rad/s) · t: Time (s)',
  },
  {
    matches: (s) => /v_?max/i.test(s),
    title: 'Maximum Tangential Velocity',
    latex: 'v_{\\max} = \\omega \\cdot L \\cdot \\theta_0',
    variables: 'v_{\\max}: Velocity at Mean Position (m/s) · \\theta_0: Release Angle (rad)',
  },

  // Photosynthesis
  {
    matches: (s) => /6co2|6co_2/i.test(s),
    title: 'Overall Photosynthetic Reaction',
    latex: '6\\text{CO}_2 + 6\\text{H}_2\\text{O} \\xrightarrow{h\\nu} \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2',
    variables: '\\text{CO}_2: Carbon Dioxide · \\text{H}_2\\text{O}: Water · \\text{C}_6\\text{H}_{12}\\text{O}_6: Glucose · \\text{O}_2: Oxygen',
  },
  {
    matches: (s) => /rate\s*[∝~].*min/i.test(s) || /limiting factor/i.test(s),
    title: "Blackman's Law of Limiting Factors",
    latex: '\\text{Rate} \\propto \\min\\left(\\frac{I}{I + K_I},\\; \\frac{[\\text{CO}_2]}{[\\text{CO}_2] + K_C}\\right) \\cdot f(T)',
    variables: 'I: Light % · [\\text{CO}_2]: Carbon Level (ppm) · T: Temperature (°C)',
  },

  // Prism Dispersion
  {
    matches: (s) => /n\(λ\)|cauchy/i.test(s),
    title: 'Cauchy Dispersion Relation',
    latex: 'n(\\lambda) = A + \\frac{B}{\\lambda^2}',
    variables: '\\lambda: Wavelength (nm) · n(\\lambda): Refractive Index · A, B: Glass Constants',
  },
  {
    matches: (s) => /δ\s*=\s*i\s*\+\s*e|delta\s*=\s*i\s*\+\s*e/i.test(s),
    title: 'Total Angle of Deviation',
    latex: '\\delta = i + e - A',
    variables: 'i: Angle of Incidence · e: Emergence Angle · A: Apex Angle · \\delta: Deviation',
  },
  {
    matches: (s) => /r1\s*\+\s*r2\s*=\s*a/i.test(s) || /r₁\s*\+\s*r₂\s*=\s*a/i.test(s),
    title: 'Prism Internal Geometry Identity',
    latex: 'r_1 + r_2 = A',
    variables: 'r_1, r_2: Internal Refraction Angles · A: Prism Apex Angle',
  },

  // Quadratic Grapher
  {
    matches: (s) => /y\s*=\s*ax[²2]\s*\+\s*bx/i.test(s),
    title: 'Quadratic Parabolic Function',
    latex: 'y = ax^2 + bx + c',
    variables: 'a: Leading Curvature · b: Linear Shift · c: Y-Intercept',
  },
  {
    matches: (s) => /b[²2]\s*-\s*4ac|delta\s*=|Δ\s*=/i.test(s),
    title: 'Polynomial Discriminant',
    latex: '\\Delta = b^2 - 4ac',
    variables: '\\Delta > 0: 2 Real Roots · \\Delta = 0: 1 Tangent Root · \\Delta < 0: Complex',
  },
  {
    matches: (s) => /x\s*=\s*\(?-b\s*[±+-]/i.test(s),
    title: 'Quadratic Formula (Roots)',
    latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
    variables: 'x: Roots (X-Intercepts) · a, b, c: Equation Coefficients',
  },
  {
    matches: (s) => /vertex/i.test(s) || /h\s*=\s*-b\s*\/\s*\(?2a\)?/i.test(s),
    title: 'Parabola Vertex & Axis of Symmetry',
    latex: 'h = -\\frac{b}{2a},\\quad k = c - \\frac{b^2}{4a}',
    variables: 'h: Line of Symmetry X · k: Extrema Peak / Valley Y',
  },

  // Computer Science & Sorting
  {
    matches: (s) => /o\(n[²2]\)/i.test(s),
    title: 'Quadratic Time Complexity Bound',
    latex: 'T(n) = O(n^2),\\quad T_{\\text{best}}(n) = O(n)',
    variables: 'n: Input Array Size · T(n): Asymptotic Step Count',
  },
  {
    matches: (s) => /n\(n\s*-\s*1\)\s*\/\s*2/i.test(s),
    title: 'Worst-Case Pairwise Comparisons',
    latex: 'C_{\\max} = \\frac{n(n - 1)}{2}',
    variables: 'n: Number of Elements · C_{\\max}: Total Inversions Swapped',
  },
  {
    matches: (s) => /o\(1\)/i.test(s) && /space/i.test(s),
    title: 'Auxiliary Space Complexity',
    latex: 'S(n) = O(1)\\quad \\text{(In-Place Memory)}',
    variables: 'S(n): Extra Memory Overhead Beyond Array Buffer',
  },
  {
    matches: (s) => /n\s*log.*n/i.test(s),
    title: 'Log-Linear Time Complexity',
    latex: 'T(n) = O(n \\log_2 n)',
    variables: 'n: Input Size · T(n): Divide-and-Conquer Operations',
  },
];

/**
 * Converts generic raw ASCII or Unicode mathematical strings into clean LaTeX.
 */
export function convertToLatex(expr = '') {
  if (!expr || typeof expr !== 'string') return '';
  let clean = expr.trim();

  // If already full LaTeX, return as-is
  if (clean.includes('\\frac') || clean.includes('\\sqrt') || clean.includes('\\cdot')) {
    return clean;
  }

  // Replace common Unicode math symbols
  clean = clean
    .replace(/×/g, ' \\cdot ')
    .replace(/·/g, ' \\cdot ')
    .replace(/→/g, ' \\to ')
    .replace(/±/g, ' \\pm ')
    .replace(/≈/g, ' \\approx ')
    .replace(/≤/g, ' \\le ')
    .replace(/≥/g, ' \\ge ')
    .replace(/≠/g, ' \\ne ')
    .replace(/∝/g, ' \\propto ')
    .replace(/π/g, ' \\pi ')
    .replace(/ω/g, ' \\omega ')
    .replace(/θ/g, ' \\theta ')
    .replace(/λ/g, ' \\lambda ')
    .replace(/Δ/g, ' \\Delta ')
    .replace(/μ/g, ' \\mu ')
    .replace(/φ/g, ' \\phi ')
    .replace(/ε/g, ' \\varepsilon ')
    .replace(/Ω/g, ' \\Omega ');

  // Subscripts & Superscripts
  clean = clean
    .replace(/²|\^2/g, '^2')
    .replace(/³|\^3/g, '^3')
    .replace(/n1|n₁/g, 'n_1')
    .replace(/n2|n₂/g, 'n_2')
    .replace(/r1|r₁/g, 'r_1')
    .replace(/r2|r₂/g, 'r_2')
    .replace(/θi|θᵢ/g, '\\theta_i')
    .replace(/θr/g, '\\theta_r')
    .replace(/θa/g, '\\theta_a')
    .replace(/θc/g, '\\theta_c')
    .replace(/XL/g, 'X_L')
    .replace(/XC/g, 'X_C')
    .replace(/fr/g, 'f_r')
    .replace(/v_max/g, 'v_{\\max}')
    .replace(/x1|x₁/g, 'x_1')
    .replace(/x2|x₂/g, 'x_2');

  // Fractions: e.g., 1 / (2 \pi f C) -> \frac{1}{2\pi f C}
  clean = clean.replace(
    /(\b\w+|\d+)\s*\/\s*\(?([^()|→,;]+)\)?/g,
    '\\frac{$1}{$2}'
  );

  // Square roots: e.g., √(expr) -> \sqrt{expr}
  clean = clean.replace(/√\s*\(?([^()|→,;]+)\)?/g, '\\sqrt{$1}');

  return clean;
}

/**
 * Builds a variable legend from parameters mentioned in an equation,
 * cross-referencing with labContext parameter meanings if available.
 */
function buildVariableLegend(text, labContext) {
  const meaningsMap = new Map();
  if (Array.isArray(labContext?.theory_notes?.parameter_meanings)) {
    labContext.theory_notes.parameter_meanings.forEach((pm) => {
      if (pm.symbol && (pm.meaning_en || pm.meaning_hinglish)) {
        meaningsMap.set(
          pm.symbol.replace(/[^a-zA-Z0-9]/g, '').toLowerCase(),
          pm.meaning_en || pm.meaning_hinglish
        );
      }
    });
  }

  const found = [];
  const tokens = ['f', 'L', 'C', 'R', 'Z', 'XL', 'XC', 'V', 'I', 'P', 'G', 'n1', 'n2', 'NA', 'theta', 'T', 'g', 'omega', 'lambda', 'v', 'a', 'b', 'c', 'Delta', 'x', 'y'];

  tokens.forEach((sym) => {
    const reg = new RegExp(`\\b${sym}\\b|${sym}_|${sym}\\^`, 'i');
    if (reg.test(text)) {
      const customDef = meaningsMap.get(sym.toLowerCase());
      const def = customDef || VARIABLE_DEFINITIONS[sym];
      if (def) {
        found.push(`${sym}: ${def}`);
      }
    }
  });

  return found.slice(0, 4).join('  ·  ');
}

/**
 * Safely renders LaTeX to HTML using KaTeX.
 * If KaTeX fails, returns false to fall back to clean typography.
 */
export function renderLatexSafely(latex, displayMode = true) {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      output: 'htmlAndMathml',
      strict: false,
    });
  } catch {
    return null;
  }
}

/**
 * Universal Formula Parser:
 * Transforms ANY formula input (structured object or raw single-line code string)
 * into a structured 4-part scientific formula card.
 */
export function parseFormula(raw, labContext = {}) {
  // Case A: Input is already a structured object
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const title = raw.title || raw.name || 'Key Equation';
    const latex = raw.latex || convertToLatex(raw.equation || raw.formula || '');
    const variables = raw.variables || buildVariableLegend(latex, labContext) || '';
    const substitution = raw.substitution || raw.example || raw.live || '';
    const displayMath = renderLatexSafely(latex, true);

    return {
      title,
      latex,
      displayMath,
      variables,
      substitution,
    };
  }

  // Case B: Input is a string
  const str = String(raw || '').trim();
  if (!str) {
    return {
      title: 'Equation',
      latex: '',
      displayMath: null,
      variables: '',
      substitution: '',
    };
  }

  // Check known patterns first for textbook-grade typography
  for (const pat of KNOWN_FORMULA_PATTERNS) {
    if (pat.matches(str)) {
      // Split substitution from string if present (after | or At)
      let sub = '';
      if (str.includes('|')) {
        sub = str.split('|').slice(1).join('|').trim();
      } else if (/\bat\s+/i.test(str)) {
        const atIdx = str.search(/\bat\s+/i);
        sub = str.slice(atIdx).trim();
      } else if (str.includes('(')) {
        const m = str.match(/\(([^)]+)\)$/);
        if (m && !m[1].toLowerCase().includes('equation')) {
          sub = m[1].trim();
        }
      }

      return {
        title: pat.title,
        latex: pat.latex,
        displayMath: renderLatexSafely(pat.latex, true),
        variables: pat.variables,
        substitution: sub,
      };
    }
  }

  // General string parsing: split equation from live substitution
  let title = 'Key Scientific Relation';
  let eqPart = str;
  let subPart = '';

  // Extract explicit title in parenthesis at end e.g. "V = I * R (Ohm's Law)"
  const titleParenMatch = str.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (titleParenMatch && !titleParenMatch[2].includes('=')) {
    eqPart = titleParenMatch[1].trim();
    title = titleParenMatch[2].trim();
  }

  // Split on pipe '|'
  if (eqPart.includes('|')) {
    const parts = eqPart.split('|');
    eqPart = parts[0].trim();
    subPart = parts.slice(1).join('|').trim();
  } else if (/\bat\s+\w+\s*=/i.test(eqPart)) {
    const atIdx = eqPart.search(/\bat\s+\w+\s*=/i);
    subPart = eqPart.slice(atIdx).trim();
    eqPart = eqPart.slice(0, atIdx).trim();
  }

  // Derive title from LHS if still generic
  if (title === 'Key Scientific Relation') {
    const lhsMatch = eqPart.match(/^([A-Za-z0-9_θωπλΔ]+)/);
    if (lhsMatch) {
      const sym = lhsMatch[1];
      const def = VARIABLE_DEFINITIONS[sym];
      if (def) {
        title = def.split('(')[0].trim();
      } else {
        title = `${sym} Equation`;
      }
    }
  }

  const latex = convertToLatex(eqPart);
  const displayMath = renderLatexSafely(latex, true);
  const variables = buildVariableLegend(eqPart + ' ' + subPart, labContext);

  return {
    title,
    latex,
    displayMath,
    variables,
    substitution: subPart,
  };
}
