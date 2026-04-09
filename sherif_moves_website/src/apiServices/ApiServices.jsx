import axios from "axios";

const apiUrl = import.meta.env.VITE_API_BASE_URL || "https://devapi.sherifmoves.com";

// Axios instance
const API = axios.create({
  baseURL: apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

// ----- Request Interceptor -----
API.interceptors.request.use(
  async (config) => {
    try {
      const authToken = localStorage.getItem("token");
      if (authToken && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${authToken}`;
      }

      if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
      }

      return config;
    } catch (error) {
      console.error("Error attaching auth token:", error);
      return Promise.reject(error);
    }
  },
  (error) => Promise.reject(error)
);

// ----- Response Interceptor -----
API.interceptors.response.use(
  (response) => {
    try {
      const resData = response.data;

      // If response contains token string or token field
      if (typeof resData === "string" && resData.startsWith("ey")) {
        localStorage.setItem("token", resData);
      }
      if (resData?.token) {
        localStorage.setItem("token", resData.token);
      }
    } catch (error) {
      console.error("Token store error:", error);
    }

    return response;
  },
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("loggedIn");
    }
    return Promise.reject(error);
  }
);

// ----- API Utility Functions -----

export const GetAPI = async (url, callback, headers = {}) => {
  try {
    const response = await API.get(url, { headers });
    callback(response.data);
  } catch (error) {
    console.error("GET API Error:", error);
    callback(error?.response?.data || { error: "Network Error" });
  }
};

export const PostAPI = async ({ url, data, headers = {} }, callback) => {
  try {
    const response = await API.post(url, data, { headers });
    callback(response.data);
  } catch (error) {
    console.error("POST API Error:", error);
    callback(error?.response?.data || { error: "Network Error" });
  }
};

export const PatchAPI = async ({ url, data }, callback) => {
  try {
    const response = await API.patch(url, data);
    callback(response.data);
  } catch (error) {
    console.error("PATCH API Error:", error);
    callback(error?.response?.data || { error: "Network Error" });
  }
};

export const DeleteAPI = async ({ url, data }, callback) => {
  try {
    const response = await API.delete(url, { data });
    callback(response.data);
  } catch (error) {
    console.error("DELETE API Error:", error);
    callback(error?.response?.data || { error: "Network Error" });
  }
};

export const PutAPI = async ({ url, data, headers = {} }, callback) => {
  try {
    const response = await API.put(url, data, { headers });
    callback(response.data);
  } catch (error) {
    console.error("PUT API Error:", error);
    callback(error?.response?.data || { error: "Network Error" });
  }
};

export default API;
export { apiUrl };