import { X, Trash2 } from 'lucide-react';
import Button from '../button';
import Loader from '../loader';


const ConfirmDeleteModal = ({
  isOpen,
  onCancel,
  onConfirm,
  isLoading = false,
  title = "Confirm Delete",
  message = "Are you sure you want to delete this item?",
  itemName = null,
  itemType = "item",
  confirmButtonText = "Delete",
  cancelButtonText = "Cancel",
  deletePending
}) => {
  if (!isOpen) return null;

  // Build the message with optional item name
  const getDeleteMessage = () => {
    if (message !== "Are you sure you want to delete this item?") {
      // If custom message is provided, use it as is
      return message;
    }

    // Default message construction
    return (
      <>
        Are you sure you want to delete {itemName ? (
          <span className="font-medium text-gray-900">&quot;{itemName}&quot;</span>
        ) : (
          `this ${itemType}`
        )}?
      </>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      {deletePending && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-lg z-50">
          <Loader />
        </div>
      )}
      <div className="bg-white rounded-lg p-6 w-full max-w-sm mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
            disabled={isLoading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message */}
        <div className="mb-6">
          <p className="text-gray-600">
            {getDeleteMessage()}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelButtonText}
          </Button>
          <Button
            className="bg-red-600 text-white hover:bg-red-700"
            type="button"
            variant="destructive"
            onClick={onConfirm}
            icon={isLoading ? null : Trash2}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                {confirmButtonText.replace(/^./, confirmButtonText[0].toLowerCase())}ing...
              </>
            ) : (
              confirmButtonText
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;