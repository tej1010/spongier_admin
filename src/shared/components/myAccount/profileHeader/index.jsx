import PropTypes from 'prop-types';
import Card from '../../../ui/card';
import { Mail, Calendar, Phone, MapPin } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

const ProfileHeader = () => {
  const { user } = useOutletContext();

  return (
    <Card>
      <div className="flex items-center space-x-6">
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900">
            {user?.sName || 'N/A'}
          </h2>
          <p className="text-gray-600">{user?.sUsername || 'N/A'}</p>

          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
            {user?.sEmail && (
              <div className="flex items-center space-x-1">
                <Mail className="w-4 h-4" />
                <span>{user.sEmail}</span>
              </div>
            )}

            {user?.sMobNum && (
              <div className="flex items-center space-x-1">
                <Phone className="w-4 h-4" />
                <span>{user.sMobNum}</span>
              </div>
            )}

            {user?.sLocation && (
              <div className="flex items-center space-x-1">
                <MapPin className="w-4 h-4" />
                <span>{user.sLocation}</span>
              </div>
            )}

            {user?.dCreatedAt && (
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>Joined {new Date(user.dCreatedAt).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

ProfileHeader.propTypes = {
  user: PropTypes.shape({
    sName: PropTypes.string,
    sUsername: PropTypes.string,
    sEmail: PropTypes.string,
    sMobNum: PropTypes.string,
    dCreatedAt: PropTypes.string,
    eType: PropTypes.string,
  }),
};

export default ProfileHeader;