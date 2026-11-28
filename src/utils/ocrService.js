import { recognize } from 'tesseract.js';

/**
 * Extracts text, labels, and equations from an image data URL in the browser
 * using Tesseract.js OCR and reports live progress via onProgress.
 */
export async function extractTextFromImage(imageDataUrl, onProgress) {
  if (!imageDataUrl) {
    throw new Error('No image provided for diagram scanning.');
  }

  onProgress?.('Scanning diagram...');

  try {
    const result = await recognize(imageDataUrl, 'eng', {
      logger: (msg) => {
        if (!msg) return;
        if (msg.status === 'recognizing text' && typeof msg.progress === 'number') {
          const pct = Math.min(99, Math.max(1, Math.round(msg.progress * 100)));
          onProgress?.(`Scanning diagram... ${pct}%`);
        } else if (msg.status) {
          onProgress?.('Scanning diagram...');
        }
      },
    });

    const rawText = result?.data?.text || '';
    const cleaned = rawText
      .replace(/[|¦]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    return {
      text: cleaned,
      confidence: typeof result?.data?.confidence === 'number' ? result.data.confidence : 0,
    };
  } catch (err) {
    throw new Error(
      `Could not scan diagram image (${err?.message || 'OCR error'}). Try adding a short description in the optional input box.`
    );
  }
}
