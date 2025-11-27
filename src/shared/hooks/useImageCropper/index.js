import { useState, useCallback, useRef } from 'react';
import { IMG_ALLOWED_TYPES } from '../../constants';

/**
 * Custom hook for managing image cropper state
 * Handles file selection, validation, and cropper modal state
 *
 * @param {Object} options - Configuration options
 * @param {Function} options.onCropComplete - Callback when crop is complete
 * @param {Function} options.setError - React Hook Form setError function
 * @param {Function} options.clearErrors - React Hook Form clearErrors function
 * @param {Function} options.setValue - React Hook Form setValue function
 * @param {String} options.fieldName - Form field name (default: 'sImage')
 * @param {Number} options.maxSize - Maximum file size in bytes (default: 5MB)
 * @returns {Object} Hook state and handlers
 */
const useImageCropper = ({
  onCropComplete,
  setError,
  clearErrors,
  setValue,
  fieldName = 'sImage',
  maxSize = 5 * 1024 * 1024, // 5MB default
} = {}) => {
  const [showCropper, setShowCropper] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  // Trigger file input click
  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Handle file selection
  const handleFileChange = useCallback((event) => {
    const file = event?.target?.files?.[0];

    // Reset input
    if (event.target) {
      event.target.value = null;
    }

    if (!file) {
      return;
    }

    // Validate file type
    if (!IMG_ALLOWED_TYPES?.includes(file?.type)) {
      setError?.(fieldName, {
        type: "manual",
        message: "Please select a valid image file (JPEG, JPG, PNG, WEBP)"
      });
      return;
    }

    // Validate file size
    if (file.size > maxSize) {
      setError?.(fieldName, {
        type: "manual",
        message: `File size should be less than ${maxSize / (1024 * 1024)}MB`
      });
      return;
    }

    // Clear any existing errors
    clearErrors?.(fieldName);

    // Show cropper with selected file
    setSelectedFile(file);
    setShowCropper(true);
  }, [fieldName, maxSize, setError, clearErrors]);

  // Handle crop completion
  const handleCropComplete = useCallback((croppedFile) => {
    // Set the cropped file in form
    setValue?.(fieldName, croppedFile);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.readAsDataURL(croppedFile);

    // Close cropper
    setShowCropper(false);
    setSelectedFile(null);

    // Call custom callback if provided
    onCropComplete?.(croppedFile);
  }, [fieldName, setValue, onCropComplete]);

  // Handle crop cancellation
  const handleCropCancel = useCallback(() => {
    setShowCropper(false);
    setSelectedFile(null);
  }, []);

  // Remove image
  const handleRemoveImage = useCallback(() => {
    setImagePreview(null);
    setValue?.(fieldName, '');
    setError?.(fieldName, { type: "manual", message: "Image is required" });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [fieldName, setValue, setError]);

  // Set initial preview (for edit mode)
  const setInitialPreview = useCallback((url) => {
    setImagePreview(url);
  }, []);

  return {
    // State
    showCropper,
    selectedFile,
    imagePreview,
    fileInputRef,

    // Handlers
    handleUploadClick,
    handleFileChange,
    handleCropComplete,
    handleCropCancel,
    handleRemoveImage,
    setInitialPreview,
  };
};

export default useImageCropper;
