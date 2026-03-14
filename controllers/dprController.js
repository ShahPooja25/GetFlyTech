const { DailyReport, Project, User } = require('../models');

/**
 * POST /projects/:id/dpr
 * Create a Daily Progress Report for a project.
 */
const createDPR = async (req, res) => {
    try {
        const projectId = req.params.id;

        // Verify project exists
        const project = await Project.findByPk(projectId);
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found.',
            });
        }

        const { date, work_description, weather, worker_count } = req.body;

        const report = await DailyReport.create({
            project_id: projectId,
            user_id: req.user.id,
            date,
            work_description,
            weather,
            worker_count: worker_count || 0,
        });

        return res.status(201).json({
            success: true,
            message: 'Daily progress report created successfully.',
            data: { dprId: report.id },
        });
    } catch (error) {
        console.error('Create DPR error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};

/**
 * GET /projects/:id/dpr
 * List all DPRs for a project, with optional date filter.
 */
const getDPRs = async (req, res) => {
    try {
        const projectId = req.params.id;

        // Verify project exists
        const project = await Project.findByPk(projectId);
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found.',
            });
        }

        const where = { project_id: projectId };

        // Optional date filter
        if (req.query.date) {
            where.date = req.query.date;
        }

        const reports = await DailyReport.findAll({
            where,
            include: [
                {
                    model: User,
                    as: 'author',
                    attributes: ['id', 'name', 'email'],
                },
            ],
            order: [['date', 'DESC']],
        });

        return res.status(200).json({
            success: true,
            data: {
                projectId: parseInt(projectId, 10),
                reports,
                total: reports.length,
            },
        });
    } catch (error) {
        console.error('Get DPRs error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};

module.exports = { createDPR, getDPRs };
