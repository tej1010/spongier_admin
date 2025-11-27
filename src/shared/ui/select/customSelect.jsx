import Select from 'react-select';

const selectHeights = {
  sm: 'h-9 text-sm', // matches px-3 py-2 input
  md: 'h-11 text-base', // matches px-4 py-2.5 input
  lg: 'h-13 text-lg', // matches px-5 py-3 input
};

const CustomSelect = ({
  options,
  value,
  onChange,
  size = 'md',
  isError = false,
  className = '',
  getOptionLabel,
  getOptionValue,
  ...props
}) => {
  const defaultBorder = '#d1d5db'; // tailwind border-gray-300
  const focusBorder = '#3b82f6'; // tailwind blue-500
  const errorBorder = '#ef4444'; // tailwind red-500

  const controlBorderColor = isError ? errorBorder : defaultBorder;
  const controlFocusColor = isError ? errorBorder : focusBorder;
  const controlFocusShadow = isError ? 'rgba(239,68,68,0.5)' : 'rgba(59,130,246,0.5)';

  return (
    <Select
      options={options}
      value={value}
      onChange={onChange}
      isClearable={true}
      getOptionLabel={getOptionLabel}
      getOptionValue={getOptionValue}
      classNamePrefix="custom-select"
      className={`w-full ${selectHeights[size]} ${className}`.trim()}
      styles={{
        control: (base, state) => ({
          ...base,
          minHeight: 'unset',
          height: size === 'sm' ? '36px' : size === 'lg' ? '52px' : '44px', // sync with Input
          borderRadius: '0.5rem', // match rounded-lg
          borderColor: state.isFocused ? controlFocusColor : controlBorderColor,
          boxShadow: state.isFocused ? `0 0 0 2px ${controlFocusShadow}` : 'none',
          '&:hover': {
            borderColor: controlFocusColor,
          },
        }),
        valueContainer: (base) => ({
          ...base,
          padding: '0 0.75rem',
        }),
        indicatorsContainer: (base) => ({
          ...base,
          paddingRight: '0.5rem',
        }),
        input: (base) => ({
          ...base,
          margin: 0,
          padding: 0,
        }),
      }}
      {...props}
    />
  );
};

export default CustomSelect;
