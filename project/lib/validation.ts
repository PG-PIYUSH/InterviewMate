import { z } from 'zod';

// Common validation patterns
const phoneRegex = /^(\+\d{1,3}[- ]?)?\d{10}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// Sign In Schema
export const signInSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

// Sign Up Schema - Step by Step
export const userTypeSchema = z.object({
  userType: z.enum(['student', 'recruiter', 'institution'], {
    required_error: 'Please select your user type',
  }),
});

export const personalInfoSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be less than 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'First name can only contain letters and spaces'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be less than 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Last name can only contain letters and spaces'),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .max(100, 'Email must be less than 100 characters'),
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(phoneRegex, 'Please enter a valid phone number (e.g., +91 98765 43210)'),
});

export const organizationInfoSchema = z.object({
  college: z
    .string()
    .min(1, 'College/University is required')
    .min(2, 'College name must be at least 2 characters')
    .max(100, 'College name must be less than 100 characters')
    .optional(),
  company: z
    .string()
    .min(1, 'Company name is required')
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name must be less than 100 characters')
    .optional(),
  institution: z
    .string()
    .min(1, 'Institution name is required')
    .min(2, 'Institution name must be at least 2 characters')
    .max(100, 'Institution name must be less than 100 characters')
    .optional(),
});

export const passwordAndTermsSchema = z.object({
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be less than 128 characters')
    .regex(
      passwordRegex,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
  confirmPassword: z
    .string()
    .min(1, 'Please confirm your password'),
  terms: z
    .boolean()
    .refine(val => val === true, 'You must agree to the Terms of Service and Privacy Policy'),
  marketing: z.boolean().optional(),
});

// Complete Sign Up Schema
const signUpSchemaBase = userTypeSchema
  .merge(personalInfoSchema)
  .merge(organizationInfoSchema)
  .merge(passwordAndTermsSchema);

export const signUpSchema = signUpSchemaBase.refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Type exports
export type SignInFormData = z.infer<typeof signInSchema>;
export type UserTypeFormData = z.infer<typeof userTypeSchema>;
export type PersonalInfoFormData = z.infer<typeof personalInfoSchema>;
export type OrganizationInfoFormData = z.infer<typeof organizationInfoSchema>;
export type PasswordAndTermsFormData = z.infer<typeof passwordAndTermsSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;

// Validation helpers
export const validateStep = (step: number, data: any, userType: string) => {
  switch (step) {
    case 1:
      return userTypeSchema.safeParse(data);
    case 2:
      return personalInfoSchema.safeParse(data);
    case 3:
      // Validate organization info based on user type
      const orgData = { [userType]: data[userType] };
      return organizationInfoSchema.safeParse(orgData);
    case 4:
      return passwordAndTermsSchema.safeParse(data);
    default:
      return { success: false, error: { issues: [] } };
  }
};