import { z } from "zod";

const email = z.string().trim().min(1, "Enter your email.").email("Enter a valid email address.");

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z0-9_-]{3,30}$/,
      "Use 3 to 30 characters: letters, numbers, hyphens and underscores.",
    ),
  email,
  password: z.string().min(8, "Use at least 8 characters."),
});

/** First message for each invalid field. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0])] ??= issue.message;
  return errors;
}
