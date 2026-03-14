const express = require('express');
const { body, query } = require('express-validator');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const validate = require('../middleware/validate');
const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
} = require('../controllers/projectController');

const router = express.Router();

// All project routes require authentication
router.use(authenticate);

/**
 * POST /projects — Create project (admin/manager only)
 */
router.post(
    '/',
    authorize('admin', 'manager'),
    [
        body('name')
            .trim()
            .notEmpty()
            .withMessage('Project name is required.')
            .isLength({ max: 255 })
            .withMessage('Project name must be at most 255 characters.'),
        body('description')
            .optional()
            .isString()
            .withMessage('Description must be a string.'),
        body('startDate')
            .optional()
            .isISO8601()
            .withMessage('Start date must be a valid date (YYYY-MM-DD).'),
        body('endDate')
            .optional()
            .isISO8601()
            .withMessage('End date must be a valid date (YYYY-MM-DD).'),
        body('status')
            .optional()
            .isIn(['planned', 'active', 'completed'])
            .withMessage('Status must be planned, active, or completed.'),
    ],
    validate,
    createProject
);

/**
 * GET /projects — List all projects
 */
router.get(
    '/',
    [
        query('status')
            .optional()
            .isIn(['planned', 'active', 'completed'])
            .withMessage('Status must be planned, active, or completed.'),
        query('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Limit must be between 1 and 100.'),
        query('offset')
            .optional()
            .isInt({ min: 0 })
            .withMessage('Offset must be 0 or greater.'),
    ],
    validate,
    getProjects
);

/**
 * GET /projects/:id — Get single project
 */
router.get('/:id', getProjectById);

/**
 * PUT /projects/:id — Update project (admin/manager only)
 */
router.put(
    '/:id',
    authorize('admin', 'manager'),
    [
        body('name')
            .optional()
            .trim()
            .isLength({ max: 255 })
            .withMessage('Project name must be at most 255 characters.'),
        body('description')
            .optional()
            .isString()
            .withMessage('Description must be a string.'),
        body('startDate')
            .optional()
            .isISO8601()
            .withMessage('Start date must be a valid date (YYYY-MM-DD).'),
        body('endDate')
            .optional()
            .isISO8601()
            .withMessage('End date must be a valid date (YYYY-MM-DD).'),
        body('status')
            .optional()
            .isIn(['planned', 'active', 'completed'])
            .withMessage('Status must be planned, active, or completed.'),
    ],
    validate,
    updateProject
);

/**
 * DELETE /projects/:id — Delete project (admin only)
 */
router.delete('/:id', authorize('admin'), deleteProject);

module.exports = router;
