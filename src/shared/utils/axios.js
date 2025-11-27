import axios from "axios";
import { showToaster } from ".";
import { allRoutes, AXIOS_BASE_URL } from "../constants";

const instance = axios.create({
  baseURL: AXIOS_BASE_URL,
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    config.headers["ngrok-skip-browser-warning"] = true;
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    // If token is expired and we haven't already retried
    if ((error?.response?.status === 401 || error?.response?.status === 417) && !originalRequest._retry) {
      const refreshToken = localStorage.getItem("refreshToken");

      if (!refreshToken) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = allRoutes?.login;
        return Promise.reject(error);
      }

      // Mark the request as already retried
      originalRequest._retry = true;

      if (isRefreshing) {
        // Queue the request until token refresh is done
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `${token}`;
            return instance(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      isRefreshing = true;

      try {
        const response = await axios.post(`${AXIOS_BASE_URL}/admin/access/v1`, { refreshToken });
        const newAccessToken = response?.data?.data?.accessToken;
        localStorage.setItem("accessToken", newAccessToken);

        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `${newAccessToken}`;
        return instance(originalRequest);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = allRoutes?.login;
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    // For other errors, just show toast and reject
    showToaster({
      msg: error?.response?.data?.message || error?.message || "Something went wrong",
      eType: "e",
    });

    return Promise.reject(error);
  }
);

export default instance;
