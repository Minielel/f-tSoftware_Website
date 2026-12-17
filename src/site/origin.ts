/** Reject credentials, paths and insecure remote origins. */
export function validateOrigin(value: string): string {
  const parsed = new URL(value);
  const isLocal =
    parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname);
  if (
    (!isLocal && parsed.protocol !== 'https:') ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    parsed.pathname !== '/'
  ) {
    throw new Error(
      'Website-Adressen müssen HTTPS-Ursprünge ohne Pfad oder Zugangsdaten sein. Lokal ist HTTP erlaubt.',
    );
  }
  return parsed.origin;
}
