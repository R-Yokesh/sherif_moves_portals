import React from 'react';
import { Box, Typography, IconButton, Button } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const NewPagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
}) => {
  // Ensure totalPages is at least 1
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(currentPage, safeTotalPages);

  // Generate page numbers with proper ellipsis handling
  const getVisiblePages = () => {
    const pages = [];
    const delta = 1; // Number of pages to show around current page

    // Always show first page
    if (1 < safeCurrentPage - delta) {
      pages.push(1);
      if (2 < safeCurrentPage - delta) {
        pages.push('...');
      }
    }

    // Show pages around current page
    for (let i = Math.max(1, safeCurrentPage - delta); i <= Math.min(safeTotalPages, safeCurrentPage + delta); i++) {
      pages.push(i);
    }

    // Always show last page
    if (safeTotalPages > safeCurrentPage + delta) {
      if (safeTotalPages - 1 > safeCurrentPage + delta) {
        pages.push('...');
      }
      pages.push(safeTotalPages);
    }

    return pages;
  };

  const visiblePages = getVisiblePages();

  // If there's only 1 page or no pages, don't show pagination
  if (safeTotalPages <= 1) {
    return null;
  }

  return (
    <Box
      display="flex"
      justifyContent="flex-end" // Changed from space-between to flex-end
      alignItems="center"
      flexWrap="wrap"
      gap={2}
    >


      {/* Pagination Controls */}
      <Box display="flex" alignItems="center" gap={1}>
        {/* Prev */}
        <IconButton
          size="small"
          disabled={safeCurrentPage === 1}
          onClick={() => onPageChange(safeCurrentPage - 1)}
          sx={{
            border: '1px solid #ddd',
            borderRadius: '8px',
          }}
        >
          <ChevronLeftIcon fontSize="small" />
        </IconButton>

        {/* Page Numbers */}
        {visiblePages.map((page, index) =>
          page === '...' ? (
            <Typography key={`ellipsis-${index}`} px={1}>
              ...
            </Typography>
          ) : (
            <Button
              key={`page-${page}`}
              onClick={() => onPageChange(page)}
              sx={{
                minWidth: 36,
                height: 36,
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                color: page === safeCurrentPage ? '#fff' : '#333',
                backgroundColor:
                  page === safeCurrentPage ? '#F97316' : 'transparent',
                border: '1px solid #ddd',
                '&:hover': {
                  backgroundColor:
                    page === safeCurrentPage ? '#F97316' : '#f5f5f5',
                },
              }}
            >
              {String(page).padStart(2, '0')}
            </Button>
          )
        )}

        {/* Next */}
        <IconButton
          size="small"
          disabled={safeCurrentPage === safeTotalPages}
          onClick={() => onPageChange(safeCurrentPage + 1)}
          sx={{
            border: '1px solid #ddd',
            borderRadius: '8px',
            backgroundColor: '#F97316',
            color: '#fff',
            '&:hover': {
              backgroundColor: '#F97316',
            },
          }}
        >
          <ChevronRightIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
};

export default NewPagination;