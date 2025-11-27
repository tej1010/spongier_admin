import Card from "../card";

const StateCard = (props) => {
  const {
    stats = [],
    gridCols = 'grid-cols-1 md:grid-cols-4', // Default grid columns
    gap = 'gap-6' // Default gap
  } = props;

  const colorMap = ['text-blue-600', 'text-green-600', 'text-purple-600', 'text-orange-600', 'text-red-600'];
  const gridClasses = `grid ${gridCols} ${gap}`;

  return (
    <div className={gridClasses}>
      {stats?.map(({ value, label }, index) => (
        <Card key={label}>
          <div className="text-center">
            <div className={`text-3xl font-bold ${colorMap[index] || 'text-gray-600'}`}>
              {value || '0'}
            </div>
            <div className="text-sm text-gray-600 mt-1">{label}</div>
          </div>
        </Card>
      ))}
    </div>
  )
}

export default StateCard;