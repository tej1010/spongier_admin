import { X, Trash2 } from 'lucide-react';
import Button from '../../../ui/button';
import Loader from '../../../ui/loader';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteQuestion, deleteQuiz } from '../../../../api/quiz';
import { showToaster } from '../../../utils';

const ConfirmDeleteModal = ({
  onClose,
  type = 'question', // 'question' or 'quiz'
  questionId,
  quizId,
  title = "Confirm Delete",
  message
}) => {
  const queryClient = useQueryClient();

  // Determine default message based on type
  const defaultMessage = type === 'quiz'
    ? "Are you sure you want to delete this quiz?"
    : "Are you sure you want to delete this question?";

  const deleteQuestionMutation = useMutation({
    mutationFn: deleteQuestion,
    onSuccess: ({ data }) => {
      queryClient.invalidateQueries({ queryKey: ['getAllQuestions', quizId] });
      queryClient.invalidateQueries({ queryKey: ['quiz', quizId] });
      showToaster({ msg: data?.message || 'Question deleted successfully', type: 's' });
      onClose(true);
    },
    onError: (error) => {
      showToaster({ msg: error?.response?.data?.message || 'Failed to delete question', type: 'e' });
    }
  });

  const deleteQuizMutation = useMutation({
    mutationFn: deleteQuiz,
    onSuccess: ({ data }) => {
      queryClient.invalidateQueries({ queryKey: ['getQuizList'] });
      showToaster({ msg: data?.message || 'Quiz deleted successfully', type: 's' });
      onClose(true);
    },
    onError: (error) => {
      showToaster({ msg: error?.response?.data?.message || 'Failed to delete quiz', type: 'e' });
    }
  });

  const handleConfirm = () => {
    if (type === 'quiz' && quizId) {
      deleteQuizMutation.mutate(quizId);
    } else if (type === 'question' && questionId) {
      deleteQuestionMutation.mutate(questionId);
    }
  };

  const isLoading = type === 'quiz' ? deleteQuizMutation.isPending : deleteQuestionMutation.isPending;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-lg z-50">
            <Loader />
          </div>
        )}
        <div className="bg-white rounded-lg p-6 w-full max-w-sm mx-4 relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
              disabled={isLoading}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Message */}
          <div className="mb-6">
            <p className="text-gray-600">
              {message || defaultMessage}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              className="bg-red-600 text-white hover:bg-red-700"
              type="button"
              variant="destructive"
              onClick={handleConfirm}
              icon={isLoading ? null : Trash2}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ConfirmDeleteModal;