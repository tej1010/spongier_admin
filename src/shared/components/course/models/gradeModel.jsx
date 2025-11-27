import { useEffect } from 'react';
import { X, Save, Edit } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Loader from '../../../ui/loader';
import Input from '../../../ui/input';
import ControlledSelect from '../../../ui/select/controlledSelect';
import { GradeStatus } from '../../../constants';
import Checkbox from '../../../ui/input/checkbox';
import Button from '../../../ui/button';


const AddGradeModal = ({ isOpen, onClose, onSave, grade, isLoading }) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      sName: '',
      sDescription: '',
      iOrder: 1,
      eStatus: 'active',
      bFeature: false,
    },
  });

  useEffect(() => {
    if (grade) {
      reset({
        sName: grade?.sName || '',
        sDescription: grade?.sDescription || '',
        iOrder: grade?.iOrder || 1,
        eStatus: grade?.eStatus || 'active',
        bFeature: grade?.bFeature || false,
      });
    } else {
      reset({
        sName: '',
        sDescription: '',
        iOrder: 1,
        eStatus: 'active',
        bFeature: false,
      });
    }
  }, [grade, isOpen, reset]);

  const onSubmit = async (data) => {
    onSave({
      sName: data.sName,
      sDescription: data.sDescription,
      iOrder: data.iOrder,
      eStatus: data.eStatus,
      bFeature: !!data.bFeature,
    });
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-lg z-50">
          <Loader />
        </div>
      )}
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {grade ? 'Edit Grade' : 'Add New Grade'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Grade Name"
            placeholder="e.g., Grade 1, Grade 2"
            required
            error={errors?.sName}
            {...register('sName', { required: 'Grade name is required' })}
          />

          <Input
            label="Description"
            placeholder="Optional description for this grade"
            as="textarea"
            rows={3}
            error={errors?.sDescription}
            {...register('sDescription')}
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

          <Checkbox
            label="Show in Feature List"
            value={true}
            {...register('bFeature')}
          />

          <div className="flex items-center justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" icon={grade ? Edit : Save}>
              {grade ? 'Update Grade' : 'Add Grade'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddGradeModal;
