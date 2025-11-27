import { useStudent } from "../../../../context/student";
import Card from "../../../ui/card";
import StateCard from "../../../ui/stateCard";

const StatsCards = () => {
  const { stats, isStatsLoading } = useStudent();

  const items = [
    { value: stats?.total || 0, label: 'Total Students' },
    { value: stats?.active || 0, label: 'Active Students' },
    { value: stats?.trial || 0, label: 'Trial Students' },
    { value: stats?.inactive || 0, label: 'Inactive Students' },
    // { value: stats?.deletedUsers || 0, label: 'Deleted Students' },
  ];

  if (isStatsLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx}>
            <div className="text-center animate-pulse">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return <StateCard stats={items} gridCols="grid-cols-1 md:grid-cols-4" />;
};

export default StatsCards;