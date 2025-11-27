import { forwardRef } from "react";
import clsx from "clsx";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

// Status variants
const statusVariants = {
  default: {
    container: 'text-gray-700',
    icon: 'text-gray-400',
    message: 'text-gray-500',
  },
  error: {
    container: 'text-red-700',
    icon: 'text-red-500',
    message: 'text-red-600',
  },
  success: {
    container: 'text-green-700',
    icon: 'text-green-500',
    message: 'text-green-600',
  },
  warning: {
    container: 'text-amber-700',
    icon: 'text-amber-500',
    message: 'text-amber-600',
  },
};

const Checkbox = forwardRef((props, ref) => {
  const {
    label,
    disabled = false,
    error,
    success,
    warning,
    helperText,
    id,
    className,
    ...rest
  } = props;

  // Determine status
  const status = error ? 'error' : success ? 'success' : warning ? 'warning' : 'default';
  const currentStatus = statusVariants[status];

  // Render status icon
  const renderStatusIcon = () => {
    const iconProps = { className: `w-5 h-5 ${currentStatus.icon}` };
    if (status === 'error') return <AlertCircle {...iconProps} />;
    if (status === 'success') return <CheckCircle2 {...iconProps} />;
    if (status === 'warning') return <Info {...iconProps} />;
    return null;
  };

  return (
    <div className={clsx('space-y-1.5', className)}>
      <label
        htmlFor={id}
        className={clsx(
          'inline-flex items-center cursor-pointer select-none',
          disabled && 'opacity-70 cursor-not-allowed',
          currentStatus.container
        )}
      >
        <input
          id={id}
          type="checkbox"
          ref={ref}
          disabled={disabled}
          className={clsx(
            'h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          {...rest}
        />
        <span className="ml-2">{label}</span>

        {/* Status Icon */}
        {status !== 'default' && (
          <span className="ml-2 flex-shrink-0">{renderStatusIcon()}</span>
        )}
      </label>

      {/* Helper Text & Error Message */}
      {(helperText || error) && (
        <p className={clsx('text-sm mt-1', currentStatus.message)}>
          {error?.message || helperText}
        </p>
      )}
    </div>
  );
});

Checkbox.displayName = 'Checkbox';

export default Checkbox;
