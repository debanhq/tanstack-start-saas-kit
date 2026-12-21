const LABELS: Record<string, string> = {
  credential: 'Email & password',
  github: 'GitHub',
  google: 'Google',
}

/** Human-readable name for a Better Auth provider ID. */
export function providerLabel(providerId: string): string {
  return LABELS[providerId] ?? providerId.charAt(0).toUpperCase() + providerId.slice(1)
}
