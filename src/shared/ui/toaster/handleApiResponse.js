import { showToast } from "./showToast";

// Helper to handle API responses
const handleApiResponse = (response, successMessage = 'Operation completed successfully') => {
    if (response?.success) {
        showToast(successMessage || response.message, 's');
    } else {
        const errorMessage = response?.message || 'An error occurred';
        showToast(errorMessage, 'e');
    }
};

export { handleApiResponse };