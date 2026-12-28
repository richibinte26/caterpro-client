import { z } from "zod";

export const FOOD_CATEGORIES = ["Appetizer", "Main Course", "Dessert", "Beverage", "Other"];

const isUrl = (value) => /^https?:\/\/\S+$/.test(value);
export const toLines = (value) => value.split("\n").map((line) => line.trim()).filter(Boolean);

export const packageSchema = z.object({
  name: z.string().trim().min(2, "At least 2 characters").max(100),
  description: z.string().trim().min(20, "At least 20 characters").max(1000),
  categoryId: z.string().min(1, "Choose a category"),
  imagesText: z.string().refine((value) => {
    const lines = toLines(value);
    return lines.length >= 1 && lines.length <= 5 && lines.every(isUrl);
  }, "Enter 1–5 image URLs, one per line"),
  pricePerPerson: z.coerce.number().int("Whole taka only").min(1, "Enter a price").max(100000),
  minGuests: z.coerce.number().int("Whole number only").min(1, "Enter the minimum").max(5000),
  additionalInfo: z.string().trim().max(1000),
  menuItems: z
    .array(
      z.object({
        name: z.string().trim().min(2, "At least 2 characters").max(80),
        description: z.string().trim().min(5, "At least 5 characters").max(300),
        foodCategory: z.enum(FOOD_CATEGORIES),
        image: z.string().trim().refine((value) => !value || isUrl(value), "Enter a valid URL"),
      }),
    )
    .min(1, "Add at least one menu item"),
});