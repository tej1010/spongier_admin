import { useNavigate, useOutletContext } from 'react-router-dom'
import { useEffect, useState } from 'react'
import ConfirmDeleteModal from '../../../../ui/deleteModal'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { addGrade, deleteGrade, editGrade, getCourseDetail } from '../../../../../api/course'
import { showToaster } from '../../../../utils'
import Loader from '../../../../ui/loader'
import NoDataFoundCourse from '../../nodata'
import AddGradeModal from '../../models/gradeModel'
import CommonCard from '../../cards'
import { useInfiniteScroll } from '../../../../utils/useScroller'

export default function CourseGrade() {
  const queryClient = useQueryClient()
  const { modal, setModal, mainRef, payload } = useOutletContext() // Expansion & Modal states
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deleteData, setDeleteData] = useState({ type: '', id: '' })
  const navigate = useNavigate()
  const [grades, setGrades] = useState([])
  // Grade CRUD
  const {
    data: gradesList,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching
  } = useInfiniteQuery({
    queryKey: ['getCategoryList', payload.search, payload.status],
    queryFn: ({ pageParam = 0 }) =>
      getCourseDetail({ start: pageParam, limit: 10, search: payload.search, status: payload.status }),

    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.flatMap(
        (p) => p?.data?.data?.results || []
      ).length

      const total = lastPage?.data?.data?.total || 0
      return loaded < total ? loaded : undefined
    },

  })
  useEffect(() => {
    if (gradesList?.pages) {
      const merged = gradesList.pages.flatMap(
        (page) => page?.data?.data?.results || []
      )
      setGrades(merged)
    }
  }, [gradesList])
  useInfiniteScroll(mainRef, {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })

  const { mutate: addGradeFunc, isPending: addPending } = useMutation({
    mutationFn: (data) => addGrade(data),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      showToaster({ msg: res?.data?.message || 'Grade added successfully', eType: 's' })
      queryClient.invalidateQueries(['getCourseDetail'])
    },
  })

  const { mutate: editGradeFunc, isPending: editPending } = useMutation({
    mutationFn: (data) => editGrade(modal?.grade?._id, data),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      showToaster({ msg: res?.data?.message || 'Grade updated successfully', eType: 's' })
      queryClient.invalidateQueries(['getCourseDetail'])
    },
  })

  const { mutate: deleteGradeFunc, isPending: deletePending } = useMutation({
    mutationFn: (id) => deleteGrade(id),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      setIsDeleteOpen(false)
      setDeleteData({ type: '', id: '' })
      showToaster({ msg: res?.data?.message || 'Grade deleted successfully', eType: 's' })
      queryClient.invalidateQueries(['getCourseDetail'])
    }
  })


  const handleAction = (action, payload) => {
    switch (action) {
      case 'deleteGrade': setDeleteData({ type: 'grade', id: payload }); setIsDeleteOpen(true); break
      case 'confirmDeleteGrade':
        if (deleteData.type === 'grade') deleteGradeFunc(deleteData.id)
        break
      case 'addGrade': addGradeFunc(payload); break
      case 'editGrade': editGradeFunc(payload); break
    }
  }



  return (
    <div className="p-2">
      {(isFetching && !grades?.length) && <Loader />}
      {grades?.length !== 0 ?
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {grades?.map((grade) => (
            <div
              key={grade?._id}
              className="cursor-pointer max-w-[400px] w-full mx-auto"
              onClick={() => navigate(`/courses/${grade?._id}/subjects`)}
            >
              <CommonCard
                data={grade}
                grade
                onEdit={(e) => {
                  e.stopPropagation()
                  setModal({ isOpen: true, grade: grade })
                }}
                onDelete={(e) => {
                  e.stopPropagation()
                  handleAction("deleteGrade", grade?._id)
                }}
                onView={(e) => {
                  e.stopPropagation()
                  navigate(`/courses/${grade?._id}/subjects`)
                }}
              />
            </div>
          ))}
        </div>
        : (
          <div className="w-full d-flex justify-center">
            {!isFetching && <NoDataFoundCourse message="No grades found" />}
          </div>
        )}


      <AddGradeModal
        isOpen={modal?.isOpen}
        onClose={() => setModal({ isOpen: false, grade: undefined })}
        onSave={(data) =>
          modal?.grade
            ? handleAction('editGrade', data)
            : handleAction('addGrade', data)
        }
        grade={modal?.grade}
        isLoading={addPending || editPending}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        onCancel={() => {
          setIsDeleteOpen(false)
          setDeleteData({ type: '', id: '' })
        }}
        deletePending={deletePending}
        onConfirm={() => handleAction('confirmDeleteGrade')}
        message={`Are you sure you want to delete this ${deleteData.type}?`}
      />
    </div>
  )
}
