import instance from "../../shared/utils/axios";

export const multiPartUploadInitiate = (payload) => {
  return instance.post("/admin/video/multipart/initiate/v1", payload);
};

export const multiPartPartsUrl = (payload) => {
  return instance.post("/admin/video/multipart/part-urls/v1", payload);
}

export const multiPartUploadComplete = (payload) => {
  return instance.post("/admin/video/multipart/complete/v1", payload);
}