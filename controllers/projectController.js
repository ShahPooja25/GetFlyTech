const { Project, DailyReport, User } = require('../models');

/**
 * POST /projects
 * Create a new project. (admin/manager only)
 */
const createProject = async (req, res) => {
    try {
        const { name, description, startDate, endDate, status } = req.body;

        const project = await Project.create({
            name,
            description,
            start_date: startDate,
            end_date: endDate,
            status: status || 'planned',
            created_by: req.user.id,
        });

        return res.status(201).json({
            success: true,
            message: 'Project created successfully.',
            data: { projectId: project.id },
        });
    } catch (error) {
        console.error('Create project error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};

/**
 * GET /projects
 * List all projects with optional status filter and pagination.
 */
const getProjects = async (req, res) => {
    try {
        const { status, limit = 10, offset = 0 } = req.query;

        const where = {};
        if (status) {
            where.status = status;
        }

        const { rows: projects, count: total } = await Project.findAndCountAll({
            where,
            limit: parseInt(limit, 10),
            offset: parseInt(offset, 10),
            include: [
                {
                    model: User,
                    as: 'creator',
                    attributes: ['id', 'name', 'email'],
                },
            ],
            order: [['created_at', 'DESC']],
        });

        return res.status(200).json({
            success: true,
            data: {
                projects,
                pagination: {
                    total,
                    limit: parseInt(limit, 10),
                    offset: parseInt(offset, 10),
                },
            },
        });
    } catch (error) {
        console.error('Get projects error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};

/**
 * GET /projects/:id
 * Get a single project with its DPRs.
 */
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findByPk(req.params.id, {
            include: [
                {
                    model: User,
                    as: 'creator',
                    attributes: ['id', 'name', 'email'],
                },
                {
                    model: DailyReport,
                    as: 'dailyReports',
                    include: [
                        {
                            model: User,
                            as: 'author',
                            attributes: ['id', 'name'],
                        },
                    ],
                    order: [['date', 'DESC']],
                },
            ],
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found.',
            });
        }

        return res.status(200).json({
            success: true,
            data: project,
        });
    } catch (error) {
        console.error('Get project error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};

/**
 * PUT /projects/:id
 * Update project details. (admin/manager only)
 */
const updateProject = async (req, res) => {
    try {
        const project = await Project.findByPk(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found.',
            });
        }

        const { name, description, startDate, endDate, status } = req.body;

        await project.update({
            ...(name !== undefined && { name }),
            ...(description !== undefined && { description }),
            ...(startDate !== undefined && { start_date: startDate }),
            ...(endDate !== undefined && { end_date: endDate }),
            ...(status !== undefined && { status }),
        });

        return res.status(200).json({
            success: true,
            message: 'Project updated successfully.',
            data: project,
        });
    } catch (error) {
        console.error('Update project error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};

/**
 * DELETE /projects/:id
 * Delete a project. (admin only)
 */
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findByPk(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found.',
            });
        }

        await project.destroy();

        return res.status(200).json({
            success: true,
            message: 'Project deleted successfully.',
        });
    } catch (error) {
        console.error('Delete project error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
};
