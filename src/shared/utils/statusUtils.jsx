import { CheckCircle, Crown, Gift, Trash2, XCircle, Check, X, Loader2 } from "lucide-react";

// Minimal status helpers: only ACTIVE, INACTIVE, DELETED
export const getStatusIcon = (status) => {
  if (!status) return null;

  const statusStr = status.toString().toUpperCase();

  switch (statusStr) {
    case 'ACTIVE':
    case 'Y':
      return <CheckCircle size={14} className="text-green-600" />;
    case 'INACTIVE':
    case 'I':
      return <XCircle size={14} className="text-red-600" />;
    case 'DELETED':
    case 'D':
      return <Trash2 size={14} className="text-red-600" />;
    case 'INPROGRESS':
    case 'P':
      return <Loader2 size={14} className="text-yellow-600 animate-spin" />;
    default:
      return null;
  }
};

export const getStatusColor = (status) => {
  if (!status) return "bg-gray-100 text-gray-800";

  const statusStr = status.toString().toUpperCase();

  switch (statusStr) {
    case 'ACTIVE':
    case 'Y':
      return "bg-green-100 text-green-800";
    case 'INACTIVE':
    case 'I':
      return "bg-red-100 text-red-800";
    case 'DELETED':
    case 'D':
      return "bg-red-100 text-red-800";
    case 'INPROGRESS':
    case 'P':
      return "bg-yellow-100 text-yellow-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export const getStatusText = (status) => {
  if (!status) return "";

  const statusStr = status.toString().toUpperCase();

  const statusMap = {
    'ACTIVE': 'Active',
    'Y': 'Active',
    'INACTIVE': 'Inactive',
    'I': 'Inactive',
    'DELETED': 'Deleted',
    'D': 'Deleted'
  };

  return statusMap[statusStr] || status;
};

export const StatusBadge = ({ status, className = "" }) => {
  const Icon = getStatusIcon(status);
  const colorClasses = getStatusColor(status);
  const displayText = getStatusText(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClasses} ${className}`}
    >
      {Icon}
      {displayText}
    </span>
  );
};

// Email verification helpers (second type)
export const getEmailStatusIcon = (isVerified) => {
  if (isVerified === true || isVerified === 'VERIFIED') {
    return <CheckCircle size={14} className="text-green-600" />;
  }
  return <XCircle size={14} className="text-gray-600" />;
};

export const getEmailStatusColor = (isVerified) => {
  if (isVerified === true || isVerified === 'VERIFIED') {
    return "bg-green-100 text-green-800";
  }
  return "bg-gray-100 text-gray-800";
};

export const getEmailStatusText = (isVerified) => {
  if (isVerified === true || isVerified === 'VERIFIED') return 'Email Verified';
  return 'Email Not Verified';
};

export const EmailStatusBadge = ({ isVerified, className = "" }) => {
  const Icon = getEmailStatusIcon(isVerified);
  const colorClasses = getEmailStatusColor(isVerified);
  const displayText = getEmailStatusText(isVerified);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClasses} ${className}`}
    >
      {Icon}
      {displayText}
    </span>
  );
};

// Plan status helpers
export const getPlanStatusIcon = (plan) => {
  const planStr = plan?.toString().toLowerCase() || 'freemium';

  switch (planStr) {
    case 'premium':
      return <Crown size={14} className="text-purple-600" />;
    case 'expired':
      return <XCircle size={14} className="text-red-600" />;
    case 'freemium':
    default:
      return <Gift size={14} className="text-blue-600" />;
  }
};

export const getPlanStatusColor = (plan) => {
  const planStr = plan?.toString().toLowerCase() || 'freemium';

  switch (planStr) {
    case 'premium':
      return 'bg-purple-100 text-purple-800';
    case 'expired':
      return 'bg-red-100 text-red-800';
    case 'freemium':
    default:
      return 'bg-blue-100 text-blue-800';
  }
};

export const getPlanStatusText = (plan) => {
  const planStr = plan?.toString().toLowerCase() || 'freemium';
  return planStr.charAt(0).toUpperCase() + planStr.slice(1);
};

export const PlanStatusBadge = ({ plan, className = "" }) => {
  const Icon = getPlanStatusIcon(plan);
  const colorClasses = getPlanStatusColor(plan);
  const displayText = getPlanStatusText(plan);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClasses} ${className}`}
    >
      {Icon}
      {displayText}
    </span>
  );
};

// Login status helpers
export const getLoginStatusIcon = (status) => {
  if (!status) return null;
  const statusStr = status.toString().toLowerCase();

  switch (statusStr) {
    case 'success':
      return <Check size={14} className="text-green-600" />;
    case 'failed':
      return <X size={14} className="text-red-600" />;
    default:
      return null;
  }
};

export const getLoginStatusColor = (status) => {
  if (!status) return 'bg-gray-100 text-gray-800';
  const statusStr = status.toString().toLowerCase();

  switch (statusStr) {
    case 'success':
      return 'bg-green-100 text-green-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const getLoginStatusText = (status) => {
  if (!status) return 'Unknown';
  const statusStr = status.toString().toLowerCase();

  switch (statusStr) {
    case 'success':
      return 'Success';
    case 'failed':
      return 'Failed';
    default:
      return statusStr.charAt(0).toUpperCase() + statusStr.slice(1);
  }
};

export const LoginStatusBadge = ({ status, className = "" }) => {
  const icon = getLoginStatusIcon(status);
  const color = getLoginStatusColor(status);
  const text = getLoginStatusText(status);

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${color} ${className}`}>
      {icon}
      {text}
    </span>
  );
};

export default {
  // status
  getStatusIcon,
  getStatusColor,
  getStatusText,
  StatusBadge,
  // email
  getEmailStatusIcon,
  getEmailStatusColor,
  getEmailStatusText,
  EmailStatusBadge,
  // plan
  getPlanStatusIcon,
  getPlanStatusColor,
  getPlanStatusText,
  PlanStatusBadge,
  // login
  getLoginStatusIcon,
  getLoginStatusColor,
  getLoginStatusText,
  LoginStatusBadge,
};
