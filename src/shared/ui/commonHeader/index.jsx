const CommonHeader = ({ title, subtitle, rightContent }) => {
  return (
    <div className="flex items-center justify-between">
      {/* Left section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
      </div>

      {/* Right section (dynamic buttons/controls) */}
      <div className="flex space-x-3">
        {rightContent}
      </div>
    </div>
  );
};

export default CommonHeader;