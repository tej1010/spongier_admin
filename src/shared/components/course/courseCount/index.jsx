import { useQuery } from "@tanstack/react-query";
import { getCourseDashboard } from "../../../../api/course";
import StateCard from "../../../ui/stateCard";

export default function CourseCount() {
 const { data: courseDashboard } = useQuery({
 queryKey: ['getCourseDashboard'],
 queryFn: getCourseDashboard,
 select: (data) => {
    const obj = data?.data?.data || {};
    return [
      { value: obj?.grades || 0, label: 'Grades' },
      { value: obj?.subjects || 0, label: 'Subjects' },
      { value: obj?.terms || 0, label: 'Terms' },
      { value: obj?.videos || 0, label: 'Videos' },
      { value: obj?.resources || 0, label: 'Resources' },
    ]
  }
  });
  return (
    <StateCard stats={courseDashboard} gridCols = {"grid-cols-1 md:grid-cols-5"} />
  )
}
