// Audit logging utilities for database package
export const logAuditEvent = (event: string, data: any): void => {
  console.log(`[AUDIT] ${event}:`, data);
};

export const createAuditTrail = (tableName: string, recordId: string, action: string): void => {
  logAuditEvent('database_operation', {
    table: tableName,
    record: recordId,
    action,
    timestamp: new Date().toISOString()
  });
};

export default { logAuditEvent, createAuditTrail };