import { Badge } from '@/components/ui/badge';
import { getStatusLabel, getStatusColor } from '@/lib/utils';
import type { InvoiceStatus } from '@/lib/types';

interface StatusBadgeProps {
  status: InvoiceStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const label = getStatusLabel(status);
  const colorClass = getStatusColor(status);

  return (
    <Badge className={colorClass} variant="secondary">
      {label}
    </Badge>
  );
}
