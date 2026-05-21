import { Request, Response } from 'express';
import { OrganizationsService } from './organizations.service';
import { createOrganizationSchema } from './organizations.dto';

export class OrganizationsController {
    constructor(private organizationsService: OrganizationsService) {}

    async create(req: Request, res: Response) {
        try {
            const parsedData = createOrganizationSchema.safeParse(req.body);
            if (!parsedData.success) {
                return res.status(400).json({ error: 'Invalid input', details: parsedData.error.errors });
            }

            const { name, slug } = parsedData.data;
            const organization = await this.organizationsService.execute({ name, slug });
            return res.status(201).json(organization);
        } catch (error:any) {
            return res.status(400).json({ error: error.message || 'Internal server error' });
        }
    }

    async delete(req: Request, res: Response) {
        try {
            const { id } = req.params;
            await this.organizationsService.delete(id);
            return res.status(200).json({ message: `Organization ${id} deleted` });
        } catch (error: any) {
            return res.status(400).json({ error: error.message || 'Internal server error' });
        }
    }

    async findAll(req: Request, res: Response) {
        try {
            const organizations = await this.organizationsService.findAll();
            return res.status(200).json(organizations);
        } catch (error: any) {
            return res.status(400).json({ error: error.message || 'Internal server error' });
        }
    }
}