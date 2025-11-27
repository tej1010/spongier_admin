import instance from "../../shared/utils/axios";

export const getBannersData = () => {
  return instance.get("/admin/banners/v1");
};

export const addContent = (data) => {
  return instance.post("/admin/banner/create/v1", data);
};

export const editContent = (data) => {
  return instance.put(`admin/banner/${data?._id}/v1`, data);
};