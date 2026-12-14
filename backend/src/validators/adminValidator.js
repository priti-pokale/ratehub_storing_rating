
import { z } from "zod";

const passwordSchema = z.string()
  .min(8)
  .max(16)
  .regex(/[A-Z]/, "At least one uppercase letter required")
  .regex(/[^A-Za-z0-9]/, "At least one special character required");

export const createUserSchema = z.object({
  name: z.string().trim().min(20).max(60),
  email: z.string().trim().email()
    .transform(value => value.toLowerCase()),
  address: z.string().trim().max(400),
  password: passwordSchema,
  role: z.enum(["ADMIN", "USER", "OWNER"]),
});

export const createStoreSchema = z.object({
  name: z.string().trim().min(20).max(60),
  email: z.string().trim().email()
    .transform(value => value.toLowerCase()),
  address: z.string().trim().max(400),
  ownerId: z.coerce.number().int().positive().optional(),
});

export const validateAdmin = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues,
    });
  }

  req.body = result.data;
  next();
};
