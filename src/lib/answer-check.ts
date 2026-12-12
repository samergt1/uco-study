/**
 * Normaliza respuestas cortas para compararlas de forma tolerante.
 * Acepta tanto notación matemática simple (3/(x^2+1)^(3/2)) como LaTeX básico.
 */
export function normalizeAnswer(value: string): string {
  let text = value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .replace(/[€$%]/g, '')
    .replace(/,/g, '.')
    .replace(/\\left|\\right|\\,|\\;|\\!/g, '')
    .replace(/\\cdot|\\times|\*/g, '')
    .replace(/\\operatorname\{([^{}]*)\}/g, '$1')
    .replace(/\\mathrm\{([^{}]*)\}/g, '$1')
    .replace(/\\text\{([^{}]*)\}/g, '$1');

  // Convierte algunas construcciones LaTeX habituales a notación simple.
  for (let i = 0; i < 4; i += 1) {
    text = text
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
      .replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)')
      .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
  }

  return text
    .replace(/\\pi/g, 'pi')
    .replace(/\\ln/g, 'ln')
    .replace(/\\log/g, 'log')
    .replace(/\\arcsin/g, 'arcsin')
    .replace(/\\arccos/g, 'arccos')
    .replace(/\\arctan/g, 'arctan')
    .replace(/\\sen/g, 'sen')
    .replace(/\\sin/g, 'sen')
    .replace(/\\cos/g, 'cos')
    .replace(/\\tan/g, 'tan')
    .replace(/\\infty/g, 'infinito')
    .replace(/\\geq?/g, '>=')
    .replace(/\\leq?/g, '<=')
    .replace(/[{}]/g, '')
    .replace(/\\/g, '')
    .replace(/∨/g, 'o')
    .replace(/−/g, '-')
    .replace(/·/g, '');
}

/** Acepta varias respuestas válidas separadas por "|". */
export function isQuickAnswerCorrect(userValue: string, expected: string): boolean {
  const normalized = normalizeAnswer(userValue);
  if (!normalized) return false;
  const accepted = expected.split('|').map(normalizeAnswer).filter(Boolean);
  return accepted.includes(normalized);
}
