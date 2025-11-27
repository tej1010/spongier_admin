import { Plus } from "lucide-react"
import Button from "../../../ui/button"
import CommonHeader from "../../../ui/commonHeader"
import useModal from '../../../ui/modal/useModal'
import AddContentModal from "../modal"

const Header = () => {
  const { open } = useModal()

    const handleAddModal = () => {
      open(AddContentModal)
    }

    return (
      <CommonHeader
        title="Content Management"
        subtitle="Manage your all content from here"
        rightContent={<><Button icon={Plus} onClick={handleAddModal}>Add new</Button></>}
      />
    )
}

export default Header