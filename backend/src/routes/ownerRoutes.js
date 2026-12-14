
import express from "express";

import {
  getOwnerDashboard,
  getOwnerRatings,
} from "../controllers/ownerController.js";

import {
  authenticate,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only authenticated store owners
router.use(authenticate, authorize("OWNER"));

router.get("/dashboard", getOwnerDashboard);

router.get("/ratings", getOwnerRatings);

export default router;
