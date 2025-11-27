import { X, Save, Upload } from 'lucide-react';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isValidUrl, showToaster } from '../../../utils';
import { addContent, editContent } from '../../../../api/contentManagement';
import Checkbox from '../../../ui/input/checkbox';
import ControlledSelect from '../../../ui/select/controlledSelect';
import { CommonStatus, DFLT_CMS_VALUES, S3_PREFIX } from '../../../constants';
import clsx from 'clsx';
import { useEffect } from 'react';
import useUpload from '../../../hooks/useUpload';
import useImageCropper from '../../../hooks/useImageCropper';
import ImageCropper from '../../imageCropper';
import { CMS_KEYS } from '../../../constants/enums';

const AddContentModal = ({ onClose, onSuccess, isEdit = false, editData = null }) => {

  const { isLoading: isImgUpload, upload } = useUpload()

  // Set default values based on edit mode
  const defaultValues = isEdit && editData ? {
    sTitle: editData.sTitle || '',
    sSubtitle: editData.sSubtitle || '',
    sRedirectUrl: editData.sRedirectUrl || '',
    iOrder: editData.iOrder || 1,
    eStatus: editData.eStatus || '',
    eKey: editData.eKey || '',
    bFeature: editData.bFeature || false,
    sImageUrl: editData.sImageUrl || '',
  } : DFLT_CMS_VALUES;

  const { control, register, handleSubmit, setError, setValue, clearErrors, formState: { errors } } = useForm({ defaultValues })
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationKey: [isEdit ? "editContent" : "addContent"],
    mutationFn: isEdit ? editContent : addContent,
    onSuccess: ({ data }) => {
      queryClient.invalidateQueries({ queryKey: ["getBannersData"] });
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

  // Image cropper hook
  const {
    showCropper,
    selectedFile,
    imagePreview,
    fileInputRef,
    handleUploadClick,
    handleFileChange,
    handleCropComplete,
    handleCropCancel,
    handleRemoveImage,
    setInitialPreview,
  } = useImageCropper({
    setError,
    clearErrors,
    setValue,
    fieldName: 'sImageUrl',
  });

  // Set image preview for edit mode
  useEffect(() => {
    if (isEdit && editData?.sImageUrl) {
      setInitialPreview(S3_PREFIX + editData.sImageUrl);
    }
  }, [isEdit, editData, setInitialPreview]);

  const onSubmit = async (data) => {
    // Validate image is present
    if (!data?.sImageUrl) {
      setError("sImageUrl", { type: "manual", message: "Banner image is required" });
      return;
    }

    let sImageUrl = undefined;
    const image = data?.sImageUrl;

    if (image instanceof File) {
      sImageUrl = await upload(image, {
        sFileName: image.name,
        sPath: "banner/",
        sContentType: image.type,
      });
    } else if (typeof image === 'string' && image.trim()) {
      sImageUrl = image.trim();
    }

    const payload = { ...data, bFeature: !!data.bFeature, sImageUrl };

    // Add ID for edit mode
    if (isEdit && editData?._id) {
      payload._id = editData._id;
    }

    mutate(payload);
  };

  const hasThumbhnailError = !!errors.sImageUrl;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh]  overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {isEdit ? 'Edit Banner' : 'Add New Banner'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>

            <div className="mt-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Banner Image<span className="ml-0.5 text-red-500">*</span></label>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
            />
              <div
                className={clsx(
                "relative h-48 w-full aspect-video bg-gray-50 rounded-lg border-2 border-dashed transition-all cursor-pointer overflow-hidden",
                "flex items-center justify-center",
                hasThumbhnailError ? "border-red-600 bg-red-50 text-red-600" : "border-gray-300 text-gray-500"
              )}
                onClick={handleUploadClick}
            >
                {imagePreview ? (
                  <>
                    <div className="flex items-center justify-center h-full p-4">
                      <img
                        src={imagePreview}
                        alt="Thumbnail Preview"
                        className="max-h-full max-w-full object-contain rounded"
                    />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImage();
                    }}
                      className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors shadow-lg"
                      aria-label="Remove image"
                  >
                      <X className="w-4 h-4" />
                    </button>
                  </>
              ) : (
                <div className="flex flex-col items-center justify-center text-center">
                  <Upload className="w-8 h-8 mb-2" />
                  <span className="text-sm font-medium">Upload Banner Image</span>
                  <span className="text-xs">PNG, JPG, WEBP up to 5MB</span>
                </div>
              )}
              </div>
              <p className="text-sm font-medium text-red-500">Note: Image aspect ratio should be 32:10</p>
              {hasThumbhnailError && <p className="mt-1 text-sm text-red-600">{errors.sImageUrl.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ControlledSelect
                name="eKey"
                control={control}
                options={CMS_KEYS}
                label="Key"
                placeholder="Select key"
                rules={{ required: 'Key is required' }}
                error={errors?.eKey}
            />

              <Input
                label="Title"
                placeholder="Enter title"
                required
                error={errors?.sTitle}
                {...register('sTitle', { required: 'Title is required' })}
            />
              <Input
                label="Subtitle"
                placeholder="Enter subtitle"
                required
                error={errors?.sSubtitle}
                {...register('sSubtitle', { required: 'Subtitle is required' })}
            />

              <Input
                label="Redirect Url"
                placeholder="Enter redirect url"
                required
                error={errors?.sRedirectUrl}
                {...register('sRedirectUrl', {
                required: 'Redirect url is required',
                validate: (value) => isValidUrl(value) || 'Enter a valid URL',
              })}
            />

              <Input
                label="Order"
                type="number"
                placeholder="Enter order"
                required
                min={1}
                error={errors?.iOrder}
                {...register('iOrder', {
                required: 'Order is required',
                valueAsNumber: true,
                min: { value: 1, message: 'Order must be greater than 0' },
              })}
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

              <Checkbox
                label="Show in Feature List"
                value={true}
                {...register('bFeature')}
            />

              <div className="flex items-center justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" icon={Save} isLoading={isPending || isImgUpload} disabled={isPending || isImgUpload}>
                  {isEdit ? 'Update Banner' : 'Add Banner'}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Image Cropper Modal */}
      {showCropper && selectedFile && (
        <ImageCropper
          imageFile={selectedFile}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspectRatio={32 / 10}
          title="Crop Banner Image"
        />
      )}
    </>
  );
};

export default AddContentModal;