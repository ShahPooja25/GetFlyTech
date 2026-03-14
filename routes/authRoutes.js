const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { register, login } = require('../controllers/authController');

const router = express.Router();

/**
 * POST /auth/register
 */
router.post(
    '/register',
    [
        body('name')
            .trim()
            .notEmpty()
            .withMessage('Name is required.')
            .isLength({ max: 100 })
            .withMessage('Name must be at most 100 characters.'),
        body('email')
            .trim()
            .notEmpty()
            .withMessage('Email is required.')
            .isEmail()
            .withMessage('Must be a valid email address.'),
        body('password')
            .notEmpty()
            .withMessage('Password is required.')
            .isLength({ min: 6 })
            .withMessage('Password must be at least 6 characters.'),
        body('role')
            .optional()
            .isIn(['admin', 'manager', 'worker'])
            .withMessage('Role must be admin, manager, or worker.'),
    ],
    validate,
    register
);

/**
 * POST /auth/login
 */
router.post(
    '/login',
    [
        body('email')
            .trim()
            .notEmpty()
            .withMessage('Email is required.')
            .isEmail()
            .withMessage('Must be a valid email address.'),
        body('password')
            .notEmpty()
            .withMessage('Password is required.'),
    ],
    validate,
    login
);

module.exports = router;
