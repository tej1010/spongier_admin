import { MailCheck, MailWarning } from "lucide-react";
import { getEmailStatusColor, getEmailStatusText, getStatusColor, getStatusIcon, getStatusText } from "../../utils/statusUtils";

// Status Badge Component
const StatusBadge = ({ status, className = "" }) => {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(
        status
      )} ${className}`}
    >
      {getStatusIcon(status)}
      {getStatusText(status)}
    </div>
  );
};

// Email verification icon component
const EmailStatusIcon = ({ isVerified }) => {
  return isVerified ? (
    <MailCheck size={14} className="text-green-600" />
  ) : (
    <MailWarning size={14} className="text-yellow-600" />
  );
};

// Email Status Badge Component
const EmailStatusBadge = ({ isVerified, className = "" }) => {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${getEmailStatusColor(
        isVerified
      )} ${className}`}
    >
      <EmailStatusIcon isVerified={isVerified} />
      {getEmailStatusText(isVerified)}
    </div>
  );
};

export { StatusBadge, EmailStatusBadge };
