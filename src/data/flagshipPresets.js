import { LCR_RESONANCE_HTML } from '../simulations/lcrResonanceHtml.js';
import { OPTICAL_FIBER_HTML } from '../simulations/opticalFiberHtml.js';
import { OHMS_LAW_HTML } from '../simulations/ohmsLawHtml.js';
import { SIMPLE_PENDULUM_HTML } from '../simulations/simplePendulumHtml.js';
import { PHOTOSYNTHESIS_HTML } from '../simulations/photosynthesisHtml.js';
import { PRISM_DISPERSION_HTML } from '../simulations/prismDispersionHtml.js';
import { QUADRATIC_GRAPHER_HTML } from '../simulations/quadraticGrapherHtml.js';
import { BUBBLE_SORT_HTML } from '../simulations/bubbleSortHtml.js';

export const FLAGSHIP_PRESETS = [
  {
    id: 'lcr-resonance',
    pillLabel: 'Series LCR Resonance Lab',
    title: 'Series LCR Resonance Lab',
    subject: 'Physics',
    explanation_en:
      'In a series LCR AC circuit, inductive reactance (XL) rises with frequency while capacitive reactance (XC) falls. At the resonant frequency fr, XL equals XC and they cancel out, making total impedance Z purely resistive (Z = R) and driving current I to a sharp maximum peak.',
    explanation_hinglish:
      'Series LCR circuit mein frequency badhane par inductive reactance (XL) badhta hai aur capacitive reactance (XC) kam hota hai. Ek khas resonant frequency fr par XL aur XC barabar ho jaate hain aur ek dusre ko cancel kar dete hain — isse total impedance Z minimum (sirf R) ho jaata hai aur circuit mein current I maximum peak par pahunch jaata hai!',
    theory_notes: {
      principle_en:
        'Inductor opposes current changes (+90° phase lead) while capacitor opposes voltage changes (-90° phase lag). Because their reactances are 180° out of phase, net reactance is |XL - XC| and vanishes completely when ωL = 1/(ωC).',
      principle_hinglish:
        'Inductor (+90° lead) aur Capacitor (-90° lag) ek dusre ke 180° opposite phase mein hote hain. Jab ωL = 1/(ωC) hota hai, toh dono reactances cancel ho kar net impedance sirf R chhod dete hain.',
      parameter_meanings: [
        {
          symbol: 'f / fr',
          meaning_en: 'Applied AC frequency vs. natural Resonant Frequency (Hz)',
          meaning_hinglish: 'AC source ki frequency aur circuit ki natural resonant frequency (Hz)',
        },
        {
          symbol: 'XL, XC',
          meaning_en: 'Inductive & Capacitive reactances that oppose AC flow (Ω)',
          meaning_hinglish: 'Inductor aur Capacitor ki AC opposition (Ω)',
        },
        {
          symbol: 'Q-Factor',
          meaning_en: 'Sharpness of the resonance peak; lower R yields higher selectivity',
          meaning_hinglish: 'Resonance peak ki sharpness; kam R matlab zyada sharp tuning',
        },
      ],
      key_takeaways_en: [
        'At f = fr: XL = XC, Z = R (minimum), phase angle φ = 0°, and I = V/R (maximum).',
        'Below fr, the circuit behaves capacitively (XC > XL); above fr, it behaves inductively (XL > XC).',
        'Decreasing R sharpens the resonance curve and boosts the Quality Factor Q.',
      ],
      key_takeaways_hinglish: [
        'f = fr par XL = XC, Z = R (minimum), phase φ = 0°, aur current I maximum hota hai.',
        'fr se neeche circuit capacitive (XC > XL) aur upar inductive (XL > XC) hota hai.',
        'R kam karne par resonance curve zyada sharp aur Q-Factor zyada hota hai.',
      ],
    },
    step_by_step: [
      {
        step_title: 'Set Component Values (R, L, C)',
        detail_en:
          'Choose Resistance R (Ω), Inductance L (mH), and Capacitance C (μF) using the sliders below the oscilloscope.',
        detail_hinglish:
          'Sliders ki madad se Resistance R (Ω), Inductance L (mH), aur Capacitance C (μF) ki values set karein.',
      },
      {
        step_title: 'Sweep AC Frequency (f)',
        detail_en:
          'Drag the Frequency slider from 100 Hz to 2000 Hz and watch XL, XC, Z, and current pulse speed update in real time.',
        detail_hinglish:
          'Frequency slider ko 100 Hz se 2000 Hz tak move karein aur live meters mein XL, XC aur current pulses ki speed badalte dekhein.',
      },
      {
        step_title: 'Locate & Log the Resonance Peak',
        detail_en:
          'Match f to fr (or click "Snap to Resonance"). Within ±3% of fr, the circuit glows Emerald. Click "Record Reading" at multiple frequencies to plot and verify the peak in the Observation Table.',
        detail_hinglish:
          'f ko fr ke paas laayein (ya "Snap to Resonance" dabayein). ±3% range mein circuit Emerald glow karega. Alag-alag frequencies par "Record Reading" dabakar table mein peak verify karein.',
      },
    ],
    key_formulas: [
      {
        title: 'Inductive Reactance',
        latex: 'X_L = 2\\pi f L',
        variables: 'f: Applied AC Frequency (Hz) · L: Inductance (H / mH) · X_L: Inductive Reactance (Ω)',
        substitution: 'At f = 750 Hz, L = 50 mH  →  XL ≈ 235.6 Ω',
      },
      {
        title: 'Capacitive Reactance',
        latex: 'X_C = \\frac{1}{2\\pi f C}',
        variables: 'f: Applied AC Frequency (Hz) · C: Capacitance (F / μF) · X_C: Capacitive Reactance (Ω)',
        substitution: 'At f = 750 Hz, C = 0.90 μF  →  XC ≈ 235.8 Ω',
      },
      {
        title: 'Total Impedance',
        latex: 'Z = \\sqrt{R^2 + (X_L - X_C)^2}',
        variables: 'R: Resistance (Ω) · X_L, X_C: Reactances (Ω) · Z: Net AC Opposition (Ω)',
        substitution: 'At Resonance (XL = XC)  →  Z = R = 50.0 Ω (Minimum)',
      },
      {
        title: 'Circuit Current Amplitude',
        latex: 'I = \\frac{V}{Z}',
        variables: 'V: Source Potential (V RMS) · Z: Circuit Impedance (Ω) · I: AC Current (mA)',
        substitution: 'At V = 10.0 V, Z = 50 Ω  →  I = 200.0 mA (Maximum Peak)',
      },
      {
        title: 'Natural Resonant Frequency',
        latex: 'f_r = \\frac{1}{2\\pi\\sqrt{LC}}',
        variables: 'L: Inductance (H) · C: Capacitance (F) · f_r: Resonance Frequency (Hz)',
        substitution: 'At L = 50 mH, C = 0.90 μF  →  fr = 750.3 Hz',
      },
      {
        title: 'Quality Factor (Selectivity)',
        latex: 'Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}}',
        variables: 'R: Resistance (Ω) · L, C: Tank Storage · Q: Resonance Sharpness',
        substitution: 'At R = 50 Ω, L = 50 mH, C = 0.90 μF  →  Q ≈ 4.71',
      },
    ],
    real_world_example:
      'Radio and Wi-Fi tuners use LCR resonance circuits to lock onto one exact broadcast frequency while rejecting all other stations.',
    simulation_html: LCR_RESONANCE_HTML,
  },
  {
    id: 'optical-fiber',
    pillLabel: 'Optical Fiber & TIR (Physics)',
    title: 'Optical Fiber, TIR & Numerical Aperture Lab',
    subject: 'Physics',
    explanation_en:
      'An optical fiber guides laser pulses across kilometers using Total Internal Reflection (TIR). Because the inner glass core has a higher refractive index (n₁) than the outer cladding (n₂), any ray entering within the acceptance cone (θᵢ ≤ θa) strikes the core-cladding boundary above the critical angle θc and reflects repeatedly with minimal loss.',
    explanation_hinglish:
      'Optical fiber Total Internal Reflection (TIR) ki madad se light pulses ko bina zyada loss ke door tak le jaata hai. Andar wale core ka refractive index (n₁) bahar ke cladding (n₂) se zyada hota hai, isliye acceptance cone (θᵢ ≤ θa) ke andar aane wali light core ke andar zig-zag bounce hoti rehti hai.',
    theory_notes: {
      principle_en:
        'Total Internal Reflection occurs only when light travels from a denser core (n₁) toward a rarer cladding (n₂) at an internal wall incidence angle φ ≥ θc = arcsin(n₂/n₁). Numerical Aperture NA = √(n₁² - n₂²) measures the fiber’s light-gathering cone.',
      principle_hinglish:
        'TIR tabhi hota hai jab light denser core (n₁) se rarer cladding (n₂) ki taraf critical angle θc = arcsin(n₂/n₁) se bade angle par takraye. Numerical Aperture NA = √(n₁² - n₂²) batata hai ki fiber kitni light capture kar sakta hai.',
      parameter_meanings: [
        {
          symbol: 'n₁, n₂',
          meaning_en: 'Core and Cladding refractive indices (requires n₁ > n₂ for waveguiding)',
          meaning_hinglish: 'Core aur Cladding ka refractive index (TIR ke liye n₁ > n₂ zaroori hai)',
        },
        {
          symbol: 'NA & θa',
          meaning_en: 'Numerical Aperture √(n₁² - n₂²) and max air acceptance half-angle arcsin(NA)',
          meaning_hinglish: 'Numerical Aperture NA aur maximum acceptance half-angle θa',
        },
        {
          symbol: 'θc',
          meaning_en: 'Critical angle arcsin(n₂/n₁) at core-cladding boundary',
          meaning_hinglish: 'Core-cladding boundary par critical angle θc',
        },
      ],
      key_takeaways_en: [
        'Increasing (n₁ - n₂) widens the Acceptance Cone (2θa) and raises Numerical Aperture NA.',
        'If Launch Angle θᵢ exceeds θa, internal angle φ drops below θc and light leaks into cladding.',
      ],
      key_takeaways_hinglish: [
        'n₁ aur n₂ ka difference badhane par Numerical Aperture NA aur Acceptance Cone badhta hai.',
        'Launch angle θᵢ agar θa se bada ho jaaye toh light cladding mein leak ho jaati hai.',
      ],
    },
    step_by_step: [
      {
        step_title: 'Verify Core-Cladding Contrast (n₁ > n₂)',
        detail_en:
          'Set Core n₁ (e.g., 1.52) above Cladding n₂ (e.g., 1.42) and read θc = 69.1° and NA = 0.542.',
        detail_hinglish:
          'Core n₁ (1.52) ko Cladding n₂ (1.42) se zyada rakhein aur θc = 69.1° va NA = 0.542 dekhein.',
      },
      {
        step_title: 'Sweep Launch Angle θᵢ Across Acceptance Cone',
        detail_en:
          'Keep θᵢ ≤ θa (32.8°) for glowing Emerald TIR bounces, then exceed θa to observe cladding refraction leakage.',
        detail_hinglish:
          'θᵢ ko θa (32.8°) ke andar rakhkar TIR bounces dekhein, phir θa se zyada karke ray leak hote dekhein.',
      },
      {
        step_title: 'Inspect Transmission Cutoff Curve',
        detail_en:
          'Observe the right graph showing 100% guided transmission inside [0°, θa] followed by sharp attenuation beyond θa.',
        detail_hinglish:
          'Right graph par dekhein ki θa tak 100% power guide hoti hai aur uske baad tezi se girti hai.',
      },
    ],
    key_formulas: [
      {
        title: 'Numerical Aperture (NA)',
        latex: '\\text{NA} = \\sqrt{n_1^2 - n_2^2}',
        variables: 'n_1: Core Refractive Index · n_2: Cladding Refractive Index · \\text{NA}: Light Gathering Power',
        substitution: 'At n₁ = 1.52, n₂ = 1.42  →  NA = 0.542',
      },
      {
        title: 'Acceptance Angle Cone',
        latex: '\\theta_a = \\arcsin(\\text{NA})',
        variables: '\\text{NA}: Numerical Aperture · \\theta_a: Maximum Launch Half-Angle (°)',
        substitution: 'At NA = 0.542  →  θa = 32.8° (Full Acceptance Cone = 65.6°)',
      },
      {
        title: 'Critical Angle for TIR',
        latex: '\\theta_c = \\arcsin\\left(\\frac{n_2}{n_1}\\right)',
        variables: 'n_1, n_2: Core & Cladding Indices · \\theta_c: Boundary Critical Angle (°)',
        substitution: 'At n₁ = 1.52, n₂ = 1.42  →  θc = 69.1°',
      },
      {
        title: "Snell's Law & Waveguide TIR Condition",
        latex: 'n_0 \\sin(\\theta_i) = n_1 \\sin(\\theta_r),\\quad \\phi = 90^\\circ - \\theta_r \\ge \\theta_c',
        variables: '\\theta_i: Launch Angle · \\theta_r: Core Refracted Angle · \\phi: Internal Wall Angle',
        substitution: 'At θᵢ = 22.0° ≤ θa  →  φ = 75.8° ≥ θc (TIR Guided in Core)',
      },
    ],
    real_world_example:
      'Subsea internet cables, medical endoscopes, and FTTH gigabit broadband rely on optical fiber TIR waveguides.',
    simulation_html: OPTICAL_FIBER_HTML,
  },
  {
    id: 'ohms-law',
    pillLabel: "Ohm's Law Lab (Physics)",
    title: "Ohm's Law & V-I Characteristic Lab",
    subject: 'Physics',
    explanation_en:
      "Ohm's Law states that at constant temperature and physical conditions, the electric current (I) flowing through a metallic conductor is directly proportional to the potential difference (V) applied across its ends, with Resistance (R) as the constant of proportionality (V = IR).",
    explanation_hinglish:
      "Ohm's Law kehta hai ki constant temperature par kisi conductor se behne wala current (I) uske ends par lagaye gaye voltage (V) ke directly proportional hota hai: V = I × R, jahan R resistance hai.",
    theory_notes: {
      principle_en:
        'An electric field driven by DC voltage V accelerates free electrons through the resistor lattice; collisions with ions create electrical resistance R and dissipate thermal power P = I²R.',
      principle_hinglish:
        'DC battery ka voltage V circuit mein free electrons ko push karta hai, aur resistor ke atoms se takrane par resistance R aur heat power P = I²R paida hoti hai.',
      parameter_meanings: [
        {
          symbol: 'V (Volts)',
          meaning_en: 'Electrical potential difference driving charge carriers around the loop',
          meaning_hinglish: 'Circuit mein current chalane wala potential difference (Volts)',
        },
        {
          symbol: 'R (Ω)',
          meaning_en: 'Opposition to current flow; inversely sets slope (1/R) on the I–V graph',
          meaning_hinglish: 'Current ke flow ko rokne ki shamta; I-V graph ka slope 1/R hoti hai',
        },
        {
          symbol: 'I (A) & P (W)',
          meaning_en: 'Charge flow rate (I = V/R) and thermal power dissipated (P = VI)',
          meaning_hinglish: 'Behne wala current (I = V/R) aur resistor mein heat power (P = VI)',
        },
      ],
      key_takeaways_en: [
        'Plotting I vs V at fixed R produces a straight line passing through the origin (0, 0).',
        'Doubling V doubles I; doubling R halves I and halves power P at fixed V.',
        'Ratio V / I remains constant for an ideal Ohmic resistor.',
      ],
      key_takeaways_hinglish: [
        'Fixed R par I vs V ka graph hamesha origin (0, 0) se guzarti straight line hota hai.',
        'V double karne par I double hota hai; R double karne par I aadha ho jaata hai.',
        'Har reading mein V / I ka ratio constant (= R) rehta hai.',
      ],
    },
    step_by_step: [
      {
        step_title: 'Set Load Resistance R',
        detail_en:
          'Keep Resistance R fixed (e.g., 40 Ω) so you can verify linear proportionality between V and I.',
        detail_hinglish:
          'Pehle Resistance R ko ek value (jaise 40 Ω) par fix rakhein taaki V aur I ka linear relation verify ho sake.',
      },
      {
        step_title: 'Vary Supply Voltage V & Observe Flow',
        detail_en:
          'Slide Voltage V from 0 V to 24 V. Watch the ammeter needle deflect, current carrier speed increase, and the live dot climb the V-I line.',
        detail_hinglish:
          'Voltage V ko 0 V se 24 V tak badhayein aur ammeter needle, electron flow speed aur V-I graph par point ko upar jaate dekhein.',
      },
      {
        step_title: 'Log Readings to Verify V / I = R',
        detail_en:
          'Click "Record Reading" at 4 V, 8 V, 12 V, 16 V, and 20 V. Every logged point lies directly on the straight line with constant V/I ratio.',
        detail_hinglish:
          'Alag-alag voltages par "Record Reading" click karein — table mein har point ka V/I ratio constant R ke barabar aayega.',
      },
    ],
    key_formulas: [
      {
        title: "Ohm's Law Proportionality",
        latex: 'V = I \\cdot R',
        variables: 'V: Potential Difference (V) · I: Current Flow (A) · R: Ohmic Resistance (Ω)',
        substitution: 'At I = 0.300 A, R = 40 Ω  →  V = 12.0 V',
      },
      {
        title: 'Calculated Circuit Current',
        latex: 'I = \\frac{V}{R}',
        variables: 'V: Applied DC Voltage (V) · R: Load Resistance (Ω) · I: Current (A)',
        substitution: 'At V = 12.0 V, R = 40 Ω  →  I = 0.300 A',
      },
      {
        title: 'Joule Thermal Power Dissipation',
        latex: 'P = V \\cdot I = I^2 R = \\frac{V^2}{R}',
        variables: 'P: Dissipated Power (W) · I: Current (A) · R: Resistance (Ω)',
        substitution: 'At V = 12.0 V, I = 0.30 A  →  P = 3.60 W',
      },
      {
        title: 'Electrical Conductance',
        latex: 'G = \\frac{1}{R}',
        variables: 'G: Conductance (Siemens / mS) · R: Resistance (Ω)',
        substitution: 'At R = 40 Ω  →  G = 25.0 mS',
      },
    ],
    real_world_example:
      'Current-limiting resistors protect LEDs, smartphone charging circuits, and electric heater coils by controlling current via V = IR.',
    simulation_html: OHMS_LAW_HTML,
  },
  {
    id: 'simple-pendulum',
    pillLabel: 'Simple Pendulum Lab (Physics)',
    title: 'Simple Pendulum & SHM Time Period Lab',
    subject: 'Physics',
    explanation_en:
      'A simple pendulum executes Simple Harmonic Motion (SHM) for small angles because the restoring tangential gravity component (-mg sin θ ≈ -mgθ) pulls the bob back toward equilibrium. Its time period T depends only on string length L and local gravity g, and is independent of bob mass.',
    explanation_hinglish:
      'Simple Pendulum small angles par Simple Harmonic Motion (SHM) karta hai kyunki gravity ka restoring component (-mg sin θ) bob ko beech mein wapas kheenchta hai. Iska time period T sirf string length L aur gravity g par depend karta hai — bob ke mass par nahi!',
    theory_notes: {
      principle_en:
        'Mechanical energy continuously converts between Gravitational Potential Energy (maximum at extreme angles ±θ₀) and Kinetic Energy (maximum at the bottom mean position θ = 0°).',
      principle_hinglish:
        'Oscillation ke dauran Potential Energy (extreme points ±θ₀ par max) aur Kinetic Energy (beech mein θ = 0° par max) lagatar ek dusre mein badalti rehti hain.',
      parameter_meanings: [
        {
          symbol: 'L (m)',
          meaning_en: 'Effective length from pivot clamp to bob center; T grows with √L',
          meaning_hinglish: 'Pivot se bob ke center tak ki length; T ∝ √L hota hai',
        },
        {
          symbol: 'g (m/s²)',
          meaning_en: 'Gravitational acceleration (9.81 on Earth, 1.62 on Moon); T falls as √(1/g)',
          meaning_hinglish: 'Gravity acceleration (Earth 9.81, Moon 1.62); zyada g matlab tez swing',
        },
        {
          symbol: 'θ₀ (°)',
          meaning_en: 'Initial angular amplitude; sets max speed v_max = ω·L·θ₀ without changing T (small angle)',
          meaning_hinglish: 'Initial angle amplitude; isse max speed badhti hai par small-angle T same rehta hai',
        },
      ],
      key_takeaways_en: [
        'Time period T = 2π√(L/g) increases when string length L increases or gravity g decreases.',
        'At the mean position (θ = 0°), speed & Kinetic Energy peak while Potential Energy is zero.',
        'On the Moon (g = 1.62 m/s²), a pendulum swings ~2.46× slower than on Earth.',
      ],
      key_takeaways_hinglish: [
        'Length L badhane ya gravity g kam karne par Time Period T badh jaata hai.',
        'Mean position (θ = 0°) par bob ki speed aur Kinetic Energy sabse zyada hoti hai.',
        'Moon (g = 1.62) par wahi pendulum Earth ke mukable ~2.46× zyada time leta hai.',
      ],
    },
    step_by_step: [
      {
        step_title: 'Vary String Length L',
        detail_en:
          'Slide Length L from 0.25 m to 3.00 m and observe how a longer pendulum produces a wider, slower oscillation period T.',
        detail_hinglish:
          'Length L ko 0.25 m se 3.00 m tak badhayein aur dekhein ki lamba pendulum zyada time period T leta hai.',
      },
      {
        step_title: 'Test Planet Gravity Presets',
        detail_en:
          'Click Moon, Mars, Earth, or Jupiter presets to compare gravitational restoring force and live ω = √(g/L).',
        detail_hinglish:
          'Moon, Mars, Earth, ya Jupiter buttons dabakar alag-alag planets par oscillation speed aur T compare karein.',
      },
      {
        step_title: 'Inspect Energy & Displacement Wave',
        detail_en:
          'Watch the live KE/PE bars swap phase and observe the sinusoidal θ(t) = θ₀ cos(ωt) trace on the right oscilloscope.',
        detail_hinglish:
          'Apparatus mein KE/PE bars aur right side par live sinusoidal θ(t) waveform ko sync mein dekhein.',
      },
    ],
    key_formulas: [
      {
        title: 'SHM Oscillation Time Period',
        latex: 'T = 2\\pi\\sqrt{\\frac{L}{g}}',
        variables: 'L: String Length (m) · g: Local Gravity (m/s²) · T: Period (s)',
        substitution: 'At L = 1.20 m, g = 9.81 m/s²  →  T = 2.20 s',
      },
      {
        title: 'Natural Angular Frequency',
        latex: '\\omega = \\sqrt{\\frac{g}{L}}',
        variables: '\\omega: Angular Frequency (rad/s) · L: Length (m) · g: Gravity (m/s²)',
        substitution: 'At L = 1.20 m, g = 9.81 m/s²  →  ω = 2.86 rad/s',
      },
      {
        title: 'Harmonic Angular Displacement',
        latex: '\\theta(t) = \\theta_0 \\cos(\\omega t + \\phi)',
        variables: '\\theta_0: Amplitude (rad / °) · \\omega: Angular Frequency · t: Time (s)',
        substitution: 'At θ₀ = 22.0°, ω = 2.86 rad/s  →  Small-Angle SHM Valid',
      },
      {
        title: 'Maximum Tangential Velocity',
        latex: 'v_{\\max} = \\omega \\cdot L \\cdot \\theta_0',
        variables: 'v_{\\max}: Velocity at Mean Position (m/s) · \\theta_0: Release Angle (rad)',
        substitution: 'At θ₀ = 22.0° (0.384 rad), L = 1.20 m  →  v_max = 1.32 m/s',
      },
    ],
    real_world_example:
      'Grandfather clocks, Foucault pendulums demonstrating Earth’s rotation, and seismic accelerometers rely on pendulum SHM physics.',
    simulation_html: SIMPLE_PENDULUM_HTML,
  },
  {
    id: 'photosynthesis',
    pillLabel: 'Photosynthesis Lab (Biology)',
    title: 'Photosynthesis: Light Reactions & Calvin Cycle Lab',
    subject: 'Biology',
    explanation_en:
      'Photosynthesis converts solar photon energy, water (H₂O), and carbon dioxide (CO₂) inside plant chloroplasts into glucose (C₆H₁₂O₆) and oxygen gas (O₂). Light reactions inside thylakoid grana produce ATP and NADPH, which power the Calvin Cycle in the stroma.',
    explanation_hinglish:
      'Photosynthesis mein paudhe ke chloroplast sunlight, paani (H₂O) aur CO₂ ko milakar glucose (C₆H₁₂O₆) aur oxygen (O₂) banate hain. Thylakoid mein Light Reaction se ATP/NADPH banta hai, jo Stroma ke Calvin Cycle ko chalata hai.',
    theory_notes: {
      principle_en:
        'Blackman’s Law of Limiting Factors: the overall photosynthesis rate is governed by whichever essential input (light intensity, CO₂ concentration, or temperature-dependent Rubisco enzyme activity) is closest to its minimum threshold.',
      principle_hinglish:
        'Blackman ka Law of Limiting Factors kehta hai ki photosynthesis ki speed us factor se control hoti hai jo sabse kam available ho (Light, CO₂, ya Temperature). 38°C ke upar enzymes denature hone lagte hain.',
      parameter_meanings: [
        {
          symbol: 'I (%)',
          meaning_en: 'Photosynthetically active light intensity driving PSII/PSI electron transport',
          meaning_hinglish: 'Sunlight intensity jo thylakoid mein ATP aur NADPH banati hai',
        },
        {
          symbol: '[CO₂] ppm',
          meaning_en: 'Ambient carbon dioxide fixed by Rubisco inside the Calvin Cycle',
          meaning_hinglish: 'CO₂ ki matra jise Rubisco enzyme sugar banane mein use karta hai',
        },
        {
          symbol: 'T (°C)',
          meaning_en: 'Enzyme kinetics temperature; peaks around 28°C and denatures above 37°C',
          meaning_hinglish: 'Leaf temperature; ~28°C par optimal aur >37°C par enzyme stress',
        },
      ],
      key_takeaways_en: [
        'Increasing light raises rate linearly at first, then hits a plateau limited by CO₂ or enzymes.',
        'At extreme heat (>38°C), Rubisco denatures and photosynthesis rate collapses rapidly.',
      ],
      key_takeaways_hinglish: [
        'Light badhane par pehle rate tezi se badhti hai, phir CO₂ ki kami se plateau aa jaata hai.',
        '38°C se zyada garmi par Rubisco enzyme kharab hone lagte hain aur rate gir jaati hai.',
      ],
    },
    step_by_step: [
      {
        step_title: 'Light-Dependent Thylakoid Stage',
        detail_en:
          'Photons excite chlorophyll in thylakoid discs, splitting H₂O to release O₂ bubbles and generating ATP + NADPH.',
        detail_hinglish:
          'Sunlight thylakoid mein chlorophyll ko excite karti hai, paani toot kar O₂ nikalta hai aur ATP/NADPH banta hai.',
      },
      {
        step_title: 'Calvin Cycle Carbon Fixation',
        detail_en:
          'CO₂ diffuses into the stroma where ATP & NADPH drive carbon fixation into glucose (C₆H₁₂O₆).',
        detail_hinglish:
          'CO₂ stroma mein jaakar ATP/NADPH ki madad se Calvin Cycle mein glucose banati hai.',
      },
      {
        step_title: 'Test Limiting Factors Live',
        detail_en:
          'Use the Light, CO₂, and Temperature sliders (or preset buttons) to watch both the chloroplast animation and saturation plateau curve respond.',
        detail_hinglish:
          'Light, CO₂ aur Temperature sliders badalkar chloroplast bubbles aur saturation curve dono ko live change hote dekhein.',
      },
    ],
    key_formulas: [
      {
        title: 'Overall Photosynthetic Reaction',
        latex: '6\\text{CO}_2 + 6\\text{H}_2\\text{O} \\xrightarrow{h\\nu} \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2',
        variables: '\\text{CO}_2: Carbon Dioxide · \\text{H}_2\\text{O}: Water · \\text{C}_6\\text{H}_{12}\\text{O}_6: Glucose · \\text{O}_2: Oxygen',
        substitution: '6 mol CO₂ + 6 mol H₂O  →  1 mol Glucose + 6 mol O₂',
      },
      {
        title: "Blackman's Law of Limiting Factors",
        latex: '\\text{Rate} \\propto \\min\\left(\\frac{I}{I + K_I},\\; \\frac{[\\text{CO}_2]}{[\\text{CO}_2] + K_C}\\right) \\cdot f(T)',
        variables: 'I: Light Intensity (%) · [\\text{CO}_2]: Carbon (ppm) · T: Temperature (°C)',
        substitution: 'At 70% Light, 420 ppm CO₂, 26°C  →  Rate ≈ 22.4 μmol/m²s',
      },
      {
        title: 'Photolysis Hexose Yield',
        latex: '\\text{Yield} = \\frac{1}{6}\\text{Rate}(\\text{O}_2)',
        variables: '\\text{Rate}: Fixation Rate (μmol/m²s) · \\text{Yield}: Net Hexose Sugar',
        substitution: 'At Rate = 22.4 μmol/m²s  →  Net Glucose Yield = 3.73 μmol/m²s',
      },
    ],
    real_world_example:
      'Vertical farms and smart greenhouses tune LED light spectra, CO₂ enrichment (~800 ppm), and climate control to maximize crop yield.',
    simulation_html: PHOTOSYNTHESIS_HTML,
  },
  {
    id: 'prism-dispersion',
    pillLabel: 'Prism Light Dispersion (Physics)',
    title: 'Prism Light Dispersion (Physics)',
    subject: 'Physics',
    explanation_en:
      'White light contains all visible wavelengths, and glass has a slightly different refractive index n(λ) for each color. Because violet slows down and bends more than red inside the triangular prism, the emergent beam fans out into a continuous VIBGYOR spectrum.',
    explanation_hinglish:
      'White light saare visible colors ka mixture hoti hai, aur glass har wavelength ke liye thoda alag refractive index n(λ) dikhata hai. Violet light red ke comparison mein zyada slow aur bend hoti hai, isliye prism se nikalte hi beam VIBGYOR spectrum mein split ho jaati hai.',
    theory_notes: {
      principle_en:
        'Each wavelength travels at speed v = c / n(λ) inside glass. Shorter wavelengths (Violet, 400 nm) interact more strongly with glass electrons, giving a higher refractive index and larger angle of deviation than Red (650 nm).',
      principle_hinglish:
        'Glass ke andar har rang ki speed v = c / n(λ) alag hoti hai. Violet (chhoti wavelength) ka refractive index Red se zyada hota hai, isliye woh sabse zyada bend hoti hai.',
      parameter_meanings: [
        {
          symbol: 'θ₁ (°)',
          meaning_en: 'Angle of incidence of incoming white beam relative to left face normal',
          meaning_hinglish: 'Prism ke pehle face par white light ka incident angle',
        },
        {
          symbol: 'A (°)',
          meaning_en: 'Prism apex angle; larger A increases total deviation and dispersion spread',
          meaning_hinglish: 'Prism ka top apex angle; bada A matlab zyada deviation',
        },
        {
          symbol: 'n_d',
          meaning_en: 'Base refractive index of prism glass (1.52 Crown to 1.9+ Flint)',
          meaning_hinglish: 'Glass material ka refractive index',
        },
      ],
      key_takeaways_en: [
        'Violet deviates the most; Red deviates the least across the prism.',
        'At small incident angles or very high n_d, violet light hits the critical angle and undergoes Total Internal Reflection (TIR).',
      ],
      key_takeaways_hinglish: [
        'Spectrum mein Violet sabse zyada aur Red sabse kam deviate hoti hai.',
        'High n_d ya chhote incident angle par Total Internal Reflection (TIR) ho sakta hai.',
      ],
    },
    step_by_step: [
      {
        step_title: 'First Refraction at Air-Glass Face',
        detail_en:
          'Incoming white light bends toward the normal following Snell’s Law: sin(θ₁) = n(λ) · sin(r₁).',
        detail_hinglish:
          'White light pehle face par Snell’s Law (sin θ₁ = n · sin r₁) ke hisaab se normal ki taraf bend hoti hai.',
      },
      {
        step_title: 'Wavelength-Dependent Separation',
        detail_en:
          'By Cauchy’s equation, shorter wavelengths (Violet, 400 nm) experience higher n than Red (650 nm), separating the rays inside the prism.',
        detail_hinglish:
          'Cauchy relation ke according chhoti wavelength (Violet) ka refractive index Red se zyada hota hai, jisse rays andar hi separate ho jaati hain.',
      },
      {
        step_title: 'Second Refraction & Spectrum Spread',
        detail_en:
          'Adjust Incident Angle θ₁, Apex Angle A, and Glass Index n_d to observe angular spread Δδ and Total Internal Reflection limits.',
        detail_hinglish:
          'Incident angle θ₁, Apex angle A aur Glass Index n_d change karke spectrum spread Δδ aur TIR condition explore karein.',
      },
    ],
    key_formulas: [
      {
        title: "Snell's Law of Refraction",
        latex: 'n_1 \\sin(\\theta_1) = n_2 \\sin(\\theta_2)',
        variables: 'n_1, n_2: Media Refractive Indices · \\theta_1, \\theta_2: Incident & Refracted Angles',
        substitution: 'At θ₁ = 45.0°, n = 1.52 (Crown Glass)  →  θ₂ = 27.7°',
      },
      {
        title: 'Cauchy Dispersion Relation',
        latex: 'n(\\lambda) = A + \\frac{B}{\\lambda^2}',
        variables: '\\lambda: Wavelength (nm) · n(\\lambda): Wavelength Index · A, B: Glass Constants',
        substitution: 'At λ_red = 650 nm, λ_violet = 400 nm  →  n_v (1.532) > n_r (1.514)',
      },
      {
        title: 'Total Angle of Deviation',
        latex: '\\delta = i + e - A',
        variables: 'i: Incident Angle · e: Emergence Angle · A: Prism Apex Angle · \\delta: Net Deviation',
        substitution: 'At i = 45.0°, e = 48.2°, A = 60.0°  →  δ = 33.2°',
      },
      {
        title: 'Prism Internal Geometry Identity',
        latex: 'r_1 + r_2 = A',
        variables: 'r_1, r_2: Internal Refraction Angles · A: Apex Angle',
        substitution: 'At r₁ = 27.7°, A = 60.0°  →  r₂ = 32.3°',
      },
    ],
    real_world_example:
      'Optical spectrometers use prisms to analyze starlight composition and detect chemical elements in distant galaxies.',
    simulation_html: PRISM_DISPERSION_HTML,
  },
  {
    id: 'quadratic-grapher',
    pillLabel: 'Quadratic Equation Grapher (Maths)',
    title: 'Quadratic Equation Grapher (Maths)',
    subject: 'Maths',
    explanation_en:
      'A quadratic function y = ax² + bx + c traces a parabola whose direction and width depend on a, while the discriminant Δ = b² - 4ac instantly reveals whether the curve crosses the x-axis at two real roots, touches at one double root, or has complex roots.',
    explanation_hinglish:
      'Quadratic equation y = ax² + bx + c ek parabola banati hai jiska opening direction aur width a par depend karta hai. Discriminant Δ = b² - 4ac turant batata hai ki graph x-axis ko 2 real roots par cut karega, 1 point par touch karega, ya complex roots dega.',
    theory_notes: {
      principle_en:
        'Completing the square rewrites y = ax² + bx + c into vertex form y = a(x - h)² + k, showing symmetry around x = -b/(2a) and determining root nature solely from Δ = b² - 4ac.',
      principle_hinglish:
        'Completing the square se y = a(x - h)² + k milta hai, jisse symmetry line x = -b/(2a) aur discriminant Δ = b² - 4ac ke basis par roots ka nature pata chalta hai.',
      parameter_meanings: [
        {
          symbol: 'a',
          meaning_en: 'Opens upward if a > 0, downward if a < 0; larger |a| narrows parabola',
          meaning_hinglish: 'a > 0 toh upward parabola, a < 0 toh downward; bada |a| matlab patla curve',
        },
        {
          symbol: 'Δ = b² - 4ac',
          meaning_en: 'Δ > 0 gives 2 real roots; Δ = 0 gives 1 tangent root; Δ < 0 gives complex roots',
          meaning_hinglish: 'Δ > 0 → 2 real roots, Δ = 0 → 1 double root, Δ < 0 → complex roots',
        },
      ],
      key_takeaways_en: [
        'For x² - 5x + 6 = 0: Δ = 1 > 0, roots are x = 2 and x = 3, vertex is (2.5, -0.25).',
        'Shifting c moves the entire parabola vertically without changing the axis of symmetry.',
      ],
      key_takeaways_hinglish: [
        'x² - 5x + 6 = 0 ke liye Δ = 1 > 0, roots x = 2, 3 aur vertex (2.5, -0.25) hai.',
        'c badalne par parabola upar-neeche shift hota hai par axis of symmetry same rehti hai.',
      ],
    },
    step_by_step: [
      {
        step_title: 'Identify Coefficients a, b, c',
        detail_en:
          'For example, in x² - 5x + 6 = 0, we have a = 1, b = -5, c = 6. Use sliders or click any preset button.',
        detail_hinglish:
          'Jaise x² - 5x + 6 = 0 mein a = 1, b = -5, c = 6 hai. Sliders ya preset buttons se values check karein.',
      },
      {
        step_title: 'Evaluate Discriminant Δ = b² - 4ac',
        detail_en:
          'Here Δ = (-5)² - 4(1)(6) = 25 - 24 = 1 > 0, confirming two distinct real x-intercepts.',
        detail_hinglish:
          'Yahan Δ = (-5)² - 4(1)(6) = 1 > 0 hai, matlab 2 alag-alag real roots milenge.',
      },
      {
        step_title: 'Compute Roots & Vertex',
        detail_en:
          'x = (-b ± √Δ) / (2a) gives x₁ = 2 and x₂ = 3. The vertex sits on the axis of symmetry x = -b / (2a) = 2.5.',
        detail_hinglish:
          'Quadratic formula x = (-b ± √Δ) / (2a) se x₁ = 2 aur x₂ = 3 milta hai, aur vertex x = 2.5 par hota hai.',
      },
    ],
    key_formulas: [
      {
        title: 'Quadratic Parabolic Function',
        latex: 'y = ax^2 + bx + c',
        variables: 'a: Leading Curvature · b: Linear Shift · c: Y-Intercept',
        substitution: 'For a = 1, b = -5, c = 6  →  y = x² - 5x + 6',
      },
      {
        title: 'Polynomial Discriminant',
        latex: '\\Delta = b^2 - 4ac',
        variables: '\\Delta > 0: 2 Real Roots · \\Delta = 0: 1 Tangent Root · \\Delta < 0: Complex',
        substitution: 'At a = 1, b = -5, c = 6  →  Δ = (-5)² - 4(1)(6) = 1.00 > 0',
      },
      {
        title: 'Quadratic Formula (Roots)',
        latex: 'x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}',
        variables: 'x_1, x_2: Real X-Intercepts · a, b: Coefficients',
        substitution: 'For b = -5, Δ = 1.00, a = 1  →  x₁ = 2.00,  x₂ = 3.00',
      },
      {
        title: 'Parabola Vertex (Extrema)',
        latex: 'h = -\\frac{b}{2a},\\quad k = c - \\frac{b^2}{4a}',
        variables: 'h: Line of Symmetry X · k: Extrema Peak / Valley Y',
        substitution: 'At a = 1, b = -5, c = 6  →  Vertex (h, k) = (2.50, -0.25)',
      },
    ],
    real_world_example:
      'Projectile trajectories, parabolic satellite dishes, and suspension bridge cables all follow quadratic parabolic curves.',
    simulation_html: QUADRATIC_GRAPHER_HTML,
  },
  {
    id: 'bubble-sort',
    pillLabel: 'Bubble Sort Visualizer (CS)',
    title: 'Bubble Sort Visualizer (CS)',
    subject: 'CS',
    explanation_en:
      'Bubble Sort repeatedly steps through an array, compares adjacent elements in amber, and swaps them if they are out of order so the largest unsorted value "bubbles" to its locked emerald position at the end of each pass.',
    explanation_hinglish:
      'Bubble Sort array mein step-by-step aage badhta hai, do adjacent bars (amber color) ko compare karta hai aur agar order galat ho toh swap karta hai. Har pass ke end mein sabse bada element apni sahi emerald position par lock ho jaata hai.',
    theory_notes: {
      principle_en:
        'Invariant: after k outer passes, the largest k elements are placed in their final sorted positions at the right tail of the array, shrinking the remaining unsorted prefix by 1 each pass.',
      principle_hinglish:
        'Har outer pass k ke baad sabse bade k elements array ke right end par apni final sorted jagah par lock ho jaate hain.',
      parameter_meanings: [
        {
          symbol: 'N',
          meaning_en: 'Array length; worst-case comparisons grow quadratically as N(N-1)/2',
          meaning_hinglish: 'Array ka size; worst-case comparisons N(N-1)/2 ke hisaab se badhte hain',
        },
        {
          symbol: 'i, j',
          meaning_en: 'Outer pass index i and inner adjacent comparison cursor j',
          meaning_hinglish: 'Outer pass counter i aur inner adjacent comparison pointer j',
        },
      ],
      key_takeaways_en: [
        'Bubble Sort is a stable, in-place O(1) auxiliary space sorting algorithm.',
        'Early-exit flag makes best-case complexity O(n) on already-sorted input.',
      ],
      key_takeaways_hinglish: [
        'Bubble Sort stable aur in-place algorithm hai (sirf O(1) extra memory).',
        'Early-exit check lagane se already-sorted array par best case O(n) milta hai.',
      ],
    },
    step_by_step: [
      {
        step_title: 'Compare Adjacent Pairs',
        detail_en:
          'Compare arr[j] and arr[j + 1]. If arr[j] > arr[j + 1], swap them.',
        detail_hinglish:
          'arr[j] aur arr[j + 1] ko compare karein; agar pehla bada ho toh dono ko swap karein.',
      },
      {
        step_title: 'Lock Largest Element per Pass',
        detail_en:
          'After pass i, the last i elements are guaranteed sorted (highlighted in Emerald).',
        detail_hinglish:
          'Har pass i ke baad aakhiri i elements sorted ho jaate hain aur Emerald color mein dikhte hain.',
      },
      {
        step_title: 'Early-Exit Optimization',
        detail_en:
          'If an entire pass completes with zero swaps, the array is already sorted in O(n) best-case time.',
        detail_hinglish:
          'Agar kisi pass mein ek bhi swap na ho, toh algorithm turant ruk jaata hai — yeh O(n) best case hai.',
      },
    ],
    key_formulas: [
      {
        title: 'Asymptotic Time Complexity',
        latex: 'T_{\\text{avg}}(n) = O(n^2),\\quad T_{\\text{best}}(n) = O(n)',
        variables: 'n: Number of Array Elements · T(n): Asymptotic Step Scaling',
        substitution: 'At n = 16 elements  →  Worst / Average ~ 120 steps',
      },
      {
        title: 'Maximum Pairwise Comparisons',
        latex: 'C_{\\max} = \\frac{n(n - 1)}{2}',
        variables: 'n: Array Length · C_{\\max}: Total Comparisons in Reverse Order',
        substitution: 'At n = 16 elements  →  C_max = 16(15)/2 = 120 comparisons',
      },
      {
        title: 'Auxiliary Space Complexity',
        latex: 'S(n) = O(1)\\quad \\text{(In-Place Memory)}',
        variables: 'S(n): Extra Memory Overhead Beyond Array Buffer',
        substitution: 'Constant Extra Space  →  S(n) = O(1) in-place',
      },
    ],
    real_world_example:
      'Used as a foundational teaching algorithm and in tiny nearly-sorted embedded buffers where O(1) extra memory is critical.',
    simulation_html: BUBBLE_SORT_HTML,
  },
];

