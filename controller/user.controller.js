import User from "../model/user.model.js";
import jwt from "jsonwebtoken";

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET_KEY, {
    expiresIn: "30d",
  });
};

export const signup = async (req, res) => {
  try {
    const { userName, email, password, role } = req.body;

    if (!userName || !email || !password) {
      return res.status(400).json({
        message: "All fields are required!!",
      });
    }

    const userExist = await User.findOne({ email });

    if (userExist) {
      return res.status(409).json({
        message: "User already exists!!",
      });
    }

    const newUser = await User.create({
      userName,
      email,
      password,
      role,
    });

    const token = generateToken(newUser._id, newUser.role);

    res.status(201).json({
      success: true,
      message: "User created successfully!",
      token,
      user: {
        id: newUser._id,
        userName: newUser.userName,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error("Signup Error:", error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const login = async (req, res) => { 
  try { 
    const { email, password } = req.body; 
 
    if (!email || !password) { 
      return res.status(400).json({ message: "Email and password are required" }); 
    } 
 
    const user = await User.findOne({ email }).select("+password"); 
    if (!user) { 
      return res.status(401).json({ message: "Invalid email or password" }); 
    } 
 
    const isPasswordCorrect = await user.matchPassword(password); 
    if (!isPasswordCorrect) { 
      return res.status(401).json({ message: "Invalid email or password" }); 
    } 
 
    const token = generateToken(user._id, user.role); 
 
    res.status(200).json({ 
      success: true, 
      message: "Login successful", 
      token, 
      user: { 
        id: user._id, 
        username: user.username, 
        email: user.email, 
        role: user.role, 
      }, 
    }); 
  } catch (error) { 
    console.error("Login Error:", error); 
res.status(500).json({ message: "Internal Server Error" }); 
} 
};