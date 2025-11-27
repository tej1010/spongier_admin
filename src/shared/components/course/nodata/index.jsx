import { FileText } from 'lucide-react';

const NoDataFoundCourse = ({ message = "No data found." }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center text-gray-500">
      <FileText className="h-12 w-12 mx-auto mb-4" />
      <p className="text-lg font-medium">{message}</p>
    </div>
  );
};

export default NoDataFoundCourse;
