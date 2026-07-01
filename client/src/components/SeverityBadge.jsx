import { severityClass } from '../utils/format.js';

export function SeverityBadge({ severity }) {
  return <span className={`rounded-md border px-2 py-1 text-xs font-bold uppercase ${severityClass(severity)}`}>{severity}</span>;
}
