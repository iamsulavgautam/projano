/** Client portal sign-in page (same origin as the web app). */
export function clientPortalLoginUrl(): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/login`;
  }
  return '/login';
}

export function clientPortalShareMessage(clientName: string): string {
  const loginUrl = clientPortalLoginUrl();
  return [
    'Projano — Client Portal',
    '',
    `Open: ${loginUrl}`,
    '',
    `Sign in with your name: ${clientName}`,
  ].join('\n');
}
