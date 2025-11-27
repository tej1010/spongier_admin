import { redirect } from 'react-router-dom'
import { allRoutes } from '../constants'
import { getUserDetail } from '../../api/auth'
import { useEffect, useState } from 'react'

export const publicLoader = () => {
	const token = localStorage.getItem('accessToken');
	if (token) {
		return redirect(allRoutes?.studentManagement)
	}
	return null;
};

export const privateLoader = async (queryClient) => {
	const token = localStorage.getItem('accessToken');

	if (!token) {
		return redirect(allRoutes?.login);
	}

	try {
		const response = await queryClient.fetchQuery({
			queryKey: ['getUserDetail'],
			queryFn: getUserDetail,
		});

		const refreshProfileData = async () => {
			const newResponse = await queryClient.fetchQuery({
				queryKey: ['getUserDetail'],
				queryFn: getUserDetail,
			});
			return newResponse?.data?.data || null;
		};

		return {
			token: token || null,
			user: response?.data?.data || null,
			refreshProfileData,
		};
	} catch (error) {
		if (error.status === 401 || error.status === 400) {
			localStorage.removeItem('accessToken');
			localStorage.removeItem('refreshToken');
			return redirect(allRoutes?.login);
		}
		return {
			token: null,
			user: null,
			refreshProfileData: async () => null,
		};
	}
};



export const showToaster = ({ msg, eType = 's' }) => {
	if (typeof window === 'undefined') return

	const event = new CustomEvent('toasterEvent', {
		bubbles: true,
		detail: { msg, eType },
	})

	document.dispatchEvent(event)
}

export const redirectTo = (path) => {
	window.history.pushState({}, '', path)
	window.dispatchEvent(new PopStateEvent('popstate'))
}

export const getStatusBadge = (status) => {
	return status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
}

export function isValidUrl(url) {
	const urlRegex = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/
	return urlRegex.test(url)
}
// Utility function
export const getCourseStats = (courseDashbord, includedKeys) => {
	if (!courseDashbord) return []

	return Object.entries(courseDashbord || {})
		.filter(([key]) => includedKeys.includes(key)) // only keep allowed keys
		.map(([key, value]) => ({
			label: key.charAt(0).toUpperCase() + key.slice(1), // Capitalize key
			value: value || 0,
		}))
}

/**
 * Creates a debounced function that delays invoking the provided function
 * until after wait milliseconds have elapsed since the last time it was invoked.
 *
 * @param {Function} func - The function to debounce
 * @param {number} wait - The number of milliseconds to delay
 * @returns {Function} - The debounced function
 */
export function debounce(func, wait) {
	let timeout;
	return function executedFunction(...args) {
		const later = () => {
			clearTimeout(timeout);
			func(...args);
		};
		clearTimeout(timeout);
		timeout = setTimeout(later, wait);
	};
}

/**
 * A React hook that returns a debounced version of the passed value.
 *
 * @param {any} value - The value to debounce
 * @param {number} delay - The delay in milliseconds
 * @returns {any} - The debounced value
 */
export function useDebounce(value, delay) {
	const [debouncedValue, setDebouncedValue] = useState(value);

	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedValue(value);
		}, delay);

		return () => {
			clearTimeout(handler);
		};
	}, [value, delay]);

	return debouncedValue;
}
export function parseParams(queryString = '') {
	const params = new URLSearchParams(queryString)
	const result = {}
	for (const [key, value] of params.entries()) {
		// Check if the value is supposed to be an array
		if (value.includes(',')) {
			result[key] = value.split(',') // Convert to array
		} else if (!isNaN(value)) {
			// Check if the value can be parsed as an integer
			result[key] = parseInt(value, 10) // Convert to integer
		} else if (value === 'true' || value === 'false') {
			// Check if the value is a boolean
			result[key] = value === 'true' // Convert to boolean
		} else {
			// Otherwise, keep it as a string
			result[key] = value // Keep as string
		}
	}
	return result
}
export function appendParams(value) {
	const params = parseParams(window.location.search)
	const data = { ...params, ...value }

	// Remove empty, invalid values, or stringified empty arrays
	Object.keys(data).forEach((key) => {
		if (data[key] === '' || !data[key]?.toString().length || data[key] === '[]') {
			delete data[key]
		}
	})

	// Exclude `start=0` if `search` is cleared
	if (!data.search && data.start === 0) {
		delete data.start
	}

	const queryString = new URLSearchParams(data).toString()
	const newUrl = queryString ? `${window.location.pathname}?${queryString}` : window.location.pathname
	window.history.pushState({}, null, newUrl)
}

export function getPayloadCourse() {
	const p = new URLSearchParams(window.location.search)
	return {
		status: p.get('status') || undefined,
		search: p.get('search') || undefined,
	}
}

export function getPayloadQuiz() {
	const p = new URLSearchParams(window.location.search)
	return {
		status: p.get('status') || undefined,
		search: p.get('search') || undefined,
	}
}

export const formattedDate = (dateString) => {
	if (!dateString) return '-';
	const date = new Date(dateString);
	if (isNaN(date.getTime())) return '-';

	return date.toLocaleString('en-IN', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		hour12: true
	});
}

// Export image validation utilities
export { validateImage, validateImageFile } from './imageValidation';
