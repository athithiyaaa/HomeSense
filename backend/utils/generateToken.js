import jwt from "jsonwebtoken";

const generateToken = (id) => {
  // Generates a token containing the user's ID, signed with our secret
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d", // Token expires in 30 days
  });
};

export default generateToken;
