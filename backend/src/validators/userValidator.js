
import { z } from "zod";

export const ratingSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
});

export const validateRating = (req, res, next) => {
  const result = ratingSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Rating must be a whole number between 1 and 5",
      errors: result.error.issues,
    });
  }

  req.body = result.data;
  next();
};
