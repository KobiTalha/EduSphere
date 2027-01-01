export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'ES'
  );
}

export function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export function greeting() {
  const hour = new Date().getHours();
  return hour < 12
    ? 'Good morning'
    : hour < 18
      ? 'Good afternoon'
      : 'Good evening';
}

export function courseCoverForCategory(categoryName?: string | null): string {
  const normalized = (categoryName || '').toLowerCase();
  if (normalized.includes('data') || normalized.includes('analytic')) {
    return '/images/course-data.png';
  }
  if (
    normalized.includes('software') ||
    normalized.includes('engineer') ||
    normalized.includes('api')
  ) {
    return '/images/course-engineering.png';
  }
  if (normalized.includes('design') || normalized.includes('product')) {
    return '/images/course-design.png';
  }
  return '/images/course-default.png';
}

export function safeUrl(url?: string | null): string | undefined {
  try {
    const parsed = new URL(url || '');
    return ['http:', 'https:'].includes(parsed.protocol)
      ? parsed.href
      : undefined;
  } catch {
    return undefined;
  }
}
