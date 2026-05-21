import { OrganizationsRepository } from "./organizations.repository";
import { CreateOrganizationDTO } from "./organizations.dto";

export class OrganizationsService {
    constructor(private organizationsRepository: OrganizationsRepository) {}

    async execute({ name, slug }: CreateOrganizationDTO) {
        const existingOrganization = await this.organizationsRepository.findBySlug(slug);
        if (existingOrganization) {
            throw new Error('Organization with this slug already exists');
        }

        const organization = await this.organizationsRepository.create({
            name,
            slug,
        });

        return organization;
    }

    async delete(id: string): Promise<void> {
        const organization = await this.organizationsRepository.findById(id);
        if (!organization) {
            throw new Error('Organization not found');
        }
        await this.organizationsRepository.delete(id);
    }

    async findAll() {
        return this.organizationsRepository.findAll();
    }
}