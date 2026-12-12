import { z } from 'zod';

import { BIO_MAX_LENGTH } from './profileSlice';

const name = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(40, `${label} must be at most 40 characters`)
    .regex(/^[\p{L}' -]+$/u, `${label} can only contain letters`);

export const editProfileSchema = z.object({
  firstName: name('First name'),
  lastName: name('Last name'),
  bio: z
    .string()
    .trim()
    .max(BIO_MAX_LENGTH, `Keep your bio under ${BIO_MAX_LENGTH} characters`)
    .refine((v) => !/[\u0000-\u001F\u007F]/.test(v.replace(/\n/g, '')), 'Bio contains invalid characters'),
});

export type EditProfileForm = z.infer<typeof editProfileSchema>;
