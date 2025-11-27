import { Controller } from "react-hook-form";
import CustomSelect from "./customSelect";

const getErrorMessage = (incomingError) => {
  if (!incomingError) return null;
  if (typeof incomingError === "string") return incomingError;
  if (typeof incomingError === "object") {
    return incomingError.message || null;
  }
  return null;
};

const ControlledSelect = ({
  name,
  control,
  rules,
  options = [],
  label,
  customLabel,
  parentClass,
  className,
  placeholder = "Select...",
  disabled = false,
  isMulti = false,
  storeCompleteObject,
  isStoreCompleteObject,
  isLoading = false,
  error,
  required,
  helperText,
  value,
  onChange,
  size = "md",
  getOptionLabel,
  getOptionValue,
  ...rest
}) => {
  const labelText = customLabel || label;
  const resolvedStoreObject =
    typeof storeCompleteObject === "boolean"
      ? storeCompleteObject
      : !!isStoreCompleteObject;

  const resolveOptionLabel =
    typeof getOptionLabel === "function"
      ? getOptionLabel
      : (option) => option?.label ?? "";

  const resolveOptionValue =
    typeof getOptionValue === "function"
      ? getOptionValue
      : (option) => option?.value;

  const mapValueToOption = (currentValue, selectOptions) => {
    const safeOptions = Array.isArray(selectOptions) ? selectOptions : [];

    if (currentValue === undefined || currentValue === null) {
      return isMulti ? [] : null;
    }

    if (isMulti) {
      if (resolvedStoreObject) {
        return Array.isArray(currentValue) ? currentValue : [];
      }

      if (!Array.isArray(currentValue)) return [];

      return currentValue
        .map((val) =>
          safeOptions.find(
            (option) => resolveOptionValue(option) === val
          )
        )
        .filter(Boolean);
    }

    if (resolvedStoreObject) {
      return currentValue;
    }

    return (
      safeOptions.find(
        (option) => resolveOptionValue(option) === currentValue
      ) || null
    );
  };

  const normalizeSelectedValue = (selected) => {
    if (resolvedStoreObject) {
      return selected || (isMulti ? [] : null);
    }

    if (isMulti) {
      return Array.isArray(selected)
        ? selected.map((item) => resolveOptionValue(item))
        : [];
    }

    return selected ? resolveOptionValue(selected) : null;
  };

  const renderSelect = (currentValue, handleValueChange, fieldError) => {
    const resolvedError = getErrorMessage(fieldError) || getErrorMessage(error);
    const hasError = !!resolvedError;

    return (
      <>
        <CustomSelect
          {...rest}
          className={className}
          options={options}
          value={mapValueToOption(currentValue, options)}
          onChange={(selectedOption) => {
            const normalizedValue = normalizeSelectedValue(selectedOption);
            if (typeof handleValueChange === "function") {
              handleValueChange(normalizedValue, selectedOption);
            }
            if (typeof onChange === "function") {
              onChange(selectedOption, normalizedValue);
            }
          }}
          placeholder={placeholder}
          isError={hasError}
          isMulti={isMulti}
          isLoading={isLoading}
          isDisabled={disabled}
          size={size}
          getOptionLabel={resolveOptionLabel}
          getOptionValue={resolveOptionValue}
        />

        {(resolvedError || helperText) && (
          <p
            className={`text-sm mt-1 ${
              resolvedError ? "text-red-500" : "text-gray-500"
            }`}
          >
            {resolvedError || helperText}
          </p>
        )}
      </>
    );
  };

  const renderLabel = () =>
    labelText ? (
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {labelText}
        {(required || rules?.required) && (
          <span className="ml-0.5 text-red-500">*</span>
        )}
      </label>
    ) : null;

  if (control && name) {
    return (
      <div className={parentClass || ""}>
        {renderLabel()}
        <Controller
          name={name}
          control={control}
          rules={rules}
          render={({ field, fieldState }) =>
            renderSelect(
              field.value,
              (normalizedValue) => field.onChange(normalizedValue),
              fieldState.error
            )
          }
        />
      </div>
    );
  }

  return (
    <div className={parentClass || ""}>
      {renderLabel()}
      {renderSelect(value, null, error)}
    </div>
  );
};

export default ControlledSelect;