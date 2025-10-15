import express, { Router } from "express";
import passport from "passport";
import {
  authStatus,
  loginUser,
  logoutUser,
  registerUser,
  reset2FA,
  setup2FA,
  verify2FA,
} from "../controllers/authController.js";
const router = Router();

router.post("/register", registerUser);
router.post("/login", passport.authenticate("local"), loginUser);
// Auth status route
router.get("/status", authStatus);
router.post("/logout", logoutUser);

// 2FA setup
router.post(
  "/2fa/setup",
  (req, res, next) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({message: "Unauthorized" })
  },
  setup2FA
);
// Verify token
router.post("/2fa/verify",  (req, res, next) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({message: "Unauthorized" })
  }, verify2FA);
// Reset route
router.post("/2fa/reset",  (req, res, next) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({message: "Unauthorized" })
  }, reset2FA);

export default router;
