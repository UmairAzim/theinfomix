import { z } from "zod";
export const credentialsSchema = z.object({ email: z.string().email().max(254), password: z.string().min(12).max(128) });
export const contactSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email().max(254), message: z.string().trim().min(20).max(5000) });
