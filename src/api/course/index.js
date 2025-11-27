import instance from "../../shared/utils/axios";

export const getCourseDashboard = () => {
  return instance.get("/admin/course/counts/v1");
};

export const getCourseDetail = (payload = {}) => {
  const params = Object.fromEntries(Object.entries(payload).filter(([_, v]) => v !== undefined && v !== null && v !== ""))
  return instance.get("/admin/grades/v1", { params })
}

export const getGradeById = (id) => {
  return instance.get(`/admin/grade/${id}/v1`);
};

export const addGrade = (input) => {
  return instance.post("/admin/grade/create/v1", input);
};

export const editGrade = (id, input) => {
  return instance.put(`/admin/grade/${id}/v1`, input);
};

export const deleteGrade = (id) => {
  return instance.delete(`/admin/grade/${id}/v1`);
};