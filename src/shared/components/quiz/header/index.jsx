import { Plus } from "lucide-react"
import Button from "../../../ui/button"
import CommonHeader from "../../../ui/commonHeader"
import useModal from '../../../ui/modal/useModal'
import AddQuizModal from "../modal"
import AddQuestionModal from "../modal/question"
import { useParams } from "react-router-dom"

const Header = ({ isQuizPage }) => {
  const { open } = useModal()
  const { quizId } = useParams()
  const handleAddModal = () => { open(isQuizPage ? AddQuizModal : AddQuestionModal, { quizId }) }

  return (
    <CommonHeader
      title="Quiz Management"
      subtitle="Manage your all quiz from here"
      rightContent={<><Button icon={Plus} onClick={handleAddModal}>{`Add ${isQuizPage ? 'Quiz' : 'Question'}`}</Button></>}
    />
  )
}

export default Header