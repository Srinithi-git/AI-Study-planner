import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api";

export const uploadDocument = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return axios.post(`${API_BASE_URL}/upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const askDocumentQuestion = async (question) => {
  return axios.post(`${API_BASE_URL}/ask`, { question });
};

export const getDocumentInsights = async () => {
  return axios.get(`${API_BASE_URL}/document/insights`);
};

export const searchDocumentSnippets = async (query) => {
  return axios.get(`${API_BASE_URL}/document/search`, { params: { query } });
};

export const chatWithAssistant = async (message) => {
  return axios.post(`${API_BASE_URL}/chat`, { message });
};

export const analyzeResume = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return axios.post(`${API_BASE_URL}/resume/analyze`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const generateStudyPlan = async (payload) => {
  return axios.post(`${API_BASE_URL}/study/plan`, payload);
};

export const fetchStudyIdeas = async () => {
  return axios.get(`${API_BASE_URL}/study/ideas`);
};
