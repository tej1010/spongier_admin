// Helper function to show toast
const showToast = (message, type = 'info', duration = 5000) => {
    window.dispatchEvent(new CustomEvent('toasterEvent', {
        detail: {
            msg: message,
            eType: type,
            duration
        }
    }));
};

export { showToast };
