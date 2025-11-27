import { useEffect, useRef, useState } from 'react'
import { X, Save, Plus, Trash2, Upload, Loader } from 'lucide-react'
import Button from '../../../ui/button'
import Input from '../../../ui/input'
import { useForm, useFieldArray } from 'react-hook-form'
import { GradeStatus } from '../../../constants'
import ControlledSelect from '../../../ui/select/controlledSelect'
import useUpload from '../../../hooks/useUpload'
import useVideoMultipartUpload from '../../../hooks/useVideoMultipart'

const MultipleVideoModal = ({ isOpenMultiple, onClose, onSave, term, subject, grade, isLoading }) => {
  const fileInputRefs = useRef({})
  const { upload, isLoading: isUploading } = useUpload()
  const [videoSize, setVideoSize] = useState(0)
  const { uploadVideo, isLoading: isUploadingVideo } = useVideoMultipartUpload()
  const {
    register,
    control,
    reset,
    setError,
    clearErrors,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      videos: [
        {
          sTitle: '',
          sDescription: '',
          iDuration: '',
          sThumbnailUrl: '',
          // sUrl: '',
          iOrder: 1,
          eStatus: 'active',
          iLibraryId: '',
          iExternalVideoId: '',
          sVideoFile: '',
        },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'videos',
  })
  // Reset when modal opens
  useEffect(() => {
    if (isOpenMultiple) {
      reset({
        videos: [
          {
            sTitle: '',
            sDescription: '',
            iDuration: '',
            sThumbnailUrl: '',
            // sUrl: '',
            iOrder: 1,
            eStatus: 'active',
            iLibraryId: '',
            iExternalVideoId: '',
            sVideoFile: '',
          },
        ],
      })
    }
  }, [isOpenMultiple, reset])

  const onSubmit = async (data) => {
    let hasError = false;
    data.videos.forEach((video, index) => {
      if (!video.sThumbnailUrl) {
        setError(`videos.${index}.sThumbnailUrl`, {
          type: 'manual',
          message: 'Thumbnail is required',
        });
        hasError = true;
      }
      if (!video.sVideoFile) {
        setError(`videos.${index}.sVideoFile`, {
          type: 'manual',
          message: 'Video file is required',
        });
        hasError = true;
      }
    });

    if (hasError) return;
    const preparedVideos = await Promise.all(
      data.videos.map(async (video) => {
        let sThumbnailUrl = ''
        let sS3Url = ''
        // if user uploaded a file, upload it
        if (video?.sThumbnailUrl && video?.sThumbnailUrl instanceof File) {
          sThumbnailUrl = await upload(video.sThumbnailUrl, {
            sFileName: video.sThumbnailUrl.name,
            sPath: 'course/videos/',
            sContentType: video.sThumbnailUrl.type,
          })
        } else if (typeof video?.sThumbnailUrl === 'string') {
          // in case you want to allow already existing URLs
          sThumbnailUrl = video.sThumbnailUrl
        }
        if (video?.sVideoFile instanceof File) {
          sS3Url = await uploadVideo(video.sVideoFile, videoSize, {
            sFileName: video.sVideoFile.name,
            sContentType: video.sVideoFile.type,
          });
        } else if (typeof video?.sVideoFile === 'string') {
          sS3Url = video.sVideoFile;
        }

        delete video.preview;
        delete video.videoPreview;
        delete video.sVideoFile;// remove preview before sending to parent
        return {
          ...video,
          sThumbnailUrl,
          sS3Url,
          sUrl: sS3Url,
          iTermId: term?.id,
          iGradeId: grade?.id,
          iSubjectId: subject?.id,
        }
      })
    )
    onSave(preparedVideos)
  }



  if (!isOpenMultiple) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
      {(isLoading || isUploading || isUploadingVideo) && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-lg z-50">
          <Loader />
        </div>
      )}
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b sticky -top-6 bg-white z-10">
          <h2 className="text-xl font-semibold text-gray-900">Add Multiple Videos</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6">
          {/* Grade/Subject/Term info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <Input
              label="Grade"
              disabled
              value={grade?.sName}
            />
            <Input
              label="Subject"
              disabled
              value={subject?.sName}
            />
            <Input
              label="Term"
              disabled
              value={term?.sName}
            />
          </div>
          {/* Videos Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Videos ({fields.length})</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                icon={Plus}
                onClick={() =>
                  append({
                    sTitle: '',
                    sDescription: '',
                    iDuration: 0,
                    sThumbnailUrl: '',
                    sUrl: '',
                    iOrder: '',
                    eStatus: 'active',
                    iLibraryId: '',
                    iExternalVideoId: '',
                  })
                }>
                Add Video
              </Button>
            </div>

            {fields.map((field, index) => (
              <div
                key={field.id}
                className="border border-gray-200 rounded-lg p-6 bg-gray-50 mb-6">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="font-medium text-gray-900">Video #{index + 1}</h4>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      icon={Trash2}
                      onClick={() => remove(index)}>
                      Remove
                    </Button>
                  )}
                </div>

                {/* Grid Layout for Input Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {/* Video Title - Full Width */}
                  <div className="md:col-span-2">
                    <Input
                      label="Video Title"
                      required
                      error={errors.videos?.[index]?.sTitle}
                      {...register(`videos.${index}.sTitle`, {
                        required: 'Video title is required',
                      })}
                    />
                  </div>

                  {/* Duration and Order in same row */}
                  {/* <div>
                    <Input
                      label="Duration (hh:mm:ss)"
                      type="text"
                      required
                      placeholder="Enter duration (hh:mm:ss)"
                      error={errors.videos?.[index]?.iDuration}
                      {...register(`videos.${index}.iDuration`, {
                        required: 'Duration is required',
                        pattern: {
                          //  Valid hh:mm:ss where total is > 00:00:00
                          value: /^(?!00:00:00$)(?:[0-9]|[0-9][0-9]):[0-5][0-9]:[0-5][0-9]$/,
                          message: 'Invalid format. Use hh:mm:ss (e.g., 01:23:45)',
                        },
                      })}
                    />
                  </div> */}


                  <div className="md:col-span-2">
                    <Input
                      label="Order/Sequence"
                      type="number"
                      min={1}
                      placeholder="Enter order"
                      required
                      error={errors.videos?.[index]?.iOrder}
                      {...register(`videos.${index}.iOrder`, {
                        required: 'Order is required',
                        valueAsNumber: true,
                        min: { value: 1, message: 'Order must be at least 1' },
                      })}
                    />
                  </div>

                  {/* Library ID and External Video ID in same row */}
                  {/* <div>
                    <Input
                      label="Library ID"
                      type="text"
                      placeholder="Enter library ID"
                      error={errors.videos?.[index]?.iLibraryId}
                      {...register(`videos.${index}.iLibraryId`)}
                    />
                  </div> */}
                  {/* <div>
                    <Input
                      label="External Video ID"
                      type="text"
                      placeholder="Enter external video ID"
                      error={errors.videos?.[index]?.iExternalVideoId}
                      {...register(`videos.${index}.iExternalVideoId`)}
                    />
                  </div> */}

                  {/* Video URL - Full Width */}
                  {/* <div className="md:col-span-2">
                    <Input
                      label="Video URL"
                      type="url"
                      placeholder="https://example.com/video.mp4"
                      required
                      icon={Upload}
                      error={errors.videos?.[index]?.sUrl}
                      {...register(`videos.${index}.sUrl`, {
                        required: 'Video URL is required',
                        validate: (value) => isValidUrl(value) || 'Enter a valid URL',
                      })}
                    />
                  </div> */}
                </div>

                {/* Description - Full Width */}
                <div className="mb-6">
                  <Input
                    label="Description"
                    as="textarea"
                    placeholder="Enter description"
                    rows={3}
                    required
                    error={errors.videos?.[index]?.sDescription}
                    {...register(`videos.${index}.sDescription`, {
                      required: 'Description is required',
                    })}
                  />
                </div>
                {/* Thumbnail Upload and Status in Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
                  {/* Thumbnail Upload */}
                  <div>
                    <Input
                      label="Video Thumbnail"
                      type="file"
                      required
                      ref={(el) => (fileInputRefs.current[index] = el)} // keep ref for each video
                      className="hidden"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (!file) return;

                        if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
                          return setError(`videos.${index}.sThumbnailUrl`, {
                            type: 'manual',
                            message: 'Please select a valid image (JPEG, PNG, WEBP)',
                          });
                        }

                        if (file.size > 5 * 1024 * 1024) {
                          return setError(`videos.${index}.sThumbnailUrl`, {
                            type: 'manual',
                            message: 'File size must be under 5MB',
                          });
                        }

                        clearErrors(`videos.${index}.sThumbnailUrl`);
                        setValue(`videos.${index}.sThumbnailUrl`, file);

                        // Preview
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          setValue(`videos.${index}.preview`, ev.target.result, { shouldValidate: false });
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                    <div
                      className="relative h-40 w-full bg-gray-50 rounded-lg border-2 border-dashed cursor-pointer flex items-center justify-center"
                      onClick={() => fileInputRefs.current[index]?.click()}
                    >
                      {/** 👇 get preview from form state */}
                      {watch(`videos.${index}.preview`) ? (
                        <>
                          <img
                            src={watch(`videos.${index}.preview`)}
                            alt="Thumbnail Preview"
                            className="max-h-full max-w-full object-contain rounded m-1"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setValue(`videos.${index}.sThumbnailUrl`, '');
                              setValue(`videos.${index}.preview`, null);
                              if (fileInputRefs.current[index]) {
                                fileInputRefs.current[index].value = ''; // reset input
                              }
                            }}
                            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center">
                          <Upload className="w-8 h-8 mb-2" />
                          <span className="text-sm font-medium">Upload Thumbnail</span>
                          <span className="text-xs">PNG, JPG, WEBP up to 5MB</span>
                        </div>
                      )}
                    </div>
                    {errors.videos?.[index]?.sThumbnailUrl && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.videos[index].sThumbnailUrl.message}
                      </p>
                    )}
                  </div>
                  {/* Video Upload */}
                  <div>
                    <Input
                      label="Upload Video File"
                      type="file"
                      ref={(el) => (fileInputRefs.current[`video-${index}`] = el)}
                      className="hidden"
                      accept="video/mp4,video/webm,video/ogg"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (!file) return;

                        if (!['video/mp4', 'video/webm', 'video/ogg'].includes(file.type)) {
                          return setError(`videos.${index}.sVideoFile`, {
                            type: 'manual',
                            message: 'Please select a valid video file (MP4, WEBM, OGG)',
                          });
                        }

                        // if (file.size > 100 * 1024 * 1024) {
                        //   // limit 100MB
                        //   return setError(`videos.${index}.sVideoFile`, {
                        //     type: 'manual',
                        //     message: 'File size must be under 100MB',
                        //   });
                        // }
                        setVideoSize(file.size / 1024 / 1024) // in MB
                        clearErrors(`videos.${index}.sVideoFile`);
                        setValue(`videos.${index}.sVideoFile`, file);

                        // Preview (optional small preview thumbnail)
                        const url = URL.createObjectURL(file);
                        setValue(`videos.${index}.videoPreview`, url, { shouldValidate: false });
                         //  Automatically calculate video duration
                        const videoEl = document.createElement('video');
                        videoEl.preload = 'metadata';
                        videoEl.src = url;

                        videoEl.onloadedmetadata = () => {
                          window.URL.revokeObjectURL(videoEl.src);

                          const durationInSeconds = videoEl.duration;
                          const hours = Math.floor(durationInSeconds / 3600);
                          const minutes = Math.floor((durationInSeconds % 3600) / 60);
                          const seconds = Math.floor(durationInSeconds % 60);

                          const formattedDuration = [
                            hours.toString().padStart(2, '0'),
                            minutes.toString().padStart(2, '0'),
                            seconds.toString().padStart(2, '0'),
                          ].join(':');

                          setValue(`videos.${index}.iDuration`, formattedDuration);
                        }

                      }}
                    />
                    <div
                      className="relative h-40 w-full bg-gray-50 rounded-lg border-2 border-dashed cursor-pointer flex items-center justify-center mt-4"
                      onClick={() => fileInputRefs.current[`video-${index}`]?.click()}
                    >
                      {watch(`videos.${index}.videoPreview`) ? (
                        <>
                          <video
                            src={watch(`videos.${index}.videoPreview`)}
                            controls
                            className="max-h-full w-full rounded"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setValue(`videos.${index}.sVideoFile`, '');
                              setValue(`videos.${index}.videoPreview`, null);
                              if (fileInputRefs.current[`video-${index}`]) {
                                fileInputRefs.current[`video-${index}`].value = '';
                              }
                            }}
                            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center">
                          <Upload className="w-8 h-8 mb-2" />
                          <span className="text-sm font-medium">Upload Video File</span>
                          <span className="text-xs">MP4, WEBM, OGG </span>
                        </div>
                      )}
                    </div>
                    {errors.videos?.[index]?.sVideoFile && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.videos[index].sVideoFile.message}
                      </p>
                    )}
                  </div>


                  {/* Status */}
                  <div>
                    <ControlledSelect
                      name={`videos.${index}.eStatus`}
                      control={control}
                      options={GradeStatus?.filter((grad) => grad?.value !== 'inprogress')}
                      label="Status"
                      placeholder="Select status"
                      rules={{ required: 'Status is required' }}
                      error={errors.videos?.[index]?.eStatus}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              icon={Save}>
              Save {fields.length} Video{fields.length !== 1 ? 's' : ''}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MultipleVideoModal
