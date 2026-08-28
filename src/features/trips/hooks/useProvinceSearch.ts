import { useState, useEffect, useMemo } from 'react';

export interface Province {
  code: string;
  name: string;
  name_en: string;
  region: string;
  admin_type: string;
  geometry_id: string;
}

export function useProvinceSearch(query: string) {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/map/historical-63/provinces.json')
      .then(res => res.json())
      .then(data => {
        setProvinces(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load provinces:', err);
        setLoading(false);
      });
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return provinces;
    
    const lowerQuery = query.toLowerCase().trim();
    // Simple fuzzy match checking if name or name_en includes the query
    // In a real app, this could use a library like fuse.js, but string matching is fine for 63 items.
    return provinces.filter(p => 
      p.name.toLowerCase().includes(lowerQuery) || 
      p.name_en.toLowerCase().includes(lowerQuery)
    );
  }, [provinces, query]);

  return {
    results,
    loading,
    allProvinces: provinces,
  };
}
