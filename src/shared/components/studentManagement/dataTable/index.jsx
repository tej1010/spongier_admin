import { useStudent } from "../../../../context/student";
import Card from "../../../ui/card";
import StudentTable from "./studentTable";

const StudentsTableWrapper = () => {
  const {
    filteredStudents,
    isStudentsLoading,
    deleteStudentMutation,
    selectedStudents,
    setSelectedStudents,
    handlePageChange,
    handlePageSizeChange,
    currentPage,
    pageSize,
    totalCount,
    handleView,
    handleEdit,
    handleDelete,
    handleSendEmail,
    handleActivateDeactivate,
    searchTerm,
    filterStatus,
    filterSubscription
  } = useStudent();

  return (
    <Card>
      <StudentTable
        data={filteredStudents}
        loading={isStudentsLoading || deleteStudentMutation.isLoading}
        selectedStudents={selectedStudents}
        onSelectionChange={setSelectedStudents}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={totalCount}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onSendEmail={handleSendEmail}
        onActivateDeactivate={handleActivateDeactivate}
        searchTerm={searchTerm}
        filterStatus={filterStatus}
        filterSubscription={filterSubscription}
      />
    </Card>
  );
};

export default StudentsTableWrapper;