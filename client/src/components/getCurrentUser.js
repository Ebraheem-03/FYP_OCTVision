import { jwtDecode } from 'jwt-decode'; 

const getCurrentUser = () => {
  const token = localStorage.getItem("token"); 
  if (!token) return null;

  try {
    return jwtDecode(token); 
  } catch (error) {
    console.error("Invalid token", error);
    return null;
  }
};

export default getCurrentUser;