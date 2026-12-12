/** Utilidades para identificar temas por su número (Tema 1, T1, tema-1, etc.). */

export type TopicKey = `t${number}`;

/** Devuelve el número de tema a partir de textos como "Tema 3: ...", "T3_..." o "tema-3". */
export function getTopicNumber(value?: string | null): number | null {
  if (!value) return null;
  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const match = normalized.match(/(?:^|[^\p{L}\d])(?:tema|t)\s*[-_.]?\s*(\d{1,2})\b/iu);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) ? n : null;
}

export function getTopicKey(value?: string | null): TopicKey | null {
  const n = getTopicNumber(value);
  return n === null ? null : (`t${n}` as TopicKey);
}

/** Busca el tema canónico del currículo que corresponde a un texto libre. */
export function findCanonicalTopic(
  temas: string[],
  value?: string | null
): string | undefined {
  if (!value) return undefined;
  const exact = temas.find((tema) => tema === value);
  if (exact) return exact;
  const n = getTopicNumber(value);
  if (n === null) return undefined;
  return temas.find((tema) => getTopicNumber(tema) === n);
}

/** Etiqueta corta para mostrar en tarjetas y badges: "Tema 3". */
export function getTopicShortLabel(value?: string | null): string | undefined {
  const n = getTopicNumber(value);
  return n === null ? undefined : `Tema ${n}`;
}

/** Quita el prefijo "Tema N:" para mostrar solo el nombre del tema. */
export function getTopicName(value: string): string {
  return value.replace(/^\s*tema\s*\d+\s*[:.\-–]\s*/i, '').trim();
}
