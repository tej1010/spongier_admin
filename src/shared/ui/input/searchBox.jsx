import { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Search, X } from 'lucide-react';

// Custom hook for optimized debounce
const useOptimizedDebounce = (callback, delay) => {
  const timeoutRef = useRef();
  const callbackRef = useRef(callback);

  // Update callback ref if callback changes
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return useCallback(
    (...args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  );
};

/**
 * SearchBox component with optimized debounced input
 * @param {Object} props - Component props
 * @param {Function} props.onSearch - Callback function called with the search query after debounce
 * @param {string} props.searchTerm - The current search term (controlled input)
 * @param {Function} props.setSearchTerm - Function to update the search term
 * @param {Function} [props.onClear] - Callback when search is cleared
 * @param {number} [props.debounceTime=300] - Debounce time in milliseconds
 * @param {string} [props.placeholder='Search...'] - Placeholder text for the input
 * @param {string} [props.className=''] - Additional CSS classes
 * @param {Object} [props.inputProps] - Additional props to pass to the input element
 * @returns {JSX.Element} SearchBox component
 */
const SearchBox = ({
  onSearch,
  searchTerm = '',
  setSearchTerm,
  onClear,
  debounceTime = 300,
  placeholder = 'Search...',
  className = '',
  inputProps = {},
  ...props
}) => {
  const [localValue, setLocalValue] = useState(searchTerm);
  const isInitialMount = useRef(true);

  // Update local value when searchTerm prop changes
  useEffect(() => {
    if (!isInitialMount.current) {
      setLocalValue(searchTerm);
    } else {
      isInitialMount.current = false;
    }
  }, [searchTerm]);

  // Optimized debounced search
  const debouncedSearch = useOptimizedDebounce((value) => {
    onSearch?.(value);
  }, debounceTime);

  const handleChange = (e) => {
    const { value } = e.target;
    setLocalValue(value);
    setSearchTerm?.(value);
    debouncedSearch(value);
  };

  const handleClear = () => {
    setLocalValue('');
    setSearchTerm?.('');
    onClear?.();
    onSearch?.('');
  };

  return (
    <div className={`relative ${className}`} {...props}>
      <div className="relative flex items-center">
        <span className="absolute left-3 flex items-center text-gray-400">
          <Search size={18} />
        </span>
        <input
          type="text"
          value={localValue}
          onChange={handleChange}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          {...inputProps}
        />
        {searchTerm && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
            aria-label="Clear search"
          >
            <X size={18} />
          </button>
        )}
      </div>
    </div>
  );
};

SearchBox.propTypes = {
  onSearch: PropTypes.func.isRequired,
  debounceTime: PropTypes.number,
  placeholder: PropTypes.string,
  className: PropTypes.string,
  inputProps: PropTypes.object,
};

export default SearchBox;
