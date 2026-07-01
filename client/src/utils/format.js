export function formatDate(value) {
  if (!value) return 'Never';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export function bytes(value = 0) {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export function severityClass(severity) {
  return {
    critical: 'bg-accent/10 text-accent border-accent/30',
    high: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    medium: 'bg-warning/10 text-warning border-warning/30',
    low: 'bg-info/10 text-info border-info/30',
    info: 'bg-surface text-secondary border-line'
  }[severity] || 'bg-surface text-secondary border-line';
}
