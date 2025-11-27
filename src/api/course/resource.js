import instance from "../../shared/utils/axios"

export function getResources(payload) {
  const { gradeId, subjectId, termId, videoId, search, start, status } = payload
  const params = new URLSearchParams()
  if (subjectId) params.append('subjectId', subjectId)
  if (gradeId) params.append('gradeId', gradeId)
  if (termId) params.append('termId', termId)
  if (videoId) params.append('videoId', videoId)
  if (search) params.append('search', search)
  if (start) params.append('start', start)
  if (status) params.append('status', status)
  return instance.get(`/admin/resources/v1?${params}`)
}
export function addResource(data) {
  return instance.post("/admin/resource/create/v1", data)
}

export function editResource(id, data) {
  return instance.put(`/admin/resource/${id}/v1`, data)
}

export function deleteResource(id) {
  return instance.delete(`/admin/resource/${id}/v1`)
}