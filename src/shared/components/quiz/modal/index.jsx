import { useEffect, useMemo } from 'react';
import { X, Save } from 'lucide-react';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { showToaster } from '../../../utils';
import { addQuiz, editQuiz, getGradesData, getSubjectsData, getTermsData, getVideosData } from '../../../../api/quiz';
import { CommonStatus, DFLT_QUIZ_VALUES } from '../../../constants';
import ControlledSelect from '../../../ui/select/controlledSelect';
import { useInfiniteQueryHook } from '../../../hooks/useInfiniteQuery';

const AddQuizModal = ({ onClose, onSuccess, isEdit = false, editData = null }) => {

  const defaultValues = isEdit && editData ? {
    sTitle: editData?.sTitle || '',
    sDescription: editData?.sDescription || '',
    iGradeId: editData?.iGradeId || '',
    iSubjectId: editData?.iSubjectId || '',
    iTermId: editData?.iTermId || '',
    iVideoId: editData?.iVideoId || '',
    nTotalMarks: editData?.nTotalMarks || '',
    nTimeLimitInMinutes: editData?.nTimeLimitInMinutes || '',
    eStatus: editData?.eStatus || 'active',
  } : DFLT_QUIZ_VALUES;

  const { control, register, handleSubmit, watch, setValue, formState: { errors } } = useForm({ defaultValues })
  const queryClient = useQueryClient();

  // Watch form values for dependent dropdowns
  const selectedGrade = watch('iGradeId');
  const selectedSubject = watch('iSubjectId');
  const selectedTerm = watch('iTermId');

  // Extract IDs from selected objects (since isStoreCompleteObject is true)
  const gradeId = useMemo(() => {
    if (!selectedGrade) return '';
    return typeof selectedGrade === 'object' ? selectedGrade?._id : selectedGrade;
  }, [selectedGrade]);

  const subjectId = useMemo(() => {
    if (!selectedSubject) return '';
    return typeof selectedSubject === 'object' ? selectedSubject?._id : selectedSubject;
  }, [selectedSubject]);

  const termId = useMemo(() => {
    if (!selectedTerm) return '';
    return typeof selectedTerm === 'object' ? selectedTerm?._id : selectedTerm;
  }, [selectedTerm]);

  const { mutate, isPending } = useMutation({
    mutationKey: [isEdit ? "editQuiz" : "addQuiz"],
    mutationFn: isEdit ? editQuiz : addQuiz,
    onSuccess: ({ data }) => {
      queryClient.invalidateQueries({ queryKey: ["getQuizList"] });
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

  // Grade list (no dependencies)
  const gradeBasePayload = useMemo(() => ({
    start: 0,
    search: '',
    status: 'active'
  }), []);

  const {
    data: gradeList,
    onScrollBottom: handleGradeScrollToBottom,
    onSearch: handleGradeSearch,
    isFetchingNextPage: isGradeFetchingNextPage,
    isFetching: isGradeFetching
  } = useInfiniteQueryHook({
    queryKey: ['getGradeData', gradeBasePayload],
    queryFn: getGradesData,
    basePayload: gradeBasePayload,
    limit: 20,
    getList: (page) => page?.data?.data?.results || [],
    getTotal: (page) => page?.data?.data?.total || 0,
    searchEnabled: true,
    enabled: true
  })

  // Dynamic basePayload for subjects (depends on grade)
  const subjectBasePayload = useMemo(() => ({
    start: 0,
    search: '',
    status: 'active',
    gradeId: gradeId || ''
  }), [gradeId]);

  const {
    data: subjectList,
    onScrollBottom: handleSubjectScrollToBottom,
    onSearch: handleSubjectSearch,
    isFetchingNextPage: isSubjectFetchingNextPage,
    isFetching: isSubjectFetching
  } = useInfiniteQueryHook({
    queryKey: ['getSubjectData', subjectBasePayload],
    queryFn: getSubjectsData,
    basePayload: subjectBasePayload,
    limit: 20,
    getList: (page) => page?.data?.data?.results || [],
    getTotal: (page) => page?.data?.data?.total || 0,
    searchEnabled: true,
    enabled: !!gradeId
  })

  // Dynamic basePayload for terms (depends on grade and subject)
  const termBasePayload = useMemo(() => ({
    start: 0,
    search: '',
    status: 'active',
    gradeId: gradeId || '',
    subjectId: subjectId || ''
  }), [gradeId, subjectId]);

  const {
    data: termList,
    onScrollBottom: handleTermScrollToBottom,
    onSearch: handleTermSearch,
    isFetchingNextPage: isTermFetchingNextPage,
    isFetching: isTermFetching
  } = useInfiniteQueryHook({
    queryKey: ['getTermData', termBasePayload],
    queryFn: getTermsData,
    basePayload: termBasePayload,
    limit: 20,
    getList: (page) => page?.data?.data?.results || [],
    getTotal: (page) => page?.data?.data?.total || 0,
    searchEnabled: true,
    enabled: !!gradeId && !!subjectId
  })

  // Dynamic basePayload for videos (depends on grade, subject, and term)
  const videosBasePayload = useMemo(() => ({
    start: 0,
    search: '',
    status: 'active',
    gradeId: gradeId || '',
    subjectId: subjectId || '',
    termId: termId || ''
  }), [gradeId, subjectId, termId]);

  const {
    data: videosList,
    onScrollBottom: handleVideosScrollToBottom,
    onSearch: handleVideosSearch,
    isFetchingNextPage: isVideosFetchingNextPage,
    isFetching: isVideosFetching
  } = useInfiniteQueryHook({
    queryKey: ['getVideosData', videosBasePayload],
    queryFn: getVideosData,
    basePayload: videosBasePayload,
    limit: 20,
    getList: (page) => page?.data?.data?.results || [],
    getTotal: (page) => page?.data?.data?.total || 0,
    searchEnabled: true,
    enabled: !!gradeId && !!subjectId && !!termId
  })

  // Reset dependent dropdowns when parent selection changes
  useEffect(() => {
    if (!gradeId) {
      setValue('iSubjectId', '');
      setValue('iTermId', '');
      setValue('iVideoId', '');
    }
  }, [gradeId, setValue]);

  useEffect(() => {
    if (!subjectId) {
      setValue('iTermId', '');
      setValue('iVideoId', '');
    }
  }, [subjectId, setValue]);

  useEffect(() => {
    if (!termId) {
      setValue('iVideoId', '');
    }
  }, [termId, setValue]);

  const onSubmit = async (data) => {
    const payload = {
      sTitle: data?.sTitle,
      sDescription: data?.sDescription,
      iVideoId: data?.iVideoId?._id,
      iGradeId: data?.iVideoId?.iGradeId?._id || data?.iGradeId?._id,
      iSubjectId: data?.iVideoId?.iSubjectId || data?.iSubjectId?._id,
      iTermId: data?.iVideoId?.iTermId || data?.iTermId?._id,
      nTotalMarks: Number(data?.nTotalMarks),
      nTimeLimitInMinutes: Number(data?.nTimeLimitInMinutes),
      eStatus: data?.eStatus,
      _id: isEdit ? editData?._id : undefined,
    }
    mutate(payload);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
        <div className="bg-white rounded-lg p-6 w-full max-w-xl mx-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {isEdit ? 'Edit Quiz' : 'Add New Quiz'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <Input
              label="Title"
              placeholder="Enter title"
              required
              error={errors?.sTitle}
              {...register('sTitle', { required: 'Title is required' })}
            />

            <Input
              label="Description"
              as="textarea"
              rows={3}
              placeholder="Enter description"
              required
              error={errors?.sDescription}
              {...register('sDescription', { required: 'Description is required' })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ControlledSelect
                name="iGradeId"
                control={control}
                options={gradeList}
                label="Grade"
                placeholder="Select Grade"
                rules={{ required: 'Grade is required' }}
                error={errors?.iGradeId}
                getOptionLabel={(option) => option?.sName}
                getOptionValue={(option) => option?._id}
                onInputChange={handleGradeSearch}
                onMenuScrollToBottom={handleGradeScrollToBottom}
                isLoading={isGradeFetchingNextPage || isGradeFetching}
                isStoreCompleteObject={true}
              />
              <ControlledSelect
                name="iSubjectId"
                control={control}
                options={subjectList}
                label="Subject"
                placeholder="Select Subject"
                rules={{ required: 'Subject is required' }}
                error={errors?.iSubjectId}
                getOptionLabel={(option) => option?.sName}
                getOptionValue={(option) => option?._id}
                onInputChange={handleSubjectSearch}
                onMenuScrollToBottom={handleSubjectScrollToBottom}
                isLoading={isSubjectFetchingNextPage || isSubjectFetching}
                isStoreCompleteObject={true}
              />
              <ControlledSelect
                name="iTermId"
                control={control}
                options={termList}
                label="Term"
                placeholder="Select Term"
                rules={{ required: 'Term is required' }}
                error={errors?.iTermId}
                getOptionLabel={(option) => option?.sName}
                getOptionValue={(option) => option?._id}
                onInputChange={handleTermSearch}
                onMenuScrollToBottom={handleTermScrollToBottom}
                isLoading={isTermFetchingNextPage || isTermFetching}
                isStoreCompleteObject={true}
              />
              <ControlledSelect
                name="iVideoId"
                control={control}
                options={videosList}
                label="Video"
                placeholder="Select video"
                rules={{ required: 'Video is required' }}
                error={errors?.iVideoId}
                getOptionLabel={(option) => option?.sTitle}
                getOptionValue={(option) => option?._id}
                onInputChange={handleVideosSearch}
                onMenuScrollToBottom={handleVideosScrollToBottom}
                isLoading={isVideosFetchingNextPage || isVideosFetching}
                isStoreCompleteObject={true}
              />
              <Input
                label="Total Marks"
                type="number"
                min={1}
                placeholder="Enter total marks"
                required
                error={errors?.nTotalMarks}
                {...register('nTotalMarks', { required: 'Total marks is required' })}
              />
              <Input
                label="Time Limit in Minutes"
                type="number"
                min={1}
                placeholder="Enter time limit in minutes"
                required
                error={errors?.nTimeLimitInMinutes}
                {...register('nTimeLimitInMinutes', { required: 'Time limit in minutes is required' })}
              />
            </div>
            <ControlledSelect
              name="eStatus"
              control={control}
              options={CommonStatus}
              label="Status"
              placeholder="Select status"
              rules={{ required: 'Status is required' }}
              error={errors?.eStatus}
              />

            <div className="flex items-center justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" icon={Save} isLoading={isPending} disabled={isPending}>
                {isEdit ? 'Update Quiz' : 'Add Quiz'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AddQuizModal;