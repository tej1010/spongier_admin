import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Card from '../../../ui/card';
import DateRangeFilter from '../../../ui/dateRangeFilter';
import FiltersAndSearch from '../../../ui/filtersAndSearch';

const FilterAndSearch = ({
  searchTerm,
  onSearch,
  onFilterChange,
  selectedParents = [],
  onBulkAction,
  children,
}) => {
  // Consolidated state in a single payload like StudentProvider
  const [payload, setPayload] = useState({
    filterStatus: null,
    filterIsEmailVerified: null,
    filterEPlan: null,
    dateRange: [null, null],
  });

  // Destructure payload for convenient local use
  const {
    filterStatus,
    filterIsEmailVerified,
    filterEPlan,
    dateRange,
  } = payload;

  // Helper setter wrappers
  const setFilterStatus = (value) => setPayload((p) => ({ ...p, filterStatus: value }));
  const setFilterIsEmailVerified = (value) => setPayload((p) => ({ ...p, filterIsEmailVerified: value }));
  const setFilterEPlan = (value) => setPayload((p) => ({ ...p, filterEPlan: value }));
  const setDateRange = (value) => setPayload((p) => ({ ...p, dateRange: value }));

  // Format date function matching StudentProvider
  const formatDate = (date) => (date ? format(date, 'yyyy-MM-dd') : undefined);

  // Helper function to get current filter state (UPDATED to accept dateRange parameter)
  const getFilterState = (currentDateRange = dateRange, updates = {}) => {
    const [startDate, endDate] = currentDateRange;
    // Return only what the backend expects - no dateRange array
    return {
      status: filterStatus?.value || null,
      isEmailVerified: filterIsEmailVerified?.value || null,
      ePlan: filterEPlan?.value || null,
      // Only send formatted date strings that backend expects
      datefrom: formatDate(startDate),
      dateto: formatDate(endDate),
      ...updates
    };
  };

  // Handle status filter change
  const handleStatusChange = (option) => {
    setFilterStatus(option);
    if (onFilterChange) {
      onFilterChange(getFilterState(dateRange, {
        status: option?.value || null
      }));
    }
  };

  // Handle date range change (FIXED - use the newDateRange directly)
  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
    if (onFilterChange) {
      onFilterChange(getFilterState(newDateRange));
    }
  };

  // Handle email verification filter change
  const handleIsEmailVerifiedChange = (option) => {
    setFilterIsEmailVerified(option);
    if (onFilterChange) {
      onFilterChange(getFilterState(dateRange, {
        isEmailVerified: option?.value || null
      }));
    }
  };

  // Handle plan filter change
  const handleEPlanChange = (option) => {
    setFilterEPlan(option);
    if (onFilterChange) {
      onFilterChange(getFilterState(dateRange, {
        ePlan: option?.value || null
      }));
    }
  };

  // Effect to handle filter changes and ensure params are passed
  useEffect(() => {
    // This will ensure that when any filter changes, the onFilterChange is called with current state
    if (onFilterChange) {
      onFilterChange(getFilterState());
    }
  }, [filterStatus, filterIsEmailVerified, filterEPlan, dateRange]);

  // Handle bulk action buttons
  const renderBulkActions = () => {
    if (selectedParents.length === 0) return null;

    return (
      <div className="flex items-center space-x-2">
        <button
          type="button"
          className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          onClick={() => onBulkAction && onBulkAction('activate')}
        >
          Activate
        </button>
        <button
          type="button"
          className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          onClick={() => onBulkAction && onBulkAction('deactivate')}
        >
          Deactivate
        </button>
        <span className="text-sm text-gray-500 ml-2">{selectedParents.length} selected</span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <Card>
        <FiltersAndSearch
          searchTerm={searchTerm}
          onSearchChange={onSearch}
          placeholder="Search by parent name..."
          showBulkActions={false}
          {...(selectedParents.length > 0 && {
            showBulkActions: true,
            bulkActions: renderBulkActions()
          })}
          filters={[
            {
              options: [
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ],
              value: filterStatus,
              onChange: handleStatusChange,
              placeholder: 'All Statuses'
            },
            {
              options: [
                { value: 'verified', label: 'Verified' },
                { value: 'unverified', label: 'Unverified' },
              ],
              value: filterIsEmailVerified,
              onChange: handleIsEmailVerifiedChange,
              placeholder: 'All Email Status'
            },
            {
              options: [
                { value: 'freemium', label: 'Freemium' },
                { value: 'premium', label: 'Premium' },
                { value: 'expired', label: 'Expired' },
              ],
              value: filterEPlan,
              onChange: handleEPlanChange,
              placeholder: 'All Plans'
            }
          ]}
        >
          <div className="flex flex-wrap gap-4 items-start">
            {/* Date Range Filter */}
            <div style={{ minWidth: 260 }}>
              <DateRangeFilter
                label={null}
                value={dateRange}
                onChange={handleDateRangeChange}
                placeholder="Select Date Range"
                className="relative"
              />
            </div>
            {children}
          </div>
        </FiltersAndSearch>
      </Card>
    </div>
  );
};

export default FilterAndSearch;