const REDACTED = '[REDACTED]';
const sensitiveKey = /(?:token|hash|password|authorization|cookie|secret|signature|first.?name|last.?name|middle.?name|full.?name|e.?mail|phone|area.?code|birth.?day|birth.?date|document.?number|passport.?number)|^(?:name|number)$/i;

function collectSecrets(value: unknown, secrets: Set<string>): void {
  if (!value || typeof value !== 'object') return;
  for (const [key, item] of Object.entries(value)) {
    if (sensitiveKey.test(key) && (typeof item === 'string' || typeof item === 'number')) {
      const secret = String(item).trim();
      if (secret.length >= 3) secrets.add(secret);
    } else {
      collectSecrets(item, secrets);
    }
  }
}

function cleanText(value: string, secrets: string[]): string {
  let result = value.slice(0, 4000);
  for (const secret of secrets) {
    result = result.replace(new RegExp(secret.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu'), REDACTED);
  }
  return result
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, REDACTED)
    .replace(/((?:token|password|secret|signature|authorization|hash|firstName|lastName|middleName|phoneNumber|number|birthday)["']?\s*[:=]\s*["']?)[^\s,"';&}]+/gi, `$1${REDACTED}`)
    .replace(/\+?\d[\d\s()-]{7,}\d/g, REDACTED);
}

function cleanValue(value: unknown, secrets: string[], depth: number): unknown {
  if (typeof value === 'string') return cleanText(value, secrets);
  if (value === null || typeof value !== 'object') return value;
  if (depth >= 8) return '[TRUNCATED]';
  if (Array.isArray(value)) return value.slice(0, 30).map(item => cleanValue(item, secrets, depth + 1));
  return Object.fromEntries(Object.entries(value).slice(0, 50).map(([key, item]) => [
    key, sensitiveKey.test(key) ? REDACTED : cleanValue(item, secrets, depth + 1),
  ]));
}

/** Sanitizes provider diagnostics and bounds the amount written to the log. */
export function sanitizeTtbookingDiagnostic(value: unknown, request: unknown): unknown {
  const secrets = new Set<string>();
  collectSecrets(request, secrets);
  const result = cleanValue(value, [...secrets].sort((a, b) => b.length - a.length), 0);
  const serialized = JSON.stringify(result);
  return serialized && serialized.length > 16000
    ? { truncated: true, excerpt: serialized.slice(0, 16000) }
    : result;
}
