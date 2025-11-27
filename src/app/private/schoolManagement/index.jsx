import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { showToast } from "../../../shared/ui/toaster/showToast";
import { bulkChangeUserStatus } from "../../../api/userManagement";
import SchoolTable from "../../../shared/components/schoolManagement/schoolTable";
import SchoolManagementHeader from "../../../shared/components/schoolManagement/header";
import TeacherStatsCards from "../../../shared/components/schoolManagement/schoolCard";
import SchoolFilter from "../../../shared/components/schoolManagement/schoolFilter";
import AddSchoolModal from "../../../shared/components/schoolManagement/schoolModal";

const SchoolManagement = () => {
  const [selectedSchools, setSelectedSchools] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: null,
    isEmailVerified: null,
    ePlan: null,
    datefrom: null,
    dateto: null,
  });

  const handleSuccess = (response) => {
    setIsModalOpen(false);
    setSelectedSchool(null);
    showToast(`${response?.data?.message}`, 's');
    queryClient.invalidateQueries(['schools']);
    queryClient.invalidateQueries({ queryKey: ['teacherStats'] });
  };

  const handleEditSchool = (school) => {
    setSelectedSchool(school);
    setIsModalOpen(true);
  };

  const handleOpenModal = () => {
    setSelectedSchool(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSchool(null);
  };

  return (
    <>
      <div className="space-y-6">
        <SchoolManagementHeader
          setModal={handleOpenModal}
          setSelectedSchool={setSelectedSchool}
        />

        <TeacherStatsCards />

        <SchoolFilter
          searchTerm={searchTerm}
          onSearch={setSearchTerm}
          onFilterChange={setFilters}
          selectedSchools={selectedSchools}
          onBulkAction={async (action) => {
            if (selectedSchools.length === 0) return;
            const status = action === 'activate' ? 'active' : 'inactive';
            const ids = selectedSchools.filter((id) => id);
            if (ids.length === 0) {
              showToast(ids?.response?.data?.message, 'e');
              return;
            }

            try {
              const response = await bulkChangeUserStatus(ids, status, { userRole: 'teacher' });
              queryClient.invalidateQueries({ queryKey: ['schools'] });
              queryClient.invalidateQueries({ queryKey: ['teacherStats'] });

              setSelectedSchools([]);
              showToast(response?.data?.message, 's');
            } catch (error) {
              showToast(error?.response?.data?.message, 'e');
            }
          }}
        />

        <SchoolTable
          onEditSchool={handleEditSchool}
          searchTerm={searchTerm}
          filters={filters}
          onSelectionChange={setSelectedSchools}
        />
      </div>

      <AddSchoolModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        school={selectedSchool}
        onSuccess={handleSuccess}
      />
    </>
  );
};

export default SchoolManagement;