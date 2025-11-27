import { useEffect, useRef, useState, useCallback } from 'react';
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';
import './cropper-custom.css';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';
import Button from '../../ui/button';

/**
 * ImageCropper Component
 * A reusable image cropping component with fixed aspect ratio support
 *
 * @param {File} imageFile - The image file to crop
 * @param {Function} onCropComplete - Callback when cropping is complete, receives cropped File
 * @param {Function} onCancel - Callback when cropping is cancelled
 * @param {Number} aspectRatio - Aspect ratio for cropping (e.g., 16/9, 1, 4/3)
 * @param {String} title - Modal title
 * @param {Number} maxWidth - Maximum width for cropped image (default: 4096)
 * @param {Number} maxHeight - Maximum height for cropped image (default: 4096)
 */
const ImageCropper = ({
  imageFile,
  onCropComplete,
  onCancel,
  aspectRatio = 16 / 9,
  title = "Crop Image",
  maxWidth = 4096,
  maxHeight = 4096
}) => {
  const imageRef = useRef(null);
  const cropperRef = useRef(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load image file and create object URL
  useEffect(() => {
    if (imageFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageUrl(e.target.result);
      };
      reader.onerror = () => {
        // eslint-disable-next-line no-console
        console.error('Failed to read file');
        onCancel();
      };
      reader.readAsDataURL(imageFile);
    }

    // Cleanup function
    return () => {
      if (cropperRef.current) {
        cropperRef.current.destroy();
        cropperRef.current = null;
      }
      if (imageUrl) {
        // Revoke object URL if it was created
        if (imageUrl.startsWith('blob:')) {
          URL.revokeObjectURL(imageUrl);
        }
      }
    };
  }, [imageFile, imageUrl, onCancel]);

  // Initialize Cropper.js
  useEffect(() => {
    if (imageUrl && imageRef.current && !cropperRef.current) {
      cropperRef.current = new Cropper(imageRef.current, {
        aspectRatio: aspectRatio,
        viewMode: 1, // Restrict the crop box to not exceed the size of the canvas
        dragMode: 'move',
        autoCropArea: 1, // 100% of the image
        restore: false,
        guides: true,
        center: true,
        highlight: false,
        cropBoxMovable: true,
        cropBoxResizable: true,
        toggleDragModeOnDblclick: false,
        responsive: true,
        checkOrientation: false, // Disable for performance
        minContainerWidth: 200,
        minContainerHeight: 200,
      });
    }
  }, [imageUrl, aspectRatio]);

  // Handle crop action
  const handleCrop = useCallback(() => {
    if (!cropperRef.current || isProcessing) return;

    setIsProcessing(true);

    try {
      // Debug: Check what methods are available
      // eslint-disable-next-line no-console
      console.log('Cropper instance:', cropperRef.current);
      // eslint-disable-next-line no-console
      console.log('getCroppedCanvas available?', typeof cropperRef.current.getCroppedCanvas);

      // Check if getCroppedCanvas method exists
      if (typeof cropperRef.current.getCroppedCanvas !== 'function') {
        throw new Error('getCroppedCanvas method not found. Please restart the dev server after installing cropperjs@1.6.2');
      }

      const canvas = cropperRef.current.getCroppedCanvas({
        maxWidth: maxWidth,
        maxHeight: maxHeight,
        imageSmoothingEnabled: true,
        imageSmoothingQuality: 'high',
        fillColor: '#fff', // Fill transparent areas with white
      });

      if (!canvas) {
        throw new Error('Failed to generate canvas');
      }

      canvas.toBlob(
        (blob) => {
          if (blob) {
            // Create a new File object from the blob with original filename
            const croppedFile = new File([blob], imageFile.name, {
              type: imageFile.type,
              lastModified: Date.now(),
            });
            onCropComplete(croppedFile);
          } else {
            // eslint-disable-next-line no-console
            console.error('Failed to create blob');
            setIsProcessing(false);
          }
        },
        imageFile.type,
        0.95 // Quality (0.95 = 95% quality)
      );
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error cropping image:', error);
      window.alert('Error: ' + error.message + '\n\nPlease restart the dev server (npm run dev) to use the correct Cropper.js version.');
      setIsProcessing(false);
    }
  }, [imageFile, onCropComplete, maxWidth, maxHeight, isProcessing]);

  // Handle cancel action
  const handleCancel = useCallback(() => {
    if (cropperRef.current) {
      cropperRef.current.destroy();
      cropperRef.current = null;
    }
    onCancel();
  }, [onCancel]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCancel();
      } else if (e.key === 'Enter' && !isProcessing) {
        handleCrop();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCancel, handleCrop, isProcessing]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 pb-4 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isProcessing}
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Cropper Container */}
        <div className="flex-1 overflow-auto p-6 min-h-0">
          <div className="max-h-[60vh] flex items-center justify-center">
            {imageUrl && (
              <img
                ref={imageRef}
                src={imageUrl}
                alt="Crop preview"
                className="max-w-full block"
                style={{ maxHeight: '60vh' }}
              />
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end items-center p-6 pt-4 border-t border-gray-200 flex-shrink-0">
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleCrop}
              isLoading={isProcessing}
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Crop & Upload'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

ImageCropper.propTypes = {
  imageFile: PropTypes.object.isRequired,
  onCropComplete: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  aspectRatio: PropTypes.number,
  title: PropTypes.string,
  maxWidth: PropTypes.number,
  maxHeight: PropTypes.number,
};

export default ImageCropper;

