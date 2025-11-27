// User Roles
export const USER_ROLES = {
  TEACHER: 'teacher',
  PARENT: 'parent',
  STUDENT: 'student'
};

// Subscription Plans
export const SUBSCRIPTION_PLANS = {
  FREEMIUM: 'freemium',
  PREMIUM: 'premium'
};

// Payment Methods
export const PAYMENT_METHODS = {
  UPI: 'upi',
  NETBANKING: 'netbanking',
  CARD: 'card'
};

// Payment Statuses
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  FAILED: 'failed'
};

// Student Invite Statuses
export const STUDENT_INVITE_STATUS = {
  PENDING: 'pending',
  SENT: 'sent',
  ACCEPTED: 'accepted',
  EXPIRED: 'expired',
  FAILED: 'failed'
};

// Admin Log Types
export const ADMIN_LOG_TYPES = {
  LOGIN: 'L',
  PASSWORD_CHANGE: 'PC',
  RESET_PASSWORD: 'RP'
};

// Admin Statuses
export const ADMIN_STATUS = {
  ACTIVE: 'Y',
  BLOCKED: 'B',
  DELETED: 'D'
};

// Admin Types
export const ADMIN_TYPES = {
  SUPER: 'SUPER',
  SUB: 'SUB'
};

// Generic Status
export const STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive'
};

// Admin Permissions
export const ADMIN_PERMISSIONS = {
  READ: 'R',
  WRITE: 'W',
  NONE: 'N'
};

// Document Types
export const DOCUMENT_TYPES = {
  IMAGE: 'i',
  PDF: 'p'
};

// Document Content Types
export const DOCUMENT_CONTENT_TYPES = {
  JPEG: 'image/jpeg',
  PNG: 'image/png',
  PDF: 'application/pdf'
};

// OTP Types
export const OTP_TYPES = {
  EMAIL: 'E',
  MOBILE: 'M'
};

// OTP Authentication Types
export const OTP_AUTH_TYPES = {
  LOGIN: 'L',
  FORGOT_PASSWORD: 'F',
  VERIFICATION: 'V',
  REGISTER: 'R'
};

// Permission Modules
export const PERMISSION_MODULES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
  SUB_ADMIN: 'SUB-ADMIN',
  OTHER: 'OTHER'
};

// Image Formats
export const IMAGE_FORMATS = [
  { extension: 'jpeg', type: 'image/jpeg' },
  { extension: 'jpg', type: 'image/jpeg' },
  { extension: 'png', type: 'image/png' },
  { extension: 'gif', type: 'image/gif' },
  { extension: 'svg', type: 'image/svg+xml' },
  { extension: 'heic', type: 'image/heic' },
  { extension: 'heif', type: 'image/heif' }
];

// Document Presentation Types
export const DOCUMENT_PRESENTATION = {
  PDF: 'pdf',
  PRESENTATION: 'presentation',
  ASSIGNMENT: 'assignment',
  NOTES: 'notes',
  OTHER: 'other'
};

// Admin Log Keys
export const ADMIN_LOG_KEYS = {
  PROFILE: 'P',
  SUBADMIN: 'SUB',
  PASSWORD_CHANGE: 'PC',
  SETTINGS: 'S',
  NETWORK_ACCESS: 'IP',
  FEEDBACK: 'FEEDBACK',
  COLUMN_PREFERENCE: 'COLUMN_PREFERENCE',
  PERMISSION: 'PERMISSION',
  ROLE: 'ROLE',
  VERSION: 'V',
  NOTIFICATION: 'NOTIFICATION'
};

// Admin Permission Modules
export const ADMIN_PERMISSION_MODULES = [
  'LINGO',
  'REPORT',
  'CATEGORY',
  'TEST',
  'USERS_PERSONAL_INFO',
  'SUBADMIN',
  'PERMISSION',
  'ADMIN',
  'BANNER',
  'CMS',
  'EMAIL_TEMPLATES',
  'LEAGUE',
  'MAINTENANCE',
  'MATCH',
  'NOTIFICATION',
  'PUSHNOTIFICATION',
  'PROMO',
  'SETTING',
  'USERS',
  'DASHBOARD',
  'FEEDBACK',
  'GRADES',
  'SUBJECTS',
  'TERMS',
  'VIDEOS',
  'RESOURCES',
  'SUBSCRIPTION',
  'BULK_STUDENTS',
  'STUDENT_INVITATIONS'
];

export const SCHOOL_TYPES = [
  { value: 'government', label: 'Government' },
  { value: 'private', label: 'Private' },
  { value: 'semi_government', label: 'Semi-Government' }
];

export const AFFILIATION_BOARDS = [
  { value: 'CBSE', label: 'CBSE' },
  { value: 'ICSE', label: 'ICSE' },
  { value: 'State Board', label: 'State Board' },
  { value: 'IB', label: 'International Baccalaureate' },
  { value: 'Other', label: 'Other' }
];

export const AVAILABLE_FACILITIES = [
  'Library', 'Computer Lab', 'Science Lab', 'Sports Ground', 'Auditorium',
  'Cafeteria', 'Transportation', 'Medical Room', 'Art Room', 'Music Room'
];

export const CMS_KEYS = [
  { value: 'home', label: 'Home' },
  { value: 'explore', label: 'Explore' },
  { value: 'grade', label: 'Grade' },
];