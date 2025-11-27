import { useState, forwardRef } from "react";
import { Eye, EyeOff, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import clsx from 'clsx';
import SearchBox from './searchBox';

// Input sizes
const inputSizes = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-base',
  lg: 'px-5 py-3 text-lg',
};

// Status variants
const statusVariants = {
  default: {
    input: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
    icon: 'text-gray-400',
    message: 'text-gray-500',
  },
  error: {
    input: 'border-red-500 focus:ring-red-500',
    icon: 'text-red-500',
    message: 'text-red-600',
  },
  success: {
    input: 'border-green-500 focus:ring-green-500',
    icon: 'text-green-500',
    message: 'text-green-600',
  },
  warning: {
    input: 'border-amber-500 focus:ring-amber-500',
    icon: 'text-amber-500',
    message: 'text-amber-600',
  },
};

const Input = forwardRef((props, ref) => {
  const {
    type = 'text',
    label,
    placeholder,
    icon: Icon,
    disabled = false,
    required = false,
    error,
    success,
    warning,
    helperText,
    size = 'md',
    fullWidth = true,
    parentClass,
    inputClassName,
    labelClassName,
    iconClassName,
    as = 'input',
    ...rest
  } = props;

  const [showPassword, setShowPassword] = useState(false);

  // Determine input status
  const status = error ? 'error' : success ? 'success' : warning ? 'warning' : 'default';
  const currentStatus = statusVariants[status];
  const currentSize = inputSizes[size] || inputSizes.md;

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  // Get appropriate status icon
  const renderStatusIcon = () => {
    const iconProps = { className: `w-5 h-5 ${currentStatus.icon}` };

    if (status === 'error') return <AlertCircle {...iconProps} />;
    if (status === 'success') return <CheckCircle2 {...iconProps} />;
    if (status === 'warning') return <Info {...iconProps} />;
    return null;
  };

  // Input classes
  const inputClasses = clsx(
    'block w-full rounded-lg border bg-white transition-all duration-200',
    'focus:ring-2 focus:outline-none',
    'disabled:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-70',
    currentStatus.input,
    currentSize,
    {
      'pl-10': Icon,
      'pr-10': type === 'password' || status !== 'default',
      'opacity-70': disabled,
      'w-full': fullWidth,
    },
    inputClassName
  );

  return (
    <div className={clsx('space-y-1.5', { 'w-full': fullWidth }, parentClass)}>
      {/* Label */}
      {label && (
        <label
          className={clsx(
            'block text-sm font-medium text-gray-700',
            { 'opacity-70': disabled },
            labelClassName
          )}
          htmlFor={rest.id}
        >
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        {/* Left Icon */}
        {Icon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Icon className={clsx('w-5 h-5', currentStatus.icon, iconClassName)} />
          </div>
        )}

        {/* Input */}
        {as === 'input' ? (
          <input
            ref={ref}
            type={type === 'password' ? (showPassword ? 'text' : 'password') : type}
            className={inputClasses}
            placeholder={placeholder}
            disabled={disabled}
            onFocus={rest.onFocus}
            onBlur={rest.onBlur}
            aria-invalid={status === 'error'}
            aria-describedby={helperText ? `${rest.id}-helper` : undefined}
            {...rest}
          />
        ) : (
          <textarea
            ref={ref}
            className={inputClasses}
            placeholder={placeholder}
            disabled={disabled}
            onFocus={rest.onFocus}
            onBlur={rest.onBlur}
            rows={rest.rows || 3}
            aria-invalid={status === 'error'}
            aria-describedby={helperText ? `${rest.id}-helper` : undefined}
            {...rest}
          />
        )}

        {/* Right Icons */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 space-x-1">
          {/* Password Toggle */}
          {type === 'password' && (
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-0 focus:ring-offset-0 rounded-md p-1"
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          )}

          {/* Status Icon */}
          {status !== 'default' && renderStatusIcon()}
        </div>
      </div>

      {/* Helper Text & Error Message */}
      {(helperText || error) && (
        <p
          id={helperText ? `${rest.id}-helper` : undefined}
          className={clsx('text-sm !mt-0.5', currentStatus.message)}
        >
          {error?.message || helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

// Export both components
export { Input as default, SearchBox };