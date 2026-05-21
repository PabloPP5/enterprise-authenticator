import { z } from 'zod';

export const createOrganizationSchema = z.object({
    name: z.string().min(2, 'Organization name must be at least 2 characters long'),
    slug: z.string().min(2).regex(/^[a-zA-Z0-9-]+$/, 'Organization slug must be at least 2 characters long'),
});

export type CreateOrganizationDTO = z.infer<typeof createOrganizationSchema>;