import { Suspense, useRef, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './sidebar';
import Header from './header';
import { allRoutes } from '../../shared/constants';
import Loader from '../../shared/ui/loader';
import { getUserDetail } from '../../api/auth';
import { useQuery } from '@tanstack/react-query';

const PrivateLayout = () => {
  const mainRef = useRef(null);
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['getUserDetail'],
    queryFn: getUserDetail,
    select: (d) => d?.data?.data,
  });

  const token = localStorage.getItem('accessToken');

  if (!token) {
    navigate(allRoutes?.login, { replace: true });
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header user={user} />
        <main ref={mainRef} className="flex-1 overflow-auto">
          <div className="p-6 h-full">
            <Suspense
              fallback={
                <div className="flex justify-center items-center h-full">
                  <Loader color="red" />
                </div>
              }
            >
              <Outlet context={{ mainRef, user }} />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
};

export default PrivateLayout;
