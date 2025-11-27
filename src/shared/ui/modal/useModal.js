/**
* Custom hook for managing modals.
* @returns {Object} Object containing function to open a modal
*/
function useModal() {
    /**
     * Function to open a modal.
     * @param {JSX.Element} Component - Component to render inside the modal
     * @param {Object} data - Component to render inside the modal
     * @returns {Promise} Promise that resolves when the modal is closed
     */
    function open(Component, data) {
      return new Promise((resolve) => {
        const event = new CustomEvent('modalEvent', {
          bubbles: true,
          detail: { Component, resolve, data }
        })
        document.dispatchEvent(event)
      })
    }

    return {
      open
    }
  }

  export default useModal