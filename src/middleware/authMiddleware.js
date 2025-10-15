import CustomAPIError from "../error/customApi.js";
import jwt from "jsonwebtoken";
import { User } from "../models/userModel.js";
export const verifyJWT = async (req, res, next) => {
  try {
    // check for token either throug req.cookies or authorization header
    // verify the token
    // find the user in DB
    // set the user in req.user

    const token =
      req.cookies?.accessToken ||
      req.headers("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new CustomAPIError("Unauthorized", 401);
    }

    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN);

    const user = await User.findById(decodedToken?._id).select(
      "-password"
    );

    if (!user) {
      throw new CustomAPIError("Unauthorized", 401);
    }

    req.user = user;
    next();
  } catch (error) {
           if (error instanceof CustomAPIError) {
            return res.status(error.statusCode || 401).json({
                success: false,
                message: error.message
            });
        }
        
        return res.status(401).json({
            success: false,
            message: "Invalid access token"
        });
  }
};
