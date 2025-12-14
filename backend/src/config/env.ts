import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().optional(),
  JWT_SECRET: z.string().min(1).default("dev-secret"),
  GOOGLE_ADK_KEY: z.string().optional(),
});

export const env = envSchema.parse(process.env);
