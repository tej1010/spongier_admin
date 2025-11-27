import { useContext } from 'react'
import Card from '../../../components/card'
import { CourseContext } from '../../../../context/course/CourseContext';

const CourseHeader = () => {
  const { courseDashbord } = useContext(CourseContext)

  return (

    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
      <Card>
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-600">{courseDashbord?.grades || '0'}</div>
          <div className="text-sm text-gray-600 mt-1">Grades</div>
        </div>
      </Card>
      <Card>
        <div className="text-center">
          <div className="text-3xl font-bold text-green-600">{courseDashbord?.subjects || '0'}</div>
          <div className="text-sm text-gray-600 mt-1">Subjects</div>
        </div>
      </Card>
      <Card>
        <div className="text-center">
          <div className="text-3xl font-bold text-purple-600">{courseDashbord?.terms || '0'}</div>
          <div className="text-sm text-gray-600 mt-1">Terms</div>
        </div>
      </Card>
      <Card>
        <div className="text-center">
          <div className="text-3xl font-bold text-orange-600">{courseDashbord?.videos || '0'}</div>
          <div className="text-sm text-gray-600 mt-1">Videos</div>
        </div>
      </Card>
      <Card>
        <div className="text-center">
          <div className="text-3xl font-bold text-red-600">{courseDashbord?.resources || '0'}</div>
          <div className="text-sm text-gray-600 mt-1">Resources</div>
        </div>
      </Card>
    </div>
  )
}

export default CourseHeader