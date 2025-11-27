import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Card from '../../../ui/card';
import DateRangeFilter from '../../../ui/dateRangeFilter';
import FiltersAndSearch from '../../../ui/filtersAndSearch';

const SchoolFilter = ({
  searchTerm,
  onSearch,
  onFilterChange,
  selectedSchools = [],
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

  const {
    filterStatus,
    filterIsEmailVerified,
    filterEPlan,
    dateRange,
  } = payload;

  const setFilterStatus = (value) => setPayload((p) => ({ ...p, filterStatus: value }));
  const setFilterIsEmailVerified = (value) => setPayload((p) => ({ ...p, filterIsEmailVerified: value }));
  const setDateRange = (value) => setPayload((p) => ({ ...p, dateRange: value }));

  const formatDate = (date) => (date ? format(date, 'yyyy-MM-dd') : null);

  const getFilterState = (currentDateRange = dateRange, updates = {}) => {
    const [startDate, endDate] = currentDateRange || [];
    return {
      status: filterStatus?.value || null,
      isEmailVerified: filterIsEmailVerified?.value || null,
      ePlan: filterEPlan?.value || null,
      datefrom: formatDate(startDate),
      dateto: formatDate(endDate),
      ...updates,
    };
  };

  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
    if (onFilterChange) {
      onFilterChange(getFilterState(newDateRange));
    }
  };

  const handleStatusChange = (option) => {
    setFilterStatus(option);
    if (onFilterChange) {
      onFilterChange(getFilterState(dateRange, {
        status: option?.value || null
      }));
    }
  };

  const handleIsEmailVerifiedChange = (option) => {
    setFilterIsEmailVerified(option);
    if (onFilterChange) {
      onFilterChange(getFilterState(dateRange, {
        isEmailVerified: option?.value || null
      }));
    }
  };

  // const handleEPlanChange = (option) => {
  //   setFilterEPlan(option);
  //   if (onFilterChange) {
  //     onFilterChange(getFilterState(dateRange, {
  //       ePlan: option?.value || null
  //     }));
  //   }
  // };

  useEffect(() => {
    if (onFilterChange) {
      onFilterChange(getFilterState());
    }
  }, [filterStatus, filterIsEmailVerified, filterEPlan, dateRange]);

  const renderBulkActions = () => {
    if (selectedSchools.length === 0) return null;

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
        <span className="text-sm text-gray-500 ml-2">{selectedSchools.length} selected</span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <Card>
        <FiltersAndSearch
          searchTerm={searchTerm}
          onSearchChange={onSearch}
          placeholder="Search by school name..."
          showBulkActions={false}
          {...(selectedSchools.length > 0 && {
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
            // {
            //   options: [
            //     { value: 'freemium', label: 'Freemium' },
            //     { value: 'premium', label: 'Premium' },
            //     { value: 'expired', label: 'Expired' },
            //   ],
            //   value: filterEPlan,
            //   onChange: handleEPlanChange,
            //   placeholder: 'All Plans'
            // }
          ]}
        >
          <div className="flex flex-wrap gap-4 items-start">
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

export default SchoolFilter;