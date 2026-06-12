const { query } = require('../db');

async function logAuditEvent({ userId, action, resourceType, resourceId, details, ipAddress }) {
  try {
    const text = `
      INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details, ip_address)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id;
    `;
    const params = [
      userId || null,
      action,
      resourceType || null,
      resourceId || null,
      details ? JSON.stringify(details) : null,
      ipAddress || null
    ];
    await query(text, params);
  } catch (error) {
    console.error('Audit logger error:', error);
  }
}

module.exports = {
  logAuditEvent
};
