'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useData } from '@/components/providers/DataProvider';
import { DataPoint } from '@/lib/types';

interface DataTableProps {
  className?: string;
  itemsPerPage?: number;
}

const ITEM_HEIGHT = 40;
const CONTAINER_HEIGHT = 400;
const DEFAULT_ITEMS_PER_PAGE = 20;

export default function DataTable({ className = '', itemsPerPage = DEFAULT_ITEMS_PER_PAGE }: DataTableProps) {
  const { filteredData, aggregationPeriod } = useData();
  const [mounted, setMounted] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset to page 1 when data changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredData.length]);

  // Calculate pagination
  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  }, [filteredData.length, itemsPerPage]);

  // Ensure current page is valid
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedData = useMemo(() => {
    if (!mounted) return [];
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, itemsPerPage, mounted]);

  const handlePreviousPage = useCallback(() => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  }, [totalPages]);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(Math.max(1, Math.min(totalPages, page)));
  }, [totalPages]);

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  // Calculate page numbers to display
  const getPageNumbers = useCallback(() => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 7;
    
    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is less than max
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first page
      pages.push(1);
      
      if (currentPage > 3) {
        pages.push('...');
      }
      
      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (currentPage < totalPages - 2) {
        pages.push('...');
      }
      
      // Show last page
      pages.push(totalPages);
    }
    
    return pages;
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredData.length);

  return (
    <div className={`data-table ${className}`}>
      <div className="data-table-header">
        <div className="data-table-header-cell">Timestamp</div>
        <div className="data-table-header-cell">Value</div>
        <div className="data-table-header-cell">Category</div>
      </div>
      <div
        className="data-table-body"
        style={{ height: CONTAINER_HEIGHT, overflowY: 'auto' }}
      >
        {mounted && paginatedData.length > 0 ? (
          paginatedData.map((point, index) => (
            <DataTableRow
              key={`${point.timestamp}-${startIndex + index}`}
              point={point}
              index={startIndex + index}
            />
          ))
        ) : (
          <div className="data-table-empty">
            <p>No data available</p>
          </div>
        )}
      </div>
      <div className="data-table-footer" suppressHydrationWarning>
        <div className="data-table-pagination">
          <div className="data-table-pagination-info">
            {mounted ? (
              <>
                Showing {startIndex + 1}-{endIndex} of {filteredData.length.toLocaleString()} items
                {aggregationPeriod && (
                  <> (Aggregated: {aggregationPeriod.label})</>
                )}
                {totalPages > 1 && (
                  <> (Page {currentPage} of {totalPages})</>
                )}
              </>
            ) : (
              <>Loading...</>
            )}
          </div>
          {mounted && totalPages > 1 && (
            <div className="data-table-pagination-controls">
              <button
                className="pagination-btn"
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                Previous
              </button>
              <div className="pagination-pages">
                {getPageNumbers().map((page, idx) => {
                  if (page === '...') {
                    return (
                      <span key={`ellipsis-${idx}`} className="pagination-ellipsis">
                        ...
                      </span>
                    );
                  }
                  const pageNum = page as number;
                  return (
                    <button
                      key={pageNum}
                      className={`pagination-page ${currentPage === pageNum ? 'active' : ''}`}
                      onClick={() => handlePageChange(pageNum)}
                      aria-label={`Go to page ${pageNum}`}
                      aria-current={currentPage === pageNum ? 'page' : undefined}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                className="pagination-btn"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DataTableRow({ point, index }: { point: DataPoint; index: number }) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div
      className="data-table-row"
      style={{ height: ITEM_HEIGHT }}
    >
      <div className="data-table-cell" suppressHydrationWarning>
        {mounted ? formatTimestamp(point.timestamp) : '--'}
      </div>
      <div className="data-table-cell" suppressHydrationWarning>
        {mounted ? point.value.toFixed(2) : '--'}
      </div>
      <div className="data-table-cell">{point.category}</div>
    </div>
  );
}

