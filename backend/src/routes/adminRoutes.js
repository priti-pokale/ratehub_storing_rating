
import express from "express";

import {
  getDashboard,
  createUser,
  getUsers,
  getUserById,
  createStore,
  getStores,
} from "../controllers/adminController.js";

import {
  authenticate,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  createUserSchema,
  createStoreSchema,
  validateAdmin,
} from "../validators/adminValidator.js";

const router = express.Router();

// All admin endpoints require ADMIN role
router.use(authenticate, authorize("ADMIN"));

router.get("/dashboard", getDashboard);

router.post("/users", validateAdmin(createUserSchema), createUser);
router.get("/users", getUsers);
router.get("/users/:id", getUserById);

router.post("/stores", validateAdmin(createStoreSchema), createStore);
router.get("/stores", getStores);

export default router;
