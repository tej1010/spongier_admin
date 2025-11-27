import { useState } from 'react'
import Header from '../../../shared/components/course/header';
import { Outlet } from 'react-router-dom';
import Breadcrumbs from '../../../shared/ui/breadcrumb';
import FiltersCourse from '../../../shared/components/course/serchFilter';
import { useScrollContainer } from '../../../shared/components/useScorllContainer';
import CourseCount from '../../../shared/components/course/courseCount';
import { getPayloadCourse } from '../../../shared/utils';

export default function CourseManagement() {
  const { mainRef } = useScrollContainer();
  const [payload, setPayload] = useState(getPayloadCourse)
  const [modal, setModal] = useState({ isOpen: false, grade: undefined });
  const [nameBreadcrumbs, setNameBreadcrumbs] = useState([
    { key: "courses", label: 'Grades' },
    { key: "subjects", label: 'Subjects' },
    { key: "terms", label: 'Terms' },
    { key: "videos", label: 'Videos' },
    { key: 'resources', label: 'Resources' }
  ])

  return (
    <div className="space-y-6">
      <Header setModal={setModal} />
      <CourseCount />
      <FiltersCourse payload={payload} setPayload={setPayload} />
      <Breadcrumbs hierarchy={nameBreadcrumbs} setNameBreadcrumbs={setNameBreadcrumbs} />
      <Outlet context={{ modal, setModal, mainRef, setNameBreadcrumbs, payload }} />
    </div>
  )
}
