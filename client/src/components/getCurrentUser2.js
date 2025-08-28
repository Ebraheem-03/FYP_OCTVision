import { jwtDecode } from 'jwt-decode';

const getCurrentUser2 = () => {
  try {
    const token = localStorage.getItem('token');
    if (!token || token.split('.').length !== 3) {
      throw new Error("Invalid token format");
    }
    const decoded = jwtDecode(token);
    return decoded;
  } catch (error) {
    console.error("Error decoding token:", error.message);
    return null;
  }
};

export default getCurrentUser2;
