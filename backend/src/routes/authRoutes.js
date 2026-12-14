
import express from "express";

import {
  register,
  login,
  getMe,
  changePassword,
} from "../controllers/authController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  validate,
} from "../validators/authValidator.js";

const router = express.Router();

router.post("/register", validate(registerSchema), register);

router.post("/login", validate(loginSchema), login);

router.get("/me", authenticate, getMe);

router.put(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  changePassword
);

export default router;
