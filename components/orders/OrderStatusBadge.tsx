// Status colors from the design tokens: saffron = waiting, indigo = in progress, moss = done.
const statuses: Record<string, { label: string; className: string }> = {
  pending: {
    label: 'Awaiting confirmation',
    className: 'bg-saffron-tint text-ink',
  },
  shipped: {
    label: 'Shipped',
    className: 'bg-indigo-tint text-indigo',
  },
  completed: {
    label: 'Completed',
    className: 'bg-moss/10 text-moss',
  },
};

export default function OrderStatusBadge({ status }: { status: string }) {
  const normalized = status.trim().toLowerCase();
  const knownStatus = statuses[normalized];
  const label =
    knownStatus?.label ||
    normalized.replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) ||
    'Status unavailable';

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        knownStatus?.className || 'border border-line bg-cotton text-muted'
      }`}
    >
      {label}
    </span>
  );
}
