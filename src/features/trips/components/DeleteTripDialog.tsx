import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';
import type { TripDTO } from '../types/trip.types';

interface DeleteTripDialogProps {
  trip: TripDTO;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteTripDialog({ trip, onClose, onDeleted }: DeleteTripDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/trips/${trip.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        if (res.status === 409) {
          throw new Error('This trip contains memories or is otherwise protected. It cannot be deleted directly without removing its dependencies first.');
        }
        throw new Error((await res.json()).error || 'Failed to delete trip');
      }
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl border border-destructive/20 p-6 flex flex-col gap-6 animate-in zoom-in-95 duration-200">
        
        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-medium text-foreground mb-2">Delete Journey</h2>
            <p className="text-sm text-muted-foreground font-sans">
              Are you sure you want to delete <span className="font-medium text-foreground">{trip.title}</span>? 
              This action cannot be undone.
            </p>
          </div>
        </div>

        {error && (
          <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-xl border border-destructive/20">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1 rounded-full" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="destructive" className="flex-1 rounded-full" onClick={handleDelete} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );
}
