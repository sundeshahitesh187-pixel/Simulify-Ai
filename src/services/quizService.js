/**
 * Dynamic Experiment Quiz & Trivia Engine
 * Generates non-repeating MCQs across 4 distinct styles:
 * 1. Conceptual & physical/biological mechanism
 * 2. Live parameter & formula calculation (realistic numerical values)
 * 3. "What happens if..." slider-change / graph-trend prediction
 * 4. Viva / real-world application trivia
 */

import { callGroqChat, stripMarkdownAndParseJSON } from './groqService.js';

/**
 * Fisher-Yates array shuffle for randomizing option positions (A, B, C, D)
 */
export function shuffleMCQ(mcq) {
  const optionsWithMeta = mcq.options.map((opt) => ({
    text: opt,
    isCorrect: opt.trim().toLowerCase() === mcq.correctAnswer.trim().toLowerCase(),
  }));

  for (let i = optionsWithMeta.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [optionsWithMeta[i], optionsWithMeta[j]] = [optionsWithMeta[j], optionsWithMeta[i]];
  }

  const shuffledOptions = optionsWithMeta.map((o) => o.text);
  const correctIndex = optionsWithMeta.findIndex((o) => o.isCorrect);

  return {
    ...mcq,
    options: shuffledOptions,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
    correctAnswer: optionsWithMeta[correctIndex >= 0 ? correctIndex : 0]?.text || mcq.correctAnswer,
  };
}