export const PRACTICAL_SUGGESTIONS = [
  'Series LCR Resonance Lab',
  'Optical Fiber Total Internal Reflection',
  'Ohm’s Law & V-I Characteristic Curve',
  'Simple Pendulum & SHM Time Period',
  'Photosynthesis Light & Calvin Cycle Lab',
  'Projectile Motion Trajectory Lab',
];

/**
 * Layer 1 Matcher: Routes common/flagship STEM practicals & topics directly to
 * dedicated hand-coded labs so they load instantaneously with zero network wait.
 */
export function findMatchingPreset(query) {
  const norm = String(query || '')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!norm) return null;

  // Keep custom numerical problems (with specific numbers) flowing to Groq AI
  const hasSpecificNumericalValues = /\d+\s*(v|a|ohm|hz|mh|uf|m|s|kg|deg|°|=)/.test(norm) || norm.includes('solve ');

  if (
    !hasSpecificNumericalValues &&
    (norm.includes('optical fiber') ||
      norm.includes('optical fibre') ||
      norm.includes('total internal reflection') ||
      norm === 'tir' ||
      norm.includes('numerical aperture') ||
      norm.includes('acceptance angle'))
  ) {
    return FLAGSHIP_PRESETS.find((p) => p.id === 'optical-fiber') || null;
  }

  if (
    !hasSpecificNumericalValues &&
    (norm.includes('photosynthesis') || norm.includes('calvin cycle') || norm.includes('chloroplast'))
  ) {
    return FLAGSHIP_PRESETS.find((p) => p.id === 'photosynthesis') || null;
  }

  if (
    !hasSpecificNumericalValues &&
    (norm.includes("ohm's law") ||
      norm.includes('ohms law') ||
      norm.includes('ohm law') ||
      norm === 'v=ir' ||
      norm === 'v = ir' ||
      norm.includes('v-i characteristic'))
  ) {
    return FLAGSHIP_PRESETS.find((p) => p.id === 'ohms-law') || null;
  }

  if (
    !hasSpecificNumericalValues &&
    (norm.includes('simple pendulum') ||
      norm === 'pendulum' ||
      norm.includes('pendulum shm') ||
      norm.includes('time period of pendulum'))
  ) {
    return FLAGSHIP_PRESETS.find((p) => p.id === 'simple-pendulum') || null;
  }

  if (
    !hasSpecificNumericalValues &&
    (norm === 'lcr' ||
      norm.includes('lcr') ||
      norm.includes('rlc') ||
      norm.includes('series resonance'))
  ) {
    return FLAGSHIP_PRESETS.find((p) => p.id === 'lcr-resonance') || null;
  }

  if (
    !hasSpecificNumericalValues &&
    (norm.includes('prism dispersion') ||
      norm.includes('prism light dispersion') ||
      norm.includes('dispersion of light') ||
      norm === 'prism' ||
      norm.includes('angle of deviation'))
  ) {
    return FLAGSHIP_PRESETS.find((p) => p.id === 'prism-dispersion') || null;
  }

  if (
    !hasSpecificNumericalValues &&
    (norm.includes('quadratic equation') ||
      norm.includes('quadratic graph') ||
      norm === 'quadratic' ||
      norm.includes('parabola grapher'))
  ) {
    return FLAGSHIP_PRESETS.find((p) => p.id === 'quadratic-grapher') || null;
  }

  if (
    !hasSpecificNumericalValues &&
    (norm.includes('bubble sort') || norm === 'bubble sort')
  ) {
    return FLAGSHIP_PRESETS.find((p) => p.id === 'bubble-sort') || null;
  }

  return null;
}
