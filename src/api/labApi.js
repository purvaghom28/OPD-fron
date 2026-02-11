import axios from "axios";

const API = "http://localhost:5000/api/labs";

export const getTestRequests = () => axios.get(`${API}/test-requests`);

export const updateResults = (id, data) =>
  axios.put(`${API}/test-requests/${id}`, data);

export const uploadReport = (data) =>
  axios.post(`${API}/reports`, data);

export const sendNotification = (data) =>
  axios.post(`${API}/notifications`, data);
