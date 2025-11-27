import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import Logo from '../../assets/images/spongein-logo.svg';

import {
  // Home,
  Users,
  UserCheck,
  GraduationCap,
  BookOpen,
  TableOfContents,
  Settings,
  Menu,
  ListChecks,
} from "lucide-react";
import PropTypes from "prop-types";
import { allRoutes } from "../../shared/constants";

const Sidebar = ({ isCollapsed }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const menuItems = [
    // { icon: Home, label: "Dashboard", path: allRoutes.dashboard },
    { icon: Users, label: "Student Management", path: allRoutes.studentManagement },
    { icon: UserCheck, label: "Parent Management", path: allRoutes.parentManagement },
    { icon: GraduationCap, label: "School Management", path: allRoutes.schoolManagement },
    { icon: BookOpen, label: "Course Management", path: allRoutes.courseManagement },
    { icon: ListChecks, label: "Quiz Management", path: allRoutes.quiz },
    { icon: TableOfContents, label: "Content Management", path: allRoutes.contentManagement },
    { icon: Settings, label: "My Account", path: allRoutes.myAccount },
  ];

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button - Only show when menu is closed */}
      {isMobile && !isMobileMenuOpen && (
        <button
          onClick={toggleMobileMenu}
          className="fixed top-4 left-4 z-50 p-2 bg-[#151414] text-white rounded-lg shadow-lg lg:hidden"
          aria-label="Toggle menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      )}

      {/* Overlay */}
      {isMobile && isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar */}
      <div
        className={`bg-[#151414] shadow-lg transition-all duration-300 min-h-screen
          ${isMobile
            ? `fixed top-0 left-0 z-40 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} w-64`
            : `${isCollapsed ? "w-20" : "w-64"}`
          }`}
      >
        <div className="flex items-center justify-between p-4 border-b h-[85px]">
          <div className={`flex items-center space-x-3 ${isCollapsed && !isMobile ? "justify-center" : ""}`}>
            <img
              src={Logo}
              alt="Logo"
              className={`max-w-[180px] ${isCollapsed && !isMobile ? "max-w-[40px]" : ""}`}
            />
          </div>

          {/* Close button inside sidebar for mobile */}
          {/* {isMobile && (
            <button
              onClick={closeMobileMenu}
              className="p-2 text-white hover:bg-gray-700 rounded-lg lg:hidden"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )} */}
        </div>

        <nav className="mt-4">
          <ul className="space-y-1 px-2">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={isMobile ? closeMobileMenu : undefined}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                      isActive
                        ? "bg-[#E92A2A] text-white"
                        : "text-white hover:bg-gray-50 hover:text-gray-900"
                    }`
                  }
                  title={isCollapsed && !isMobile ? item.label : ""}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {(!isCollapsed || isMobile) && <span className="font-medium">{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
};

Sidebar.propTypes = {
  isCollapsed: PropTypes.bool,
  onToggleCollapse: PropTypes.func,
};

export default Sidebar;