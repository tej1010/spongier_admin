import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User, LogOut, Settings } from 'lucide-react';
import { logout } from '../../api/auth';
import { allRoutes } from '../../shared/constants';
import { Link, useNavigate } from 'react-router-dom';

const Header = ({ user }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationKey: ['logout'],
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      navigate(allRoutes.login, { replace: true });
    }
  });

  const handleLogout = () => {
    const refreshToken = localStorage.getItem('refreshToken') || null;
    mutate({ refreshToken });
  };

  return (
    <header className="bg-white shadow-sm border-b px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex-1 max-w-lg">
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative group">
            <button className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                {user?.avatar ? (
                  <img
                    src={user?.avatar}
                    alt={user?.sName || 'User'}
                    className="w-8 h-8 rounded-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }}
                  />
                ) : (
                  <User className="w-5 h-5 text-blue-600" />
                )}
              </div>
              <div className="text-left">
                <div className="text-sm font-medium text-gray-900">{user?.sName}</div>
                <div className="text-xs text-gray-500">
                  {user?.sEmail}
                </div>
              </div>
            </button>

            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              <Link to={allRoutes.myAccount}>
                <button className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
                  <Settings className="w-4 h-4" />
                  <span>Account Settings</span>
                </button>
              </Link>
              <button className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;