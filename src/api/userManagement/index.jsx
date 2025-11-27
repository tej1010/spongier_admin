import instance from "../../shared/utils/axios";

export const exportUsers = async (params) => {
    return await instance.get("/admin/export/users/v1", { params });
};

export const bulkChangeUserStatus = async (ids, eStatus, params) => {
    return await instance.post(`/admin/bulk/${eStatus}/v1`, { ids }, { params });
};

export const setUserStatus = async (id, eStatus) => {
    return await instance.post(`/admin/${id}/${eStatus}/v1`);
};

export const addUser = async (body) => {
    return await instance.post("/admin/users/v1", body);
};

export const getUsersList = async (params) => {
    return await instance.get("/admin/list/users/v1", { params });
};

export const getStatistics = async (params) => {
    return await instance.get("/admin/user/statistics/v1", { params });
};

export const updateUser = async (id, body) => {
    return await instance.put(`/admin/users/${id}/v1`, body);
};

export const deleteUser = async (id) => {
    return await instance.delete(`/admin/users/${id}/v1`);
};

export const getGrades = async () => {
    return await instance.get("/admin/grades/v1");
};
