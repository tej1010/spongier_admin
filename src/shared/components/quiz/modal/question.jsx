import { X, Save, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import { useForm, useFieldArray } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { showToaster } from '../../../utils';
import { addQuestion, editQuestion } from '../../../../api/quiz';
import { CommonStatus } from '../../../constants';
import ControlledSelect from '../../../ui/select/controlledSelect';

const AddQuestionModal = ({ onClose, onSuccess, isEdit = false, editData = null, quizId = null }) => {
  const defaultValues = isEdit && editData ? {
    sQuestion: editData?.sQuestion || '',
    sExplanation: editData?.sExplanation || '',
    nMarks: editData?.nMarks || '',
    eStatus: editData?.eStatus || 'active',
    aOptions: editData?.aOptions?.length > 0
      ? editData.aOptions.map((opt) => ({
          sText: opt.sText || '',
          bIsCorrect: editData?.oCorrectAnswer?.iOptionId === opt.iOptionId
        }))
      : [
          { sText: '', bIsCorrect: false }
        ]
  } : {
    sQuestion: '',
    sExplanation: '',
    nMarks: '',
    eStatus: 'active',
    aOptions: [
      { sText: '', bIsCorrect: false }
    ]
  };

  const queryClient = useQueryClient();
  const { control, register, handleSubmit, watch, setValue, formState: { errors } } = useForm({ defaultValues })
  const { fields, append, remove } = useFieldArray({ control, name: 'aOptions' });

  const { mutate, isPending } = useMutation({
    mutationKey: [isEdit ? "editQuestion" : "addQuestion"],
    mutationFn: isEdit ? editQuestion : addQuestion,
    onSuccess: ({ data }) => {
      queryClient.invalidateQueries({ queryKey: ["getAllQuestions", quizId] });
      queryClient.invalidateQueries({ queryKey: ['quiz', quizId] });
      showToaster({ msg: data?.message, type: 's' })
      if (isEdit) {
        onClose(true)
      } else {
        if (onSuccess) {
          onSuccess(data?.data);
        } else {
          onClose(true);
        }
      }
    }
  });

  const onSubmit = async (data) => {
    // Validate options
    if (!data.aOptions || data.aOptions.length === 0) {
      showToaster({ msg: 'Please add at least one option', type: 'e' });
      return;
    }

    // Validate maximum 4 options
    if (data.aOptions && data.aOptions.length > 4) {
      showToaster({ msg: 'Maximum 4 options allowed', type: 'e' });
      return;
    }

    // Validate exactly one correct answer
    const correctAnswers = data.aOptions?.filter(opt => opt.bIsCorrect === true) || [];
    if (correctAnswers.length === 0) {
      showToaster({ msg: 'Please mark one option as correct', eType: 'e' });
      return;
    }
    if (correctAnswers.length > 1) {
      showToaster({ msg: 'Only one option can be marked as correct', eType: 'e' });
      return;
    }

    // Validate all options have text
    const hasEmptyOptions = data.aOptions?.some(opt => !opt.sText || opt.sText.trim() === '');
    if (hasEmptyOptions) {
      showToaster({ msg: 'All options must have text', type: 'e' });
      return;
    }

    // Find the index of the correct option
    const correctOptionIndex = data.aOptions.findIndex(opt => opt.bIsCorrect === true);

    // Transform options to only include sText
    const transformedOptions = data.aOptions.map(opt => ({
      sText: opt.sText
    }));

    const payload = {
      sQuestion: data?.sQuestion,
      sExplanation: data?.sExplanation || '',
      aOptions: transformedOptions,
      nCorrectOptionIndex: correctOptionIndex,
      nMarks: Number(data?.nMarks),
      iQuizId: quizId,
      eStatus: data?.eStatus,
      ...(isEdit && editData?._id && { _id: editData._id })
    }
    mutate(payload);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 py-8">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {isEdit ? 'Edit Question' : 'Add New Question'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <Input
              label="Question"
              placeholder="Enter question"
              required
              error={errors?.sQuestion}
              {...register('sQuestion', { required: 'Question is required' })}
            />

            <Input
              label="Question Marks"
              type="number"
              min={1}
              placeholder="Enter question marks"
              required
              error={errors?.nMarks}
              {...register('nMarks', {
                required: 'Question marks is required',
                min: { value: 1, message: 'Marks must be at least 1' }
              })}
            />

            {/* Options Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700">
                  Options ({fields.length}/4)
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={Plus}
                  onClick={() => append({ sText: '', bIsCorrect: false })}
                  disabled={fields.length >= 4}
                >
                  Add Option
                </Button>
              </div>

              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm mt-1">
                      {String.fromCharCode(65 + index)}
                    </div>
                    <div className="flex-1 space-y-2">
                      <Input
                        placeholder={`Option ${String.fromCharCode(65 + index)}`}
                        {...register(`aOptions.${index}.sText`, {
                          required: 'Option text is required'
                        })}
                        error={errors?.aOptions?.[index]?.sText}
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          id={`correct-${index}`}
                          name="correctAnswer"
                          checked={watch(`aOptions.${index}.bIsCorrect`)}
                          onChange={(e) => {
                            // Set all options to false first
                            fields.forEach((_, idx) => {
                              setValue(`aOptions.${idx}.bIsCorrect`, false);
                            });
                            // Set the selected option to true
                            setValue(`aOptions.${index}.bIsCorrect`, e.target.checked);
                          }}
                          className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label
                          htmlFor={`correct-${index}`}
                          className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Mark as correct answer
                        </label>
                      </div>
                    </div>
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="flex-shrink-0 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {fields.length < 2 && (
                <p className="text-sm text-red-600">Please add at least 2 options</p>
              )}
              {fields.length >= 4 && (
                <p className="text-sm text-blue-600">Maximum 4 options allowed</p>
              )}
            </div>

            <Input
              label="Explanation (Optional)"
              as="textarea"
              rows={3}
              placeholder="Enter explanation for the correct answer"
              error={errors?.sExplanation}
              {...register('sExplanation')}
            />

            <ControlledSelect
              name="eStatus"
              control={control}
              options={CommonStatus}
              label="Status"
              placeholder="Select status"
              rules={{ required: 'Status is required' }}
              error={errors?.eStatus}
            />

            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" icon={Save} isLoading={isPending} disabled={isPending}>
                {isEdit ? 'Update Question' : 'Add Question'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AddQuestionModal;