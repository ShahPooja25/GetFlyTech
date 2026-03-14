const express = require('express');
const { body, query } = require('express-validator');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createDPR, getDPRs } = require('../controllers/dprController');

const router = express.Router({ mergeParams: true }); // mergeParams to access :id from parent

// All DPR routes require authentication
router.use(authenticate);

/**
 * POST /projects/:id/dpr — Create DPR for project
 */
router.post(
    '/',
    [
        body('date')
            .notEmpty()
            .withMessage('Date is required.')
            .isISO8601()
            .withMessage('Date must be a valid date (YYYY-MM-DD).'),
        body('work_description')
            .trim()
            .notEmpty()
            .withMessage('Work description is required.'),
        body('weather')
            .optional()
            .isString()
            .withMessage('Weather must be a string.'),
        body('worker_count')
            .optional()
            .isInt({ min: 0 })
            .withMessage('Worker count must be a non-negative integer.'),
    ],
    validate,
    createDPR
);

/**
 * GET /projects/:id/dpr — List DPRs for project
 */
router.get(
    '/',
    [
        query('date')
            .optional()
            .isISO8601()
            .withMessage('Date must be a valid date (YYYY-MM-DD).'),
    ],
    validate,
    getDPRs
);

module.exports = router;
