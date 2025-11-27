import React, { useState, useMemo, isValidElement, useEffect, useCallback } from 'react';
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import Loader from '../loader';

const DataTable = ({
  columns,
  data,
  onRowClick,
  selectable = false,
  sortable = false,
  pagination = true,
  pageSize = 10,
  onPageChange,
  onSort,
  onSelectionChange,
  selectionResetKey,
  selectedRowsProp,
  actions = [],
  loading = false,
  emptyState = null,
  totalItems = 0,
  serverSide = false,
  currentPage: controlledCurrentPage,
}) => {
  const [internalCurrentPage, setInternalCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [selectedRows, setSelectedRows] = useState([]);

  const currentPage = controlledCurrentPage ?? internalCurrentPage;

  useEffect(() => {
    if (Array.isArray(selectedRowsProp)) {
      setSelectedRows(selectedRowsProp);
    }
  }, [selectedRowsProp]);

  // Clear selection when data changes (e.g. status updates)
  useEffect(() => {
    clearSelection();
  }, [data]);

  // Handle sorting
  const requestSort = (key) => {
    if (!sortable) return;

    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });

    if (onSort) {
      onSort(key, direction);
    }
  };

  // Handle row selection
  const toggleSelectAll = (e) => {
    if (e.target.checked) {
      // Select all items on current page
      const newSelectedRows = [...new Set([...selectedRows, ...currentPageRowIds])];
      setSelectedRows(newSelectedRows);
      if (onSelectionChange) onSelectionChange(newSelectedRows);
    } else {
      // Deselect all items on current page
      const newSelectedRows = selectedRows.filter(id => !currentPageRowIds.includes(id));
      setSelectedRows(newSelectedRows);
      if (onSelectionChange) onSelectionChange(newSelectedRows);
    }
  };

  const toggleSelectRow = (rowId) => {
    let newSelectedRows;
    if (selectedRows.includes(rowId)) {
      newSelectedRows = selectedRows.filter(id => id !== rowId);
    } else {
      newSelectedRows = [...selectedRows, rowId];
    }
    setSelectedRows(newSelectedRows);
    if (onSelectionChange) onSelectionChange(newSelectedRows);
  };

  const clearSelection = useCallback(() => {
    setSelectedRows([]);
    if (onSelectionChange) onSelectionChange([]);
  }, [onSelectionChange]);

  useEffect(() => {
    if (typeof selectionResetKey !== 'undefined') {
      clearSelection();
    }
  }, [selectionResetKey]);

  // Handle pagination calculations
  const totalRecords = serverSide ? (totalItems || 0) : data.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));

  // Ensure current page is within valid range
  const validCurrentPage = Math.max(1, Math.min(currentPage, totalPages));

  const paginatedData = useMemo(() => {
    if (serverSide) {
      return data;
    }

    const processedData = [...data];

    if (sortable && sortConfig.key) {
      processedData.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    if (pagination) {
      const startIndex = (validCurrentPage - 1) * pageSize;
      return processedData.slice(startIndex, startIndex + pageSize);
    }

    return processedData;
  }, [data, validCurrentPage, pageSize, sortConfig, pagination, sortable, serverSide]);

  const currentPageRowIds = useMemo(() => {
    return paginatedData.map(item => item.id);
  }, [paginatedData]);

  const currentPageSelectedCount = useMemo(() => {
    return currentPageRowIds.filter(id => selectedRows.includes(id)).length;
  }, [currentPageRowIds, selectedRows]);

  const isAllCurrentPageSelected = currentPageRowIds.length > 0 && currentPageSelectedCount === currentPageRowIds.length;
  const isIndeterminate = currentPageSelectedCount > 0 && currentPageSelectedCount < currentPageRowIds.length;

  const goToPage = (page) => {
    const targetPage = Math.max(1, Math.min(page, totalPages));

    if (controlledCurrentPage === undefined) {
      setInternalCurrentPage(targetPage);
    }

    if (onPageChange) {
      onPageChange(targetPage);
    }
  };

  // Render cell content based on column type
  const renderCell = (item, column) => {
    if (column.render) {
      return column.render(item);
    }

    if (column.key.includes('.')) {
      // Handle nested properties (e.g., 'user.name')
      const keys = column.key.split('.');
      let value = item;
      for (const key of keys) {
        value = value?.[key];
      }
      return value || '-';
    }

    return item[column.key] || '-';
  };

  // Render pagination controls
  const renderPagination = () => {
    if (!pagination || totalPages <= 1) return null;

    const pageNumbers = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, validCurrentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    const startRecord = totalRecords === 0 ? 0 : (validCurrentPage - 1) * pageSize + 1;
    const endRecord = Math.min(validCurrentPage * pageSize, totalRecords);

    return (
      <div className="flex items-center justify-between mt-4 px-4 py-3 border-t border-gray-200">
        <div className="flex-1 flex justify-between sm:hidden">
          <button
            onClick={() => goToPage(validCurrentPage - 1)}
            disabled={validCurrentPage === 1}
            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            onClick={() => goToPage(validCurrentPage + 1)}
            disabled={validCurrentPage === totalPages}
            className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>

        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{startRecord}</span> to{' '}
              <span className="font-medium">{endRecord}</span> of{' '}
              <span className="font-medium">{totalRecords}</span> results
              {selectedRows.length > 0 && (
                <span className="ml-2 text-blue-600 font-medium">
                  ({selectedRows.length} selected across all pages)
                </span>
              )}
            </p>
          </div>
          <div>
            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
              <button
                onClick={() => goToPage(1)}
                disabled={validCurrentPage === 1}
                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                title="First page"
              >
                <span className="sr-only">First</span>
                <ChevronLeft className="h-4 w-4" />
                <ChevronLeft className="h-4 w-4 -ml-2" />
              </button>
              <button
                onClick={() => goToPage(validCurrentPage - 1)}
                disabled={validCurrentPage === 1}
                className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Previous page"
              >
                <span className="sr-only">Previous</span>
                <ChevronLeft className="h-4 w-4" />
              </button>

              {startPage > 1 && (
                <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  ...
                </span>
              )}

              {pageNumbers.map((page) => (
                <button
                  key={page}
                  onClick={() => goToPage(page)}
                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${validCurrentPage === page
                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                >
                  {page}
                </button>
              ))}

              {endPage < totalPages && (
                <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  ...
                </span>
              )}

              <button
                onClick={() => goToPage(validCurrentPage + 1)}
                disabled={validCurrentPage === totalPages}
                className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Next page"
              >
                <span className="sr-only">Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => goToPage(totalPages)}
                disabled={validCurrentPage === totalPages}
                className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Last page"
              >
                <span className="sr-only">Last</span>
                <ChevronRight className="h-4 w-4 -mr-2" />
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          </div>
        </div>
      </div>
    );
  };

  // Loading state
  if (loading) {
    return <Loader />;
  }

  // Empty state
  if (data.length === 0) {
    return emptyState || (
      <div className="text-center py-12">
        <div className="mx-auto h-12 w-12 text-gray-400">
          <FileText className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No data available</h3>
        <p className="mt-1 text-sm text-gray-500">
          Get started by creating a new record.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
        <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  {selectable && (
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        checked={isAllCurrentPageSelected}
                        ref={input => {
                          if (input) input.indeterminate = isIndeterminate;
                        }}
                        onChange={toggleSelectAll}
                        aria-label="Select all on current page"
                      />
                    </th>
                  )}
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className={`px-6 py-3 text-center text-base font-medium uppercase tracking-wider ${sortable ? 'cursor-pointer hover:bg-gray-100' : ''
                        }`}
                      onClick={() => sortable && requestSort(column.key)}
                    >
                      <div className="flex items-center">
                        {column.header}
                        {sortable && sortConfig.key === column.key && (
                          <span className="ml-1">
                            {sortConfig.direction === 'asc' ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                  {actions.length > 0 && (
                    <th scope="col" className="px-6 py-3 text-center text-base font-medium uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paginatedData.map((item, rowIndex) => (
                  <tr
                    key={item.id || rowIndex}
                    className={`hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
                    onClick={() => onRowClick && onRowClick(item)}
                  >
                    {selectable && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          checked={selectedRows.includes(item.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            toggleSelectRow(item.id);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Select row ${rowIndex + 1}`}
                        />
                      </td>
                    )}

                    {columns.map((column) => (
                      <td
                        key={`${item.id}-${column.key}`}
                        className="px-6 py-4 whitespace-nowrap text-sm"
                        onClick={(e) => {
                          if (column.onClick) {
                            e.stopPropagation();
                            column.onClick(item);
                          }
                        }}
                      >
                        {renderCell(item, column)}
                      </td>
                    ))}

                    {actions.length > 0 && (
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                        <div className="flex justify-center space-x-2">
                          {actions.map((action, index) => {
                            // Support two ways to specify color:
                            // - a Tailwind color key like 'red', 'green', 'blue' (maps to explicit classes)
                            // - a CSS color string (hex, rgb, color name) which will be applied inline
                            const tailwindColorMap = {
                              red: 'text-red-600 hover:text-red-900',
                              green: 'text-green-600 hover:text-green-900',
                              yellow: 'text-yellow-600 hover:text-yellow-900',
                              blue: 'text-blue-600 hover:text-blue-900',
                              purple: 'text-purple-600 hover:text-purple-900',
                              indigo: 'text-indigo-600 hover:text-indigo-900',
                              pink: 'text-pink-600 hover:text-pink-900',
                              gray: 'text-gray-600 hover:text-gray-900',
                              teal: 'text-teal-600 hover:text-teal-900',
                              cyan: 'text-cyan-600 hover:text-cyan-900',
                              lime: 'text-lime-600 hover:text-lime-900',
                              amber: 'text-amber-600 hover:text-amber-900',
                            };

                            // colorProp may be a string or a function(item) => string
                            const colorProp = action.color;
                            const resolvedColor = typeof colorProp === 'function' ? colorProp(item) : colorProp;
                            let colorClass = '';
                            const inlineStyle = {};

                            if (typeof resolvedColor === 'string' && tailwindColorMap[resolvedColor]) {
                              colorClass = tailwindColorMap[resolvedColor];
                            } else if (resolvedColor) {
                              // treat as CSS color (hex, rgb, etc.)
                              inlineStyle.color = resolvedColor;
                            } else {
                              colorClass = tailwindColorMap.blue;
                            }

                            // Ensure the icon is centered and slightly larger. Apply inline style to icon when needed.
                            // Resolve icon which may be a React element or a function(item) => element
                            let iconElement = action.icon;
                            if (typeof action.icon === 'function') {
                              iconElement = action.icon(item);
                            }

                            if (isValidElement(iconElement)) {
                              const existingClass = iconElement.props?.className || '';
                              const props = {
                                className: `${existingClass} h-5 w-5`.trim(),
                                'aria-hidden': true,
                              };
                              if (inlineStyle.color) props.style = { color: inlineStyle.color };
                              iconElement = React.cloneElement(iconElement, props);
                            }

                            const labelText = typeof action.label === 'function' ? action.label(item) : action.label;
                            const isDeleted = String(item?.status || '').toLowerCase() === 'deleted';

                            const handleActionClick = async (e) => {
                              e.stopPropagation();
                              if (isDeleted) return;
                              try {
                                const result = action.onClick && action.onClick(item);
                                // If the action returns a promise, wait for it
                                if (result && typeof result.then === 'function') {
                                  await result;
                                }
                              } finally {
                                // Clear selection after action completes (success or failure)
                                clearSelection();
                              }
                            };

                            return (
                              <button
                                key={index}
                                type="button"
                                onClick={handleActionClick}
                                className={`${colorClass} flex items-center justify-center h-8 w-8 rounded-md focus:outline-none ${isDeleted ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                                title={labelText}
                                style={inlineStyle}
                                disabled={isDeleted}
                              >
                                {iconElement}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {renderPagination()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataTable;