import User from "../models/userModel.js";
import CustomAPIError from "../error/customApi.js";
import BadRequestError from "../error/badreq.js";
import speakeasy from "speakeasy";
import qrCode from "qrcode";

const generateAccessToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    return accessToken;
  } catch (error) {
    throw new CustomAPIError("Something went wrong", 500);
  }
};

export const registerUser = async (req, res) => {
  try {
    const { username, password, email } = req.body;
    if (!username || !password || !email) {
      throw new BadRequestError("Fields required", 400);
    }
    const user = await User.create({
      username,
      password,
      email,
      isMfaActive: false,
    });
    await user.save();

    res.status(200).json({
      success: true,
      message: "New user created",
      user: user,
    });
  } catch (error) {
    // Handle custom errors
    if (error instanceof CustomAPIError) {
      return res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }

    // Handle other errors
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const authStatus = async (req, res) => {
  if (req.user) {
    res.status(200).json({
      success: true,
      message: "user logged in successfully",
      username: req.user.username,
      isMfaActive: req.user.isMfaActive,
    });
  } else {
    res.status(401).json({ message: "Unauthorized user" });
  }
};

export const setup2FA = async (req, res) => {
  try {
   
    const user = req.user;
    var secret = speakeasy.generateSecret();
  
    user.twoFactorSecret = secret.base32;
    user.isMfaActive = true;
    await user.save();
    const url = speakeasy.otpauthURL({
      secret: secret.base32,
      label: `${req.user.username}`,
      issuer: "www.jhon.com",
      encoding: "base32",
    });

    const qrImageUrl = await qrCode.toDataURL(url);
    res.status(200).json({
      secret: secret.base32,
      qrCode: qrImageUrl,
    });
  } catch (error) {
    // Handle custom errors
    if (error instanceof CustomAPIError) {
      return res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }

    // Handle other errors
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error setting up 2FA",
    });
  }
};

export const verify2FA = async (req, res) => {
  try {
    const { token } = req.body;
    const user = req.user;
    // time based otp function
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: "base32",
      token,
    });

    if (verified) {
      const jwtToken = await generateAccessToken(user._id);
      const loggedInUser = await User.findById(user._id).select("-password");
      res.status(200).json({
        success: true,
        message: "2FA successful",
        token: jwtToken,
        user: loggedInUser,
      });
    } else {
      res.status(400).json({
        message: "Invalid token",
      });
    }
  } catch (error) {
    console.log("Error in verify2FA:", error);

    if (error instanceof CustomAPIError) {
      return res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error during 2FA verification",
    });
  }
};

export const reset2FA = async (req, res) => {
  try {
    const user = req.user;
    user.twoFactorSecret = "";
    user.isMfaActive = false;
    await user.save();
    res.status(200).json({
      success: true,
      message: "2FA reset successfully",
    });
  } catch (error) {
    // Handle custom errors
    if (error instanceof CustomAPIError) {
      return res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }

    // Handle other errors
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error resetting up 2FA",
    });
  }
};

export const loginUser = async (req, res) => {
  console.log(`The authenticated user is: ${req.user}`);
  res.status(200).json({
    success: true,
    message: "user logged in successfully",
    username: req.user.username,
    isMfaActive: req.user.isMfaActive,
  });
};

export const logoutUser = async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized user" });

  req.logout((err) => {
    if (err) return res.status(401).json({ message: "User not logged in" });
    res.status(200).json({ message: "Logout" });
  });
};
