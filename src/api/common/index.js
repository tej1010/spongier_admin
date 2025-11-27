import instance from "../../shared/utils/axios";

export const generatePresigned = (input) => {
  return instance.post("/admin/signed-url/v1", input);
};