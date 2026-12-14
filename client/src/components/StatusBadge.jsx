import { Circle } from 'lucide-react';

export default function StatusBadge({ status }) {
  const className = `status-badge status-${status.toLowerCase().replaceAll(' ', '-')}`;
  return <span className={className}><Circle size={7} fill="currentColor" strokeWidth={0} />{status}</span>;
}
