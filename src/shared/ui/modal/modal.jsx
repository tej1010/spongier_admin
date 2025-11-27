import PropTypes from 'prop-types'
import { useEffect } from 'react'

function Modal({ isOpen, Component, resolve, onClose, data }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden' // Prevent scrolling when modal is open
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isOpen])

  function closeModal() {
    if (typeof resolve === 'function') resolve({ isSucceed: false })
    onClose(false)
  }

  function successModal(data) {
    if (typeof resolve === 'function') resolve({ isSucceed: true, data })
    onClose(false)
  }

  if (!isOpen) return null

  // Check if component is self-contained (has its own fixed overlay)
  // If the component name suggests it's a modal or it's a self-contained component,
  // render it directly without the wrapper
  const isSelfContained = Component?.name?.includes('Modal') || Component?.displayName?.includes('Modal')

  if (isSelfContained) {
    return Component ? <Component onClose={closeModal} onSuccess={successModal} {...data} /> : null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="relative w-full max-w-md bg-white rounded-lg shadow-lg">
        {/* Modal Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">Modal Title</h3>
          <button
            type="button"
            className="text-gray-400 hover:text-gray-600"
            onClick={closeModal}
          >
            ✕
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4">
          {Component ? <Component onClose={closeModal} onSuccess={successModal} {...data} /> : <p>Modal Content</p>}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end space-x-2 p-4 border-t">
          <button
            type="button"
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            onClick={closeModal}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            onClick={() => successModal(data)}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

Modal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  Component: PropTypes.oneOfType([PropTypes.object, PropTypes.func]).isRequired,
  resolve: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  data: PropTypes.object
}

export default Modal