import axios from "axios";

const API_URL = "http://127.0.0.1:5000";

export const sendFeaturesToFlask = async (features) => {
  try {
    const response = await axios.post(`${API_URL}/predict`, {
      features: features,
    });
    return response.data;
  } catch (error) {
    console.error("Error communicating with Flask API:", error);
    throw error;
  }
};
