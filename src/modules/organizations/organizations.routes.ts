import { Router } from 'express';
import { OrganizationsRepository } from './organizations.repository';
import { OrganizationsService } from './organizations.service';
import { OrganizationsController } from './organizations.controller';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';

const organizationsRoutes = Router();
const organizationsRepository = new OrganizationsRepository();
const organizationsService = new OrganizationsService(organizationsRepository);
const organizationsController = new OrganizationsController(organizationsService);

organizationsRoutes.use(authenticate);
organizationsRoutes.post('/', (req, res) => organizationsController.create(req, res));
organizationsRoutes.delete('/:id', authorize('delete:organization'), (req, res) => organizationsController.delete(req, res));
organizationsRoutes.get('/', (req, res) => organizationsController.findAll(req, res));

export { organizationsRoutes };