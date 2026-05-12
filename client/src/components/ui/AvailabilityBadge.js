import { CheckCircle, AlertTriangle, XCircle, Clock, HelpCircle } from 'lucide-react';

const config = {
  available:    { cls: 'badge-available', icon: CheckCircle, label: 'Available' },
  low_stock:    { cls: 'badge-low',       icon: AlertTriangle, label: 'Low Stock' },
  out_of_stock: { cls: 'badge-out',       icon: XCircle,      label: 'Out of Stock' },
  likely_out:   { cls: 'badge-likely-out',icon: AlertTriangle, label: 'Likely Out' },
  data_outdated:{ cls: 'badge-outdated',  icon: Clock,        label: 'Data Outdated' },
  expired:      { cls: 'badge-out',       icon: XCircle,      label: 'Expired' },
};

export default function AvailabilityBadge({ status, confidence, showConfidence = false }) {
  const c = config[status] || { cls: 'badge-outdated', icon: HelpCircle, label: 'Unknown' };
  const Icon = c.icon;
  return (
    <span className={c.cls}>
      <Icon size={12} />
      {c.label}
      {showConfidence && confidence != null && (
        <span className="ml-1 opacity-70">({Math.round(confidence)}%)</span>
      )}
    </span>
  );
}
