import { statusClassMap } from '../../utils/formatters';

function StatusBadge({ value }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClassMap[value] || 'bg-slate-100 text-slate-600'}`}>
      {value?.replaceAll('_', ' ') || 'unknown'}
    </span>
  );
}

export default StatusBadge;
