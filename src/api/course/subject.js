import instance from "../../shared/utils/axios";

//subjects
export const getSubjects = (payload) => {
  const { gradeId, search, status, start } = payload;
  const params = new URLSearchParams();
  if (gradeId) params.append('gradeId', gradeId);
  if (search) params.append('search', search)
  if (status) params.append('status', status)
  if (start) params.append('start', start)
  return instance.get(`/admin/subjects/v1?${params}`);
};

export const getSubjectById = (id) => {
  return instance.get(`/admin/subject/${id}/v1`);
};

export const addSubject = (input) => {
  return instance.post("/admin/subject/create/v1", input);
};

export const editSubject = (id, input) => {
  return instance.put(`/admin/subject/${id}/v1`, input);
};

export const deleteSubject = (id) => {
  return instance.delete(`/admin/subject/${id}/v1`);
};