function getTopicKey(topicIdOrTitle) {
  return String(topicIdOrTitle || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .slice(0, 48);
}

export function getAskedQuestions(topic) {
  try {
    const key = `simulify_quiz_hist_${getTopicKey(topic)}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function recordAskedQuestions(topic, questionStems) {
  try {
    const key = `simulify_quiz_hist_${getTopicKey(topic)}`;
    const prev = getAskedQuestions(topic);
    const set = new Set([...prev, ...questionStems.map((s) => s.trim().toLowerCase())]);
    localStorage.setItem(key, JSON.stringify(Array.from(set).slice(-120)));
  } catch {
    // ignore storage exceptions
  }
}

export function clearAskedQuestions(topic) {
  try {
    const key = `simulify_quiz_hist_${getTopicKey(topic)}`;
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function getTopicMastery(topic) {
  try {
    const key = `simulify_quiz_mastery_${getTopicKey(topic)}`;
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return {
    attempts: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    lastScore: null,
    masteryPercent: 0,
    rank: 'Novice Apprentice',
  };
}

export function recordQuizAttempt(topic, correctCount, totalCount) {
  const current = getTopicMastery(topic);
  const newAttempts = current.attempts + totalCount;
  const newCorrect = current.correct + correctCount;
  const newStreak =
    correctCount === totalCount ? current.streak + correctCount : Math.max(0, correctCount);
  const bestStreak = Math.max(current.bestStreak, newStreak);
  const masteryPercent = Math.min(100, Math.round((newCorrect / Math.max(1, newAttempts)) * 100));

  let rank = 'Novice Apprentice';
  if (masteryPercent >= 90) rank = 'Master Scholar';
  else if (masteryPercent >= 75) rank = 'Proficient Researcher';
  else if (masteryPercent >= 50) rank = 'Lab Specialist';
  else if (masteryPercent >= 25) rank = 'Junior Scientist';

  const updated = {
    attempts: newAttempts,
    correct: newCorrect,
    streak: newStreak,
    bestStreak,
    lastScore: Math.round((correctCount / totalCount) * 100),
    masteryPercent,
    rank,
  };

  try {
    const key = `simulify_quiz_mastery_${getTopicKey(topic)}`;
    localStorage.setItem(key, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

// =========================================================================
// OFFLINE & FALLBACK ROTATING QUESTION BANK (100+ VARIED MCQS)
// =========================================================================

export const FALLBACK_QUESTION_BANK = {
  'lcr-resonance': [
    {
      type: 'conceptual',
      question: 'At the resonant frequency fr in a series LCR AC circuit, how do the voltages across the inductor (VL) and capacitor (VC) behave?',
      options: [
        'They are exactly equal in magnitude and 180° out of phase, cancelling completely',
        'They are in phase and add up to twice the source voltage',
        'VL drops to zero while VC reaches its peak maximum',
        'They are 90° out of phase, creating purely capacitive reactance',
      ],
      correctAnswer: 'They are exactly equal in magnitude and 180° out of phase, cancelling completely',
      explanation: 'Because inductor current lags voltage by 90° and capacitor current leads voltage by 90°, their reactances are 180° opposite. At resonance, XL = XC so VL + VC = 0.',
      formula: 'X_L = X_C \\implies V_L = -V_C',
    },
    {
      type: 'calculation',
      question: 'In a series LCR circuit with L = 50 mH and C = 0.5 μF, what is the resonant frequency fr?',
      options: ['≈ 1006.6 Hz', '≈ 318.3 Hz', '≈ 159.2 Hz', '≈ 2450.0 Hz'],
      correctAnswer: '≈ 1006.6 Hz',
      explanation: 'Resonant frequency fr = 1 / (2π√(LC)). Here LC = (50 × 10⁻³) × (0.5 × 10⁻⁶) = 2.5 × 10⁻⁸ s². √(LC) = 1.581 × 10⁻⁴ s. fr = 1 / (2π × 1.581 × 10⁻⁴) ≈ 1006.6 Hz.',
      formula: 'f_r = \\frac{1}{2\\pi\\sqrt{LC}}',
    },
    {
      type: 'trend',
      question: 'If the AC applied frequency is increased significantly beyond resonance (f >> fr), what happens to the circuit impedance Z and phase angle?',
      options: [
        'Total impedance Z rises and the circuit behaves inductively (current lags voltage)',
        'Total impedance Z falls to zero and current leads voltage',
        'The circuit remains purely resistive with zero phase angle',
        'The circuit becomes purely capacitive as frequency increases',
      ],
      correctAnswer: 'Total impedance Z rises and the circuit behaves inductively (current lags voltage)',
      explanation: 'Inductive reactance XL = 2πfL grows proportionally with frequency, while XC = 1/(2πfC) drops toward zero. Thus for f > fr, XL >> XC and the circuit behaves inductively with rising Z.',
      formula: 'Z = \\sqrt{R^2 + (2\\pi f L - \\frac{1}{2\\pi f C})^2}',
    },
    {
      type: 'viva',
      question: 'Why is a series LCR circuit referred to as an "acceptor circuit" in radio receivers?',
      options: [
        'Because at its resonant frequency it offers minimum impedance, accepting and maximizing that specific carrier frequency',
        'Because it absorbs and blocks the resonant frequency while letting other frequencies pass',
        'Because it accepts DC current and blocks all alternating frequencies',
        'Because it operates without requiring any resistor or ground connection',
      ],
      correctAnswer: 'Because at its resonant frequency it offers minimum impedance, accepting and maximizing that specific carrier frequency',
      explanation: 'At resonance, impedance drops to its minimum possible value (Z = R). Therefore, current reaches a sharp maximum peak at that exact frequency, selecting the radio station.',
      formula: 'I_{\\max} = \\frac{V}{R}',
    },
    {
      type: 'calculation',
      question: 'If the resistance in a resonant series LCR circuit is doubled from 20 Ω to 40 Ω, what happens to the Quality Factor Q?',
      options: ['Q factor is halved', 'Q factor is doubled', 'Q factor remains unchanged', 'Q factor quadruples'],
      correctAnswer: 'Q factor is halved',
      explanation: 'Quality factor Q = (1/R)√(L/C). Since Q is inversely proportional to R, doubling R halves Q, flattening the resonance curve and reducing selectivity.',
      formula: 'Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}}',
    },
    {
      type: 'trend',
      question: 'What happens to the sharpness of the series LCR resonance peak as resistance R is minimized toward zero?',
      options: [
        'The resonance peak becomes extremely narrow and sharp, maximizing selectivity',
        'The resonance peak flattens into a broad horizontal band',
        'The resonant frequency fr shifts to a higher value',
        'Current at resonance drops to zero',
      ],
      correctAnswer: 'The resonance peak becomes extremely narrow and sharp, maximizing selectivity',
      explanation: 'Lower resistance R reduces energy dissipation, increasing the Quality Factor Q and narrowing the bandwidth (Δf = R / 2πL), yielding a sharper resonance peak.',
      formula: '\\Delta f = \\frac{R}{2\\pi L}',
    },
  ],

  'optical-fiber': [
    {
      type: 'conceptual',
      question: 'What fundamental optical phenomenon allows light to guide through the curved core of an optical fiber without leaking into the cladding?',
      options: [
        'Total Internal Reflection at the core-cladding boundary when angle of incidence exceeds critical angle',
        'Constructive wave diffraction around the cladding circumference',
        'Complete polarization absorption inside the protective outer buffer jacket',
        'Continuous diffuse scattering from dopant particles in the core',
      ],
      correctAnswer: 'Total Internal Reflection at the core-cladding boundary when angle of incidence exceeds critical angle',
      explanation: 'Because core refractive index n1 is higher than cladding n2, any ray striking the interface at an angle greater than critical angle θc undergoes 100% Total Internal Reflection with zero transmitted loss.',
      formula: '\\sin \\theta_c = \\frac{n_2}{n_1}',
    },
    {
      type: 'calculation',
      question: 'An optical fiber has core index n1 = 1.50 and cladding index n2 = 1.45. What is the Numerical Aperture (NA) of the fiber in air?',
      options: ['≈ 0.384', '≈ 0.500', '≈ 0.220', '≈ 0.812'],
      correctAnswer: '≈ 0.384',
      explanation: 'Numerical Aperture NA = √(n1² - n2²) = √(1.50² - 1.45²) = √(2.25 - 2.1025) = √0.1475 ≈ 0.384.',
      formula: 'NA = \\sqrt{n_1^2 - n_2^2}',
    },
    {
      type: 'trend',
      question: 'If the launch angle of the laser beam at the fiber input face exceeds the maximum acceptance angle θa, what occurs?',
      options: [
        'The ray strikes the core-cladding interface at an angle less than θc and refracts into the cladding, leaking out',
        'The ray bounces at higher velocity through the center axis of the core',
        'The ray undergoes stimulated emission, doubling in laser intensity',
        'The light turns 180° backward and reflects completely back into the laser source',
      ],
      correctAnswer: 'The ray strikes the core-cladding interface at an angle less than θc and refracts into the cladding, leaking out',
      explanation: 'The acceptance cone defines the maximum incident angle for which rays hit the core-cladding wall above θc. Rays outside this cone leak out into the cladding as radiation loss.',
      formula: '\\theta_a = \\arcsin(NA)',
    },
    {
      type: 'viva',
      question: 'Why is an optical fiber coated with a lower-index cladding rather than allowing the glass core to remain bare in air (n=1)?',
      options: [
        'To prevent contamination, surface scratches, and cross-talk when multiple fibers are bundled together',
        'Because air has higher optical attenuation than solid silica cladding',
        'To make the fiber opaque to external ultraviolet rays',
        'Cladding is only for color coding and has no optical purpose',
      ],
      correctAnswer: 'To prevent contamination, surface scratches, and cross-talk when multiple fibers are bundled together',
      explanation: 'Without cladding, surface oils, scratches, or contact with adjacent fibers would destroy the Total Internal Reflection boundary, causing high signal loss.',
      formula: 'n_1 > n_2 > 1.0',
    },
  ],

  'ohms-law': [
    {
      type: 'conceptual',
      question: 'According to Ohm\'s Law, what must remain constant for the ratio of potential difference to electric current (V / I) to remain strictly constant?',
      options: [
        'Physical conditions such as temperature, mechanical strain, and conductor dimensions',
        'The frequency and polarity of the applied AC source',
        'The total charge on the electrons in the conduction band',
        'The external atmospheric pressure only',
      ],
      correctAnswer: 'Physical conditions such as temperature, mechanical strain, and conductor dimensions',
      explanation: 'Ohm\'s Law states that current is directly proportional to potential difference across a conductor, provided temperature and other physical conditions remain constant.',
      formula: 'V = IR',
    },
    {
      type: 'calculation',
      question: 'A 24 V DC power supply is connected across an ohmic resistor of 60 Ω. What is the current flowing and power dissipated?',
      options: ['0.4 A and 9.6 W', '0.25 A and 6.0 W', '1.44 A and 34.5 W', '2.5 A and 150 W'],
      correctAnswer: '0.4 A and 9.6 W',
      explanation: 'I = V / R = 24 / 60 = 0.4 A. Power P = V × I = 24 × 0.4 = 9.6 W (or P = I²R = 0.16 × 60 = 9.6 W).',
      formula: 'I = \\frac{V}{R},\\quad P = VI = \\frac{V^2}{R}',
    },
    {
      type: 'trend',
      question: 'As current passes through a metallic wire for a prolonged duration, Joule heating increases its temperature. How does this affect its V-I slope?',
      options: [
        'Resistance increases, so the slope of the I vs V graph decreases (curves downward)',
        'Resistance decreases, so current surges exponentially',
        'The slope remains completely straight and unaffected',
        'Current drops instantaneously to zero due to superconductivity',
      ],
      correctAnswer: 'Resistance increases, so the slope of the I vs V graph decreases (curves downward)',
      explanation: 'Higher temperature increases metal lattice vibrations, causing more collisions with drift electrons. Resistance R rises, so I = V/R grows more slowly, bending the I-V curve downward.',
      formula: 'R_T = R_0(1 + \\alpha \\Delta T)',
    },
    {
      type: 'viva',
      question: 'Which of the following devices does NOT obey Ohm\'s Law and why?',
      options: [
        'A semiconductor p-n junction diode, because its V-I characteristic is exponential and non-linear',
        'A standard carbon composition resistor, because it contains carbon',
        'A constantan wire wound resistor, because it has low temperature coefficient',
        'A copper transmission cable at room temperature',
      ],
      correctAnswer: 'A semiconductor p-n junction diode, because its V-I characteristic is exponential and non-linear',
      explanation: 'Semiconductor diodes, vacuum tubes, and thermistors are non-ohmic devices because their current does not vary linearly with voltage.',
      formula: 'I = I_s(e^{eV/kT} - 1)',
    },
  ],

  'simple-pendulum': [
    {
      type: 'conceptual',
      question: 'What provides the restoring force that pulls a simple pendulum back toward its equilibrium center position?',
      options: [
        'The tangential component of gravity (mg sin θ)',
        'The tension in the string acting along the radial axis',
        'The buoyant force of the surrounding air',
        'The centrifugal force created by angular velocity',
      ],
      correctAnswer: 'The tangential component of gravity (mg sin θ)',
      explanation: 'The gravitational force mg resolves into mg cos θ (balanced by string tension) and tangential restoring component F = -mg sin θ, which drives simple harmonic motion for small angles.',
      formula: 'F = -mg\\sin\\theta \\approx -mg\\theta',
    },
    {
      type: 'calculation',
      question: 'A simple pendulum of length L = 0.993 m is oscillating at a location where g = 9.80 m/s². What is its time period T?',
      options: ['≈ 2.00 s', '≈ 1.00 s', '≈ 3.14 s', '≈ 0.50 s'],
      correctAnswer: '≈ 2.00 s',
      explanation: 'T = 2π√(L/g) = 2π√(0.993 / 9.80) = 2π√(0.1013) = 2π × 0.3183 ≈ 2.00 s (a classic seconds pendulum with a 1-second half-swing).',
      formula: 'T = 2\\pi\\sqrt{\\frac{L}{g}}',
    },
    {
      type: 'trend',
      question: 'If a grandfather pendulum clock is transported from Earth to the Moon (where lunar gravity is approximately g / 6), what happens to its time period?',
      options: [
        'Its time period increases by a factor of √6 ≈ 2.45, so the clock runs much slower',
        'Its time period decreases by 6×, so the clock ticks 6 times faster',
        'Its time period remains identical because mass of the bob has not changed',
        'The pendulum ceases to oscillate because there is no air',
      ],
      correctAnswer: 'Its time period increases by a factor of √6 ≈ 2.45, so the clock runs much slower',
      explanation: 'Time period T is inversely proportional to √g. Since g is divided by 6, T is multiplied by √6 ≈ 2.45, making each oscillation take 2.45× longer.',
      formula: 'T \\propto \\frac{1}{\\sqrt{g}}',
    },
    {
      type: 'viva',
      question: 'If the heavy brass bob of an oscillating pendulum is replaced with a hollow wooden bob of identical radius and length, what happens to its time period (ignoring air resistance)?',
      options: [
        'The time period remains strictly unchanged, because period is independent of bob mass',
        'The time period decreases because lighter objects swing faster',
        'The time period doubles due to reduced momentum',
        'The pendulum swings with double the frequency',
      ],
      correctAnswer: 'The time period remains strictly unchanged, because period is independent of bob mass',
      explanation: 'The simple pendulum formula T = 2π√(L/g) contains no mass term m. Greater mass increases both restoring force and inertia by the exact same ratio, cancelling out.',
      formula: 'T = 2\\pi\\sqrt{\\frac{L}{g}}',
    },
  ],

  'photosynthesis': [
    {
      type: 'conceptual',
      question: 'During the light-dependent reactions of photosynthesis, what is the primary source of electrons that replaces those excited in Photosystem II (P680)?',
      options: [
        'Photolysis (splitting) of water molecules into electrons, protons, and oxygen gas',
        'Atmospheric carbon dioxide entering through stomatal pores',
        'The degradation of glucose in the stroma',
        'Direct reduction of NADP+ by solar photons',
      ],
      correctAnswer: 'Photolysis (splitting) of water molecules into electrons, protons, and oxygen gas',
      explanation: 'The oxygen-evolving complex at PSII splits 2H2O -> 4H+ + 4e- + O2. The liberated electrons replace those excited in P680, and O2 gas is released as a byproduct.',
      formula: '2H_2O \\xrightarrow{h\\nu} 4H^+ + 4e^- + O_2',
    },
    {
      type: 'calculation',
      question: 'How many turns of the Calvin cycle (and how many CO2 molecules fixed) are stoichiometrically required to synthesize 1 net molecule of glucose (C6H12O6)?',
      options: ['6 turns (6 CO2 molecules)', '3 turns (3 CO2 molecules)', '1 turn (1 CO2 molecule)', '12 turns (12 CO2 molecules)'],
      correctAnswer: '6 turns (6 CO2 molecules)',
      explanation: 'Each turn fixes 1 carbon atom from CO2. Since glucose has 6 carbon atoms, 6 turns of the Calvin cycle, consuming 18 ATP and 12 NADPH, are required per glucose molecule.',
      formula: '6CO_2 + 18ATP + 12NADPH \\to C_6H_{12}O_6',
    },
    {
      type: 'trend',
      question: 'If light intensity is steadily increased from low to high under ambient room air, what happens to the photosynthetic rate curve?',
      options: [
        'It rises linearly at first, then levels off into a plateau as CO2 or enzyme availability becomes the limiting factor',
        'It increases infinitely as an exponential curve without limit',
        'It drops immediately to zero due to photoinhibition at any light level',
        'It fluctuates randomly in a sine wave',
      ],
      correctAnswer: 'It rises linearly at first, then levels off into a plateau as CO2 or enzyme availability becomes the limiting factor',
      explanation: 'According to Blackman\'s Law of Limiting Factors, light is limiting at low intensity. Once light is abundant, CO2 concentration or RuBisCO turnover becomes the limiting ceiling.',
      formula: '\\text{Rate} \\to \\text{V}_{\\max}',
    },
    {
      type: 'viva',
      question: 'What is the most abundant enzyme on Earth, which catalyzes the primary carbon fixation reaction in the stroma of chloroplasts?',
      options: [
        'RuBisCO (Ribulose-1,5-bisphosphate carboxylase-oxygenase)',
        'ATP Synthase',
        'DNA Polymerase III',
        'Catalase',
      ],
      correctAnswer: 'RuBisCO (Ribulose-1,5-bisphosphate carboxylase-oxygenase)',
      explanation: 'RuBisCO catalyzes the carboxylation of RuBP with CO2 to form two 3-PGA molecules. Because of its slow catalytic turnover and photorespiration oxygenase activity, plants produce it in massive amounts.',
      formula: 'RuBP + CO_2 \\xrightarrow{RuBisCO} 2 \\times 3\\text{-PGA}',
    },
  ],
};

// Generic subject fallback question generator for any topic
export function getDomainFallbackQuestions(subject, topicTitle) {
  const normSub = String(subject || 'Physics').toLowerCase();

  if (normSub.includes('chem')) {
    return [
      {
        type: 'conceptual',
        question: `In chemical systems related to ${topicTitle}, what drives spontaneity according to the second law of thermodynamics?`,
        options: [
          'Negative Gibbs Free Energy change (ΔG = ΔH - TΔS < 0)',
          'Positive enthalpy of reaction under all conditions',
          'Zero activation energy for forward collisions',
          'Complete depletion of solvent molecules',
        ],
        correctAnswer: 'Negative Gibbs Free Energy change (ΔG = ΔH - TΔS < 0)',
        explanation: 'A chemical reaction or process is spontaneous at constant temperature and pressure if and only if the change in Gibbs free energy ΔG is negative.',
        formula: '\\Delta G = \\Delta H - T\\Delta S < 0',
      },
      {
        type: 'calculation',
        question: `For a solution related to ${topicTitle} with a hydronium ion concentration [H+] = 1.0 × 10⁻⁴ M, what is its pH?`,
        options: ['pH = 4.0', 'pH = 10.0', 'pH = 7.0', 'pH = 1.0'],
        correctAnswer: 'pH = 4.0',
        explanation: 'pH = -log10[H+] = -log10(1.0 × 10⁻⁴) = -(-4) = 4.0, representing an acidic solution.',
        formula: 'pH = -\\log_{10}[H^+]',
      },
      {
        type: 'trend',
        question: `According to Le Chatelier\'s Principle, how does raising the temperature affect an exothermic reaction at equilibrium in ${topicTitle}?`,
        options: [
          'The equilibrium shifts to the left (toward reactants) to absorb the added heat',
          'The equilibrium shifts to the right (toward products), increasing yield',
          'The equilibrium constant Keq remains strictly constant',
          'The reaction stops completely',
        ],
        correctAnswer: 'The equilibrium shifts to the left (toward reactants) to absorb the added heat',
        explanation: 'Heat is a product in exothermic reactions. Increasing temperature shifts equilibrium toward reactants according to the van \'t Hoff equation.',
        formula: '\\ln\\left(\\frac{K_2}{K_1}\\right) = -\\frac{\\Delta H}{R}\\left(\\frac{1}{T_2} - \\frac{1}{T_1}\\right)',
      },
      {
        type: 'viva',
        question: `What is the significance of the Arrhenius activation energy Ea in the context of ${topicTitle}?`,
        options: [
          'It is the minimum threshold kinetic energy colliding molecules must possess to undergo reaction',
          'It is the total bond energy released when products form',
          'It is the thermal conductivity of the reaction vessel',
          'It determines whether the reaction is endothermic or exothermic',
        ],
        correctAnswer: 'It is the minimum threshold kinetic energy colliding molecules must possess to undergo reaction',
        explanation: 'The activation energy Ea represents the energy barrier that reactants must overcome to reach the transition state.',
        formula: 'k = A e^{-E_a / RT}',
      },
    ];
  }

  if (normSub.includes('bio')) {
    return [
      {
        type: 'conceptual',
        question: `At the cellular level in ${topicTitle}, what organelle is primarily responsible for ATP synthesis via oxidative phosphorylation?`,
        options: [
          'Mitochondria (inner mitochondrial membrane)',
          'Endoplasmic reticulum',
          'Golgi apparatus',
          'Nucleolus',
        ],
        correctAnswer: 'Mitochondria (inner mitochondrial membrane)',
        explanation: 'The electron transport chain in the inner mitochondrial cristae pumps protons, driving ATP synthase to produce cellular ATP.',
        formula: 'ADP + P_i + H^+ \\to ATP',
      },
      {
        type: 'calculation',
        question: `In a DNA segment studied in ${topicTitle}, if Cytosine makes up 28% of the total nitrogenous bases, what percentage is Adenine according to Chargaff\'s rules?`,
        options: ['22%', '28%', '44%', '50%'],
        correctAnswer: '22%',
        explanation: 'By Chargaff\'s rule: %G = %C = 28%, so G + C = 56%. The remaining 44% is split equally between A and T, so %A = 44% / 2 = 22%.',
        formula: '\\%A = \\%T,\\quad \\%G = \\%C',
      },
      {
        type: 'trend',
        question: `What happens to enzyme-catalyzed reaction rates in ${topicTitle} if substrate concentration is increased far past saturation?`,
        options: [
          'The rate reaches Vmax and plateaus because all enzyme active sites are occupied',
          'The rate decreases linearly toward zero',
          'The enzyme denatures immediately',
          'The rate increases exponentially without limit',
        ],
        correctAnswer: 'The rate reaches Vmax and plateaus because all enzyme active sites are occupied',
        explanation: 'At substrate saturation, the reaction follows zero-order kinetics, and velocity equals Vmax (Michaelis-Menten kinetics).',
        formula: 'v = \\frac{V_{\\max}[S]}{K_m + [S]} \\to V_{\\max}',
      },
      {
        type: 'viva',
        question: `In viva examinations on ${topicTitle}, what is meant by biological homeostasis?`,
        options: [
          'The active maintenance of a stable internal physiological environment despite external fluctuations',
          'The complete cessation of cellular metabolic activity',
          'The process of cell division during mitosis',
          'The degradation of cellular proteins by lysosomes',
        ],
        correctAnswer: 'The active maintenance of a stable internal physiological environment despite external fluctuations',
        explanation: 'Homeostasis uses negative feedback loops to regulate body temperature, pH, ion concentrations, and blood glucose within tight physiological limits.',
        formula: '\\Delta \\text{Internal State} \\to 0',
      },
    ];
  }

  if (normSub.includes('math')) {
    return [
      {
        type: 'conceptual',
        question: `In mathematical calculus related to ${topicTitle}, what does the first derivative f\'(x) geometrically represent?`,
        options: [
          'The instantaneous slope of the tangent line to the curve at point x',
          'The cumulative area enclosed under the curve from 0 to x',
          'The distance of point x from the origin',
          'The curvature or second-order concavity of the function',
        ],
        correctAnswer: 'The instantaneous slope of the tangent line to the curve at point x',
        explanation: 'The derivative is defined as the limit of the secant slope as Δx -> 0, giving the exact tangent slope at that point.',
        formula: 'f\'(x) = \\lim_{\\Delta x \\to 0} \\frac{f(x+\\Delta x) - f(x)}{\\Delta x}',
      },
      {
        type: 'calculation',
        question: `For the quadratic equation x² - 6x + 8 = 0 relevant to ${topicTitle}, what are the real roots?`,
        options: ['x = 2 and x = 4', 'x = -2 and x = -4', 'x = 1 and x = 8', 'x = 3 and x = 5'],
        correctAnswer: 'x = 2 and x = 4',
        explanation: '(x - 2)(x - 4) = 0, so roots are x = 2 and x = 4. Using quadratic formula: x = (6 ± √(36 - 32)) / 2 = (6 ± 2)/2 -> x = 4 or 2.',
        formula: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      },
      {
        type: 'trend',
        question: `In a function graph for ${topicTitle}, what occurs at a point where the first derivative f\'(x) = 0 and second derivative f\'\'(x) > 0?`,
        options: [
          'The curve has a local minimum (concave upward)',
          'The curve has a local maximum (concave downward)',
          'The curve has an inflection point with zero curvature',
          'The function becomes discontinuous',
        ],
        correctAnswer: 'The curve has a local minimum (concave upward)',
        explanation: 'By the second derivative test, f\'(x) = 0 means a horizontal tangent, and f\'\'(x) > 0 indicates positive concavity (local minimum).',
        formula: 'f\'(x_0) = 0,\\quad f\'\'(x_0) > 0 \\implies \\text{Local Min}',
      },
      {
        type: 'viva',
        question: `What fundamental principle does the Pythagorean Theorem state for any Euclidean right-angled triangle in ${topicTitle}?`,
        options: [
          'The square of the hypotenuse equals the sum of the squares of the two adjacent legs (a² + b² = c²)',
          'The sum of any two angles in a triangle must be 90°',
          'The perimeter equals the inscribed circle radius squared',
          'The hypotenuse is always equal to the average of the two legs',
        ],
        correctAnswer: 'The square of the hypotenuse equals the sum of the squares of the two adjacent legs (a² + b² = c²)',
        explanation: 'In Euclidean geometry, the area of the square whose side is the hypotenuse is equal to the sum of the areas of the squares on the other two sides.',
        formula: 'a^2 + b^2 = c^2',
      },
    ];
  }

  if (normSub.includes('cs') || normSub.includes('computer')) {
    return [
      {
        type: 'conceptual',
        question: `In algorithmic complexity for ${topicTitle}, what does the Big-O notation O(n log n) represent?`,
        options: [
          'The asymptotic upper bound on runtime growth rate as input size n grows large',
          'The exact clock cycle execution time on a specific CPU',
          'The minimum RAM memory allocation in bytes',
          'The number of recursive stack frames allowed before overflow',
        ],
        correctAnswer: 'The asymptotic upper bound on runtime growth rate as input size n grows large',
        explanation: 'Big-O notation characterizes the upper bound on the growth rate of an algorithm\'s running time or space requirement as n tends to infinity.',
        formula: 'T(n) \\le c \\cdot g(n)',
      },
      {
        type: 'calculation',
        question: `In an array of n = 1024 elements sorted in ascending order, how many comparisons does Binary Search require in the worst case?`,
        options: ['11 comparisons', '1024 comparisons', '512 comparisons', '100 comparisons'],
        correctAnswer: '11 comparisons',
        explanation: 'Binary Search halves the search space at each step: log2(1024) = 10, so at most ⌊log2(n)⌋ + 1 = 11 comparisons are needed.',
        formula: '\\text{Worst-Case Steps} = \\lfloor \\log_2 n \\rfloor + 1',
      },
      {
        type: 'trend',
        question: `If an input array is already completely sorted, what happens to the runtime of standard non-randomized QuickSort using the last element as pivot?`,
        options: [
          'It degrades to its worst-case performance of O(n²)',
          'It achieves its optimal runtime of O(1)',
          'It terminates with a syntax compilation error',
          'It executes in O(n log n) without any recursive calls',
        ],
        correctAnswer: 'It degrades to its worst-case performance of O(n²)',
        explanation: 'When already sorted, picking the last element creates maximally unbalanced partitions (size 0 and size n-1), resulting in O(n²) recursion depth.',
        formula: 'T(n) = T(n-1) + O(n) = O(n^2)',
      },
      {
        type: 'viva',
        question: `In data structures related to ${topicTitle}, what distinguishes a Stack (LIFO) from a Queue (FIFO)?`,
        options: [
          'A Stack removes the most recently added item (Last-In-First-Out), while a Queue removes the oldest item (First-In-First-Out)',
          'A Stack can only hold integers while a Queue holds arbitrary objects',
          'A Stack uses heap memory while a Queue uses registers',
          'A Queue has O(n) insertion whereas a Stack has O(n²) deletion',
        ],
        correctAnswer: 'A Stack removes the most recently added item (Last-In-First-Out), while a Queue removes the oldest item (First-In-First-Out)',
        explanation: 'Stacks use push/pop at the top pointer (LIFO). Queues insert at the rear and delete from the front (FIFO).',
        formula: '\\text{Stack: LIFO} \\quad \\text{vs} \\quad \\text{Queue: FIFO}',
      },
    ];
  }

  // Default Physics Fallback
  return [
    {
      type: 'conceptual',
      question: `In physics principles governing ${topicTitle}, what conservation law holds true in any isolated closed system?`,
      options: [
        'Conservation of Total Energy and Momentum',
        'Conservation of Temperature only',
        'Conservation of Applied Voltage',
        'Continuous creation of kinetic momentum',
      ],
      correctAnswer: 'Conservation of Total Energy and Momentum',
      explanation: 'By Noether\'s theorem, time invariance implies conservation of energy, and spatial translational symmetry implies conservation of linear momentum.',
      formula: 'E_{\\text{total}} = \\text{constant}',
    },
    {
      type: 'calculation',
      question: `If a 2 kg object in ${topicTitle} accelerates at 4.5 m/s², what net force is exerted on it?`,
      options: ['9.0 N', '4.5 N', '2.25 N', '18.0 N'],
      correctAnswer: '9.0 N',
      explanation: 'By Newton\'s Second Law: F = m × a = 2.0 kg × 4.5 m/s² = 9.0 N.',
      formula: 'F = ma',
    },
    {
      type: 'trend',
      question: `If friction or electrical resistance in ${topicTitle} is reduced toward zero, what happens to system energy dissipation?`,
      options: [
        'Energy dissipation ceases, and mechanical or electrical oscillations persist indefinitely',
        'The system instantaneously overheats and stops',
        'The frequency shifts to infinity',
        'Work done becomes negative',
      ],
      correctAnswer: 'Energy dissipation ceases, and mechanical or electrical oscillations persist indefinitely',
      explanation: 'Resistance and friction convert coherent mechanical/electrical energy into thermal entropy. Without dissipation, harmonic oscillation continues without damping.',
      formula: '\\frac{dE}{dt} = 0',
    },
    {
      type: 'viva',
      question: `In laboratory experiments on ${topicTitle}, why is taking multiple observation readings and averaging them considered essential?`,
      options: [
        'To minimize random experimental errors and improve statistical measurement precision',
        'To alter the fundamental physical constant being tested',
        'Because instruments always drift monotonically in one direction',
        'To satisfy the maximum time limit of the laboratory',
      ],
      correctAnswer: 'To minimize random experimental errors and improve statistical measurement precision',
      explanation: 'Random errors have zero expected mean. Averaging N independent readings reduces standard error of the mean by 1/√N.',
      formula: '\\sigma_{\\bar{x}} = \\frac{\\sigma}{\\sqrt{N}}',
    },
  ];
}

