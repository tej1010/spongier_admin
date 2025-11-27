import { Download, Plus } from 'lucide-react';
import CommonHeader from '../../../ui/commonHeader';
import Button from '../../../ui/button';
import { useStudent } from "../../../../context/student";

const Header = () => {
  const { handleExport, isExporting, setShowAddModal, setEditingStudent } = useStudent();
  return (
    <CommonHeader
      title="Student Management"
      subtitle="Manage all students on your platform"
      rightContent={(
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
              setEditingStudent(null);
              setShowAddModal(true);
            }}
          >
            Add Student
          </Button>
        </>
      )}
    />
  );
};

export default Header;