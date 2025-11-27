export const EMAIL_REG_EXP = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])[A-Za-z\d\W]{8,}$/
export const PHONE_REGEX = /^\d{10}$/

const getModeWiseData = (type) => {
	const MODE = import.meta.env.VITE_APP_MODE || 'DEVELOPMENT'
	const BASE_URL = {
	  'DEVELOPMENT': import.meta.env.VITE_APP_AXIOS_BASE_URL_DEVELOPMENT || 'https://spongein-api.lc.webdevprojects.cloud/api',
	  'PRODUCTION': import.meta.env.VITE_APP_AXIOS_BASE_URL_PRODUCTION || 'https://spongein-prod-api.lc.webdevprojects.cloud/api'
	}
	const S3_PREFIX = {
	  'DEVELOPMENT': import.meta.env.VITE_APP_S3_PREFIX_DEVELOPMENT || 'https://spongein-media.s3.ap-south-1.amazonaws.com/',
	  'PRODUCTION': import.meta.env.VITE_APP_S3_PREFIX_PRODUCTION || 'https://spongein-prod-media.s3.ap-south-1.amazonaws.com/'
	}
	const typeMapping = {
		'AXIOS_BASE_URL': BASE_URL[MODE] || '',
		'S3_PREFIX': S3_PREFIX[MODE] || ''
	}
	return typeMapping[type]
}

export const AXIOS_BASE_URL = getModeWiseData('AXIOS_BASE_URL')
export const S3_PREFIX = getModeWiseData('S3_PREFIX')

export const allRoutes = {
	login: '/',
	forgotPassword: '/forgot-password',
	resetPassword: '/reset-password',
	myAccount: '/account',
	// dashboard: '/dashboard',
	studentManagement: '/students',
	parentManagement: '/parents',
	schoolManagement: '/schools',
	VideoManagement: '/videos',
	courseManagement: '/courses',
	ReportsAnalytics: '/reports',
	SubscriptionPlans: '/subscriptions',
	Transactions: '/transactions',
	FAQs: '/faqs',
	Notifications: '/notifications',
	RolesPermissions: '/roles',
	courseSubjects: '/courses/:gradId/subjects',
	courseTerms: '/courses/:gradId/subjects/:subjectId/terms',
	courseVideos: '/courses/:gradId/subjects/:subjectId/terms/:termId/videos',
	courseResources: '/courses/:gradId/subjects/:subjectId/terms/:termId/videos/:videoId/resources',
	contentManagement: '/content-management',
	quiz: '/quiz',
	quizDetails: '/quiz/:quizId',
}

export const ResourceType = [
	{ value: "pdf", label: "PDF Document" },
	{ value: "presentation", label: "PowerPoint Presentation" },
	{ value: "assignement", label: "Assignment" },
	{ value: "notes", label: "Notes" },
	{ value: "other", label: "Other" }
]

export const GradeStatus = [
	{ value: "active", label: "Active" },
	{ value: "inactive", label: "Inactive" },
	{ value: "inprogress", label: "In Progress" },
	// { value: 'deleted', label: 'Deleted' }
]

export const IMG_ALLOWED_TYPES = [
	'image/jpeg',
	'image/jpg',
	'image/png',
	'image/webp'
];

export const CommonStatus = [
	{ value: "active", label: "Active" },
	{ value: "inactive", label: "Inactive" },
]

export const DFLT_CMS_VALUES = {
	eKey: '',
	sTitle: '',
	sSubtitle: '',
	sRedirectUrl: '',
	eStatus: 'STATUS.ACTIVE',
	bFeature: false,
	sImageUrl: '',
	iOrder: '',
}
export const COURSE_COUNT_MAP = [
	{ key: 'grades', label: 'Grades' },
	{ key: 'subjects', label: 'Subjects' },
	{ key: 'terms', label: 'Terms' },
	{ key: 'videos', label: 'Videos' },
	{ key: 'resources', label: 'Resources' }
]

export const DFLT_QUIZ_VALUES = {
	sTitle: '',
	sDescription: '',
	iVideoId: '',
	nTotalMarks: null,
	nTimeLimitInMinutes: null,
	eStatus: 'active',
}
