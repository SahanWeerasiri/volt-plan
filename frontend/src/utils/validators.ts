import { z } from "zod";

export const loginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
});

export const registerSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
	companyName: z.string().min(2),
	sector: z.string().min(2),
	contactName: z.string().min(2),
	phone: z.string().min(7),
});
