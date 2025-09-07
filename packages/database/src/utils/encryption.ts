// Simple encryption utilities for database package
export const encrypt = (data: string): string => {
  // Basic encryption placeholder - in production use proper encryption
  return Buffer.from(data).toString('base64');
};

export const decrypt = (encryptedData: string): string => {
  // Basic decryption placeholder - in production use proper decryption
  return Buffer.from(encryptedData, 'base64').toString();
};

export default { encrypt, decrypt };