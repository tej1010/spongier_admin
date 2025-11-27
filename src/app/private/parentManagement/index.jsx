import { useState } from 'react';
import FilterAndSearch from "../../../shared/components/parentManagement/filterAndSearch";
import ParentManagementHeader from "../../../shared/components/parentManagement/header";
import ParentStatsCards from "../../../shared/components/parentManagement/parentCard";
import ParentTable from "../../../shared/components/parentManagement/parentTable";
import AddParentModal from '../../../shared/components/parentManagement/parentModal';
import { showToast } from '../../../shared/ui/toaster/showToast';
import { useQueryClient } from '@tanstack/react-query';
import { bulkChangeUserStatus } from '../../../api/userManagement';

const ParentManagement = () => {
  const [selectedParents, setSelectedParents] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingParent, setEditingParent] = useState(null);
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
    setEditingParent(null);
    showToast(`${response?.data?.message}`, 's');
    queryClient.invalidateQueries(['parents']);
    queryClient.invalidateQueries(['parentStats']);
  };

  const handleEditParent = (parent) => {
    setEditingParent(parent);
    setIsModalOpen(true);
  };

  const handleOpenModal = () => {
    setEditingParent(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingParent(null);
  };

  return (
    <>
      <div className="space-y-6">
        <ParentManagementHeader
          setModal={handleOpenModal}
          setEditingParent={setEditingParent}
        />

        <ParentStatsCards />

        <FilterAndSearch
          searchTerm={searchTerm}
          onSearch={setSearchTerm}
          onFilterChange={setFilters}
          selectedParents={selectedParents}
          onBulkAction={async (action) => {
            if (selectedParents.length === 0) return;

            const status = action === 'activate' ? 'active' : 'inactive';
            const ids = selectedParents.filter((id) => id);
            if (ids.length === 0) {
              showToast(ids?.response?.data?.message, 'e');
              return;
            }

            try {
              const response = await bulkChangeUserStatus(ids, status, { userRole: 'parent' });
              queryClient.invalidateQueries({ queryKey: ['parents'] });
              queryClient.invalidateQueries({ queryKey: ['parentStats'] });
              setSelectedParents([]);
              showToast(response?.data?.message, 's');
            } catch (error) {
              showToast(error?.response?.data?.message, 'e');
            }
          }}
        />

        <ParentTable
          onEditParent={handleEditParent}
          searchTerm={searchTerm}
          filters={filters}
          onSelectionChange={setSelectedParents}
        />
      </div>

      <AddParentModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        parent={editingParent}
        onSuccess={handleSuccess}
      />
    </>
  );
};

export default ParentManagement;
