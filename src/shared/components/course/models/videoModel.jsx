import { useEffect, useRef, useState } from 'react';
import { X, Save, Edit, Upload, Loader } from 'lucide-react';
import Button from '../../../ui/button';
import { useForm } from 'react-hook-form';
import Input from '../../../ui/input';
import { GradeStatus, IMG_ALLOWED_TYPES, S3_PREFIX } from '../../../constants';
import ControlledSelect from '../../../ui/select/controlledSelect';
import clsx from 'clsx';
import useUpload from '../../../hooks/useUpload';
import Checkbox from '../../../ui/input/checkbox';
import useVideoMultipartUpload from '../../../hooks/useVideoMultipart';

const AddVideoModal = ({
  isOpen,
  onClose,
  onSave,
  video,
  term,
  subject,
  grade,
  isPending
}) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  // eslint-disable-next-line no-unused-vars
  const [videoFileName, setVideoFileName] = useState('');

  const { isLoading: isImgUpload, upload } = useUpload();
  const { uploadVideo, isLoading: isVideoUploading } = useVideoMultipartUpload();

  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    clearErrors,
    setError,
    control,
    formState: { errors }
  } = useForm({
    defaultValues: {
      sTitle: '',
      sDescription: '',
      // sUrl: '',
      iDuration: '',
      sThumbnailUrl: '',
      sVideoUrl: '',
      iOrder: 1,
      eStatus: 'active',
      bFeature: false,
      iLibraryId: '',
      iExternalVideoId: ''
    }
  });

  // Reset Form on open/edit
  useEffect(() => {
    if (!isOpen) return;

    if (video) {
      reset({
        sTitle: video?.sTitle ?? '',
        sDescription: video?.sDescription ?? '',
        iDuration: video?.iDuration ?? '',
        sThumbnailUrl: video?.sThumbnailUrl ?? '',
        sVideoUrl: video?.sS3Url ?? '',
        iOrder: video?.iOrder ?? 1,
        eStatus: video?.eStatus ?? 'active',
        bFeature: video?.bFeature ?? false,
        iLibraryId: video?.iLibraryId ?? '',
        iExternalVideoId: video?.iExternalVideoId ?? '',
        // sUrl: video?.sUrl ?? ''
      });

      setImagePreview(video?.sThumbnailUrl ? S3_PREFIX + video?.sThumbnailUrl : null);
      setVideoPreview(video?.sS3Url ? S3_PREFIX + video?.sS3Url : null);
    } else {
      reset();
      setImagePreview(null);
      setVideoPreview(null);
    }
  }, [isOpen, video, reset]);

  // Thumbnail Upload
  const handleFileChange = (event) => {
    const file = event?.target?.files?.[0];
    if (!file) return;

    if (!IMG_ALLOWED_TYPES?.includes(file.type)) {
      setError('sThumbnailUrl', { message: 'Invalid image type' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('sThumbnailUrl', { message: 'Image too large (max 5MB)' });
      return;
    }

    clearErrors('sThumbnailUrl');
    setValue('sThumbnailUrl', file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  };

  // Video Upload
  const handleVideoFileChange = (event) => {
    const file = event?.target?.files?.[0];
    if (!file) return;

    if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
      setError('sVideoUrl', { message: 'Invalid video type (MP4, MOV, WEBM only)' });
      return;
    }

    clearErrors('sVideoUrl');
    setValue('sVideoUrl', file);
    setVideoFileName(file.name);
    const url = URL.createObjectURL(file);
    setVideoPreview(url); //  local preview
     //  Auto-calculate duration safely on client
  if (typeof window !== 'undefined') {
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = url;

    tempVideo.onloadedmetadata = () => {
      window.URL.revokeObjectURL(tempVideo.src);

      const durationInSeconds = tempVideo.duration;
      const hours = Math.floor(durationInSeconds / 3600);
      const minutes = Math.floor((durationInSeconds % 3600) / 60);
      const seconds = Math.floor(durationInSeconds % 60);

      const formatted = [
        hours.toString().padStart(2, '0'),
        minutes.toString().padStart(2, '0'),
        seconds.toString().padStart(2, '0'),
      ].join(':');

      //  Auto-set duration field in form
      setValue('iDuration', formatted);
    };

    tempVideo.onerror = () => {
      console.warn('Could not load video metadata');
    };
  }
  };

  const handleUploadClick = () => fileInputRef.current?.click();
  const handleVideoUploadClick = () => videoInputRef.current?.click();

  // Submit
  const onSubmit = async (data) => {
    try {
      let thumbnailUrl = data.sThumbnailUrl;
      let videoUrl = data.sVideoUrl;

      // Upload thumbnail
      if (data.sThumbnailUrl instanceof File) {
        thumbnailUrl = await upload(data.sThumbnailUrl, {
          sFileName: data.sThumbnailUrl.name,
          sPath: 'course/',
          sContentType: data.sThumbnailUrl.type
        });
      }

      // Upload video (multipart)
      if (data.sVideoUrl instanceof File) {
        const uploadedKey = await uploadVideo(data.sVideoUrl, data.sVideoUrl.size, {
          sFileName: data.sVideoUrl.name,
          sContentType: data.sVideoUrl.type
        });
        videoUrl = uploadedKey;
      }
   delete data.sVideoUrl;
      onSave({
        ...data,
        sThumbnailUrl: thumbnailUrl,
        sS3Url: videoUrl, //  consistent field naming
        iTermId: term?._id,
        iGradeId: grade?._id,
        iSubjectId: subject?._id,
        bFeature: !!data.bFeature
      });
    } catch (error) {
      console.error('Upload failed:', error);
      setError('sVideoUrl', { message: 'Upload failed. Try again.' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
      {(isPending || isImgUpload || isVideoUploading) && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-lg z-50">
          <Loader />
        </div>
      )}

      <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {video ? 'Edit Video' : 'Add New Video'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Grade (read-only) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Grade"
              disabled
              value={grade?.sName ?? ''}
          />

            {/* Subject (read-only) */}
            <Input
              label="Subject"
              disabled
              value={subject?.sName ?? ''}
          />
            <Input
              label="Term"
              disabled
              value={term?.sName ?? ''}
          />
          </div>
          {/* Title */}
          <Input
            label="Video Title"
            placeholder="Enter video title"
            required
            error={errors?.sTitle}
            {...register('sTitle', { required: 'Video title is required' })}
          />
          {/* Order */}
          <Input
            label="Order/Sequence"
            type="number"
            min={1}
            required
            error={errors?.iOrder}
            {...register('iOrder', {
              required: 'Order is required',
              valueAsNumber: true,
              min: { value: 1, message: 'Order must be at least 1' }
            })}
          />

          {/* Duration */}
          <Input
            label="Duration (hh:mm:ss)"
            type="text"
            required
            disabled
            placeholder="Enter duration (hh:mm:ss)"
            error={errors?.iDuration}
            value={video?.iDuration ?? ''}
          />


          {/* Description */}
          <Input
            label="Description"
            as="textarea"
            rows={3}
            placeholder="Enter video description"
            required
            error={errors?.sDescription}
            {...register('sDescription', { required: 'Description is required' })}
          />



          {/* Video URL */}
          <Input
            label="Video URL"
            type="url"
            placeholder="https://example.com/video.mp4"
            required
            icon={Upload}
            disabled
            value={video?.sS3Url ? S3_PREFIX + video?.sS3Url : ''}
            error={errors?.sUrl}

          />
          <Input
            label="Library ID"
            type="text"
            disabled
            placeholder="Enter library ID"
            error={errors?.iLibraryId}
            {...register('iLibraryId')}
          />

          {/* External Video ID */}
          <Input
            label="External Video ID"
            type="text"
            disabled
            placeholder="Enter external video ID"
            error={errors?.iExternalVideoId}
            {...register('iExternalVideoId')}
          />

          {/* Thumbnail upload */}
          <div>
            <label className="block text-sm font-medium mb-1">Thumbnail</label>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/png,image/jpeg,image/webp" onChange={handleFileChange} />
            <div onClick={handleUploadClick} className={clsx(
              "relative h-48 w-full bg-gray-50 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer",
              errors.sThumbnailUrl ? "border-red-600 bg-red-50 text-red-600" : "border-gray-300 text-gray-500"
            )}>
              {imagePreview ? (
                <>
                  <img src={imagePreview} className="object-contain max-h-full max-w-full" />
                  <button type="button" onClick={(e) => { e.stopPropagation(); setImagePreview(null); setValue('sThumbnailUrl', ''); }} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1">
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center">
                  <Upload className="w-8 h-8 mb-2" />
                  <p>Upload Thumbnail</p>
                </div>
              )}
            </div>
            {errors.sThumbnailUrl && <p className="text-red-600 text-sm mt-1">{errors.sThumbnailUrl.message}</p>}
          </div>

          {/* Video upload */}
          <div>
            <label className="block text-sm font-medium mb-1">Video File</label>
            <input type="file" ref={videoInputRef} className="hidden" accept="video/mp4,video/webm,video/quicktime" onChange={handleVideoFileChange} />
            <div onClick={!videoPreview ? handleVideoUploadClick : undefined} className={clsx(
              "relative w-full bg-gray-50 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer",
              errors.sVideoUrl ? "border-red-600 bg-red-50 text-red-600" : "border-gray-300 text-gray-500"
            )}>
              {videoPreview ? (
                <div className="relative w-full">
                  <video src={videoPreview} controls className="w-full rounded-md max-h-64 object-contain" />
                  <button type="button" onClick={(e) => { e.stopPropagation(); setVideoPreview(null); setValue('sVideoUrl', ''); }} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <Upload className="w-8 h-8 mb-2" />
                  <p>Upload Video File</p>
                  <span className="text-xs">MP4, MOV, WEBM</span>
                </div>
              )}
            </div>
            {errors.sVideoUrl && <p className="text-red-600 text-sm mt-1">{errors.sVideoUrl.message}</p>}
          </div>

          {
            video?.eStatus !== 'inprogress' ? (
              <ControlledSelect
                name="eStatus"
                control={control}
                label="Status"
                options={GradeStatus?.filter((s) => s?.value !== 'inprogress')}
                rules={{ required: 'Status required' }}
                error={errors.eStatus}
              />
            ) :
            (
              <Input
                label="Status"
                type="text"
                disabled
                value="In Progress"
              />
            )
          }

          <Checkbox label="Show in Feature List" {...register('bFeature')} />

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" icon={video ? Edit : Save} disabled={isImgUpload || isVideoUploading}>
              {video ? 'Update Video' : 'Add Video'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVideoModal;
