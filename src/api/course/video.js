import instance from "../../shared/utils/axios"

export const getVideos = (payload) => {
  const { gradeId, subjectId, termId, search, start, status } = payload
   const queryParams = new URLSearchParams()
   queryParams.append('gradeId', gradeId)
   queryParams.append('subjectId', subjectId)
   queryParams.append('termId', termId)
   if (search) queryParams.append('search', search)
   if (start) queryParams.append('start', start)
   if (status) queryParams.append('status', status)
  return instance.get(`/admin/videos/v1?${queryParams?.toString()}`)
}
export const getVideoById = (id) => instance.get(`/admin/video/${id}/v1`)
export const editVideo = (id, data) => instance.put(`/admin/video/${id}/v1`, data)
export const deleteVideo = (id) => instance.delete(`/admin/video/${id}/v1`)
export const addVideo = (data) => instance.post(`/admin/video/create/v1`, data)
export const addBulkVideo = (data) => instance.post(`/admin/video/bulk-create/v1`, data)