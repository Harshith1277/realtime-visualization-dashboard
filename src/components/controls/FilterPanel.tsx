'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useData } from '@/components/providers/DataProvider';
import { FilterOptions } from '@/lib/types';

export default function FilterPanel() {
  const { filters, setFilters, data } = useData();
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);
  const [mounted, setMounted] = useState(false);

  // Ensure component only renders categories after mount to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Get unique categories from data, sorted for consistency
  const categories = useMemo(() => {
    if (!mounted || data.length === 0) return [];
    return Array.from(new Set(data.map(d => d.category))).sort();
  }, [data, mounted]);

  const handleCategoryToggle = useCallback(
    (category: string) => {
      const newCategories = localFilters.categories.includes(category)
        ? localFilters.categories.filter(c => c !== category)
        : [...localFilters.categories, category];
      
      setLocalFilters(prev => ({ ...prev, categories: newCategories }));
    },
    [localFilters.categories]
  );

  const handleApplyFilters = useCallback(() => {
    setFilters(localFilters);
  }, [localFilters, setFilters]);

  const handleClearFilters = useCallback(() => {
    const cleared = {
      categories: [],
      minValue: undefined,
      maxValue: undefined,
      timeRange: undefined,
    };
    setLocalFilters(cleared);
    setFilters(cleared);
  }, [setFilters]);

  const handleMinValueChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseFloat(e.target.value) : undefined;
    setLocalFilters(prev => ({ ...prev, minValue: value }));
  }, []);

  const handleMaxValueChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value ? parseFloat(e.target.value) : undefined;
    setLocalFilters(prev => ({ ...prev, maxValue: value }));
  }, []);

  return (
    <div className="filter-panel">
      <h3 className="filter-panel-title">Filters</h3>

      <div className="filter-section">
        <h4>Categories</h4>
        <div className="category-filters">
          {categories.map(category => (
            <label key={category} className="category-checkbox">
              <input
                type="checkbox"
                checked={localFilters.categories.includes(category)}
                onChange={() => handleCategoryToggle(category)}
              />
              <span>{category}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <h4>Value Range</h4>
        <div className="value-range-inputs">
          <input
            type="number"
            placeholder="Min value"
            value={localFilters.minValue ?? ''}
            onChange={handleMinValueChange}
          />
          <input
            type="number"
            placeholder="Max value"
            value={localFilters.maxValue ?? ''}
            onChange={handleMaxValueChange}
          />
        </div>
      </div>

      <div className="filter-actions">
        <button onClick={handleApplyFilters} className="btn-primary">
          Apply Filters
        </button>
        <button onClick={handleClearFilters} className="btn-secondary">
          Clear
        </button>
      </div>
    </div>
  );
}

