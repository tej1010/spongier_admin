import { useState } from 'react';
import { Filter } from 'lucide-react';
import CustomSelect from '../select/customSelect';
import Button from '../button';
import SearchBox from '../input/searchBox';

const FiltersAndSearch = ({
  onSearchChange,
  setSearchTerm,
  searchTerm,
  onClear,
  children,
  bulkActions = null, // new prop for bulk actions
  showBulkActions = false, // new prop to control bulk actions visibility
  filters = [], // new prop: array of filter configs { options, value, onChange, placeholder }
  placeholder = 'Search...' // default placeholder text
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="w-full">
      <div className="flex items-center w-full gap-4">
        <div className="flex-1">
          <SearchBox
            onSearch={onSearchChange || setSearchTerm}
            className="w-full"
            searchTerm ={searchTerm}
            setSearchTerm={setSearchTerm}
            onClear={onClear || (() => setSearchTerm?.(''))}
            placeholder={placeholder}
          />
        </div>
        {showBulkActions && bulkActions && (
          <div className="flex gap-2 items-center">
            {bulkActions}
          </div>
        )}
        <Button
          variant="outline"
          icon={Filter}
          onClick={() => setShowAdvanced(v => !v)}
          className="px-6 py-3 text-base"
        >
          Filters
        </Button>
      </div>
      {showAdvanced && (
        <div className="mt-4 flex flex-wrap gap-4 items-center">
          {/* Render provided children (e.g., custom components like DateRangeFilter) */}
          {children}

          {/* Additionally render configured select filters if provided */}
          {Array.isArray(filters) && filters.length > 0 &&
            filters.map((filter, idx) => (
              filter.options && filter.options.length > 0 && (
                <div style={{ minWidth: 250 }} key={idx}>
                  <CustomSelect
                    options={filter.options}
                    value={filter.value}
                    onChange={filter.onChange}
                    placeholder={filter.placeholder || "Select"}
                  />
                </div>
              )
            ))}
        </div>
      )}
    </div>
  );
};

export { FiltersAndSearch as default, Button, CustomSelect as Select, SearchBox };
