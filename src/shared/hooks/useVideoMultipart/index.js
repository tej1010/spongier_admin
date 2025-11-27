import { useState, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { showToaster } from '../../utils'
import {
  multiPartUploadInitiate,
  multiPartPartsUrl,
  multiPartUploadComplete,
} from '../../../api/course/multipartUpload'

function useVideoMultipartUpload() {
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const abortControllerRef = useRef(null)

  //  React Query mutations
  const { mutateAsync: initiateUpload } = useMutation({
    mutationKey: ['generatePresignedMultipart'],
    mutationFn: multiPartUploadInitiate,
  })

  const { mutateAsync: getPartsUrl } = useMutation({
    mutationKey: ['multiPartPartsUrl'],
    mutationFn: multiPartPartsUrl,
  })

  const { mutateAsync: completeUploadFunc } = useMutation({
    mutationKey: ['multiPartUploadComplete'],
    mutationFn: multiPartUploadComplete,
  })

  //  Helper: Upload with retries
  async function uploadPartWithRetry(url, blob, retries = 3, signal) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const res = await fetch(url, { method: 'PUT', body: blob, signal })
        if (res.ok) return res
      } catch (err) {
        if (signal?.aborted) throw new Error('Upload canceled')
        if (attempt === retries) throw err
      }
      await new Promise((res) => setTimeout(res, 1000 * attempt)) // backoff
    }
  }

  async function uploadVideo(file, videoSize, payload = {}) {
    if (!file || !(file instanceof File)) {
      showToaster({ msg: 'Invalid file selected', eType: 'e' })
      return
    }

    try {
      setIsLoading(true)
      setProgress(0)
      abortControllerRef.current = new AbortController()
      const signal = abortControllerRef.current.signal

      // Step 1️⃣: Initiate multipart upload
      const { data: initData } = await initiateUpload(payload)
      const uploadId = initData?.data?.iUploadId
      const key = initData?.data?.sKey

      if (!uploadId || !key) throw new Error('Upload initiation failed')

      // Step 2️: Split file into 5MB parts
      const partSize = 5 * 1024 * 1024 // 5MB
      const totalParts = Math.ceil(file.size / partSize)
      const maxPartsPerCall = 10
      const concurrencyLimit = 5

      const uploadedParts = []
      let uploadedBytes = 0

      // Step 3️: Get presigned URLs in batches
      for (let start = 1; start <= totalParts; start += maxPartsPerCall) {
        const end = Math.min(start + maxPartsPerCall - 1, totalParts)
        const { data: partsData } = await getPartsUrl({
          iUploadId: uploadId,
          sKey: key,
          nStartPartNumber: start,
          nEndPartNumber: end,
        })

        const partUrls = partsData?.data?.aPart || []
        if (partUrls.length === 0) throw new Error('Failed to fetch part URLs')

        // Step 4️: Upload in parallel (with limited concurrency)
        const uploadQueue = [...partUrls]
        const activeUploads = []

        while (uploadQueue.length > 0) {
          while (activeUploads.length < concurrencyLimit && uploadQueue.length > 0) {
            const part = uploadQueue.shift()
            const uploadPromise = (async () => {
              const partNum = part.nPartNumber
              const startByte = (partNum - 1) * partSize
              const endByte = Math.min(startByte + partSize, file.size)
              const blobPart = file.slice(startByte, endByte)

              const res = await uploadPartWithRetry(part.aUrl, blobPart, 3, signal)
              if (!res.ok) throw new Error(`Upload failed for part ${partNum}`)

              const eTag = res.headers.get('etag')?.replace(/"/g, '')
              if (!eTag) console.warn(`ETag missing for part ${partNum}`)

              uploadedBytes += blobPart.size
              setProgress(Math.round((uploadedBytes / file.size) * 100))

              return { nPartNumber: partNum, sEtag: eTag }
            })()

            activeUploads.push(uploadPromise)
          }

          const results = await Promise.allSettled(activeUploads)
          uploadedParts.push(
            ...results
              .filter((r) => r.status === 'fulfilled')
              .map((r) => r.value)
          )

          const failed = results.filter((r) => r.status === 'rejected')
          if (failed.length) throw failed[0].reason

          activeUploads.length = 0 // clear for next round
        }
      }

      // Step 5️: Sort parts (important before completion)
      uploadedParts.sort((a, b) => a.nPartNumber - b.nPartNumber)

      // Step 6️: Complete upload
      const { data: completeData } = await completeUploadFunc({
        sKey: key,
        iUploadId: uploadId,
        aPart: uploadedParts,
      })

      setIsLoading(false)
      setProgress(100)

      return completeData?.data?.sKey
    } catch (err) {
      if (err.name === 'AbortError') {
        showToaster({ msg: 'Upload canceled', eType: 'w' })
      } else {
        showToaster({
          msg: err?.response?.data?.message || err?.message || 'Upload failed',
          eType: 'e',
        })
      }
      setIsLoading(false)
      throw err
    }
  }

  // 🛑 Cancel Upload
  const cancelUpload = () => {
    abortControllerRef.current?.abort()
    setIsLoading(false)
  }

  return { uploadVideo, isLoading, progress, cancelUpload }
}

export default useVideoMultipartUpload
