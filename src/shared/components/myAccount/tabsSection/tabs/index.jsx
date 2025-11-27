import { User, Shield, Key } from 'lucide-react';
import PropTypes from 'prop-types';

const Tabs = ({ activeTab, setActiveTab }) => {
    return (
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
                    { id: 'profile', label: 'Profile Information', icon: User },
                    { id: 'password', label: 'Change Password', icon: Key },
                    { id: 'security', label: 'Login History', icon: Shield }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                    <tab.icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                ))}
        </nav>
      </div>
    )
}

export default Tabs

Tabs.propTypes = {
    activeTab: PropTypes.string.isRequired,
    setActiveTab: PropTypes.func.isRequired
};