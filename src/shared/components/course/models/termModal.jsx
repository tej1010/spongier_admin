import { useEffect } from 'react';
import { X, Save, Edit } from 'lucide-react';
import Button from '../../../ui/button';
import { useForm } from 'react-hook-form';
import Input from '../../../ui/input';
import { GradeStatus } from '../../../constants';
import ControlledSelect from '../../../ui/select/controlledSelect';
import Checkbox from '../../../ui/input/checkbox';
import Loader from '../../../ui/loader';

const AddTermModal = ({ isOpen, onClose, onSave, term, subject, grade, isLoading }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control
  } = useForm({
    defaultValues: {
      sName: '',
      sDescription: '',
      iSubjectId: '',
      iGradeId: '',
      iOrder: 1,
      eStatus: 'active',
      bFeature: false,
    },
  });

  useEffect(() => {
    if (term) {
      reset({
        sName: term?.sName || '',
        sDescription: term?.sDescription || '',
        iSubjectId: term?.iSubjectId || subject?._id || '',
        iGradeId: term?.iGradeId || grade?._id || '',
        iOrder: term?.iOrder || 1,
        eStatus: term?.eStatus || 'active',
        bFeature: term?.bFeature || false,
      });
    } else {
      reset({
        sName: '',
        sDescription: '',
        iSubjectId: subject?._id || '',
        iGradeId: grade?._id || '',
        iOrder: 1,
        eStatus: 'active',
        bFeature: false,
      });
    }
  }, [term, subject, grade, isOpen, reset]);

  const onSubmit = (data) => {
    onSave({
      sName: data?.sName,
      sDescription: data?.sDescription,
      iOrder: data?.iOrder,
      eStatus: data?.eStatus,
      iGradeId: grade?.id,
      iSubjectId: subject?.id,
      bFeature: !!data?.bFeature,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-lg z-50">
            <Loader />
          </div>
        )}
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {term ? 'Edit Term' : 'Add New Term'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Term Name"
            placeholder="e.g., Term 1, Term 2, Semester 1"
            required
            error={errors?.sName}
            {...register('sName', { required: 'Term name is required' })}
          />

          <Input
            label="Description"
            placeholder="Optional description for this term"
            as="textarea"
            rows={3}
            error={errors?.sDescription}
            {...register('sDescription')}
          />

          <Input
            label="Grade"
            disabled
            value={grade?.sName || ''}
          />

          <Input
            label="Subject"
            disabled
            value={subject?.sName || ''}
          />

          <Input
            label="Order"
            type="number"
            required
            min={1}
            error={errors?.iOrder}
            {...register('iOrder', {
              required: 'Order is required',
              valueAsNumber: true,
              min: { value: 1, message: 'Order must be at least 1' },
            })}
          />

          <ControlledSelect
            name="eStatus"
            control={control}
            options={GradeStatus?.filter((grad) => grad?.value !== 'inprogress')}
            label="Status"
            placeholder="Select status"
            rules={{ required: 'Status is required' }}
            error={errors?.eStatus}
          />

          {/*  Checkbox for bFeature */}
          <Checkbox
            label="Mark as Featured"
            value={true}
            {...register('bFeature')}
          />

          <div className="flex items-center justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" icon={term ? Edit : Save}>
              {term ? 'Update Term' : 'Add Term'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTermModal;
