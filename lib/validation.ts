/**
 * Validates an IPv4 address
 * @param ip - The IP address string to validate
 * @returns boolean indicating if the IP is valid
 */
export function validateIP(ip: string): boolean {
  if (!ip) return false;
  
  // IPv4 regex pattern
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  
  return ipv4Regex.test(ip.trim());
}

/**
 * Validates a MAC address
 * @param mac - The MAC address string to validate
 * @returns boolean indicating if the MAC is valid
 */
export function validateMAC(mac: string): boolean {
  if (!mac) return false;
  
  // MAC address regex patterns (supports both : and - separators)
  const macRegexColon = /^([0-9A-Fa-f]{2}[:]){5}([0-9A-Fa-f]{2})$/;
  const macRegexDash = /^([0-9A-Fa-f]{2}[-]){5}([0-9A-Fa-f]{2})$/;
  const macRegexDots = /^([0-9A-Fa-f]{4}[.]){2}([0-9A-Fa-f]{4})$/;
  
  const trimmedMac = mac.trim();
  
  return macRegexColon.test(trimmedMac) || 
         macRegexDash.test(trimmedMac) || 
         macRegexDots.test(trimmedMac);
}

/**
 * Formats MAC address to standard format (uppercase with colons)
 * @param mac - The MAC address string to format
 * @returns formatted MAC address string
 */
export function formatMAC(mac: string): string {
  if (!mac) return '';
  
  // Remove all separators and convert to uppercase
  const cleanMac = mac.replace(/[:\-\.]/g, '').toUpperCase();
  
  // Add colons every 2 characters
  return cleanMac.replace(/(.{2})/g, '$1:').slice(0, -1);
}

/**
 * Validates if a string is not empty after trimming
 * @param value - The string to validate
 * @returns boolean indicating if the string is valid
 */
export function validateRequired(value: string): boolean {
  return value.trim().length > 0;
}