import { Badge } from '@/components/ui/badge';
import type { TripStatus } from '@/lib/domain/trip-status';

interface TripStatusBadgeProps {
  status: TripStatus;
  className?: string;
}

export function TripStatusBadge({ status, className = '' }: TripStatusBadgeProps) {
  let badgeClasses = 'uppercase text-xs font-semibold tracking-wider font-sans ';

  switch (status) {
    case 'DRAFT':
      badgeClasses += 'bg-gray-100 text-gray-500 hover:bg-gray-200 border-transparent';
      break;
    case 'PLANNED':
      // Terracotta inspired or Accent
      badgeClasses += 'bg-accent/20 text-accent-foreground hover:bg-accent/30 border-accent/30';
      break;
    case 'IN_PROGRESS':
      // Planning/Active
      badgeClasses += 'bg-secondary text-secondary-foreground hover:bg-secondary/80 border-transparent';
      break;
    case 'COMPLETED':
      // Forest/Primary
      badgeClasses += 'bg-primary text-primary-foreground hover:bg-primary/90 border-transparent';
      break;
    case 'CANCELLED':
      badgeClasses += 'bg-destructive/10 text-destructive hover:bg-destructive/20 border-transparent';
      break;
  }

  return (
    <Badge variant="outline" className={`${badgeClasses} ${className}`}>
      {status.replace('_', ' ')}
    </Badge>
  );
}
