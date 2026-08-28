import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TripStatusBadge } from './TripStatusBadge';
import type { TripDTO } from '../types/trip.types';
import { formatTripDuration } from '../utils/date-formatter';
import { Calendar, MapPin } from 'lucide-react';

interface TripCardProps {
  trip: TripDTO;
  getProvinceName: (code: string) => string;
}

export function TripCard({ trip, getProvinceName }: TripCardProps) {
  const duration = formatTripDuration(trip.startDate, trip.endDate, trip.datePrecision);
  
  // Sort destinations by order to ensure route is correct
  const sortedDestinations = [...trip.destinations].sort((a, b) => a.order - b.order);
  const routeNames = sortedDestinations.map(d => getProvinceName(d.provinceCode));
  
  // Create a display string like "Hà Nội → Ninh Bình → Thanh Hóa"
  const routeDisplay = routeNames.join(' → ');

  return (
    <Link href={`/trips/${trip.id}`} className="block group">
      <Card className="h-full overflow-hidden border-border/40 hover:border-border/80 transition-all duration-300 shadow-sm hover:shadow-md bg-card/50 backdrop-blur-sm group-hover:bg-card">
        <CardHeader className="space-y-4 pb-4">
          <div className="flex justify-between items-start gap-4">
            <CardTitle className="font-serif text-2xl tracking-tight text-foreground group-hover:text-primary transition-colors duration-300">
              {trip.title}
            </CardTitle>
            <TripStatusBadge status={trip.status} />
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground font-sans tracking-wide">
            <Calendar className="w-4 h-4 mr-2 opacity-70" />
            {duration}
          </div>
        </CardHeader>
        
        <CardContent>
          {sortedDestinations.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-start text-sm text-foreground/90 font-serif leading-relaxed">
                <MapPin className="w-4 h-4 mr-2 mt-1 opacity-60 text-primary shrink-0" />
                <span>{routeDisplay}</span>
              </div>
              
              <div className="pt-4 flex items-center justify-between text-xs text-muted-foreground/70 border-t border-border/20">
                <span>{sortedDestinations.length} destination{sortedDestinations.length > 1 ? 's' : ''}</span>
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground italic font-serif">
              No destinations planned yet.
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
