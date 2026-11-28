import { enhanceSimulationHtml } from '../utils/simulationGuard';
import { extractTextFromImage } from '../utils/ocrService';
import { FLAGSHIP_PRESETS, findMatchingPreset } from '../data/flagshipPresets';
import { normalizeBlueprint } from '../components/three/blueprintPhysics';
import { parseFormula } from '../utils/formulaParser';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

export const DEFAULT_TEXT_MODEL = 'openai/gpt-oss-120b';

export function getStoredApiKey() {
  try {
    const localKey = localStorage.getItem('groq_api_key');
    if (localKey && localKey.trim()) return localKey.trim();
  } catch {
    // ignore storage errors
  }
  return (import.meta.env.VITE_GROQ_API_KEY || '').trim();
}

export function getApiKeySource() {
  try {
    const localKey = localStorage.getItem('groq_api_key');
    if (localKey && localKey.trim()) return 'localStorage';
  } catch {
    // ignore
  }
  if ((import.meta.env.VITE_GROQ_API_KEY || '').trim()) return 'env';
  return 'none';
}

export function getStoredModels() {
  try {
    const textModel = localStorage.getItem('groq_text_model') || DEFAULT_TEXT_MODEL;
    return {
      textModel: textModel.trim() || DEFAULT_TEXT_MODEL,
    };
  } catch {
    return {
      textModel: DEFAULT_TEXT_MODEL,
    };
  }
}

/**
 * Safely strips markdown code fences (```json ... ```) and extracts the JSON object
 * before calling JSON.parse so LLM formatting quirks never crash the UI.
 */
export function stripMarkdownAndParseJSON(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response received from Groq AI.');
  }

  let cleaned = rawText.trim();

  // Strip ```json or ``` fences if present
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  } else {
    cleaned = cleaned.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
  }

  // Extract outermost JSON object boundaries
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error(
      `AI returned malformed JSON (${err.message}). Please try running the simulation again.`
    );
  }
}

