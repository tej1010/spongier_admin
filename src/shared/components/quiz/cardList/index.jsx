import Card from "./card"
import { getAllQuizze } from "../../../../api/quiz"
import { useInfiniteQuery } from "@tanstack/react-query"
import NoDataFoundCourse from "../../course/nodata"
import Loader from "../../../ui/loader"
import { useMemo } from "react"
import useModal from "../../../ui/modal/useModal"
import AddQuizModal from "../modal"
import { useNavigate, useOutletContext } from "react-router-dom"
import { useInfiniteScroll } from "../../../utils/useScroller"
import ConfirmDeleteModal from "../modal/confirmDeleteModal"

const CardList = () => {
  const { open } = useModal()
  const { payload, mainRef } = useOutletContext()
  const navigate = useNavigate()
  const handleEditModal = (quiz) => {
    open(AddQuizModal, { isEdit: true, editData: quiz })
  }

  const handleDeleteModal = (quizId) => {
    open(ConfirmDeleteModal, {
      type: 'quiz',
      quizId,
      title: 'Confirm Delete',
      message: 'Are you sure you want to delete this quiz?'
    })
  }

  const { data: quizList, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['getQuizList', payload.search, payload.status],
    queryFn: ({ pageParam = 0 }) => getAllQuizze({ start: pageParam, limit: 10, status: payload?.status || undefined, search: payload?.search || undefined }),
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.flatMap((p) => p?.data?.data?.results || []).length
      const total = lastPage?.data?.data?.total || 0
      return loaded < total ? loaded : undefined
    }
  })

  const quizzes = useMemo(() => {
    if (!quizList?.pages) return []
    return quizList.pages.flatMap((page) => page?.data?.data?.results || [])
  }, [quizList])

  useInfiniteScroll(mainRef, {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })

  return (
    <div className="p-2">
      {(isFetching && !quizzes?.length) && <Loader />}
      {quizzes?.length !== 0 ?
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 auto-rows-fr">
          {quizzes?.map((quiz) => (
            <div key={quiz?._id} className="h-full cursor-pointer" onClick={() => navigate(`/quiz/${quiz?._id}`)}>
              <Card quiz={quiz} handleEditModal={handleEditModal} handleDeleteModal={handleDeleteModal} />
            </div>
          ))}
        </div>
      : (
        <div className="w-full d-flex justify-center">
          {!isFetching && <NoDataFoundCourse message="No Quizzes found" />}
        </div>
      )}
    </div>
  )
}

export default CardList