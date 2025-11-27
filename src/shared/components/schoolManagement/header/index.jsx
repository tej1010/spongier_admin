import { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import CommonHeader from '../../../ui/commonHeader';
import Button from '../../../ui/button';
import { exportUsers } from '../../../../api/userManagement';
import { showToast } from '../../../ui/toaster/showToast';

// Map API parent data to UI format
const mapApiSchoolToUi = (school) => ({
  id: school._id,
  sName: school.sName || school.name || '',
  sEmail: school.sEmail || school.email || '',
  sPhone: school.sPhone || school.phone || '',
  website: school.oUserDetails?.website || school.website || '',
  principalName: school.oUserDetails?.principalName || school.principalName || '',
  principalEmail: school.oUserDetails?.principalEmail || school.principalEmail || '',
  principalPhone: school.oUserDetails?.principalPhone || school.principalPhone || '',
  vicePrincipalName: school.oUserDetails?.vicePrincipalName || school.vicePrincipalName || '',
  vicePrincipalEmail: school.oUserDetails?.vicePrincipalEmail || school.vicePrincipalEmail || '',
  establishedYear: school.oUserDetails?.establishedYear || school.establishedYear || '',
  schoolType: school.oUserDetails?.schoolType || school.schoolType || 'private',
  affiliationBoard: school.oUserDetails?.affiliationBoard || school.affiliationBoard || 'CBSE',
  totalStudents: school.oUserDetails?.totalStudents || school.totalStudents || '',
  totalTeachers: school.oUserDetails?.totalTeachers || school.totalTeachers || '',
  facilities: school.oUserDetails?.facilities || school.facilities || [],
  description: school.oUserDetails?.description || school.description || '',
  // Address fields
  address: school.oAddress?.address || school.address || '',
  city: school.oAddress?.city || school.city || '',
  state: school.oAddress?.state || school.state || '',
  pincode: school.oAddress?.pincode || school.pincode || '',
  // Status
  eStatus: school.eStatus || school.status || 'active',
});

const SchoolManagementHeader = ({ setModal, setSelectedSchool }) => {
  const [isExporting, setIsExporting] = useState(false);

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

  const downloadCsv = (headers, rows, baseName = 'schools_export') => {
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
      const params = { userRole: 'teacher' }; // Changed from 'teacher' to 'school' to get school data
      const res = await exportUsers(params);
      const schoolsData = res?.data?.data?.results || [];

      if (!schoolsData.length) {
        showToast('No schools data to export', 'e');
        return;
      }

      const transformed = schoolsData.map(mapApiSchoolToUi);

      const headers = [
        'School ID',
        'School Name',
        'Email',
        'Phone',
        'Website',
        'Principal Name',
        'Principal Email',
        'Principal Phone',
        'Vice Principal Name',
        'Vice Principal Email',
        'Established Year',
        'School Type',
        'Affiliation Board',
        'Total Students',
        'Total Teachers',
        'Facilities',
        'Description',
        'Address',
        'City',
        'State',
        'Pincode',
        'Status',
        'Created At'
      ];

      const rows = transformed.map((school) => [
        school.id || '',
        school.sName || '',
        school.sEmail || '',
        school.sPhone || '',
        school.website || '',
        school.principalName || '',
        school.principalEmail || '',
        school.principalPhone || '',
        school.vicePrincipalName || '',
        school.vicePrincipalEmail || '',
        school.establishedYear || '',
        school.schoolType || '',
        school.affiliationBoard || '',
        school.totalStudents || '',
        school.totalTeachers || '',
        Array.isArray(school.facilities) ? school.facilities.join(', ') : '',
        school.description || '',
        school.address || '',
        school.city || '',
        school.state || '',
        school.pincode || '',
        school.eStatus || '',
        formatDateForExport(school.dCreatedAt) || ''
      ]);

      const filename = downloadCsv(headers, rows, 'schools_export');
      showToast(`Schools data exported successfully to ${filename}`, 's');
    } catch (error) {
      showToast(`Export failed: ${error.message}`, 'e');
    } finally {
      setIsExporting(false);
    }
  };

  const handleAddSchoolClick = () => {
    // Clear the selected school first
    if (setSelectedSchool) {
      setSelectedSchool(null);
    }
    // Then open the modal
    setModal();
  };

  return (
    <CommonHeader
      title="School Management"
      subtitle="Manage all schools on your platform"
      rightContent={
        <>
          <Button
            variant="outline"
            icon={Download}
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </Button>
          <Button
            icon={Plus}
            onClick={handleAddSchoolClick}
          >
            Add School
          </Button>
        </>
      }
    />
  );
};

export default SchoolManagementHeader;
