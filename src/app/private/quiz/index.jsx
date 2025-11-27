import Header from "../../../shared/components/quiz/header"
import QuizCount from "../../../shared/components/quiz/coutes"
import SearchFilter from "../../../shared/components/quiz/searchFilter"
import Breadcrumbs from "../../../shared/ui/breadcrumb"
import { useState } from "react"
import { getPayloadQuiz } from "../../../shared/utils"
import { Outlet, useLocation } from "react-router-dom"
import { allRoutes } from "../../../shared/constants"
import { useScrollContainer } from "../../../shared/components/useScorllContainer"

const Quiz = () => {
  const location = useLocation()
  const { mainRef } = useScrollContainer();
  const isQuizPage = location.pathname === allRoutes.quiz
  const [payload, setPayload] = useState(getPayloadQuiz)
  const [nameBreadcrumbs, setNameBreadcrumbs] = useState([{ key: "quiz", label: 'Quiz' }])

  return (
    <>
      <div className="space-y-4">
        <Header isQuizPage={isQuizPage} />
        {isQuizPage && <QuizCount />}
        <SearchFilter placeholder={isQuizPage ? 'Search quiz' : 'Search questions'} payload={payload} setPayload={setPayload} />
        <div className="mb-3">
          <Breadcrumbs hierarchy={nameBreadcrumbs} setNameBreadcrumbs={setNameBreadcrumbs} />
        </div>
      </div>
      <Outlet context={{ payload, setPayload, nameBreadcrumbs, setNameBreadcrumbs, mainRef }} />
    </>
  )
}

export default Quiz