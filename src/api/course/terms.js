import instance from "../../shared/utils/axios";

export const getTerms = (payload) => {
  const { subjectId, gradeId, search, start, status } = payload;
  const params = new URLSearchParams();
  if (subjectId) params.append('subjectId', subjectId);
  if (gradeId) params.append('gradeId', gradeId);
  if (search) params.append('search', search);
  if (start) params.append('start', start);
  if (status) params.append('status', status);

  return instance.get(`/admin/terms/v1?${params}`);
};

  export const getTermById = (id) => {
  return instance.get(`/admin/term/${id}/v1`);
};
export const addTerm = (input) => {
  return instance.post("/admin/term/create/v1", input);
};

export const editTerm = (id, input) => {
  return instance.put(`/admin/term/${id}/v1`, input);
};

export const deleteTerm = (id) => {
  return instance.delete(`/admin/term/${id}/v1`);
};