import { useEffect } from 'react';
import { X, Save, Edit, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Button from '../../../ui/button';
import Input from '../../../ui/input'; // ✅ common input component
import { GradeStatus, ResourceType } from '../../../constants';
import { isValidUrl } from '../../../utils';
import ControlledSelect from '../../../ui/select/controlledSelect';
import Loader from '../../../ui/loader';

const AddResourceModal = ({
  isOpen,
  onClose,
  onSave,
  resource,
  video,
  term,
  subject,
  grade,
  isLoading
}) => {
  // Initialize react-hook-form with default values
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      sTitle: '',
      sDescription: '',
      eType: 'pdf',
      iOrder: 1,
      sFileUrl: '',
      iFileSizeBytes: 0,
      iVideoId: '',
      eStatus: 'active',
      iGradeId: '',
      iSubjectId: '',
      iTermId: '',
    },
  });

  // Populate form when editing a resource, otherwise reset to defaults
  useEffect(() => {
    if (resource) {
      reset({
        sTitle: resource?.sTitle || '',
        sDescription: resource?.sDescription || '',
        eType: resource?.eType || 'pdf',
        sFileUrl: resource?.sFileUrl || '',
        iFileSizeBytes: resource?.iFileSizeBytes || 0,
        iVideoId: resource?.iVideoId || '',
        eStatus: resource?.eStatus || 'active',
        iGradeId: resource?.iGradeId || '',
        iSubjectId: resource?.iSubjectId || '',
        iTermId: resource?.iTermId || '',
        iOrder: resource?.iOrder || 1,
      });
    } else {
      reset({
        sTitle: '',
        sDescription: '',
        eType: 'pdf',
        sFileUrl: '',
        iFileSizeBytes: 0,
        iVideoId: '',
        eStatus: 'active',
        iGradeId: '',
        iSubjectId: '',
        iTermId: '',
        iOrder: 1,
      });
    }
  }, [resource, isOpen, reset]);

  // Submit handler
  const onSubmit = (data) => {
    const allData = {
      ...data,
      iGradeId: grade?.id,
      iSubjectId: subject?.id,
      iTermId: term?.id,
      iVideoId: video?.id,
    };
    onSave(allData);
  };

  if (!isOpen) return null; // Don't render modal if closed

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-lg z-50">
          <Loader />
        </div>
      )}
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">

        {/* Modal Header */}
        <div className="sticky -top-6 bg-white z-10 border-b flex items-center justify-between p-5  mb-2">
          <h2 className="text-xl font-semibold text-gray-900">
            {resource ? 'Edit Resource' : 'Add New Resource'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>


        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

          {/* Title */}
          <Input
            label="Resource Title"
            placeholder="Enter resource title"
            required
            error={errors.sTitle}
            {...register('sTitle', { required: 'Title is required' })}
          />

          {/* Grade (readonly) */}
          <Input
            label="Grade"
            placeholder="Grade"
            disabled
            value={grade?.sName || ''} // ✅ optional chaining
          />

          {/* Subject (readonly) */}
          <Input
            label="Subject"
            placeholder="Subject"
            disabled
            value={subject?.sName || ''} // ✅ optional chaining
          />

          {/* Term (readonly) */}
          <Input
            label="Term"
            placeholder="Term"
            disabled
            value={term?.sName || ''} // ✅ optional chaining
          />

          {/* Video (readonly) */}
          <Input
            label="Video"
            placeholder="Video"
            disabled
            value={video?.sTitle || ''} // ✅ optional chaining
          />

          <ControlledSelect
            name="eType"
            control={control}
            options={ResourceType}
            label="Resource Type"
            placeholder="Select Resource"
          />

          {/* Description */}
          <Input
            label="Description"
            placeholder="Optional description for this resource"
            as="textarea"
            rows={3}
            error={errors.sDescription}
            {...register('sDescription')}
          />

          {/* Order */}
          <Input
            label="Order"
            type="number"
            required
            min={1}
            error={errors.iOrder}
            {...register('iOrder', {
              required: 'Order is required',
              valueAsNumber: true,
              min: { value: 1, message: 'Order must be at least 1' },
            })}
          />

          {/* File URL */}
          <Input
            label="File URL"
            placeholder="https://example.com/resource.pdf"
            required
            type="url"
            error={errors.sFileUrl}
            icon={Upload}
            {...register('sFileUrl', { required: 'File URL is required', validate: (value) => isValidUrl(value) || 'Enter a valid URL', })}
          />

          {/* File Size */}
          <Input
            label="File Size (bytes)"
            placeholder="Enter file size"
            required
            type="number"
            min={1}
            error={errors.iFileSizeBytes}
            {...register('iFileSizeBytes', {
              required: 'File size is required',
              valueAsNumber: true,
              min: { value: 1, message: 'File size must be at least 1' },
            })}
          />
          <ControlledSelect
            name="eStatus"
            control={control}
            options={GradeStatus?.filter((grad) => grad?.value !== 'inprogress')}
            label="Status"
            placeholder="Select status"
            rules={{ required: 'Status is required' }} // ✅ Add validation
            error={errors?.eStatus} // ✅ Pass error
          />

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" icon={resource ? Edit : Save}>
              {resource ? 'Update Resource' : 'Add Resource'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddResourceModal;
