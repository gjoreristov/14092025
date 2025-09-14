/**
 * Ping utility for testing device connectivity
 * Since we're in a browser environment, this simulates ping functionality
 */

export interface PingResult {
  success: boolean;
  responseTime: number;
  status: 'online' | 'offline' | 'timeout';
  timestamp: Date;
  error?: string;
}

export interface PingStats {
  sent: number;
  received: number;
  lost: number;
  lossPercentage: number;
  avgResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
}

/**
 * Simulates pinging a device by attempting to reach it
 * In a real environment, this would use actual network calls
 */
export async function pingDevice(ip: string): Promise<PingResult> {
  const startTime = Date.now();
  
  try {
    // Simulate network delay
    const baseDelay = Math.random() * 100 + 10; // 10-110ms base delay
    await new Promise(resolve => setTimeout(resolve, baseDelay));
    
    // Simulate different network conditions based on IP patterns
    const success = simulateNetworkConditions(ip);
    const responseTime = Math.round(baseDelay + (Math.random() * 50));
    
    return {
      success,
      responseTime,
      status: success ? 'online' : 'timeout',
      timestamp: new Date(),
    };
  } catch (error) {
    return {
      success: false,
      responseTime: Date.now() - startTime,
      status: 'offline',
      timestamp: new Date(),
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Performs multiple pings to get statistics
 */
export async function pingDeviceMultiple(
  ip: string, 
  count: number = 4,
  onProgress?: (result: PingResult, current: number, total: number) => void
): Promise<{ results: PingResult[]; stats: PingStats }> {
  const results: PingResult[] = [];
  
  for (let i = 0; i < count; i++) {
    const result = await pingDevice(ip);
    results.push(result);
    
    if (onProgress) {
      onProgress(result, i + 1, count);
    }
    
    // Add delay between pings
    if (i < count - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  const stats = calculatePingStats(results);
  
  return { results, stats };
}

/**
 * Calculates ping statistics from results
 */
function calculatePingStats(results: PingResult[]): PingStats {
  const sent = results.length;
  const received = results.filter(r => r.success).length;
  const lost = sent - received;
  const lossPercentage = Math.round((lost / sent) * 100);
  
  const responseTimes = results
    .filter(r => r.success)
    .map(r => r.responseTime);
  
  const avgResponseTime = responseTimes.length > 0 
    ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
    : 0;
  
  const minResponseTime = responseTimes.length > 0 
    ? Math.min(...responseTimes)
    : 0;
  
  const maxResponseTime = responseTimes.length > 0 
    ? Math.max(...responseTimes)
    : 0;
  
  return {
    sent,
    received,
    lost,
    lossPercentage,
    avgResponseTime,
    minResponseTime,
    maxResponseTime,
  };
}

/**
 * Simulates network conditions based on IP address patterns
 * This provides realistic ping behavior for demo purposes
 */
function simulateNetworkConditions(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  const lastOctet = parts[3];
  
  // Simulate different success rates based on device types
  if (lastOctet === 1) {
    // Routers/gateways - very reliable
    return Math.random() > 0.05; // 95% success rate
  } else if (lastOctet >= 2 && lastOctet <= 50) {
    // Infrastructure devices - reliable
    return Math.random() > 0.1; // 90% success rate
  } else if (lastOctet >= 100 && lastOctet <= 200) {
    // End-user devices - less reliable
    return Math.random() > 0.2; // 80% success rate
  } else {
    // Other devices - moderate reliability
    return Math.random() > 0.15; // 85% success rate
  }
}

/**
 * Validates if an IP address is pingable (basic validation)
 */
export function validatePingableIP(ip: string): boolean {
  // Basic IPv4 validation
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  
  if (!ipv4Regex.test(ip)) {
    return false;
  }
  
  // Exclude certain ranges that shouldn't be pinged
  const parts = ip.split('.').map(Number);
  
  // Exclude broadcast addresses
  if (parts[3] === 0 || parts[3] === 255) {
    return false;
  }
  
  // Exclude loopback (127.x.x.x)
  if (parts[0] === 127) {
    return false;
  }
  
  return true;
}