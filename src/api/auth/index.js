import instance from "../../shared/utils/axios";

export const login = (input) => {
  return instance.post("/admin/login/v1", input);
};

export const logout = (input) => {
  return instance.post("/admin/logout/v1", input);
};

export const forgotPassword = (input) => {
  return instance.post("/admin/forgot-password/v1", input);
};

export const resetPassword = (input) => {
  return instance.post("/admin/reset-password/v1", input);
};

export const getUserDetail = () => {
  return instance.get("/admin/profile/v1");
};

export const updateProfile = (input) => {
  return instance.put("/admin/profile/v1", input);
};

export const changePassword = (userId, passwordData) => {
  return instance.put(`/admin/${userId}/change-password/v1`, passwordData);
};

export const getLoginHistory = (params) => {
  return instance.get("/admin/login-history/v1", { params });
};