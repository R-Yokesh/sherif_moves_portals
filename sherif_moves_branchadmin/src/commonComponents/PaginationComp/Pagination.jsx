// src/components/common/Pagination.jsx
import React from "react";
import "../../assets/css/Pagination.css";

const Pagination = ({
  currentPage = 1,
  totalItems = 0,
  itemsPerPage = 10,
  onPageChange,
  onItemsPerPageChange,
  maxVisiblePages = 6,
}) => {
  if (!onPageChange) return null;

  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startEntry = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endEntry = Math.min(currentPage * itemsPerPage, totalItems);
  const showPageControls = totalPages > 1;

  const getPageNumbers = () => {
    const pages = [];
    let start = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let end = Math.min(totalPages, start + maxVisiblePages - 1);

    if (end - start + 1 < maxVisiblePages) {
      start = Math.max(1, end - maxVisiblePages + 1);
    }

    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="custom-pagination-bar">
      <div className="entries-info">
        Entries {String(startEntry).padStart(2, "0")}–
        {String(endEntry).padStart(2, "0")} of {totalItems}
      </div>

      {showPageControls && (
        <div className="pagination-controls">
          <button
            className="nav-btn"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            {"<"}
          </button>

          {pageNumbers.map((page) => (
            <button
              key={page}
              className={`page-btn ${currentPage === page ? "active" : ""}`}
              onClick={() => onPageChange(page)}
              aria-label={`Go to page ${page}`}
            >
              {String(page).padStart(2, "0")}
            </button>
          ))}

          {pageNumbers.at(-1) < totalPages && (
            <>
              {pageNumbers.at(-1) < totalPages - 1 && (
                <span className="ellipsis">...</span>
              )}
              <button
                className="page-btn"
                onClick={() => onPageChange(totalPages)}
              >
                {String(totalPages).padStart(2, "0")}
              </button>
            </>
          )}

          <button
            className="nav-btn"
            onClick={() =>
              onPageChange(Math.min(totalPages, currentPage + 1))
            }
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            {">"}
          </button>
        </div>
      )}

      <div className="rows-selector">
        <span>Show</span>
        <select
          value={itemsPerPage}
          onChange={(e) => {
            onItemsPerPageChange?.(+e.target.value);
            onPageChange(1);
          }}
        >
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
    </div>
  );
};


export default Pagination;