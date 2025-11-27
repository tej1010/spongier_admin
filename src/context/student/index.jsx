import { useContext, useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { bulkChangeUserStatus, deleteUser, exportUsers, getStatistics, getUsersList, setUserStatus } from '../../api/userManagement';
import { showToast } from '../../shared/ui/toaster/showToast';
import Button from '../../shared/ui/button';
import StudentContext from './StudentContext';

export const useStudent = () => useContext(StudentContext);

const StudentProvider = ({ children }) => {

  // Consolidated UI state in a single payload
  const [payload, setPayload] = useState({
    searchTerm: '',
    filterStatus: null,
    filterSubscription: null,
    filterIsEmailVerified: null,
    filterEPlan: null,
    selectedStudents: [],
    showAddModal: false,
    editingStudent: null,
    currentPage: 1,
    pageSize: 10,
    dateRange: [null, null],

    // Delete modal state
    showDeleteModal: false,
    studentToDelete: null,

    // Export state
    isExporting: false,
  });

  // Destructure payload for convenient local use (kept multi-line for readability)
  const {
    searchTerm,
    filterStatus,
    filterSubscription,
    filterIsEmailVerified,
    filterEPlan,
    selectedStudents,
    showAddModal,
    editingStudent,
    currentPage,
    pageSize,
    dateRange,
    showDeleteModal,
    studentToDelete,
    isExporting,
  } = payload;

  const [startDate, endDate] = dateRange;

  // Helper setter wrappers to preserve the external API used by consumers
  // Simple scalar setters
  const setSearchTerm = (value) => setPayload((p) => ({ ...p, searchTerm: value }));
  const setFilterStatus = (value) => setPayload((p) => ({ ...p, filterStatus: value }));
  const setFilterSubscription = (value) => setPayload((p) => ({ ...p, filterSubscription: value }));
  const setFilterIsEmailVerified = (value) => setPayload((p) => ({ ...p, filterIsEmailVerified: value }));
  const setFilterEPlan = (value) => setPayload((p) => ({ ...p, filterEPlan: value }));

  // Array/setters with updater support
  const setSelectedStudents = (updater) =>
    setPayload((p) => ({
      ...p,
      selectedStudents: typeof updater === 'function' ? updater(p.selectedStudents) : updater,
    }));

  // Modal / editing related setters
  const setShowAddModal = (value) => setPayload((p) => ({ ...p, showAddModal: value }));
  const setEditingStudent = (value) => setPayload((p) => ({ ...p, editingStudent: value }));

  // Pagination / filtering setters
  const setCurrentPage = (value) => setPayload((p) => ({ ...p, currentPage: value }));
  const setPageSize = (value) => setPayload((p) => ({ ...p, pageSize: value }));
  const setDateRange = (value) => setPayload((p) => ({ ...p, dateRange: value }));

  // Delete modal related setters
  const setShowDeleteModal = (value) => setPayload((p) => ({ ...p, showDeleteModal: value }));
  const setStudentToDelete = (value) => setPayload((p) => ({ ...p, studentToDelete: value }));

  // Misc
  const setIsExporting = (value) => setPayload((p) => ({ ...p, isExporting: value }));

  const queryClient = useQueryClient();

  // Helpers for common UI interactions
  const handleSearch = (term) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (update) => {
    setDateRange(update);
    setCurrentPage(1);
  };

  const formatDate = (date) => (date ? format(date, 'yyyy-MM-dd') : undefined);

  const studentsQueryKey = [
    'students',
    currentPage,
    pageSize,
    searchTerm || undefined,
    filterStatus?.value ?? undefined,
    filterSubscription?.value ?? undefined,
    filterIsEmailVerified?.value ?? undefined,
    filterEPlan?.value ?? undefined,
    formatDate(startDate),
    formatDate(endDate),
  ];

  const { data: studentsResponse, isLoading: isStudentsLoading } = useQuery({
    queryKey: studentsQueryKey,
    queryFn: () => {
      // Convert 1-based page to 0-based offset for backend
      const offset = (currentPage - 1) * pageSize;
      return getUsersList({
        start: offset, // Send 0-based offset to backend
        limit: pageSize,
        search: searchTerm || undefined,
        eStatus: filterStatus?.value || undefined,
        subscription: filterSubscription?.value || undefined,
        // Pass email verified filter to API if available
        isEmailVerified: filterIsEmailVerified?.value || undefined,
        ePlan: filterEPlan?.value || undefined,
        datefrom: formatDate(startDate),
        dateto: formatDate(endDate),
        role: 'student',
      });
    },
  });

  const { data: statisticsResponse, isLoading: isStatsLoading } = useQuery({
    queryKey: ['student-statistics'],
    queryFn: () => getStatistics({ userRole: 'student' }),
  });

  // Mutation to delete a student
  const deleteStudentMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'], refetchType: 'all' });
      queryClient.invalidateQueries({ queryKey: ['student-statistics'], refetchType: 'all' });

      // Notify user of successful deletion
      showToast(`${studentToDelete?.name || 'Student'} deleted successfully`, 's');

      setShowDeleteModal(false);
      setStudentToDelete(null);
      setSelectedStudents((prev) => prev.filter((id) => id !== studentToDelete?.id));
    },
    onError: (error) => {
      showToast(`Failed to delete student: ${error?.response?.data?.message || error?.message || 'Unknown error'}`, 'e');
      setShowDeleteModal(false);
      setStudentToDelete(null);
    },
  });

  // Map API student object to UI-friendly shape
  const mapApiStudentToUi = (student) => ({
    id: student._id,
    name: student.sName || 'N/A',
    email: student.sEmail || 'N/A',
    phone: student.sPhone || 'N/A',
    role: student.eRole || 'student',
    isEmailVerified: student.bIsEmailVerified || false,
    isActive: student.bIsActive || false,
    isDeleted: student.bDelete || false,
    bDelete: student.bDelete || false,
    joinDate: student.dCreatedAt,
    lastActivity: student.dUpdatedAt,
    school: 'Not Specified',
    parentName: 'Not Assigned',
    subscriptionStatus: student.bIsActive ? 'active' : 'inactive',
    enrolledCourses: 0,
    status: student.eStatus,
  });

  const transformedStudents = useMemo(() => {
    if (!studentsResponse?.data?.results) return [];
    return studentsResponse.data.results.map(mapApiStudentToUi);
  }, [studentsResponse]);

  const totalCount = studentsResponse?.data?.total || 0;

  // Consolidated statistics used by the UI. Prefer server-provided stats when available.
  const stats = useMemo(() => {
    const apiData = statisticsResponse?.data;
    if (apiData) {
      return {
        total: apiData.totalUsers ?? 0,
        active: apiData.activeUsers ?? 0,
        inactive: apiData.inactiveUsers ?? 0,
        trial: apiData.trialUsers ?? 0,
        deletedUsers: apiData.deletedUsers ?? 0,
      };
    }

    const totalStudents = totalCount;
    const activeStudents = transformedStudents.filter((s) => s.status === 'active').length;
    const inactiveStudents = transformedStudents.filter((s) => s.status === 'inactive').length;
    const trialUsers = transformedStudents.filter((s) => s.subscriptionStatus === 'trial').length;
    const deletedUsers = transformedStudents.filter((s) => s.status === 'deleted').length;
    return { total: totalStudents, active: activeStudents, inactive: inactiveStudents, trial: trialUsers, deletedUsers: deletedUsers };
  }, [statisticsResponse, transformedStudents, totalCount]);

  // Use server-provided filtering only
  const filteredStudents = transformedStudents;

  // Export functionality
  // `isExporting` is stored in `payload`

  const formatDateForExport = (dateString) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return '';
    }
  };

  const escapeCSVField = (field) => {
    if (field === null || field === undefined) return '';
    const stringField = String(field);
    if (stringField.includes(',') || stringField.includes('"') || stringField.includes('\n')) {
      return `"${stringField.replace(/"/g, '""')}"`;
    }
    return stringField;
  };

  const downloadCsv = (headers, rows, baseName = 'students_export') => {
    const content = [headers.map(escapeCSVField).join(','), ...rows.map((r) => r.map(escapeCSVField).join(','))].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `${baseName}_${timestamp}.csv`;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    return filename;
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const params = { userRole: 'student' };
      const res = await exportUsers(params);
      const studentsData = res?.data?.data?.results || [];
      if (!studentsData.length) {
        showToast('No students data to export', 'e');
        return;
      }

      const transformed = studentsData.map(mapApiStudentToUi);

      const headers = [
        'Student ID',
        'Name',
        'Email',
        'Phone',
        'Status',
        'Email Verified',
        'Subscription Status',
        'School',
        'Parent Name',
        'Join Date',
        'Last Activity',
        'Enrolled Courses',
      ];

      const rows = transformed.map((student) => [
        student.id || '',
        student.name || '',
        student.email || '',
        student.phone || '',
        student.status || '',
        student.isEmailVerified ? 'Yes' : 'No',
        student.subscriptionStatus || '',
        student.school || '',
        student.parentName || '',
        formatDateForExport(student.joinDate),
        formatDateForExport(student.lastActivity),
        student.enrolledCourses || 0,
      ]);

      const filename = downloadCsv(headers, rows, 'students_export');
      showToast(`Students data exported successfully to ${filename}`, 's');
    } catch (error) {
      showToast(`Export failed: ${error.message}`, 'e');
    } finally {
      setIsExporting(false);
    }
  };

  const statusMutation = useMutation({
    mutationFn: ({ studentId, action }) => setUserStatus(studentId, action),
    onSuccess: (data, { originalAction }) => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['student-statistics'] });
      showToast(`Student ${originalAction}d successfully`, 's');
    },
    onError: (error, { originalAction }) => {
      showToast(
        `Failed to ${originalAction} student: ${error.response?.data?.message || error.message || 'Unknown error'}`,
        'e',
      );
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });

  // Toggle a single student's active status
  const handleActivateDeactivate = (studentId, action) => {
    const status = action === 'activate' ? 'active' : 'inactive';
    statusMutation.mutate({ studentId, action: status, originalAction: action });
  };

  const handleDelete = (studentId) => {
    const student = filteredStudents.find((s) => s.id === studentId);
    if (student) {
      setStudentToDelete(student);
      setShowDeleteModal(true);
    }
  };

  const handleConfirmDelete = () => {
    if (studentToDelete) deleteStudentMutation.mutate(studentToDelete.id);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setStudentToDelete(null);
  };

  const bulkStatusMutation = useMutation({
    mutationFn: async ({ ids, status }) => bulkChangeUserStatus(ids, status, { userRole: 'student' }),
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['student-statistics'] });
      setSelectedStudents([]);
      showToast(
        `Students ${status === 'active' ? 'activated' : 'deactivated'} successfully`,
        's',
      );
    },
    onError: () => {
      showToast('Failed to update student status', 'e');
    },
  });

  const handleBulkAction = async (action) => {
    if (selectedStudents.length === 0) return;

    const status = action === 'activate' ? 'active' : 'inactive';
    const ids = selectedStudents.filter(Boolean);
    if (ids.length === 0) {
      showToast('No valid student IDs selected', 'e');
      return;
    }

    try {
      await bulkStatusMutation.mutateAsync({ ids, status });
    } catch {
      showToast('Failed to update student status', 'e');
    }
  };

  const renderBulkActions = () => {
    if (selectedStudents.length === 0) return null;
    return (
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleBulkAction('activate')}
          disabled={selectedStudents.length === 0}
        >
          Activate
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleBulkAction('deactivate')}
          disabled={selectedStudents.length === 0}
        >
          Deactivate
        </Button>
        <span className="text-sm text-gray-500 ml-2">{selectedStudents.length} selected</span>
      </div>
    );
  };

  const handleAddStudent = () => {
    setShowAddModal(false);
    setEditingStudent(null);
  };

  // const handleView = (student) => {
  //   console.log('View student:', student);
  // };

  const handleEdit = (student) => {
    // Find the original student data from the API response to get the complete structure
    const originalStudent = studentsResponse?.data?.results?.find(s => s._id === student.id) || {};
    const oUserDetails = originalStudent?.oUserDetails || originalStudent?.userDetails || {};
    const firstParent = Array.isArray(originalStudent?.aParents) && originalStudent.aParents.length > 0 ? originalStudent.aParents[0] : null;

    setEditingStudent({
      id: student.id,
      sName: originalStudent?.sName || student.name,
      sEmail: originalStudent?.sEmail || student.email,
      sPhone: originalStudent?.sPhone || student.phone,
      eStatus: originalStudent?.eStatus || student.status,
      oUserDetails: {
        password: '',
        dateOfBirth: oUserDetails?.dateOfBirth || '',
        schoolName: oUserDetails?.schoolName || originalStudent?.sSchool || '',
        grade: oUserDetails?.grade || '',
        section: oUserDetails?.section || '',
        rollNumber: oUserDetails?.rollNumber || '',
      },
      parentRelation: firstParent?.sRelation || '',
      parentName: firstParent?.sName || '',
      emergencyContact: firstParent?.sPhone || '',
      aParents: originalStudent?.aParents || [],
      ...originalStudent,
    });
    setShowAddModal(true);
  };

  // const handleSendEmail = (student) => {
  //   console.log('Send email to:', student.email);
  // };

  // Fixed handlePageChange to receive page number (1-based) instead of offset
  const handlePageChange = (page) => {
    setCurrentPage(page);
    setSelectedStudents([]);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setCurrentPage(1);
    setSelectedStudents([]);
  };

  // Reset page and selection when search or filters change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setCurrentPage(1);
      setSelectedStudents([]);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
    setSelectedStudents([]);
  }, [filterStatus, filterSubscription, filterIsEmailVerified, filterEPlan]);

  const value = {
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    filterSubscription,
    setFilterSubscription,
    filterIsEmailVerified,
    setFilterIsEmailVerified,
    filterEPlan,
    setFilterEPlan,
    selectedStudents,
    setSelectedStudents,
    showAddModal,
    setShowAddModal,
    editingStudent,
    setEditingStudent,
    currentPage,
    pageSize,
    dateRange,
    setDateRange,
    studentsResponse,
    isStudentsLoading,
    transformedStudents,
    filteredStudents,
    totalCount,
    statisticsResponse,
    isStatsLoading,
    stats,
    handleSearch,
    handleDateRangeChange,
    formatDate,
    handleExport,
    isExporting,
    handleActivateDeactivate,
    handleDelete,
    handleConfirmDelete,
    handleCancelDelete,
    handleAddStudent,
    // handleView,
    handleEdit,
    // handleSendEmail,
    handlePageChange,
    handlePageSizeChange,
    renderBulkActions,
    deleteStudentMutation,
    statusMutation,
    bulkStatusMutation,
    studentToDelete,
    showDeleteModal,
  };

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
};

export default StudentProvider;