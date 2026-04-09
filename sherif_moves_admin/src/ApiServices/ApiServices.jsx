import axios from "axios";

const apiUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Axios instance
const API = axios.create({
  baseURL: apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

/* ==============================
   REQUEST INTERCEPTOR
============================== */
API.interceptors.request.use(
  (config) => {
    try {
      const authToken = localStorage.getItem("token");

      if (authToken && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${authToken}`;
      }

      // Remove content-type if sending FormData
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

/* ==============================
   RESPONSE INTERCEPTOR
============================== */
API.interceptors.response.use(
  (response) => {
    try {
      const resData = response.data;

      // Auto store token if returned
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

/* ==============================
   API METHODS (PROMISE BASED)
============================== */

export const GetAPI = async (url, headers = {}) => {
  try {
    const response = await API.get(url, { headers });
    return response.data;
  } catch (error) {
    console.error("GET API Error:", error);
    throw error.response?.data || { error: "Network Error" };
  }
};

export const PostAPI = async ({ url, data, headers = {} }) => {
  try {
    const response = await API.post(url, data, { headers });
    return response.data;
  } catch (error) {
    console.error("POST API Error:", error);
    throw error.response?.data || { error: "Network Error" };
  }
};

export const PatchAPI = async ({ url, data, headers = {} }) => {
  try {
    const response = await API.patch(url, data, { headers });
    return response.data;
  } catch (error) {
    console.error("PATCH API Error:", error);
    throw error.response?.data || { error: "Network Error" };
  }
};

export const PutAPI = async ({ url, data, headers = {} }) => {
  try {
    const response = await API.put(url, data, { headers });
    return response.data;
  } catch (error) {
    console.error("PUT API Error:", error);
    throw error.response?.data || { error: "Network Error" };
  }
};

export const DeleteAPI = async ({ url, data, headers = {} }) => {
  try {
    const response = await API.delete(url, { data, headers });
    return response.data;
  } catch (error) {
    console.error("DELETE API Error:", error);
    throw error.response?.data || { error: "Network Error" };
  }
};

export default API;
export { apiUrl };