import instance from "../../shared/utils/axios";

export const getGradesData = (params) => {
  return instance.get("/admin/grades/v1", { params });
};

export const getSubjectsData = (params) => {
  return instance.get("/admin/subjects/v1", { params });
};

export const getTermsData = (params) => {
  return instance.get("/admin/terms/v1", { params });
};

export const getVideosData = (params) => {
  return instance.get("/admin/videos/v1", { params });
};

export const addQuiz = (payload) => {
  return instance.post("/admin/quiz/create/v1", payload);
};

export const deleteQuiz = (quizId) => {
  return instance.delete(`/admin/quiz/${quizId}/v1`);
};

export const editQuiz = (payload) => {
  return instance.put(`/admin/quiz/${payload?._id}/v1`, payload);
};

export const getQuizData = (quizId) => {
  return instance.get(`/admin/quiz/${quizId}/v1`);
};

export const getAllQuizze = (payload) => {
  return instance.get("/admin/quizzes/v1", { params: payload });
};

export const addQuestion = (payload) => {
  return instance.post("/admin/quiz/question/create/v1", payload);
};

export const deleteQuestion = (questionId) => {
  return instance.delete(`/admin/quiz/question/${questionId}/v1`);
};

export const editQuestion = (payload) => {
  return instance.put(`/admin/quiz/question/${payload?._id}/v1`, payload);
};

export const getAllQuestions = (params) => {
  return instance.get("/admin/quiz/questions/v1", { params });
};


