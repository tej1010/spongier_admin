import { Edit, Trash2 } from "lucide-react";
import Button from "../../../ui/button";
import { StatusBadge } from "../../statusBedge";

const Card = ({ quiz, handleEditModal, handleDeleteModal }) => {
    return (
      <div className="w-full h-full transition-all duration-300 hover:scale-[1.02] pb-4">
        <div className="h-full flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all duration-300 overflow-hidden">
          <div className="p-4 flex-1 flex flex-col">
            <div className="mb-3">
              <div className="flex items-start justify-between gap-2 mb-3">
                <h3 className="font-semibold text-gray-900 text-lg line-clamp-1 flex-1">
                  {quiz?.sTitle}
                </h3>
                <StatusBadge status={quiz?.eStatus} className="text-xs px-2 py-1 rounded-full" />
              </div>

              <p className="text-gray-600 text-sm line-clamp-2 mb-2 cursor-pointer">
                {quiz?.sDescription}
              </p>
            </div>

            <div className="mt-auto flex gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={Edit}
                className="flex-1 justify-center group"
                onClick={(e) => {
                  e.stopPropagation()
                  handleEditModal(quiz)
                }}>
                <span className="group-hover:translate-x-1 transition-transform hidden md:inline">
                  Edit
                </span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={Trash2}
                className="flex-1 justify-center group text-red-600 hover:text-red-700 hover:border-red-300"
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteModal(quiz?._id)
                }}>
                <span className="group-hover:translate-x-1 transition-transform hidden md:inline">
                  Delete
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
}

export default Card