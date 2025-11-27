import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { addSubject, deleteSubject, editSubject, getSubjects } from '../../../../../api/course/subject'
import { useEffect, useState } from 'react'
import { showToaster } from '../../../../utils'
import AddSubjectModal from '../../models/subjectModal'
import ConfirmDeleteModal from '../../../../ui/deleteModal'
import Loader from '../../../../ui/loader'
import { useInfiniteScroll } from '../../../../utils/useScroller'
import NoDataFoundCourse from '../../nodata'
import CommonCard from '../../cards'

export default function CourseSubject() {
  const { gradId } = useParams()// Expansion & Modal states
  const queryClient = useQueryClient()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deleteData, setDeleteData] = useState({ type: '', id: '' })
  const { modal, setModal, mainRef, setNameBreadcrumbs, payload } = useOutletContext()// Expansion & Modal states
  const navigate = useNavigate()
  const [gradData, setGradData] = useState(null);
  const [subjects, setSubjects] = useState([])

  const {
    data: subjectsList,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  } = useInfiniteQuery({
    queryKey: ['getSubjectsList', gradId, payload.search, payload.status],
    queryFn: ({ pageParam = 0 }) =>
      getSubjects({
        gradeId: gradId,
        start: pageParam,
        limit: 10,
        search: payload.search,
        status: payload.status,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.flatMap((p) => p?.data?.data?.results || []).length
      const total = lastPage?.data?.data?.total || 0
      return loaded < total ? loaded : undefined
    },
    enabled: !!gradId,
  })

useEffect(() => {
  if (!subjectsList?.pages?.length) return;

  const merged = subjectsList.pages.flatMap(
    ({ data }) => data?.data?.results || []
  );
  if (subjectsList.pages[0]?.data?.data?.gradeDetails) {
    setGradData(subjectsList.pages[0]?.data?.data?.gradeDetails);
  }
  setSubjects(merged);
}, [subjectsList]);

  useInfiniteScroll(mainRef, {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })

  const { mutate: addSubjectFunc, isPending: addPending } = useMutation({
    mutationFn: (data) => addSubject(data),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      showToaster({ msg: res?.data?.message || 'Subject added successfully', eType: 's' })
      queryClient.invalidateQueries(['getSubjectsList'])
    }
  })
 useEffect(() => {
    if (gradData) {
      setNameBreadcrumbs(prev =>
        prev.map(item =>
          item.key === "subjects"
            ? { ...item, label: gradData?.sName } // only update this one
            : item // keep the rest unchanged
        )
      );
    }
  }, [gradData])

  const { mutate: editSubjectFunc, isPending: editPending } = useMutation({
    mutationFn: (data) => editSubject(modal?.subject?._id, data),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      showToaster({ msg: res?.data?.message || 'Subject updated successfully', eType: 's' })
      queryClient.invalidateQueries(['getSubjectsList'])
    }
  })
  const { mutate: deleteSubjectFunc, isPending: deletePending } = useMutation({
    mutationFn: (id) => deleteSubject(id),
    onSuccess: (res) => {
      setIsDeleteOpen(false)
      setDeleteData({ type: '', id: '' })
      showToaster({ msg: res?.data?.message || 'Subject deleted successfully', eType: 's' })
      queryClient.invalidateQueries(['getSubjectsList'])
    }
  })

  const handleAction = (action, payload) => {
    switch (action) {
      case 'deleteSubject': setDeleteData({ type: 'grade', id: payload }); setIsDeleteOpen(true); break
      case 'confirmDeleteSubject':
        if (deleteData.type === 'grade') deleteSubjectFunc(deleteData.id)
        break
      case 'addSubject': addSubjectFunc(payload); break
      case 'editSubject': editSubjectFunc(payload); break
    }
  }
  return (
    <div className="p-6">
      {(isFetching && !subjects?.length) && <Loader />}
      {subjects?.length !== 0 ?
        <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {subjects?.map((subject) => (
            <div className="cursor-pointer max-w-[400px] w-full mx-auto" key={subject?._id} onClick={() => navigate(`/courses/${gradId}/subjects/${subject?._id}/terms`)}>
              <CommonCard
                subject
                key={subject?._id}
                data={subject}
                onEdit={(e) => {
                  e.stopPropagation()
                  setModal({ isOpen: true, subject: subject })
                }}
                onDelete={(e) => {
                  e.stopPropagation()
                  handleAction('deleteSubject', subject?._id)
                }}
                onView={(e) => {
                  e.stopPropagation()
                  navigate(`/courses/${gradId}/subjects/${subject?._id}/terms`)
                }}
              />
            </div>
          ))}
        </div>
        : (
          <div className="w-full d-flex justify-center">
            {!isFetching && <NoDataFoundCourse message="No Subjects found" />}
          </div>
        )}
      <AddSubjectModal
        isOpen={modal?.isOpen}
        onClose={() => setModal({ isOpen: false, subject: undefined })}
        onSet={(data) => modal?.subject ? handleAction('editSubject', data) : handleAction('addSubject', data)}
        subject={modal?.subject}
        grade={gradData}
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
