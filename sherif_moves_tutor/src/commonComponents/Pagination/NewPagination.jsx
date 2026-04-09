import React from 'react';
import { DEFAULT_ROWS_PER_PAGE } from '../../config/paginationConfig';
import { Box, Typography, IconButton, Button } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const NewPagination = ({
  currentPage = 1,
  totalPages = 10,
  totalEntries = 10,
  entriesPerPage = DEFAULT_ROWS_PER_PAGE,
  onPageChange,
}) => {
  const pages = [];

  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      pages.push('...');
    }
  }

  const uniquePages = [...new Set(pages)];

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
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          sx={{
            border: '1px solid #ddd',
            borderRadius: '8px',
          }}
        >
          <ChevronLeftIcon fontSize="small" />
        </IconButton>

        {/* Page Numbers */}
        {uniquePages.map((page, index) =>
          page === '...' ? (
            <Typography key={index} px={1}>
              ...
            </Typography>
          ) : (
            <Button
              key={page}
              onClick={() => onPageChange(page)}
              sx={{
                minWidth: 36,
                height: 36,
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                color: page === currentPage ? '#fff' : '#333',
                backgroundColor:
                  page === currentPage ? '#F97316' : 'transparent',
                border: '1px solid #ddd',
                '&:hover': {
                  backgroundColor:
                    page === currentPage ? '#F97316' : '#f5f5f5',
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
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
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