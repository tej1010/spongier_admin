import { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import CommonHeader from '../../../ui/commonHeader';
import Button from '../../../ui/button';
import { exportUsers } from '../../../../api/userManagement';
import { showToast } from '../../../ui/toaster/showToast';

// Map API parent data to UI format
const mapApiParentToUi = (parent) => ({
  id: parent._id,
  name: parent.sName || 'N/A',
  email: parent.sEmail || 'N/A',
  phone: parent.sPhone || 'N/A',
  role: parent.eRole || 'parent',
  isEmailVerified: parent.bIsEmailVerified || false,
  status: parent.eStatus || 'inactive',
  joinDate: parent.dCreatedAt,
  lastActivity: parent.dUpdatedAt,
  address: parent.oAddress ?
    `${parent.oAddress.address || ''}, ${parent.oAddress.city || ''}, ${parent.oAddress.state || ''} ${parent.oAddress.pincode || ''}`
    : 'N/A',
  alternatePhone: parent.oUserDetails?.alternatePhone || 'N/A',
  occupation: parent.oUserDetails?.occupation || 'N/A',
  relationship: parent.oUserDetails?.relationship || 'N/A',
  preferredLanguage: parent.oUserDetails?.preferredLanguage || 'N/A',
  subscriptionPlan: parent.iSubscriptionId?.ePlan || 'N/A',
  trialEndDate: parent.iSubscriptionId?.dTrialEndDate || 'N/A',
});

const ParentManagementHeader = ({ setModal, setEditingParent }) => {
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

  const downloadCsv = (headers, rows, baseName = 'parents_export') => {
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
      const params = { userRole: 'parent' };
      const res = await exportUsers(params);
      const parentsData = res?.data?.data?.results || [];

      if (!parentsData.length) {
        showToast('No parents data to export', 'e');
        return;
      }

      const transformed = parentsData.map(mapApiParentToUi);

      const headers = [
        'Parent ID',
        'Name',
        'Email',
        'Phone',
        'Alternate Phone',
        'Status',
        'Email Verified',
        'Address',
        'Occupation',
        'Relationship',
        'Preferred Language',
        'Subscription Plan',
        'Trial End Date',
        'Join Date',
        'Last Activity'
      ];

      const rows = transformed.map((parent) => [
        parent.id || '',
        parent.name || '',
        parent.email || '',
        parent.phone || '',
        parent.alternatePhone || '',
        parent.status || '',
        parent.isEmailVerified ? 'Yes' : 'No',
        parent.address || '',
        parent.occupation || '',
        parent.relationship || '',
        parent.preferredLanguage || '',
        parent.subscriptionPlan || '',
        formatDateForExport(parent.trialEndDate),
        formatDateForExport(parent.joinDate),
        formatDateForExport(parent.lastActivity),
      ]);

      const filename = downloadCsv(headers, rows, 'parents_export');
      showToast(`Parents data exported successfully to ${filename}`, 's');
    } catch (error) {
      showToast(`Export failed: ${error.message}`, 'e');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <CommonHeader
      title="Parent Management"
      subtitle="Manage all parents on your platform"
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
            onClick={() => {
              setEditingParent(null);
              setModal(true); // Changed from setModal({ isOpen: true, parent: null }) to setModal(true)
            }}
          >
            Add Parent
          </Button>
        </>
      }
    />
  );
};

export default ParentManagementHeader;