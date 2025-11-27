import { useMemo, useState, useEffect, useRef } from 'react';
import DatePicker from 'react-datepicker';
import { subDays, startOfDay, endOfDay, format, isSameDay } from 'date-fns';
import 'react-datepicker/dist/react-datepicker.css';
import CustomSelect from '../select/customSelect';

/**
 * DateRangeFilter
 * Reusable date range filter with presets + custom range selector
 *
 * Props:
 * - label?: string
 * - value: [Date|null, Date|null]
 * - onChange: (range: [Date|null, Date|null]) => void
 * - placeholder?: string
 * - className?: string
 */
const DateRangeFilter = ({
    label = 'Date Range',
    value,
    onChange,
    placeholder = 'Select Date Range',
    className = '',
}) => {
    const [startDate, endDate] = value || [null, null];
    const [showCalendar, setShowCalendar] = useState(false);
    const calendarRef = useRef(null);

    // Preset options
    const options = useMemo(() => [
        { value: 'yesterday', label: 'Yesterday' },
        { value: '7', label: 'Last 7 days' },
        { value: '15', label: 'Last 15 days' },
        { value: '30', label: 'Last 30 days' },
        { value: 'custom', label: 'Custom Range' },
    ], []);

    // Derive current preset from value with better logic
    const selectedPreset = useMemo(() => {
        if (!startDate || !endDate) return null;

        const today = new Date();
        const yesterday = subDays(today, 1);

        // Normalize dates to compare only date parts
        const startNorm = startOfDay(startDate);
        const endNorm = startOfDay(endDate);
        const todayNorm = startOfDay(today);
        const yesterdayNorm = startOfDay(yesterday);

        // Check for Yesterday
        if (isSameDay(startNorm, yesterdayNorm) && isSameDay(endNorm, yesterdayNorm)) {
            return options[0]; // Yesterday
        }

        // Check for "Last X days" patterns (ending today)
        if (isSameDay(endNorm, todayNorm)) {
            const diffDays = Math.ceil((todayNorm.getTime() - startNorm.getTime()) / (1000 * 60 * 60 * 24)) + 1;

            if (diffDays === 7) return options[1]; // Last 7 days
            if (diffDays === 15) return options[2]; // Last 15 days
            if (diffDays === 30) return options[3]; // Last 30 days
        }

        // If none of the presets match, it's a custom range
        return options[4]; // Custom Range
    }, [startDate, endDate, options]);

    // Close calendar when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (calendarRef.current && !calendarRef.current.contains(event.target)) {
                setShowCalendar(false);
            }
        };

        if (showCalendar) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [showCalendar]);

    const handlePresetChange = (selectedOption) => {
        if (!selectedOption) {
            // Clear selection
            onChange([null, null]);
            setShowCalendar(false);
            return;
        }

        const { value } = selectedOption;

        if (value === 'custom') {
            setShowCalendar(true);
            return;
        }

        // Calculate date ranges for presets
        const today = new Date();
        let newStartDate = null;
        let newEndDate = null;

        switch (value) {
            case 'yesterday': {
                const yesterday = subDays(today, 1);
                newStartDate = startOfDay(yesterday);
                newEndDate = endOfDay(yesterday);
                break;
            }
            case '7':
            case '15':
            case '30': {
                const days = parseInt(value, 10);
                newStartDate = startOfDay(subDays(today, days - 1));
                newEndDate = endOfDay(today);
                break;
            }
            default:
                break;
        }

        if (newStartDate && newEndDate) {
            onChange([newStartDate, newEndDate]);
        }
        setShowCalendar(false);
    };

    const handleDateChange = (dates) => {
        const [start, end] = dates;
        onChange([start, end]);

        // Close calendar immediately when both dates are selected
        if (start && end) {
            setShowCalendar(false);
        }
    };

    // Custom display value for the select when showing custom dates
    const getDisplayValue = () => {
        if (!startDate || !endDate) return null;

        if (selectedPreset && selectedPreset.value !== 'custom') {
            return selectedPreset;
        }

        // For custom dates, create a custom option to display
        try {
            const customLabel = `${format(startDate, 'dd MMM yyyy')} - ${format(endDate, 'dd MMM yyyy')}`;
            return { value: 'custom', label: customLabel };
        } catch {
            return { value: 'custom', label: 'Custom Range' };
        }
    };

    const displayValue = getDisplayValue();

    return (
      <div className={className}>
        {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
            )}

        <div className="relative">
          <div style={{ minWidth: 260 }}>
            <CustomSelect
              options={options}
              value={displayValue}
              onChange={handlePresetChange}
              isClearable
              placeholder={placeholder}
              classNamePrefix="date-range-select"
                    />
          </div>

          {showCalendar && (
            <div
              ref={calendarRef}
              className="absolute z-50 mt-2 "
              style={{ minWidth: '300px' }}
                    >
              <div className="p-2">
                <DatePicker
                  inline
                  selectsRange
                  startDate={startDate}
                  endDate={endDate}
                  maxDate={new Date()}
                  onChange={handleDateChange}
                  showPopperArrow={false}
                            />
              </div>
            </div>
                )}
        </div>
      </div>
    );
};

export default DateRangeFilter;