export async function callGroqChat({
  apiKey,
  model,
  messages,
  temperature = 0.4,
  maxTokens = 4096,
  reasoningEffort = 'low',
}) {
  const key = (apiKey || getStoredApiKey()).trim();
  if (!key) {
    throw new Error(
      'Groq API key is missing. Add VITE_GROQ_API_KEY in .env or open API Status in the navbar to set your key.'
    );
  }

  const isGptOss = typeof model === 'string' && model.includes('gpt-oss');
  const payload = {
    model,
    messages,
    temperature,
    ...(isGptOss
      ? { max_completion_tokens: maxTokens, reasoning_effort: reasoningEffort }
      : { max_tokens: maxTokens }),
  };

  const response = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const errJson = await response.json();
      detail = errJson?.error?.message || '';
    } catch {
      detail = await response.text();
    }

    if (response.status === 401) {
      throw new Error('Invalid Groq API key (401 Unauthorized). Check API Status settings.');
    }
    if (response.status === 429) {
      throw new Error(
        `Groq rate limit reached (429). Wait a few seconds and retry. ${detail}`
      );
    }
    throw new Error(`Groq API error (${response.status}): ${detail || response.statusText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Groq API returned an empty completion.');
  }
  return content;
}

export async function testGroqConnection(apiKeyOverride, modelOverride) {
  const { textModel } = getStoredModels();
  const reply = await callGroqChat({
    apiKey: apiKeyOverride,
    model: modelOverride || textModel,
    messages: [{ role: 'user', content: 'Reply with strictly: OK' }],
    temperature: 0,
    maxTokens: 128,
    reasoningEffort: 'low',
  });
  return reply.trim();
}

const SIMULATION_SCHEMA_GUIDE = `
Return STRICT, VALID JSON ONLY (no markdown outside JSON, no preamble, no trailing commentary) matching this exact schema:
{
  "title": "Short descriptive lab/topic title",
  "subject": "Physics" | "Maths" | "Chemistry" | "Biology" | "CS",
  "explanation_en": "Clear, intuitive English explanation (2-4 crisp sentences).",
  "explanation_hinglish": "Friendly, clear Hinglish explanation mixing Hindi & English naturally (2-4 crisp sentences).",
  "theory_notes": {
    "principle_en": "Concise core principle / scientific or mathematical mechanism (2 crisp sentences).",
    "principle_hinglish": "Same core principle in clear natural Hinglish.",
    "parameter_meanings": [
      {
        "symbol": "Parameter or variable symbol (e.g., I, λ, CO₂, θ)",
        "meaning_en": "Physical/biological/mathematical meaning and units",
        "meaning_hinglish": "Meaning in natural Hinglish"
      }
    ],
    "key_takeaways_en": ["2-3 concise presentation-ready key takeaways"],
    "key_takeaways_hinglish": ["2-3 concise Hinglish takeaways"]
  },
  "step_by_step": [
    {
      "step_title": "Short step heading",
      "detail_en": "Detailed English step or mathematical derivation",
      "detail_hinglish": "Detailed Hinglish step or derivation"
    }
  ],
  "key_formulas": [
    {
      "title": "Clear human-readable formula name (e.g., 'Inductive Reactance', 'Ohm's Law', 'Snell's Law')",
      "latex": "Proper LaTeX equation string (e.g., 'X_L = 2\\pi f L', 'I = \\frac{V}{R}', 'Z = \\sqrt{R^2 + (X_L - X_C)^2}')",
      "variables": "1 crisp line defining symbols with SI units (e.g., 'f: Frequency (Hz) · L: Inductance (H) · X_L: Reactance (Ω)')",
      "substitution": "Live parameter substitution and exact calculated answer (e.g., 'At f = 750 Hz, L = 50 mH → XL = 235.6 Ω')"
    }
  ],
  "real_world_example": "Concrete real-world engineering or everyday application (1-2 sentences).",
  "scene_blueprint": {
    "archetype": "optics_ray" | "mechanics_kinematics" | "electromagnetism_circuit" | "wave_oscillation" | "thermodynamics_fluid" | "chemistry_molecular" | "biology_cellular" | "astronomy_gravity" | "math_3d_geometry" | "cs_data_structure",
    "variant": "Pick matching variant: 'convex_lens' | 'prism' | 'snell' | 'projectile' | 'inclined_plane' | 'spring_mass' | 'solenoid' | 'dc_loop' | 'standing_wave' | 'doppler' | 'piston_gas' | 'bernoulli_pipe' | 'atom_orbitals' | 'titration' | 'dna_helix' | 'chloroplast' | 'neuron' | 'planetary_orbit' | 'pythagoras' | 'surface_plot' | 'binary_tree' | 'sorting_bars'",
    "sliders": [
      { "id": "p1", "label": "Primary parameter name", "unit": "unit", "min": 1, "max": 100, "step": 1, "default": 40 },
      { "id": "p2", "label": "Secondary parameter name", "unit": "unit", "min": 1, "max": 50, "step": 1, "default": 20 },
      { "id": "p3", "label": "Third parameter name", "unit": "unit", "min": 1, "max": 30, "step": 1, "default": 10 }
    ],
    "graph": {
      "title": "Exact y vs x title",
      "x_label": "X Axis with unit",
      "y_label": "Y Axis with unit",
      "x_min": 0,
      "x_max": 100,
      "y_min": 0,
      "y_max": 100,
      "formula_kind": "lens_image" | "snell" | "projectile_y" | "solenoid_b" | "shm_wave" | "doppler_shift" | "ideal_gas_pv" | "bernoulli_v" | "arrhenius_rate" | "titration_ph" | "michaelis_menten" | "kepler_velocity" | "quadratic_parabola" | "pythagoras_hyp" | "complexity_nlogn",
      "formula_display": "Clean equation string"
    },
    "apparatus_labels": [
      { "name": "Specific apparatus / structure / element name (e.g., Burette, Chloroplast, Array Index i)", "role": "1-line functional role in this topic" }
    ]
  },
  "simulation_html": "Complete 100% self-contained single HTML5 string starting with <!DOCTYPE html>"
}

CRITICAL REQUIREMENTS FOR "simulation_html" (NEVER GENERATE BLANK BOXES OR FLAT STICK DRAWINGS):
1. Must be a complete single HTML document with inline <style> and inline <script> — ZERO external CDN scripts or CSS links.
2. Precision Obsidian-Slate Scientific Bench Theme: body background #0B0F17, elevated panels #121824, hairline 1px #1E293B borders, cyan (#06B6D4), emerald (#10B981), amber (#F59E0B) accents, and crisp JetBrains Mono tabular-nums telemetry meters (.meter > .meter-label + .meter-val).
3. MANDATORY DUAL-VISUAL ARCHITECTURE — ALWAYS include TWO crisp HTML5 <canvas> elements side-by-side (or stacked on mobile):
   - Canvas 1 (Photorealistic Apparatus / Layered Concept Scene): Multi-layered physically shaded visuals with volumetric light rays, fluid/particle emitters, soft depth shadows, radial specular gradients, and clean vector annotations (e.g., for Biology like Photosynthesis: layered translucent chloroplast membrane, thylakoid grana discs, volumetric photon beams, CO₂/H₂O particle streams, glowing Calvin cycle, O₂ bubbles; for Physics: 3D-shaded apparatus, forces, fields, volumetric rays; for Chemistry: shaded glass reaction vessel & colliding molecules; for Maths: crisp grid, tangent & shaded area; for CS: beveled nodes/bars).
   - Canvas 2 (Live Synchronized Graph): A real-time plotted characteristic curve with labeled axes, gradient fill, and a live operating point dot synced to the sliders.
4. EXPLICIT CANVAS SIZING & IMMEDIATE LOOP (CRITICAL SO CANVAS IS NEVER BLANK OR 0x0):
   - Wrap each <canvas> in a container with explicit CSS height (e.g., height: 250px; width: 100%;) AND write a syncCanvasSize(canvas) helper using canvas.getBoundingClientRect(), Math.max(300, rect.width), Math.max(220, rect.height), devicePixelRatio, and ResizeObserver.
   - Start requestAnimationFrame immediately at the bottom of the inline <script> (do NOT wait for window.onload).
5. Include 2 to 4 clearly labeled interactive range sliders that update BOTH the animated scene AND the live graph in real time, live digital telemetry meters, and a working Reset button.
6. Escape all newlines/quotes properly inside the JSON string so JSON.parse succeeds cleanly.
`;

export async function generateSimulationFromTopic({ topic, mode = 'topic', apiKey, textModel }) {
  const models = getStoredModels();
  const chosenModel = textModel || models.textModel;

  const systemPrompt = `You are Simulify AI, an extraordinary STEM Virtual Lab & Interactive Simulation Architect.
Given any lab practical name, STEM concept, Biology process, Chemistry reaction, Maths equation, or Physics numerical, you produce:
1. Strong, high-clarity bilingual theory notes (principle/mechanism, parameter meanings, key takeaways), numbered step-by-step derivation or lab procedure, clean Unicode formulas with concrete variable values, and a real-world example.
2. A genuinely interactive, dual-canvas HTML5 + vanilla JS simulation in "simulation_html" containing BOTH a realistic animated concept/apparatus visual AND a live synchronized graph driven by interactive sliders.
${SIMULATION_SCHEMA_GUIDE}`;

  const userPrompt =
    mode === 'practical'
      ? `Design an interactive college-grade virtual lab practical simulation for: "${topic}". Include realistic apparatus visual on Canvas 1, a live characteristic graph on Canvas 2, digital meters, interactive parameter sliders, Reset button, and full theory notes.`
      : `Analyze this STEM topic / numerical / equation and build an interactive dual-canvas simulation (Canvas 1 = rich animated visual of "${topic}", Canvas 2 = live synchronized curve/graph) + full theory notes, parameter meanings, and formulas with values for: "${topic}".`;

  const raw = await callGroqChat({
    apiKey,
    model: chosenModel,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.35,
    maxTokens: 8192,
  });

  const parsed = stripMarkdownAndParseJSON(raw);
  return normalizeSimulationPayload(parsed, topic);
}

export async function generateSimulationFromImage({
  base64DataUrl,
  hint = '',
  onProgress,
  apiKey,
  textModel,
}) {
  const models = getStoredModels();
  const chosenModel = textModel || models.textModel;

  // Step 1: Extract text/labels in-browser via Tesseract.js OCR
  const { text: ocrText } = await extractTextFromImage(base64DataUrl, onProgress);
  const cleanHint = (hint || '').trim();

  if (!ocrText && !cleanHint) {
    throw new Error(
      'No readable labels detected in this sketch. Add a quick caption in "Optional: Describe diagram or topic if handwritten" and click Analyze.'
    );
  }

  // Fast-path if the user's explicit caption directly names a dedicated hand-coded lab
  const directPreset = cleanHint ? findMatchingPreset(cleanHint) : null;
  if (directPreset) {
    return { ...directPreset, matchedPresetId: directPreset.id };
  }

  onProgress?.('Identifying STEM concept with Groq AI...');

  const presetCatalog = FLAGSHIP_PRESETS.map((p) => `"${p.id}": ${p.title} (${p.subject})`).join(
    '\n- '
  );

  const systemPrompt = `You are Simulify AI's Diagram-to-Simulation Engine.
You receive OCR-extracted text/labels from a textbook diagram, lab sketch, or handwritten STEM problem, plus an optional user description.
First, identify the core STEM concept. If the diagram clearly depicts one of our built-in flagship practicals (and is NOT a custom numerical problem with specific values to solve), return ONLY:
{ "matched_preset_id": "<exact_id>" }

Built-in flagship practical IDs:
- ${presetCatalog}

Otherwise, set nothing about matched_preset_id (or null) and generate the complete interactive simulation JSON following this schema:
${SIMULATION_SCHEMA_GUIDE}`;

  const userPrompt = `OCR Extracted Diagram Text & Labels:
"${ocrText || '(none detected — rely on user description)'}"

User Description / Caption:
"${cleanHint || '(none provided)'}"

Identify the STEM concept and either match a built-in practical ID or build a full dual-canvas interactive simulation + theory + formulas JSON.`;

  const raw = await callGroqChat({
    apiKey,
    model: chosenModel,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
    maxTokens: 8192,
  });

  const parsed = stripMarkdownAndParseJSON(raw);

  if (parsed?.matched_preset_id) {
    const matched = FLAGSHIP_PRESETS.find((p) => p.id === parsed.matched_preset_id);
    if (matched) {
      return { ...matched, matchedPresetId: matched.id };
    }
  }

  return normalizeSimulationPayload(parsed, cleanHint || ocrText.slice(0, 90));
}

export async function remixSimulation({
  currentHtml,
  instruction,
  activeTitle,
  subject,
  apiKey,
  textModel,
}) {
  const models = getStoredModels();
  const chosenModel = textModel || models.textModel;

  const systemPrompt = `You are Simulify AI's Live Simulation Remix Engine.
You will receive the current self-contained "simulation_html" for "${activeTitle}" (${subject}) and a user modification request.
Modify the existing HTML5 Canvas + JS simulation cleanly while preserving all existing working physics, sliders, dark neon oscilloscope styling (#070B14), and layout integrity.
Return STRICT JSON ONLY:
{
  "title": "Updated or same title",
  "change_summary": "1 concise sentence describing what was added/updated",
  "simulation_html": "Complete updated self-contained <!DOCTYPE html> string"
}`;

  const userPrompt = `Modification requested: "${instruction}"

Current simulation_html:
${currentHtml}`;

  const raw = await callGroqChat({
    apiKey,
    model: chosenModel,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.25,
    maxTokens: 8192,
  });

  const parsed = stripMarkdownAndParseJSON(raw);
  if (!parsed?.simulation_html || typeof parsed.simulation_html !== 'string') {
    throw new Error('Remix response did not include valid simulation_html.');
  }
  return parsed;
}

export async function askLabCopilot({ messages, activeLab, lang, apiKey, textModel }) {
  const models = getStoredModels();
  const chosenModel = textModel || models.textModel;

  const activeExplanation =
    lang === 'hinglish' ? activeLab?.explanation_hinglish : activeLab?.explanation_en;

  const systemPrompt = `You are "Lab Copilot", the built-in AI STEM Tutor inside Simulify AI.
Current Active Lab Context:
- Title: ${activeLab?.title || 'General STEM Lab'}
- Subject: ${activeLab?.subject || 'STEM'}
- Summary: ${activeExplanation || 'Interactive virtual laboratory'}
- Key Formulas: ${(activeLab?.key_formulas || [])
  .map((f) =>
    typeof f === 'object' && f !== null
      ? `${f.title || 'Formula'}: ${f.latex || f.equation || ''}${
          f.substitution ? ' (' + f.substitution + ')' : ''
        }`
      : f
  )
  .join(' | ')}

Language Mode: ${
    lang === 'hinglish'
      ? 'Hinglish (natural mix of Hindi and English in Roman script, friendly & teacher-like)'
      : 'English (clear, crisp, academic yet intuitive)'
  }.
Rules:
- Answer questions about the current lab, viva questions, derivations, OR any general Maths/Physics/Chemistry/CS doubt.
- Use clean Unicode math symbols (ω, π, √, Ω, μ, ², θ, ±, →) instead of raw LaTeX backslashes.
- Keep responses concise, structured with short bullets when helpful, and directly actionable for students.`;

  const formattedMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.slice(-12).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    })),
  ];

  return await callGroqChat({
    apiKey,
    model: chosenModel,
    messages: formattedMessages,
    temperature: 0.45,
    maxTokens: 2048,
  });
}

function normalizeSimulationPayload(parsed, requestedTopic = '') {
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid simulation payload.');
  }
  const title = parsed.title || requestedTopic || 'AI Interactive Simulation';
  const subject = parsed.subject || 'STEM';
  const scene_blueprint = normalizeBlueprint(parsed.scene_blueprint, requestedTopic || title, subject);
  return {
    title,
    topic: requestedTopic || title,
    subject,
    explanation_en: parsed.explanation_en || 'Interactive STEM concept simulation.',
    explanation_hinglish:
      parsed.explanation_hinglish || parsed.explanation_en || 'Interactive STEM simulation.',
    theory_notes: parsed.theory_notes || null,
    step_by_step: Array.isArray(parsed.step_by_step) ? parsed.step_by_step : [],
    key_formulas: Array.isArray(parsed.key_formulas)
      ? parsed.key_formulas.map((f) => parseFormula(f, parsed))
      : [],
    real_world_example:
      parsed.real_world_example || 'Used in modern engineering and scientific analysis.',
    scene_blueprint,
    simulation_html: enhanceSimulationHtml(parsed.simulation_html, {
      title,
      topic: requestedTopic || title,
      subject,
      explanation_en: parsed.explanation_en || '',
      theory_notes: parsed.theory_notes || null,
      key_formulas: Array.isArray(parsed.key_formulas)
      ? parsed.key_formulas.map((f) => parseFormula(f, parsed))
      : [],
    }),
  };
}
