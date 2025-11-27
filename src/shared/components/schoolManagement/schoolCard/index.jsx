import { useQuery } from '@tanstack/react-query';
import StateCard from "../../../ui/stateCard";
import { getStatistics } from '../../../../api/userManagement';
import { showToast } from '../../../ui/toaster/showToast';

const TeacherStatsCards = () => {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['teacherStats'],
    queryFn: () => getStatistics({ userRole: 'teacher' }).then(res => res.data),
    onError: (err) => {
      showToast(err?.response?.data?.message, 'e');
    },
    refetchOnWindowFocus: true,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="bg-white rounded-lg shadow p-6">
            <div className="text-center animate-pulse">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="text-center text-red-500 p-4">
        Failed to load teacher statistics
      </div>
    );
  }

  const items = [
    { value: stats?.totalUsers || 0, label: 'Total Teachers' },
    { value: stats?.trialUsers || 0, label: 'Trial Teachers' },
    { value: stats?.activeUsers || 0, label: 'Active Teachers' },
    { value: stats?.inactiveUsers || 0, label: 'Inactive Teachers' },
    // { value: stats?.deletedUsers || 0, label: 'Deleted Parents' },
  ];

  return <StateCard stats={items} gridCols="grid-cols-1 md:grid-cols-4" />;
};

export default TeacherStatsCards;