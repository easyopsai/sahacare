// Patient data handling utilities for database package
export const sanitizePatientData = (data: any): any => {
  // Basic sanitization - remove sensitive fields for logging
  const { password_hash, ...sanitized } = data;
  return sanitized;
};

export const validatePatientData = (data: any): boolean => {
  // Basic validation
  return data && data.first_name && data.last_name;
};

export default { sanitizePatientData, validatePatientData };