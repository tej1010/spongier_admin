import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit, FileText } from 'lucide-react';
import DataTable from '../../../ui/dataTable';
import ToggleSwitch from '../../../ui/toggleSwitch';
import { getUsersList, setUserStatus } from '../../../../api/userManagement';
import Card from '../../../ui/card';
import { EmailStatusBadge } from '../../../utils/statusUtils';
import { showToast } from '../../../ui/toaster/showToast';

const mapApiTeacherToUi = (teacher) => ({
  id: teacher._id,
  name: teacher.sName || 'N/A',
  email: teacher.sEmail || 'N/A',
  phone: teacher.sPhone || 'N/A',
  isEmailVerified: teacher.bIsEmailVerified || false,
  status: teacher.eStatus,
  joinDate: teacher.dCreatedAt,
});

const SchoolDataTable = ({ onEditSchool, searchTerm, filters, onSelectionChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedSchools, setSelectedSchools] = useState([]);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(selectedSchools);
    }
  }, [selectedSchools, onSelectionChange]);

  const schoolsQueryKey = [
    'schools',
    currentPage,
    pageSize,
    searchTerm || undefined,
    filters?.status || undefined,
    filters?.isEmailVerified || undefined,
    filters?.ePlan || undefined,
    filters?.datefrom || undefined,
    filters?.dateto || undefined,
  ];

  const { data: schoolsResponse, isLoading } = useQuery({
    queryKey: schoolsQueryKey,
    queryFn: () => {
      const offset = (currentPage - 1) * pageSize;
      return getUsersList({
        start: offset,
        limit: pageSize,
        search: searchTerm || undefined,
        eStatus: filters?.status || undefined,
        isEmailVerified: filters?.isEmailVerified || undefined,
        ePlan: filters?.ePlan || undefined,
        datefrom: filters?.datefrom || undefined,
        dateto: filters?.dateto || undefined,
        role: 'teacher',
      });
    },
  });

  const setStatusMutation = useMutation({
    mutationFn: ({ id, status }) => setUserStatus(id, status),
    onSuccess: (res) => {
      showToast(res?.data?.message, 's');
      queryClient.invalidateQueries({ queryKey: ['teacherStats'] });
      queryClient.invalidateQueries({ queryKey: ['schools'] });
    },
    onError: (error) => {
      showToast(error?.response?.data?.message, 'e');
    },
  });

  const handleActivateDeactivate = (id, action) => {
    return setStatusMutation.mutateAsync({ id, status: action });
  };

  const handleEdit = (school) => {
    // Find the raw object from API results (not the mapped one)
    const rawSchool = schoolsResponse?.data?.results?.find(
      (item) => item._id === school.id
    );
    if (onEditSchool) {
      onEditSchool(rawSchool || school);
    }
  };

  const schools = useMemo(() => {
    if (!schoolsResponse?.data?.results) return [];
    return schoolsResponse.data.results.map(mapApiTeacherToUi);
  }, [schoolsResponse]);

  const totalCount = schoolsResponse?.data?.total || 0;

  const columns = [
    {
      key: 'name',
      header: 'School',
      render: (school) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 font-medium text-sm">
              {school?.name?.split(' ').map(n => n[0]).join('') || 'N/A'}
            </span>
          </div>
          <div>
            <div className="font-medium text-gray-900">{school?.name}</div>
            <div className="text-sm text-gray-600">{school?.email}</div>
            <div className="text-sm text-gray-600">{school?.phone}</div>
          </div>
        </div>
      ),
      sortable: true,
      center: true,
    },
    {
      key: 'isEmailVerified',
      header: 'Email Verified',
      render: (school) => (
        <EmailStatusBadge isVerified={school?.isEmailVerified} />
      ),
      sortable: true,
      center: true,
    },
    {
      key: 'joinDate',
      header: 'Join Date',
      render: (school) => (
        new Date(school?.joinDate).toLocaleDateString()
      ),
      sortable: true,
      center: true,
    },
    {
      key: 'statusToggle',
      header: 'Status Toggle',
      render: (school) => {
        const statusString = String(school?.status || '').toLowerCase();
        const isDeleted = statusString === 'deleted';
        const isActive = statusString === 'active';
        const handleToggle = async (checked) => {
          await handleActivateDeactivate(school?.id, checked ? 'active' : 'inactive');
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
        data={schools}
        loading={isLoading || setStatusMutation.isLoading}
        selectedRowsProp={selectedSchools}
        selectable={true}
        pagination={true}
        pageSize={pageSize}
        totalItems={totalCount}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
        currentPage={currentPage}
        onSelectionChange={setSelectedSchools}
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
            <h3 className="mt-2 text-sm font-medium text-gray-900">No schools found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm !== ''
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by adding a new school.'
              }
            </p>
          </div>
        }
      />
    </Card>
  );
};

export default SchoolDataTable;
