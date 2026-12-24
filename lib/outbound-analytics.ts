/**
 * Outbound project-resource clicks are useful discovery signals.
 * Destinations stay limited to a hostname and a coarse link type.
 */
export function outboundDestinationHost(href: string): string | null {
  try {
    const url = new URL(href);
    if (url.protocol !== 'https:') return null;
    if (url.username || url.password) return null;
    return url.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function reportOutboundClick({
  choice,
  gaId,
  isAdminRoute,
  href,
  linkType,
  gtag,
}: {
  choice: 'analytics' | 'essential' | null;
  gaId?: string;
  isAdminRoute: boolean;
  href: string;
  linkType: string;
  gtag?: (...args: unknown[]) => void;
}): boolean {
  const destination = outboundDestinationHost(href);
  if (
    choice !== 'analytics' ||
    !gaId ||
    isAdminRoute ||
    !gtag ||
    !destination
  ) {
    return false;
  }

  gtag('event', 'click', {
    send_to: gaId,
    link_type: linkType.slice(0, 40),
    outbound_host: destination,
  });
  return true;
}
