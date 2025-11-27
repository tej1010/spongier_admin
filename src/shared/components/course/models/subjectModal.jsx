import { useEffect } from 'react';
import { X, Save, Edit, Upload } from 'lucide-react';
import Button from '../../../ui/button';
import { useForm } from 'react-hook-form';
import Input from '../../../ui/input';
import { GradeStatus, S3_PREFIX } from '../../../constants';
import ControlledSelect from '../../../ui/select/controlledSelect';
import Checkbox from '../../../ui/input/checkbox';
import Loader from '../../../ui/loader';
import useUpload from '../../../hooks/useUpload';
import useImageCropper from '../../../hooks/useImageCropper';
import ImageCropper from '../../imageCropper';

const AddSubjectModal = ({ isOpen, onClose, onSet, subject, grade, isLoading }) => {
  const { upload, isLoading: isUploading } = useUpload();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      sName: '',
      sDescription: '',
      iOrder: 1,
      eStatus: 'active',
      iGradeId: grade?._id || '',
      bFeature: false,
      sImage: null,
      preview: null,
      sFeatureImage: null,
      featurePreview: null,
      sTeacher: '', // added teacher field
    },
  });

  // Image cropper hooks for main image (16:9)
  const {
    showCropper: showMainCropper,
    selectedFile: selectedMainFile,
    imagePreview: mainImagePreview,
    fileInputRef: mainFileInputRef,
    handleUploadClick: handleMainUploadClick,
    handleFileChange: handleMainFileChange,
    handleCropComplete: handleMainCropComplete,
    handleCropCancel: handleMainCropCancel,
    handleRemoveImage: handleMainRemoveImage,
    setInitialPreview: setMainInitialPreview,
  } = useImageCropper({
    setError,
    clearErrors,
    setValue,
    fieldName: 'sImage',
    onCropComplete: () => {
      setValue('preview', null);
    },
  });

  // Image cropper hooks for featured image (4:3)
  const {
    showCropper: showFeatureCropper,
    selectedFile: selectedFeatureFile,
    imagePreview: featureImagePreview,
    fileInputRef: featureFileInputRef,
    handleUploadClick: handleFeatureUploadClick,
    handleFileChange: handleFeatureFileChange,
    handleCropComplete: handleFeatureCropComplete,
    handleCropCancel: handleFeatureCropCancel,
    handleRemoveImage: handleFeatureRemoveImage,
    setInitialPreview: setFeatureInitialPreview,
  } = useImageCropper({
    setError,
    clearErrors,
    setValue,
    fieldName: 'sFeatureImage',
    onCropComplete: () => {
      setValue('featurePreview', null);
    },
  });

  useEffect(() => {
    if (subject) {
      reset({
        sName: subject?.sName || '',
        sDescription: subject?.sDescription || '',
        iOrder: subject?.iOrder || 1,
        eStatus: subject?.eStatus || 'active',
        iGradeId: subject?.iGradeId || grade?._id || '',
        bFeature: subject?.bFeature || false,
        sImage: null,
        preview: subject?.sImage || null,
        sFeatureImage: null,
        featurePreview: subject?.sFeatureImage || null,
        sTeacher: subject?.sTeacher || '', // set teacher field
      });
      // Set initial previews
      if (subject?.sImage) {
        setMainInitialPreview(S3_PREFIX + subject.sImage);
      }
      if (subject?.sFeatureImage) {
        setFeatureInitialPreview(S3_PREFIX + subject.sFeatureImage);
      }
    } else {
      reset({
        sName: '',
        sDescription: '',
        iOrder: 1,
        eStatus: 'active',
        iGradeId: grade?._id || '',
        bFeature: false,
        sImage: null,
        preview: null,
        sFeatureImage: null,
        featurePreview: null,
        sTeacher: '', // reset teacher field
      });
      setMainInitialPreview(null);
      setFeatureInitialPreview(null);
    }
  }, [subject, grade, isOpen, reset, setMainInitialPreview, setFeatureInitialPreview]);

  const onSubmit = async (data) => {
    if (!data.sImage && !subject?.sImage) {
      setError('sImage', { type: 'manual', message: 'Image is required' });
      return;
    }

    // Validate featured image if checkbox is checked
    if (data.bFeature) {
      if (!data.sFeatureImage && !subject?.sFeatureImage) {
        setError('sFeatureImage', { type: 'manual', message: 'Featured image is required when marked as featured' });
        return;
      }
    }

    let uploadedImageUrl = data.preview;

    // Upload file if user selected a new one
    if (data.sImage instanceof File) {
      uploadedImageUrl = await upload(data.sImage, {
        sFileName: data.sImage.name,
        sPath: 'subjects/',
        sContentType: data.sImage.type,
      });
    } else if (mainImagePreview && !data.preview) {
      // Use the cropped image preview if available
      uploadedImageUrl = mainImagePreview;
    }

    let uploadedFeatureImageUrl = data.featurePreview;

    // Upload featured image if user selected a new one and checkbox is checked
    if (data.bFeature) {
      if (data.sFeatureImage instanceof File) {
        uploadedFeatureImageUrl = await upload(data.sFeatureImage, {
          sFileName: data.sFeatureImage.name,
          sPath: 'subjects/',
          sContentType: data.sFeatureImage.type,
        });
      } else if (featureImagePreview && !data.featurePreview) {
        // Use the cropped image preview if available
        uploadedFeatureImageUrl = featureImagePreview;
      }
    }

    onSet({
      sName: data.sName,
      sDescription: data.sDescription,
      iOrder: data.iOrder,
      eStatus: data.eStatus,
      iGradeId: grade?.id,
      bFeature: !!data.bFeature,
      sImage: uploadedImageUrl,
      sFeatureImage: data.bFeature ? uploadedFeatureImageUrl : null,
      sTeacher: data.sTeacher, // include teacher field
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
        {(isLoading || isUploading) && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-lg z-50">
          <Loader />
        </div>
      )}
        <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 pb-4 flex-shrink-0">
            <h2 className="text-xl font-semibold text-gray-900">
              {subject ? 'Edit Subject' : 'Add New Subject'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Form - Scrollable Content */}
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 min-h-0">
            <div className="px-6 overflow-y-auto flex-1 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Subject Name"
                  placeholder="e.g., Mathematics, Science, English"
                  required
                  error={errors?.sName}
                  {...register('sName', { required: 'Subject name is required' })}
              />

                <Input
                  label="Teacher Name"
                  placeholder="Enter teacher's name"
                  required
                  error={errors?.sTeacher}
                  {...register('sTeacher', { required: 'Teacher name is required' })}
              />
              </div>

              <Input
                label="Description"
                placeholder="Optional description for this subject"
                as="textarea"
                rows={3}
                error={errors?.sDescription}
                {...register('sDescription')}
            />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Grade"
                  disabled
                  value={grade?.sName || ''}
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
              </div>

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
                label="Mark as Featured"
                value={true}
                {...register('bFeature')}
            />

              {/* Featured Image Upload - Only shown when checkbox is checked */}
              {watch('bFeature') && (
              <>
                <input
                  type="file"
                  ref={featureFileInputRef}
                  className="hidden"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFeatureFileChange}
              />

                <div
                  className="relative h-48 w-full bg-gray-50 rounded-lg border-2 border-dashed cursor-pointer flex items-center justify-center"
                  onClick={handleFeatureUploadClick}
              >
                  {(featureImagePreview || watch('featurePreview')) ? (
                    <>
                      <img
                        src={featureImagePreview || (watch('featurePreview')?.startsWith("data:") ? watch('featurePreview') : S3_PREFIX + watch('featurePreview'))}
                        alt="Featured Image Preview"
                        className="max-h-full max-w-full object-contain rounded m-1"
                    />
                      <button
                        type="button"
                        onClick={(e) => {
                        e.stopPropagation();
                        handleFeatureRemoveImage();
                        setValue('featurePreview', null);
                      }}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg"
                    >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center">
                    <Upload className="w-8 h-8 mb-2" />
                    <span className="text-sm font-medium">Upload Featured Image <span className="text-red-500">*</span></span>
                    <span className="text-xs">PNG, JPG, WEBP up to 5MB</span>
                  </div>
                )}
                </div>
                <p className="text-sm font-medium text-red-500">Note: Image aspect ratio should be 3:4</p>
                {errors.sFeatureImage && (
                <p className="text-red-500 text-sm">{errors.sFeatureImage.message}</p>
              )}
              </>
            )}

              {/* Image Upload */}
              <input
                type="file"
                ref={mainFileInputRef}
                className="hidden"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleMainFileChange}
            />

              <div
                className="relative h-48 w-full bg-gray-50 rounded-lg border-2 border-dashed cursor-pointer flex items-center justify-center"
                onClick={handleMainUploadClick}
            >
                {(mainImagePreview || watch('preview')) ? (
                  <>
                    <img
                      src={mainImagePreview || (watch('preview')?.startsWith("data:") ? watch('preview') : S3_PREFIX + watch('preview'))}
                      alt="Subject Preview"
                      className="max-h-full max-w-full object-contain rounded m-1"
                  />
                    <button
                      type="button"
                      onClick={(e) => {
                      e.stopPropagation();
                      handleMainRemoveImage();
                      setValue('preview', null);
                    }}
                      className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg"
                  >
                      <X className="w-4 h-4" />
                    </button>
                  </>
              ) : (
                <div className="flex flex-col items-center justify-center text-center">
                  <Upload className="w-8 h-8 mb-2" />
                  <span className="text-sm font-medium">Upload Subject Image</span>
                  <span className="text-xs">PNG, JPG, WEBP up to 5MB</span>
                </div>
              )}
              </div>
              <p className="text-sm font-medium text-red-500">Note: Image aspect ratio should be 16:9</p>
              {errors.sImage && (
              <p className="text-red-500 text-sm">{errors.sImage.message}</p>
            )}
            </div>
            {/* Actions */}
            <div className="flex items-center justify-end space-x-3 p-6 pt-4 border-t border-gray-200 flex-shrink-0">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" icon={subject ? Edit : Save}>
                {subject ? 'Update Subject' : 'Add Subject'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Image Cropper Modals */}
      {showMainCropper && selectedMainFile && (
        <ImageCropper
          imageFile={selectedMainFile}
          onCropComplete={handleMainCropComplete}
          onCancel={handleMainCropCancel}
          aspectRatio={16 / 9}
          title="Crop Subject Image"
        />
      )}

      {showFeatureCropper && selectedFeatureFile && (
        <ImageCropper
          imageFile={selectedFeatureFile}
          onCropComplete={handleFeatureCropComplete}
          onCancel={handleFeatureCropCancel}
          aspectRatio={3 / 4}
          title="Crop Featured Image"
        />
      )}
    </>
  );
};

export default AddSubjectModal;
