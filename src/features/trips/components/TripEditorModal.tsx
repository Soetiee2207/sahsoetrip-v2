import React, { useState } from 'react';
import { X, Calendar as CalendarIcon, ArrowUp, ArrowDown, Trash2, Plus, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TripDestinationPicker } from './TripDestinationPicker';
import type { TripDTO, TripDestinationDTO } from '../types/trip.types';
import type { TripStatus } from '@/lib/domain/trip-status';
import type { Province } from '../hooks/useProvinceSearch';

interface TripEditorModalProps {
  trip?: TripDTO | null; // null/undefined means Create mode
  initialProvinceCode?: string;
  onClose: () => void;
  onSaved: () => void;
  allProvinces: Province[];
}

export function TripEditorModal({ trip, initialProvinceCode, onClose, onSaved, allProvinces }: TripEditorModalProps) {
  const isEdit = !!trip;
  
  const [title, setTitle] = useState(trip?.title || '');
  const [description, setDescription] = useState(trip?.description || '');
  const [status, setStatus] = useState<TripStatus>(trip?.status || 'DRAFT');
  const [datePrecision, setDatePrecision] = useState<'YEAR' | 'MONTH' | 'DAY'>(trip?.datePrecision || 'DAY');
  const [startDate, setStartDate] = useState(trip?.startDate || '');
  const [endDate, setEndDate] = useState(trip?.endDate || '');
  
  // We'll manage destinations purely in state during edit/create
  const [destinations, setDestinations] = useState<Partial<TripDestinationDTO>[]>(
    trip?.destinations
      ? [...trip.destinations].sort((a, b) => a.order - b.order)
      : initialProvinceCode
      ? [{ provinceCode: initialProvinceCode, order: 1 }]
      : []
  );

  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAddDestination = (province: Province) => {
    setDestinations([...destinations, {
      provinceCode: province.code,
      order: destinations.length + 1,
    }]);
    setShowPicker(false);
  };

  const handleRemoveDestination = (index: number) => {
    const newDests = [...destinations];
    newDests.splice(index, 1);
    // Re-normalize order
    newDests.forEach((d, i) => { d.order = i + 1; });
    setDestinations(newDests);
  };

  const handleMoveDestination = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === destinations.length - 1) return;
    
    const newDests = [...destinations];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap
    const temp = newDests[index];
    newDests[index] = newDests[targetIndex];
    newDests[targetIndex] = temp;
    
    // Re-normalize order
    newDests.forEach((d, i) => { d.order = i + 1; });
    setDestinations(newDests);
  };

  const handleSave = async () => {
    setError('');
    
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (!startDate) {
      setError('Start date is required');
      return;
    }
    if (destinations.length === 0) {
      setError('At least one destination is required');
      return;
    }

    setLoading(true);
    
    try {
      const payload = {
        title,
        description: description || null,
        status,
        datePrecision,
        startDate,
        endDate: endDate || null,
        destinations: isEdit ? undefined : destinations, // On edit, destinations are patched via separate endpoint if we reorder, but let's see. 
        // Wait, the API for UPDATE Trip doesn't accept destinations array. Reordering/Adding is separate.
      };

      if (isEdit) {
        // 1. Update Trip details
        const res = await fetch(`/api/trips/${trip.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to update trip');

        // 2. Handle Destination Sync (Simple implementation: Delete removed, Add new, Reorder)
        // A full robust implementation would diff. For the sake of UX in this v1, the prompt says:
        // "The UI must send the complete ordered ID list to PATCH /api/trips/[id]/destinations/reorder"
        
        // Find newly added destinations (no ID)
        const newDests = destinations.filter(d => !d.id);
        const addedIds: string[] = [];
        
        for (const nd of newDests) {
          const addRes = await fetch(`/api/trips/${trip.id}/destinations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provinceCode: nd.provinceCode, order: nd.order }),
          });
          if (!addRes.ok) throw new Error('Failed to add destination');
          const data = await addRes.json();
          addedIds.push(data.id);
          nd.id = data.id; // Assign ID back
        }

        // Find removed destinations
        const existingOriginalDests = trip.destinations;
        const currentIds = destinations.map(d => d.id).filter(Boolean);
        const removedDests = existingOriginalDests.filter(d => !currentIds.includes(d.id));
        
        for (const rd of removedDests) {
          await fetch(`/api/trips/${trip.id}/destinations/${rd.id}`, { method: 'DELETE' });
        }

        // Reorder
        const finalOrderedIds = destinations.map(d => d.id as string);
        if (finalOrderedIds.length > 0) {
          const reorderRes = await fetch(`/api/trips/${trip.id}/destinations/reorder`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderedDestinationIds: finalOrderedIds }),
          });
          if (!reorderRes.ok) throw new Error('Failed to reorder destinations');
        }

      } else {
        // CREATE Mode
        const res = await fetch('/api/trips', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to create trip');
      }
      
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getProvinceName = (code: string) => {
    return allProvinces.find(p => p.code === code)?.name || code;
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[90vh] bg-card rounded-2xl shadow-xl border border-border flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="font-serif text-2xl text-foreground">{isEdit ? 'Edit Journey' : 'New Journey'}</h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            <X className="w-5 h-5 text-muted-foreground" />
          </Button>
        </div>

        {/* Scrollable Form */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-xl">{error}</div>}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Title</label>
              <Input 
                value={title} 
                onChange={e => setTitle(e.target.value)} 
                placeholder="e.g. Roadtrip miền Bắc" 
                className="bg-background text-lg font-serif py-6"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Description (Optional)</label>
              <Input 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
                placeholder="A short note about this trip..." 
                className="bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Status</label>
                <select 
                  className="w-full flex h-10 w-full items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={status}
                  onChange={e => setStatus(e.target.value as TripStatus)}
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PLANNED">Planned</option>
                  {isEdit && <option value="IN_PROGRESS">In Progress</option>}
                  {isEdit && <option value="COMPLETED">Completed</option>}
                  {isEdit && <option value="CANCELLED">Cancelled</option>}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Date Precision</label>
                <select 
                  className="w-full flex h-10 w-full items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={datePrecision}
                  onChange={e => setDatePrecision(e.target.value as 'YEAR' | 'MONTH' | 'DAY')}
                >
                  <option value="DAY">Exact Day</option>
                  <option value="MONTH">Month Only</option>
                  <option value="YEAR">Year Only</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Start Date</label>
                <div className="relative">
                  <Input 
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="bg-background pl-10"
                  />
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">End Date (Optional)</label>
                <div className="relative">
                  <Input 
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="bg-background pl-10"
                  />
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-foreground">Destinations</label>
              <Button type="button" variant="outline" size="sm" onClick={() => setShowPicker(true)} className="rounded-full">
                <Plus className="w-4 h-4 mr-1" /> Add
              </Button>
            </div>
            
            {destinations.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-dashed border-border/60 text-muted-foreground text-sm font-serif">
                Where are we going? Add your first destination.
              </div>
            ) : (
              <div className="space-y-2">
                {destinations.map((dest, idx) => (
                  <div key={dest.id || `new-${idx}`} className="flex items-center gap-2 p-3 bg-background rounded-xl border border-border group transition-all">
                    <div className="flex flex-col items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                      <button type="button" onClick={() => handleMoveDestination(idx, 'up')} disabled={idx === 0} className="disabled:opacity-20 hover:text-primary">
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => handleMoveDestination(idx, 'down')} disabled={idx === destinations.length - 1} className="disabled:opacity-20 hover:text-primary">
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 ml-2">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    
                    <div className="flex-1 ml-2 font-medium font-sans text-foreground">
                      {getProvinceName(dest.provinceCode!)}
                    </div>
                    
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveDestination(idx)} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border/50 bg-background/50 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} className="rounded-full">Cancel</Button>
          <Button onClick={handleSave} disabled={loading} className="rounded-full px-8">
            {loading ? 'Saving...' : 'Save Journey'}
          </Button>
        </div>
      </div>

      {showPicker && (
        <TripDestinationPicker 
          onSelect={handleAddDestination}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
