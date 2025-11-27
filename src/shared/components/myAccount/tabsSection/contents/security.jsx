import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Card from '../../../../ui/card';
import DataTable from '../../../../ui/dataTable';
import { getLoginHistory } from '../../../../../api/auth';
import { formattedDate } from '../../../../utils';
import { LoginStatusBadge } from '../../../../utils/statusUtils';

const Security = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['loginHistory', currentPage],
    queryFn: async () => {
      const startIndex = (currentPage - 1) * pageSize;
      const response = await getLoginHistory({
        start: startIndex,
        limit: pageSize,
      });
      return response?.data;
    },
  });

  const loginHistoryData = data?.results || [];
  const totalItems = data?.total || 0;
  const transformedData = loginHistoryData.map(item => ({
    ...item,
    id: item._id
  }));

  const columns = [
    {
      key: 'dCreatedAt',
      header: 'Date & Time',
      render: (item) => {
        const date = formattedDate(item.dCreatedAt);
        return <span className="text-gray-900">{date}</span>;
      },
    },
    {
      key: 'sIp',
      header: 'IP Address',
      render: (item) => {
        const ip = item.sIp?.replace('::ffff:', '') || '';
        return <span className="text-gray-600">{ip}</span>;
      },
    },
    {
      key: 'sOs',
      header: 'OS',
      render: (item) => {
        const deviceInfo = `${item.sOs || 'Unknown'}`;
        return <span className="text-gray-600">{deviceInfo}</span>;
      },
    },
    {
      key: 'eStatus',
      header: 'Status',
      render: (item) => {
        const status = item.eStatus || 'unknown';
        return <LoginStatusBadge status={status} />;
      },
    },
  ];

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const emptyState = (
    <div className="text-center py-12">
      <div className="mx-auto h-12 w-12 text-gray-400">
        <svg
          className="h-12 w-12 mx-auto"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      </div>
      <h3 className="mt-2 text-sm font-medium text-gray-900">No login history</h3>
      <p className="mt-1 text-sm text-gray-500">
        Your login activity will appear here.
      </p>
    </div>
  );

  if (isError) {
    return (
      <Card title="Login History" subtitle="Recent login activity for your account">
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 text-red-400">
            <svg
              className="h-12 w-12 mx-auto"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            Failed to load login history
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {error?.message || 'An error occurred while fetching data.'}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Login History" subtitle="Recent login activity for your account">
      <DataTable
        columns={columns}
        data={transformedData}
        loading={isLoading}
        pagination={true}
        pageSize={pageSize}
        currentPage={currentPage}
        totalItems={totalItems}
        serverSide={true}
        sortable={false}
        onPageChange={handlePageChange}
        emptyState={emptyState}
      />
    </Card>
  );
};

export default Security;