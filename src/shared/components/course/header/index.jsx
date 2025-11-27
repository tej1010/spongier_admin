import { Plus } from 'lucide-react';
import Button from '../../../ui/button';

import CommonHeader from '../../../ui/commonHeader';
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function CourseHeader({ setModal }) {
  const [btnText, setBtnText] = useState('Grade')
   const location = useLocation()
   useEffect(() => {
      if (location.pathname.includes('subjects') && !location.pathname.includes('terms') && !location.pathname.includes('videos') && !location.pathname.includes('resources')) {
        setBtnText('Subject')
      } else if (location.pathname.includes('terms') && !location.pathname.includes('videos') && !location.pathname.includes('resources')) {
        setBtnText('Term')
      } else if (location.pathname.includes('videos') && !location.pathname.includes('resources')) {
        setBtnText('Video')
      } else if (location.pathname.includes('resources')) {
        setBtnText('Resource')
      } else {
        setBtnText('Grade')
      }
   }, [location])

  return (
    <CommonHeader
      title="Course Management"
      subtitle="Manage the complete course"
      rightContent={
        <>
          {/* <Button variant="outline" icon={BookOpen}>
            Export Data
          </Button> */}
          <Button
            icon={Plus}
            onClick={() => setModal({ isOpen: true, grade: undefined })}
          >
            {`Add ${btnText}`}
          </Button>
        </>
      }
    />
  );
}
