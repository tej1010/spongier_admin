import React from 'react';
import { Edit, FileText } from 'lucide-react';
import { EmailStatusBadge, PlanStatusBadge } from '../../../utils/statusUtils';
import ToggleSwitch from '../../../ui/toggleSwitch';
import DataTable from '../../../ui/dataTable';

const StudentTable = ({
  columns,
  data,
  loading,
  selectedStudents,
  onSelectionChange,
  onPageChange,
  onPageSizeChange,
  currentPage,
  pageSize,
  totalItems,
  //   onView,
  onEdit,
  // onDelete,
  //   onSendEmail,
  onActivateDeactivate,
  searchTerm,
  filterStatus,
  filterSubscription
}) => {
  const [selectionResetKey, setSelectionResetKey] = React.useState(0);
  // Define columns for the DataTable
  const tableColumns = React.useMemo(() => columns || [
    {
      key: 'name',
      header: 'Student',
      render: (student) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 font-medium text-sm">
              {student?.name.split(' ').map(n => n[0]).join('')}
            </span>
          </div>
          <div>
            <div className="font-medium text-gray-900">{student?.name}</div>
            <div className="text-sm text-gray-600">{student?.email}</div>
            <div className="text-sm text-gray-600">{student?.phone}</div>
          </div>
        </div>
      ),
      sortable: true,
      center: true
    },
    {
      key: 'isEmailVerified',
      header: 'Email Verified',
      render: (student) => (
        <EmailStatusBadge isVerified={student?.isEmailVerified} />
      ),
      sortable: true,
      center: true
    },
    {
      key: 'plan',
      header: 'Plan',
      render: (student) => (
        <PlanStatusBadge plan={student?.iSubscriptionId?.ePlan} />
      ),
      sortable: true,
      center: true
    },
    {
      key: 'joinDate',
      header: 'Join Date',
      render: (student) => (
        new Date(student?.joinDate).toLocaleDateString()
      ),
      sortable: true,
      center: true
    },
    // {
    //   key: 'status',
    //   header: 'Status',
    //   render: (student) => (
    //     <StatusBadge status={student.status} />
    //   ),
    //   sortable: true,
    //   center: true
    // },
    {
      key: 'statusToggle',
      header: 'Status Toggle',
      render: (student) => {
        const statusString = String(student?.status || '').toLowerCase();
        const isDeleted = statusString === 'deleted';
        const isActive = statusString === 'active';
        const handleToggle = async (checked) => {
          if (!onActivateDeactivate) return;
          try {
            const result = onActivateDeactivate(student?.id, checked ? 'activate' : 'deactivate');
            if (result && typeof result.then === 'function') {
              await result;
            }
          } finally {
            // bump key to instruct DataTable to clear selection
            setSelectionResetKey(k => k + 1);
          }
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
      center: true
    },

  ], [columns, onActivateDeactivate]);

  return (
    <DataTable
      columns={tableColumns}
      data={data}
      selectedRowsProp={selectedStudents}
      selectable={true}
      pagination={true}
      pageSize={pageSize}
      totalItems={totalItems}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      currentPage={currentPage}
      loading={loading}
      onSelectionChange={onSelectionChange}
      selectionResetKey={selectionResetKey}
      serverSide={true}
      actions={[
        { icon: <Edit size={16} />, label: 'Edit', color: 'blue', onClick: (student) => onEdit(student) },
        // { icon: <Eye size={16} />, label: 'View', color: 'green', onClick: (student) => onView(student) },
        // { icon: <Trash2 size={16} />, label: 'Delete', color: 'red', onClick: (student) => onDelete(student.id) },
        // { icon: <Mail size={16} />, label: 'Send Email', color: 'indigo', onClick: (student) => onSendEmail(student) },
        // {
        //   label: student => student.status === 'active' ? 'Deactivate' : 'Activate',
        //   icon: student => student.status === 'active' ? <UserX size={16} /> : <UserCheck size={16} />,
        //   color: student => student.status === 'active' ? 'red' : 'teal',
        //   onClick: (student) => onActivateDeactivate(student.id, student.status === 'active' ? 'deactivate' : 'activate')
        // },
      ]}
      emptyState={
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 text-gray-400">
            <FileText className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No students found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || filterStatus !== null || filterSubscription !== null
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by adding a new student.'
            }
          </p>
        </div>
      }
    />
  );
};

export default StudentTable;