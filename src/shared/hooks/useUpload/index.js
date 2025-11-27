import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { generatePresigned } from '../../../api/common'
import { showToaster } from '../../utils'

function useUpload() {
  const [isLoading, setIsLoading] = useState(false)
  const { mutateAsync } = useMutation({ mutationKey: ['generatePresigned'], mutationFn: generatePresigned })

  async function upload(file, payload = {}) {
    try {
      setIsLoading(true)
      const { data } = await mutateAsync(payload)
      await fetch(data?.data?.sUrl, { method: 'PUT', body: file })
      setIsLoading(false)
      return data?.data?.sPath
    } catch (err) {
      showToaster({ msg: err?.response?.data?.message || err?.message || 'Something went wrong', eType: 'e' })
      setIsLoading(false)
      throw Error(err)
    }
  }
  return { upload, isLoading }
}
export default useUpload
