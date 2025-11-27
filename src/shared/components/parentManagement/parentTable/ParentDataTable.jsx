import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Edit } from 'lucide-react';
import DataTable from '../../../ui/dataTable';
import ToggleSwitch from '../../../ui/toggleSwitch';
import { getUsersList, setUserStatus } from '../../../../api/userManagement';
import Card from '../../../ui/card';
import { EmailStatusBadge } from '../../../utils/statusUtils';
import { showToast } from '../../../../shared/ui/toaster/showToast';

const mapApiParentToUi = (parent) => ({
  id: parent._id,
  name: parent.sName || 'N/A',
  email: parent.sEmail || 'N/A',
  phone: parent.sPhone || 'N/A',
  isEmailVerified: parent.bIsEmailVerified || false,
  status: parent.eStatus,
  joinDate: parent.dCreatedAt,
  originalData: parent,
});

const ParentDataTable = ({ onEditParent, searchTerm, filters, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedParents, setSelectedParents] = useState([]);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(selectedParents);
    }
  }, [selectedParents, onSelectionChange]);

  const parentsQueryKey = [
    'parents',
    currentPage,
    pageSize,
    searchTerm || undefined,
    filters.status || undefined,
    filters.isEmailVerified || undefined,
    filters.ePlan || undefined,
    filters?.datefrom || undefined,
    filters?.dateto || undefined,
  ];

  const { data: parentsResponse, isLoading } = useQuery({
    queryKey: parentsQueryKey,
    queryFn: () => {
      const offset = (currentPage - 1) * pageSize;
      return getUsersList({
        start: offset,
        limit: pageSize,
        search: searchTerm || undefined,
        eStatus: filters.status || undefined,
        isEmailVerified: filters.isEmailVerified || undefined,
        ePlan: filters.ePlan || undefined,
        datefrom: filters.datefrom || undefined,
        dateto: filters.dateto || undefined,
        role: 'parent',
      });
    },
    keepPreviousData: true,
  });

  const setStatusMutation = useMutation({
    mutationFn: ({ id, status }) => setUserStatus(id, status),
    onSuccess: (res) => {
      showToast(res?.data?.message, 's');
      queryClient.invalidateQueries({ queryKey: ['parents'] });
      queryClient.invalidateQueries({ queryKey: ['parentStats'] });
    },
    onError: (error) => {
      const msg = error?.response?.data?.message || error?.message || 'Something went wrong';
      showToast(msg, 'e');
    },
  });

  const handleActivateDeactivate = (id, action) => {
    return setStatusMutation.mutateAsync({ id, status: action });
  };

  const handleEdit = (parent) => {
    const parentData = parent.originalData || parent;
    onEditParent(parentData);
  };

  const parents = useMemo(() => {
    if (!parentsResponse?.data?.results) return [];
    return parentsResponse.data.results.map(mapApiParentToUi);
  }, [parentsResponse]);

  const totalCount = parentsResponse?.data?.total || 0;

  const columns = [
    {
      key: 'name',
      header: 'Parent',
      render: (parent) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 font-medium text-sm">
              {parent?.name?.split(' ').map(n => n[0]).join('') || 'N/A'}
            </span>
          </div>
          <div>
            <div className="font-medium text-gray-900">{parent?.name}</div>
            <div className="text-sm text-gray-600">{parent?.email}</div>
            <div className="text-sm text-gray-600">{parent?.phone}</div>
          </div>
        </div>
      ),
      sortable: true,
      center: true,
    },
    {
      key: 'isEmailVerified',
      header: 'Email Verified',
      render: (parent) => (
        <EmailStatusBadge isVerified={parent?.isEmailVerified} />
      ),
      sortable: true,
      center: true,
    },
    {
      key: 'joinDate',
      header: 'Join Date',
      render: (parent) => (
        new Date(parent?.joinDate).toLocaleDateString()
      ),
      sortable: true,
      center: true,
    },
    {
      key: 'statusToggle',
      header: 'Status Toggle',
      render: (parent) => {
        const statusString = String(parent?.status || '').toLowerCase();
        const isDeleted = statusString === 'deleted';
        const isActive = statusString === 'active';
        const handleToggle = async (checked) => {
          await handleActivateDeactivate(parent?.id, checked ? 'active' : 'inactive');
        };
        return (
          <ToggleSwitch
            checked={isActive}
            onChange={handleToggle}
            activeLabel="ACTIVE"
            inactiveLabel="INACTIVE"
            disabled={isDeleted}
            deleted={isDeleted}
            deletedLabel="DELETED"
          />
        );
      },
      center: true,
    },
  ];

  return (
    <Card>
      <DataTable
        columns={columns}
        data={parents}
        loading={isLoading || setStatusMutation.isLoading}
        selectedRowsProp={selectedParents}
        selectable={true}
        pagination={true}
        pageSize={pageSize}
        totalItems={totalCount}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
        currentPage={currentPage}
        onSelectionChange={setSelectedParents}
        serverSide={true}
        actions={[
          {
            icon: <Edit size={16} />,
            label: 'Edit',
            color: 'blue',
            onClick: handleEdit
          },
        ]}
        emptyState={
          <div className="text-center py-12">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <FileText className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No parents found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm !== ''
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by adding a new parent.'
              }
            </p>
          </div>
        }
      />
    </Card>
  );
};

export default ParentDataTable;