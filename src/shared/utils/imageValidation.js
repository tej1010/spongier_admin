/**
 * Validates an image file with optional dimension requirements
 * @param {File} file - The image file to validate
 * @param {Object} options - Validation options
 * @param {Array<string>} options.allowedTypes - Allowed MIME types (default: ['image/png', 'image/jpeg', 'image/webp'])
 * @param {number} options.maxSize - Maximum file size in bytes (default: 5MB)
 * @param {number} options.requiredWidth - Required image width in pixels (optional, ignored if aspectRatio is provided)
 * @param {number} options.requiredHeight - Required image height in pixels (optional, ignored if aspectRatio is provided)
 * @param {string} options.aspectRatio - Required aspect ratio in format "width:height" (e.g., "16:9") (optional, takes precedence over requiredWidth/requiredHeight)
 * @returns {Promise<Object>} Promise that resolves with { dataUrl, width, height } or rejects with error message
 */
export const validateImage = (file, options = {}) => {
  const {
    allowedTypes = ['image/png', 'image/jpeg', 'image/webp'],
    maxSize = 5 * 1024 * 1024, // 5MB default
    requiredWidth = null,
    requiredHeight = null,
    aspectRatio = null,
  } = options;

  return new Promise((resolve, reject) => {
    // Validate file exists
    if (!file) {
      reject('No file selected');
      return;
    }

    // Validate file type
    if (!allowedTypes.includes(file.type)) {
      reject('Please select a valid image (JPEG, PNG, WEBP)');
      return;
    }

    // Validate file size
    if (file.size > maxSize) {
      reject('File size must be under 5MB');
      return;
    }

    // Read file and validate dimensions if required
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        // If aspect ratio is provided, validate it (takes precedence over width/height)
        if (aspectRatio) {
          const aspectRatioParts = aspectRatio.split(':');
          if (aspectRatioParts.length !== 2) {
            reject('Invalid aspect ratio format. Please use format "width:height" (e.g., "16:9")');
            return;
          }

          const expectedWidthRatio = parseFloat(aspectRatioParts[0]);
          const expectedHeightRatio = parseFloat(aspectRatioParts[1]);

          if (isNaN(expectedWidthRatio) || isNaN(expectedHeightRatio) || expectedWidthRatio <= 0 || expectedHeightRatio <= 0) {
            reject('Invalid aspect ratio values. Both width and height must be positive numbers.');
            return;
          }

          const expectedAspectRatio = expectedWidthRatio / expectedHeightRatio;
          const actualAspectRatio = img.width / img.height;

          // Allow small tolerance for floating point comparison (0.01)
          const tolerance = 0.01;
          if (Math.abs(actualAspectRatio - expectedAspectRatio) > tolerance) {
            reject(
              `Image aspect ratio must be ${aspectRatio}. Current aspect ratio: ${(actualAspectRatio).toFixed(2)}:1 (dimensions: ${img.width}x${img.height})`
            );
            return;
          }
        } else if (requiredWidth !== null && requiredHeight !== null) {
          // If dimensions are required (and aspect ratio is not provided), validate them
          if (img.width !== requiredWidth || img.height !== requiredHeight) {
            reject(
              `Image dimensions must be exactly ${requiredWidth}x${requiredHeight} pixels. Current dimensions: ${img.width}x${img.height}`
            );
            return;
          }
        }

        // All validations passed
        resolve({
          dataUrl: ev.target.result,
          width: img.width,
          height: img.height,
        });
      };
      img.onerror = () => {
        reject('Failed to load image. Please try again.');
      };
      img.src = ev.target.result;
    };
    reader.onerror = () => {
      reject('Failed to read file. Please try again.');
    };
    reader.readAsDataURL(file);
  });
};

/**
 * Validates image file type and size only (without dimension check)
 * @param {File} file - The image file to validate
 * @param {Object} options - Validation options
 * @param {Array<string>} options.allowedTypes - Allowed MIME types
 * @param {number} options.maxSize - Maximum file size in bytes
 * @returns {Promise<string>} Promise that resolves with data URL or rejects with error message
 */
export const validateImageFile = (file, options = {}) => {
  const {
    allowedTypes = ['image/png', 'image/jpeg', 'image/webp'],
    maxSize = 5 * 1024 * 1024, // 5MB default
  } = options;

  return new Promise((resolve, reject) => {
    // Validate file exists
    if (!file) {
      reject('No file selected');
      return;
    }

    // Validate file type
    if (!allowedTypes.includes(file.type)) {
      reject('Please select a valid image (JPEG, PNG, WEBP)');
      return;
    }

    // Validate file size
    if (file.size > maxSize) {
      reject('File size must be under 5MB');
      return;
    }

    // Read file
    const reader = new FileReader();
    reader.onload = (ev) => {
      resolve(ev.target.result);
    };
    reader.onerror = () => {
      reject('Failed to read file. Please try again.');
    };
    reader.readAsDataURL(file);
  });
};

