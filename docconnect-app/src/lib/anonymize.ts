/** Catches the identifiers people most often leave in case notes. A safety net
 *  for the author, not a guarantee: a clean result does not prove anonymity. */
const RULES: { label: string; test: RegExp }[] = [
  { label: 'a phone number', test: /(?:\+?88)?0?1[3-9]\d{2}[-\s]?\d{6}\b/ },
  { label: 'an email address', test: /[^\s@]+@[^\s@]+\.[^\s@]+/ },
  { label: 'an ID or record number', test: /\b(?:nid|mrn|passport|reg(?:istration)?\.?\s*(?:no|number)|bed|ward)\b\.?\s*(?:no\.?|number|#|:)?\s*[a-z]*-?\d+/i },
  { label: 'a long number', test: /\b\d{10,17}\b/ },
  { label: 'a patient name', test: /\b(?:Mr|Mrs|Ms|Md|Mst|Miss)\.?\s+[A-Z][a-z]+|\b(?:named|patient name)\b/ },
  { label: 'a full date', test: /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b/ },
];

export const findIdentifiers = (text: string): string[] =>
  RULES.filter((r) => r.test.test(text)).map((r) => r.label);
