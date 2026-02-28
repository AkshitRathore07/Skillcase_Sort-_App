import api from "./axios";

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
};

export const videoAPI = {
  getAll: () => api.get("/videos"),
  getById: (id) => api.get(`/videos/${id}`),
  upload: (formData) =>
    api.post("/videos", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export const interactionAPI = {
  likeVideo: (videoId) => api.post(`/videos/${videoId}/like`),
  bookmarkVideo: (videoId) => api.post(`/videos/${videoId}/bookmark`),
  addComment: (videoId, content) =>
    api.post(`/videos/${videoId}/comment`, { content }),
  getComments: (videoId) => api.get(`/videos/${videoId}/comments`),
};
