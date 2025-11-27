import StudentProvider, { useStudent } from "../../../context/student";
import StatsCards from "../../../shared/components/studentManagement/card";
import StudentsTableWrapper from "../../../shared/components/studentManagement/dataTable";
import FiltersWrapper from "../../../shared/components/studentManagement/filterAndSearch";
import Header from "../../../shared/components/studentManagement/header";
import AddStudentModal from "../../../shared/components/studentManagement/modal";
import ConfirmDeleteModal from "../../../shared/ui/deleteModal";
const StudentManagement = () => {
  return (
    <StudentProvider>
      <InnerStudentManagement />
    </StudentProvider>
  );
};

const InnerStudentManagement = () => {
  const { renderBulkActions, showAddModal, setShowAddModal, editingStudent, setEditingStudent, handleAddStudent, showDeleteModal, handleCancelDelete, handleConfirmDelete, deleteStudentMutation, studentToDelete } = useStudent();

  return (
    <>
      <div className="space-y-6">
        <Header />
        <StatsCards />
        <FiltersWrapper>{renderBulkActions && renderBulkActions()}</FiltersWrapper>
        <StudentsTableWrapper />
      </div>

      <AddStudentModal
        isOpen={showAddModal}
        onClose={() => {
          setEditingStudent(null);
          setShowAddModal(false);
        }}
        studentData={editingStudent}
        onSave={handleAddStudent}
      />

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        isLoading={deleteStudentMutation?.isLoading}
        title="Delete Student"
        itemName={studentToDelete?.name}
        itemType="student"
      />
    </>
  );
};

export default StudentManagement;