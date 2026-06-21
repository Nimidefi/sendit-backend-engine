import { z } from "zod";
import { ORDER_STATUSES, ROLES } from "./types";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(ROLES).default("Sender"),
});

export const otpSchema = z.object({
  email: z.string().email("Enter a valid email"),
  otp_code: z.string().length(6, "OTP must be 6 digits"),
});

export const orderCreateSchema = z.object({
  pickup_address: z.string().min(5, "Pickup address must be at least 5 characters"),
  dropoff_address: z.string().min(5, "Dropoff address must be at least 5 characters"),
  item_description: z.string().min(2, "Item description is required"),
  weight_kg: z.coerce.number().positive("Weight must be greater than 0"),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
export type OrderCreateInput = z.infer<typeof orderCreateSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
