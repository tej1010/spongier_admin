import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { showToaster } from '../../../../utils'
import ConfirmDeleteModal from '../../../../ui/deleteModal'
import { addBulkVideo, deleteVideo, editVideo, getVideos } from '../../../../../api/course/video'
import AddVideoModal from '../../models/videoModel'
import MultipleVideoModal from '../../models/mutipleVideoModal'
import { useInfiniteScroll } from '../../../../utils/useScroller'
import Loader from '../../../../ui/loader'
import NoDataFoundCourse from '../../nodata'
import CommonCard from '../../cards'

export default function CourseVideo() {
  const { gradId, subjectId, termId } = useParams()
  const queryClient = useQueryClient()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deleteData, setDeleteData] = useState({ type: '', id: '' })
  const { modal, setModal, mainRef, setNameBreadcrumbs, payload } = useOutletContext()
  const [videosList, setVideoList] = useState([])
  const navigate = useNavigate()
  const [subjectData, setSubjectData] = useState(null);
  const [gradData, setGradData] = useState(null);
  const [termsData, setTermsData] = useState(null);


  const {
    data: videosListData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  } = useInfiniteQuery({
    queryKey: ['getVideos', termId, payload.status, payload.search],
    queryFn: ({ pageParam = 0 }) =>
      getVideos({
        gradeId: gradId,
        subjectId: subjectId,
        termId: termId,
        start: pageParam,
        search: payload.search,
        status: payload.status
      }),
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.flatMap((p) => p?.data?.data?.results || []).length
      const total = lastPage?.data?.data?.total || 0
      return loaded < total ? loaded : undefined
    },
    enabled: !!termId && !!gradId && !!subjectId,
  })
  useEffect(() => {
    if (videosListData?.pages) {
      const merged = videosListData.pages.flatMap(
        (page) => page?.data?.data?.results || []
      )
      if (videosListData.pages[0]?.data?.data) {
        setGradData(videosListData.pages[0]?.data?.data?.gradeDetails);
        setSubjectData(videosListData.pages[0]?.data?.data?.subjectDetails);
        setTermsData(videosListData.pages[0]?.data?.data?.termDetails);
      }
      setVideoList(merged) // ✅ flatten pages into local list
    }
  }, [videosListData])

useEffect(() => {
  setNameBreadcrumbs((prev) =>
    prev.map((item) => {
      if (item.key === "videos" && termsData) {
        return { ...item, label: termsData?.sName };
      }
      if (item.key === "terms" && subjectData) {
        return { ...item, label: subjectData?.sName };
      }
      if (item.key === "subjects" && gradData) {
        return { ...item, label: gradData?.sName };
      }
      return item;
    })
  );
}, [termsData, subjectData, gradData]);

  useInfiniteScroll(mainRef, {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })

  const { mutate: editVideoFunc, isPending: editPending } = useMutation({
    mutationFn: (data) => editVideo(modal?.video?._id, data),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      showToaster({ msg: res?.data?.message || 'Video updated successfully', eType: 's' })
      queryClient.invalidateQueries(['getVideos'])
    }
  })

  const { mutate: deleteVideoFunc, isPending: deletePending } = useMutation({
    mutationFn: (id) => deleteVideo(id),
    onSuccess: (res) => {
      setIsDeleteOpen(false)
      setDeleteData({ type: '', id: '' })
      showToaster({ msg: res?.data?.message || 'Video deleted successfully', eType: 's' })
      queryClient.invalidateQueries(['getVideos'])
    }
  })

  const { mutate: addBulkVideoFunc, isPending: addPending } = useMutation({
    mutationFn: (data) => addBulkVideo(data),
    onSuccess: (res) => {
      showToaster({ msg: res?.data?.message || 'Video(s) added successfully', eType: 's' })
      queryClient.invalidateQueries(['getVideos'])
      setModal({ isOpen: false })
    }
  })

  const handleAction = (action, payload) => {
    switch (action) {
      case 'deleteSubject': setDeleteData({ type: 'grade', id: payload }); setIsDeleteOpen(true); break
      case 'confirmDeleteSubject':
        if (deleteData.type === 'grade') deleteVideoFunc(deleteData.id)
        break
      case 'addVideo': addBulkVideoFunc(payload); break
      case 'editVideo': editVideoFunc(payload); break
    }
  }
  return (
    <div className="p-6">
      {(isFetching && !videosList?.length) && <Loader />}
      {videosList?.length !== 0 ?
        <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videosList?.map((video) => (
            <div className="cursor-pointer max-w-[400px] w-full mx-auto" key={video?._id} onClick={() => navigate(`/courses/${gradId}/subjects/${subjectId}/terms/${termId}/videos/${video?._id}/resources`)}>
              <CommonCard
                data={video}
                video
                onEdit={(e) => {
                e.stopPropagation()
                setModal({ isOpenSingle: true, video: video })
              }}
                onDelete={(e) => {
                e.stopPropagation()
                handleAction('deleteSubject', video?._id)
              }}
                onView={(e) => {
                e.stopPropagation()
                navigate(`/courses/${gradId}/subjects/${subjectId}/terms/${termId}/videos/${video?._id}/resources`)
              }}
            />
            </div>
        ))}
        </div>
      : (
        <div className="w-full d-flex justify-center">
          {!isFetching && <NoDataFoundCourse message="No Videos found" />}
        </div>
      )}
      <AddVideoModal
        isOpen={modal?.isOpenSingle}
        onClose={() => setModal({ isOpenSingle: false, video: undefined, preSelectedTerm: undefined })}
        onSave={(data) =>
          modal?.video
            ? handleAction('editVideo', data)
            : handleAction('addVideo', data)
        }
        video={modal?.video}
        subject={subjectData}
        grade={gradData}
        term={termsData}
        isPending={editPending}
      />
      <MultipleVideoModal
        isOpenMultiple={modal?.isOpen}
        onClose={() => setModal({ isOpenMultiple: false, video: undefined, subject: undefined, grade: undefined, term: undefined })}
        onSave={(data) =>
          modal?.video
            ? handleAction('editVideo', data)
            : handleAction('addVideo', data)
        }
        video={modal?.video}
        subject={subjectData}
        grade={gradData}
        term={termsData}
        isLoading={addPending}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onCancel={() => {
          setIsDeleteOpen(false)
          setDeleteData({ type: '', id: '' })
        }}
        deletePending={deletePending}
        onConfirm={() => handleAction('confirmDeleteSubject')}
        message={`Are you sure you want to delete this ${deleteData.type}?`}
      />
    </div>
  )
}
