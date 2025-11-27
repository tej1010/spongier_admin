import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useOutletContext, useParams, } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { showToaster } from '../../../../utils'
import ConfirmDeleteModal from '../../../../ui/deleteModal'
import { addResource, deleteResource, editResource, getResources } from '../../../../../api/course/resource'
import AddResourceModal from '../../models/resourceModel'
import { useInfiniteScroll } from '../../../../utils/useScroller'
import Loader from '../../../../ui/loader'
import NoDataFoundCourse from '../../nodata'
import CommonCard from '../../cards'

export default function ResourcesCard() {
  const { gradId, subjectId, termId, videoId } = useParams()// Expansion & Modal states
  const queryClient = useQueryClient()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deleteData, setDeleteData] = useState({ type: '', id: '' })
  const { modal, setModal, mainRef, setNameBreadcrumbs, payload } = useOutletContext()

  const [resourcesList, setResourcesList] = useState([])
  const [subjectData, setSubjectData] = useState(null);
  const [gradData, setGradData] = useState(null);
  const [termsData, setTermsData] = useState(null);
  const [videosData, setVideosData] = useState(null);


  const {
    data: resourcesListData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  } = useInfiniteQuery({
    queryKey: ['getResources', videoId, payload.search, payload.status],
    queryFn: ({ pageParam = 0 }) =>
      getResources({
        gradeId: gradId,
        subjectId,
        termId,
        videoId,
        start: pageParam,
        search: payload.search,
        status: payload.status,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.flatMap((p) => p?.data?.data?.results || []).length
      const total = lastPage?.data?.data?.total || 0
      return loaded < total ? loaded : undefined
    },
    enabled: !!videoId && !!gradId && !!subjectId && !!termId,
  })

  useEffect(() => {
    if (resourcesListData?.pages) {
      const merged = resourcesListData.pages.flatMap(
        (page) => page?.data?.data?.results || []
      )
      if (resourcesListData.pages?.[0]?.data?.data) {
        setGradData(resourcesListData.pages[0]?.data?.data?.gradeDetails);
        setSubjectData(resourcesListData.pages[0]?.data?.data?.subjectDetails);
        setTermsData(resourcesListData.pages[0]?.data?.data?.termDetails);
        setVideosData(resourcesListData.pages[0]?.data?.data?.videoDetails);
      }
      setResourcesList(merged)
    }
  }, [resourcesListData])
  useEffect(() => {
    setNameBreadcrumbs((prev) =>
      prev.map((item) => {
        if (item.key === "resources" && videosData) {
          return { ...item, label: videosData?.sTitle };
        }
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
  }, [videosData, termsData, subjectData, gradData]);

  useInfiniteScroll(mainRef, {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })

  const { mutate: addResourceFunc, isPending: addPending } = useMutation({
    mutationFn: (data) => addResource(data),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      showToaster({ msg: res?.data?.message || 'Resource added successfully', eType: 's' })
      queryClient.invalidateQueries(['getResources'])
    }
  })

  const { mutate: editResourceFunc, isPending: editPending } = useMutation({
    mutationFn: (data) => editResource(modal?.resource?._id, data),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      showToaster({ msg: res?.data?.message || 'Resource updated successfully', eType: 's' })
      queryClient.invalidateQueries(['getResources'])
    }
  })

  const { mutate: deleteResourceFunc, isPending: deletePending } = useMutation({
    mutationFn: (id) => deleteResource(id),
    onSuccess: (res) => {
      setIsDeleteOpen(false)
      setDeleteData({ type: '', id: '' })
      showToaster({ msg: res?.data?.message || 'Resource deleted successfully', eType: 's' })
      queryClient.invalidateQueries(['getResources'])
    }
  })

  const handleAction = (action, payload) => {
    switch (action) {
      case 'deleteSubject': setDeleteData({ type: 'grade', id: payload }); setIsDeleteOpen(true); break
      case 'confirmDeleteSubject':
        if (deleteData.type === 'grade') deleteResourceFunc(deleteData.id)
        break
      case 'addResource': addResourceFunc(payload); break
      case 'editResource': editResourceFunc(payload); break
    }
  }
  return (
    <div className="p-6">
      {(isFetching && !resourcesList?.length) && <Loader />}
      {resourcesList?.length !== 0 ?
        <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {resourcesList?.map((resource) => (
            <CommonCard
              key={resource?._id}
              data={resource}
              onEdit={(e) => {
                e.stopPropagation()
                setModal({ isOpen: true, resource: resource })
              }}
              onDelete={(e) => {
                e.stopPropagation()
                handleAction('deleteSubject', resource?._id)
              }}
            />
          ))}
        </div>
        : (
          <div className="w-full d-flex justify-center">
            {!isFetching && <NoDataFoundCourse message="No Resources found" />}
          </div>
        )}

      <AddResourceModal
        isOpen={modal?.isOpen}
        onClose={() => setModal({ isOpen: false, resource: undefined })}
        onSave={(data) =>
          modal?.resource
            ? handleAction('editResource', data)
            : handleAction('addResource', data)
        }
        resource={modal?.resource}
        subject={subjectData}
        grade={gradData}
        term={termsData}
        video={videosData}
        isLoading={addPending || editPending}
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
