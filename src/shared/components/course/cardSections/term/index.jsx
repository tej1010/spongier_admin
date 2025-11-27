import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { showToaster } from '../../../../utils'
import ConfirmDeleteModal from '../../../../ui/deleteModal'
import { addTerm, deleteTerm, editTerm, getTerms } from '../../../../../api/course/terms'
import AddTermModal from '../../models/termModal'
import Loader from '../../../../ui/loader'
import { useInfiniteScroll } from '../../../../utils/useScroller'
import NoDataFoundCourse from '../../nodata'
import CommonCard from '../../cards'

export default function CourseTerm() {
  const { gradId, subjectId } = useParams()// Expansion & Modal states
  const queryClient = useQueryClient()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deleteData, setDeleteData] = useState({ type: '', id: '' })
  const { modal, setModal, mainRef, setNameBreadcrumbs, payload } = useOutletContext() // Expansion & Modal states
  const navigate = useNavigate()
  const [termsList, setTermsList] = useState([])
  const [subjectData, setSubjectData] = useState(null);
  const [gradData, setGradData] = useState(null);


  useEffect(() => {
    setNameBreadcrumbs((prev) =>
      prev.map((item) => {
        if (item.key === "terms" && subjectData) {
          return { ...item, label: subjectData?.sName };
        }
        if (item.key === "subjects" && gradData) {
          return { ...item, label: gradData?.sName };
        }
        return item;
      })
    );
  }, [subjectData, gradData]);
  //Terms with Infinite Query
  const {
    data: termsListData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching
  } = useInfiniteQuery({
    queryKey: ['getTerms', gradId, subjectId, payload.status, payload.search],
    queryFn: ({ pageParam = 0 }) =>
      getTerms({
        gradeId: gradId,
        subjectId,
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
    enabled: !!gradId && !!subjectId,
  })
  useEffect(() => {
    if (termsListData?.pages) {
      const merged = termsListData.pages.flatMap(
        (page) => page?.data?.data?.results || []
      )
      if (termsListData.pages[0]?.data?.data) {
        setGradData(termsListData.pages[0]?.data?.data?.gradeDetails);
        setSubjectData(termsListData.pages[0]?.data?.data?.subjectDetails);
      }
      setTermsList(merged)
    }
  }, [termsListData])

  useInfiniteScroll(mainRef, {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })
  const { mutate: addTermFunc, isPending: addPending } = useMutation({
    mutationFn: (data) => addTerm(data),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      showToaster({ msg: res?.data?.message || 'Term added successfully', eType: 's' })
      queryClient.invalidateQueries(['getCourseDetail'])
    }
  })

  const { mutate: editTermFunc, isPending: editPending } = useMutation({
    mutationFn: (data) => editTerm(modal?.term?._id, data),
    onSuccess: (res) => {
      setModal({ isOpen: false })
      showToaster({ msg: res?.data?.message || 'Term updated successfully', eType: 's' })
      queryClient.invalidateQueries(['getCourseDetail'])
    }
  })

  const { mutate: deleteTermFunc, isPending: deletePending } = useMutation({
    mutationFn: (id) => deleteTerm(id),
    onSuccess: (res) => {

      setIsDeleteOpen(false)
      setDeleteData({ type: '', id: '' })
      showToaster({ msg: res?.data?.message || 'Term deleted successfully', eType: 's' })
      queryClient.invalidateQueries(['getCourseDetail'])
    }
  })


  const handleAction = (action, payload) => {
    switch (action) {
      case 'deleteSubject': setDeleteData({ type: 'grade', id: payload }); setIsDeleteOpen(true); break
      case 'confirmDeleteSubject':
        if (deleteData.type === 'grade') deleteTermFunc(deleteData.id)
        break
      case 'addTerm': addTermFunc(payload); break
      case 'editTerm': editTermFunc(payload); break
    }
  }
  return (
    <div className="p-6">
      {(isFetching && !termsList?.length) && <Loader />}
      {termsList?.length !== 0 ?
        <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {termsList?.map((term) => (
            <div className="cursor-pointer max-w-[400px] w-full mx-auto" key={term?._id} onClick={() => navigate(`/courses/${gradId}/subjects/${subjectId}/terms/${term?._id}/videos`)}>
              <CommonCard
                key={term?._id}
                data={term}
                onEdit={(e) => {
                  e.stopPropagation()
                  setModal({ isOpen: true, term: term })
                }}
                onDelete={(e) => {
                  e.stopPropagation()
                  handleAction('deleteSubject', term?._id)
                }}
                onView={(e) => {
                  e.stopPropagation()
                  navigate(`/courses/${gradId}/subjects/${subjectId}/terms/${term?._id}/videos`)
                }}
              />
            </div>
          ))}
        </div>
        : (
          <div className="w-full d-flex justify-center">
            {!isFetching && <NoDataFoundCourse message="No Terms found" />}
          </div>
        )
      }
      <AddTermModal
        isOpen={modal?.isOpen}
        isLoading={addPending || editPending}
        onClose={() => setModal({ isOpen: false, term: undefined })}
        onSave={(data) =>
          modal?.term
            ? handleAction('editTerm', data)
            : handleAction('addTerm', data)
        }
        term={modal?.term}
        subject={subjectData}
        grade={gradData}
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
