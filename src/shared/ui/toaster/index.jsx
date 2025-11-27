import { useEffect, useRef, useState } from 'react'
import { CheckCircle, X, AlertCircle, Info } from 'lucide-react'

function Toaster() {
    const [isVisible, setIsVisible] = useState({ isOpen: false })
    const [isClosing, setIsClosing] = useState(false)
    const [progress, setProgress] = useState(100)
    const data = useRef(null)
    const timeoutRef = useRef(null)
    const progressIntervalRef = useRef(null)

    function handleClose() {
        setIsClosing(true)
        clearTimeout(timeoutRef.current)
        clearInterval(progressIntervalRef.current)

        setTimeout(() => {
            setIsVisible({ isOpen: false })
            setIsClosing(false)
            setProgress(100)
        }, 300) // Wait for exit animation
    }

    function startProgressTimer() {
        setProgress(100)
        const duration = 5000 // 5 seconds
        const interval = 50 // Update every 50ms
        const decrement = (100 / duration) * interval

        progressIntervalRef.current = setInterval(() => {
            setProgress(prev => {
                const newProgress = prev - decrement
                if (newProgress <= 0) {
                    clearInterval(progressIntervalRef.current)
                    return 0
                }
                return newProgress
            })
        }, interval)
    }

    useEffect(() => {
        function handleChange(event) {
            const customEvent = event;
            data.current = customEvent.detail;
            setIsVisible({ isOpen: true });
            setIsClosing(false)

            clearTimeout(timeoutRef.current);
            clearInterval(progressIntervalRef.current);

            startProgressTimer()

            const duration = data.current?.duration || 5000;
            timeoutRef.current = setTimeout(() => {
                handleClose();
            }, duration);
        }

        window.addEventListener('toasterEvent', handleChange);
        return () => {
            window.removeEventListener('toasterEvent', handleChange)
            clearTimeout(timeoutRef.current)
            clearInterval(progressIntervalRef.current)
        }
    }, [])

    // Get message and type from data or use defaults
    const message = data.current?.msg || 'No message';
    const eType = data.current?.eType || 'i';

    const getToastConfig = () => {
        switch (eType) {
            case 's':
                return {
                    bgColor: 'bg-[#008000]',
                    progressColor: 'bg-[#008000]',
                    icon: <CheckCircle className="w-5 h-5" />,
                    borderColor: 'border-[#008000]'
                }
            case 'e':
                return {
                    bgColor: 'bg-[#FF0000]',
                    progressColor: 'bg-[#FF0000]',
                    icon: <AlertCircle className="w-5 h-5" />,
                    borderColor: 'border-[#FF0000]'
                }
            case 'i':
                return {
                    bgColor: 'bg-[#0000FF]',
                    progressColor: 'bg-[#0000FF]',
                    icon: <Info className="w-5 h-5" />,
                    borderColor: 'border-[#0000FF]'
                }
            default:
                return {
                    bgColor: 'bg-[#FFA500]',
                    progressColor: 'bg-[#FFA500]',
                    icon: <AlertCircle className="w-5 h-5" />,
                    borderColor: 'border-[#FFA500]'
                }
        }
    }

    const config = getToastConfig()

    if (isVisible.isOpen) {
        return (
          <div
            className={`fixed top-8 right-8 z-[9999] min-w-80 max-w-md rounded-xl shadow-2xl border ${config.borderColor} overflow-hidden transform transition-all duration-300 ease-out ${
              isClosing ? 'animate-slide-out' : 'animate-slide-in'
            }`}
            role="alert"
          >
            {/* Main toast content */}
            <div className={`${config.bgColor} text-white px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 min-w-[300px] max-w-md relative overflow-hidden`}>
              <div className="flex-shrink-0">
                {config.icon}
              </div>
              <p className="text-sm font-medium leading-relaxed flex-1">
                {typeof message === 'string' ? message : JSON.stringify(message)}
              </p>
              <button
                type="button"
                aria-label="Close"
                onClick={handleClose}
                className="text-white hover:text-gray-200 focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Progress bar timeline */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/10">
                <div
                  className={`h-full ${config.progressColor} transition-all duration-75 ease-linear`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        )
    }

    return null
}

export default Toaster