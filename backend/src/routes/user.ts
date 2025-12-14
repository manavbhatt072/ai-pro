import { Router } from 'express';
import { userController } from '../controllers/userController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// User Profile Routes
router.get('/profile', (req, res) => userController.getProfile(req, res));
router.put('/profile', (req, res) => userController.updateProfile(req, res));

// User Preferences Routes
router.get('/preferences', (req, res) => userController.getPreferences(req, res));
router.put('/preferences', (req, res) => userController.updatePreferences(req, res));

// AI Settings Routes
router.get('/ai-settings', (req, res) => userController.getAISettings(req, res));
router.put('/ai-settings', (req, res) => userController.updateAISettings(req, res));

// Privacy Flags Routes
router.get('/privacy', (req, res) => userController.getPrivacyFlags(req, res));
router.put('/privacy', (req, res) => userController.updatePrivacyFlags(req, res));

export default router;