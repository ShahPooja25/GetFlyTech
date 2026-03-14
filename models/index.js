const sequelize = require('../config/database');
const User = require('./User');
const Project = require('./Project');
const DailyReport = require('./DailyReport');

// ── Associations ──

// User → Projects (one-to-many)
User.hasMany(Project, { foreignKey: 'created_by', as: 'projects' });
Project.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Project → DailyReports (one-to-many)
Project.hasMany(DailyReport, { foreignKey: 'project_id', as: 'dailyReports' });
DailyReport.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

// User → DailyReports (one-to-many)
User.hasMany(DailyReport, { foreignKey: 'user_id', as: 'dailyReports' });
DailyReport.belongsTo(User, { foreignKey: 'user_id', as: 'author' });

module.exports = {
    sequelize,
    User,
    Project,
    DailyReport,
};
