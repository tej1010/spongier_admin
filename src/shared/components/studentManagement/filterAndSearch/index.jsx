import { useStudent } from "../../../../context/student";
import Card from "../../../ui/card";
import DateRangeFilter from "../../../ui/dateRangeFilter";
import FiltersAndSearch from "../../../ui/filtersAndSearch";

const FiltersWrapper = ({ children }) => {
  const {
    searchTerm,
    handleSearch,
    selectedStudents,
    filterStatus,
    setFilterStatus,
    filterIsEmailVerified,
    setFilterIsEmailVerified,
    filterEPlan,
    setFilterEPlan,
    dateRange,
    handleDateRangeChange
  } = useStudent();

  return (
    <Card>
      <FiltersAndSearch
        searchTerm={searchTerm}
        onSearchChange={handleSearch}
        placeholder="Search by student name..."
        showBulkActions={selectedStudents.length > 0}
        bulkActions={children}
        filters={[
          {
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              // { value: 'deleted', label: 'Deleted' },
            ],
            value: filterStatus,
            onChange: (option) => setFilterStatus(option || null),
            placeholder: 'All Statuses'
          },
          {
            options: [
              { value: 'verified', label: 'Verified' },
              { value: 'unverified', label: 'Unverified' },
            ],
            value: filterIsEmailVerified,
            onChange: (option) => setFilterIsEmailVerified(option || null),
            placeholder: 'All Email Status'
          },
          {
            options: [
              { value: 'freemium', label: 'Freemium' },
              { value: 'premium', label: 'Premium' },
              { value: 'expired', label: 'Expired' },
            ],
            value: filterEPlan,
            onChange: (option) => setFilterEPlan(option || null),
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


        </div>
      </FiltersAndSearch>
    </Card>
  );
};

export default FiltersWrapper;