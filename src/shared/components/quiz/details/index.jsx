import { useOutletContext, useParams } from "react-router-dom"
import { getAllQuestions, getQuizData } from "../../../../api/quiz"
import { useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { useEffect, useMemo } from "react"
import { Plus, Edit, Trash2, Clock, Award, FileText, CheckCircle2, XCircle } from "lucide-react"
import Button from "../../../ui/button"
import Card from "../../../ui/card"
import Loader from "../../../ui/loader"
import useModal from "../../../ui/modal/useModal"
import AddQuestionModal from "../modal/question"
import { useInfiniteScroll } from "../../../utils/useScroller"
import ConfirmDeleteModal from "../modal/confirmDeleteModal"
import { StatusBadge } from "../../statusBedge"

const QuizDetails = () => {
  const { open } = useModal()
  const { quizId } = useParams()
  const { setNameBreadcrumbs, mainRef, payload } = useOutletContext()
  const handleAddQuestionModal = () => { open(AddQuestionModal, { quizId }) }

  const { data, isLoading } = useQuery({
    queryKey: ['quiz', quizId],
    queryFn: () => getQuizData(quizId),
    enabled: !!quizId,
    select: (data) => data?.data?.data,
  })

  const { data: questions, fetchNextPage, hasNextPage, isFetchingNextPage, isFetching } = useInfiniteQuery({
    queryKey: ['getAllQuestions', quizId, payload.search, payload.status],
    queryFn: ({ pageParam = 0 }) => getAllQuestions({ quizId, start: pageParam, limit: 2, search: payload.search || undefined, status: payload.status || undefined }),
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.flatMap((p) => p?.data?.data?.results || []).length
      const total = lastPage?.data?.data?.total || 0
      return loaded < total ? loaded : undefined
    }
  })

  const questionsList = useMemo(() => {
    if (!questions?.pages) return []
    return questions.pages.flatMap((page) => page?.data?.data?.results || [])
  }, [questions])


  const handleEditQuestion = (question) => {
    open(AddQuestionModal, { quizId, isEdit: true, editData: question })
  }

  const handleDeleteQuestion = (questionId) => {
    open(ConfirmDeleteModal, {
      type: 'question',
      questionId,
      quizId,
      title: 'Confirm Delete',
      message: 'Are you sure you want to delete this question?'
    })
  }

  useEffect(() => {
    if (!setNameBreadcrumbs || !quizId) return
    const quizLabel = data?.quiz?.sTitle || ''
    setNameBreadcrumbs((prev) => {
      const base = prev.filter((item) => item.key === 'quiz')
      const hasCurrent = prev.some((item) => item.key === quizId && item.label === quizLabel)

      if (hasCurrent) {
        return prev
      }

      return [
        ...base,
        {
          key: quizId,
          label: quizLabel
        }
      ]
    })
  }, [data?.quiz?.sTitle, quizId, setNameBreadcrumbs])

  // Helper function to check if an option is correct
  const isOptionCorrect = (option, correctAnswer) => {
    return correctAnswer?.iOptionId === option?.iOptionId
  }

  useInfiniteScroll(mainRef, {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  })

  // Show full page loader only for initial quiz data load
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader />
      </div>
    )
  }

  return (
    <div className="space-y-5 pb-5">
      <Card className="mb-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{data?.quiz?.sTitle || ''}</h1>
              <p className="text-gray-600 text-sm">{data?.quiz?.sDescription || ''}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Award className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Marks</p>
                <p className="text-lg font-semibold text-gray-900">{data?.quiz?.nTotalMarks || 0}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Clock className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Time Limit</p>
                <p className="text-lg font-semibold text-gray-900">{data?.quiz?.nTimeLimitInMinutes || 0} minutes</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Questions</p>
                <p className="text-lg font-semibold text-gray-900">{data?.nQuestionCount || 0}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {/* Show loader in questions section when fetching and no questions yet */}
        {isFetching && questionsList.length === 0 ? (
          <Card>
            <div className="flex items-center justify-center py-12">
              <Loader />
            </div>
          </Card>
        ) : questionsList && questionsList.length > 0 ? (
          questionsList.map((question, index) => {
            const correctAnswer = question.oCorrectAnswer
            return (
              <Card key={question._id} className="hover:shadow-md transition-shadow">
                <div className="space-y-4">
                  {/* Question Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="flex-shrink-0 w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center font-semibold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Single Choice
                          </span>
                          <StatusBadge status={question.eStatus} className="text-xs px-2 py-1 rounded-full" />
                          <span className="text-sm text-gray-500 font-medium">
                            {question.nMarks} {question.nMarks === 1 ? 'mark' : 'marks'}
                          </span>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">{question.sQuestion}</h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Edit}
                        onClick={() => handleEditQuestion(question)}
                        className="md:px-4 px-2"
                      >
                        <span className="hidden md:inline">Edit</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Trash2}
                        onClick={() => handleDeleteQuestion(question._id)}
                        className="text-red-600 hover:text-red-700 hover:border-red-300 md:px-4 px-2"
                      >
                        <span className="hidden md:inline">Delete</span>
                      </Button>
                    </div>
                  </div>

                  {/* Explanation/Description - Full Width */}
                  {question.sExplanation && (
                    <div className="ml-14">
                      <p className="text-sm text-gray-600">{question.sExplanation}</p>
                    </div>
                  )}

                  {/* Options */}
                  {question.aOptions && question.aOptions.length > 0 && (
                    <div className="ml-14 space-y-2">
                      {question.aOptions.map((option, optIndex) => {
                        const isCorrect = isOptionCorrect(option, correctAnswer)
                        return (
                          <div
                            key={option.iOptionId || optIndex}
                            className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-colors ${
                              isCorrect
                                ? 'bg-green-50 border-green-200'
                                : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                              isCorrect
                                ? 'bg-green-500 text-white'
                                : 'bg-gray-300 text-gray-600'
                            }`}>
                              {String.fromCharCode(65 + optIndex)}
                            </div>
                            <span className={`flex-1 text-sm ${
                              isCorrect ? 'text-green-900 font-medium' : 'text-gray-700'
                            }`}>
                              {option.sText}
                            </span>
                            {isCorrect && (
                              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                            )}
                            {!isCorrect && (
                              <XCircle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </Card>
            )
          })
        ) : (
          <Card>
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No questions yet</h3>
              <p className="text-sm text-gray-500 mb-4">Get started by adding your first question to this quiz.</p>
              <Button icon={Plus} onClick={handleAddQuestionModal}>
                Add Question
              </Button>
            </div>
          </Card>
        )}

        {/* Show loader at bottom when fetching next page */}
        {isFetchingNextPage && questionsList.length > 0 && (
          <div className="flex items-center justify-center py-4">
            <Loader />
          </div>
        )}
      </div>
    </div>
  )
}

export default QuizDetails