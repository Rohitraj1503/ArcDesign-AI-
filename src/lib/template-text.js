// Normalize literal escaped newline sequences returned by templates or imported content.
export function normalizeTemplateLineBreaks(value) {
  return String(value ?? '').replace(/\\\\r?\\\\n/g, '\n').replace(/\\\\+n/g, '\n');
}