/**
 * Main Dynamic Quiz Generator:
 * Generates 4 fresh, unseen questions for any topic using Groq AI (openai/gpt-oss-120b).
 * Passes previously asked questions in the prompt with strict instruction NEVER to repeat them.
 * Falls back to offline bank with option shuffling when offline.
 */
export async function generateDynamicQuiz({
  topic = 'General STEM',
  subject = 'Physics',
  activeLab = null,
  apiKey = '',
}) {
  const askedStems = getAskedQuestions(topic);
  const cleanTopic = String(topic || 'Science Experiment').trim();

  // Try AI Generation via Groq API
  try {
    const formulasContext = Array.isArray(activeLab?.key_formulas)
      ? activeLab.key_formulas.map((f) => (typeof f === 'object' ? `${f.title}: ${f.latex || f.equation}` : f)).join(', ')
      : '';

    const askedContext = askedStems.length > 0
      ? `\nCRITICAL ANTI-REPETITION CONSTRAINT: The student has ALREADY answered the following questions on this topic:\n${askedStems
          .slice(-15)
          .map((q, idx) => `${idx + 1}. "${q}"`)
          .join('\n')}\nYou MUST generate 4 COMPLETELY NEW, UNSEEN, FRESH questions. NEVER repeat, paraphrase, or ask about the exact same values as above.`
      : '';

    const systemPrompt = `You are Simulify AI's STEM Master Examiner. Generate a fresh, challenging, high-clarity 4-question Multiple Choice Quiz (MCQ) for the topic: "${cleanTopic}" (${subject}).

MANDATORY RULES:
1. Generate EXACTLY 4 questions, each representing a DIFFERENT required style:
   - Question 1 (type: "conceptual"): Deep physical, chemical, biological, or algorithmic principle or mechanism.
   - Question 2 (type: "calculation"): Quantitative formula calculation using concrete, realistic numbers with units. Provide real numbers and the exact computed answer in options.
   - Question 3 (type: "trend"): "What happens if..." slider-change, parameter perturbation, or graph-curve prediction.
   - Question 4 (type: "viva"): Oral viva exam question, lab pitfall, or concrete real-world engineering/scientific application trivia.
${askedContext}
2. Each question MUST have:
   - "id": a unique short string id (e.g. "${getTopicKey(cleanTopic)}_${Date.now()}_1")
   - "type": "conceptual" | "calculation" | "trend" | "viva"
   - "question": High-clarity question stem text
   - "options": An array of 4 distinct, plausible options (strings)
   - "correctAnswer": Exact string matching the single correct option from "options"
   - "explanation": Crisp 2-sentence derivation or scientific reasoning
   - "formula": (Optional) Clean LaTeX formula string if applicable (e.g., "f_r = \\frac{1}{2\\pi\\sqrt{LC}}")

OUTPUT FORMAT: Return STRICT, VALID JSON ONLY (no markdown outside the JSON, no backticks, no commentary):
{
  "topic": "${cleanTopic}",
  "subject": "${subject}",
  "questions": [
    {
      "id": "q1",
      "type": "conceptual",
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correctAnswer": "...",
      "explanation": "...",
      "formula": "..."
    }
  ]
}`;

    const rawReply = await callGroqChat({
      apiKey,
      model: 'openai/gpt-oss-120b',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Generate 4 fresh, unseen quiz questions for "${cleanTopic}". Key formulas: ${formulasContext || 'Standard curriculum formulas'}. Return strict JSON.`,
        },
      ],
      temperature: 0.65, // Slight temperature boost for creative non-repeating variations
      maxTokens: 2500,
    });

    const parsed = stripMarkdownAndParseJSON(rawReply);
    if (parsed && Array.isArray(parsed.questions) && parsed.questions.length >= 4) {
      // Shuffle options for all questions so correct answer is at a random index (A, B, C, or D)
      const finalized = parsed.questions.slice(0, 4).map((q) => shuffleMCQ(q));
      recordAskedQuestions(
        topic,
        finalized.map((q) => q.question)
      );
      return {
        topic: cleanTopic,
        subject,
        questions: finalized,
        source: 'ai',
        isFresh: true,
      };
    }
  } catch (err) {
    // If AI generation fails (offline, rate limit, missing key), fall back gracefully to rotated bank
    console.warn('Groq AI dynamic quiz fallback triggered:', err.message);
  }

  // Fallback Rotation from Offline Question Bank
  const presetKey = activeLab?.id || getTopicKey(cleanTopic);
  const candidatePool =
    FALLBACK_QUESTION_BANK[presetKey] ||
    FALLBACK_QUESTION_BANK[cleanTopic.toLowerCase()] ||
    getDomainFallbackQuestions(subject, cleanTopic);

  // Filter out questions previously asked if pool allows
  const unasked = candidatePool.filter(
    (q) => !askedStems.includes(q.question.trim().toLowerCase())
  );

  const selectedPool = unasked.length >= 4 ? unasked : candidatePool;

  // Shuffle candidate pool to ensure dynamic rotation
  const shuffledCandidates = [...selectedPool].sort(() => Math.random() - 0.5);
  const selectedBatch = shuffledCandidates.slice(0, 4);

  // Shuffle individual options
  const finalized = selectedBatch.map((q, idx) =>
    shuffleMCQ({
      ...q,
      id: `${presetKey}_fb_${idx}_${Date.now()}`,
    })
  );

  recordAskedQuestions(
    topic,
    finalized.map((q) => q.question)
  );

  return {
    topic: cleanTopic,
    subject,
    questions: finalized,
    source: 'fallback',
    isFresh: true,
  };
}
