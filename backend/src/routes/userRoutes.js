
import express from "express";

import {
  getStores,
  submitRating,
  updateRating,
} from "../controllers/userController.js";

import {
  authenticate,
  authorize,
} from "../middleware/authMiddleware.js";

import { validateRating } from "../validators/userValidator.js";

const router = express.Router();

// Only logged-in normal users can access these routes
router.use(authenticate, authorize("USER"));

router.get("/stores", getStores);

router.post(
  "/stores/:storeId/ratings",
  validateRating,
  submitRating
);

router.put(
  "/stores/:storeId/ratings",
  validateRating,
  updateRating
);

export default router;
