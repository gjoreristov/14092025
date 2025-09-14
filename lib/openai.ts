import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY || '',
  dangerouslyAllowBrowser: true // Note: In production, use server-side API routes
});

export interface DeviceSuggestion {
  description: string;
  deviceType: string;
  confidence: number;
}

/**
 * Analyzes IP and MAC address to suggest device description using OpenAI
 * @param ip - Device IP address
 * @param mac - Device MAC address
 * @param deviceName - Optional device name for additional context
 * @returns Promise with suggested description and device type
 */
export async function suggestDeviceDescription(
  ip: string, 
  mac: string, 
  deviceName?: string
): Promise<DeviceSuggestion> {
  try {
    // Validate inputs
    if (!ip || !mac) {
      throw new Error('IP and MAC addresses are required');
    }

    // Check if API key is available
    if (!process.env.NEXT_PUBLIC_OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    // Analyze MAC address OUI (first 3 octets) for manufacturer info
    const macOUI = mac.replace(/[:\-\.]/g, '').substring(0, 6).toUpperCase();
    
    // Analyze IP address for network segment info
    const ipParts = ip.split('.');
    const networkSegment = `${ipParts[0]}.${ipParts[1]}.${ipParts[2]}.0/24`;
    
    // Create context-aware prompt
    const prompt = `
Analyze this network device and suggest a professional description:

Device Information:
- IP Address: ${ip}
- MAC Address: ${mac}
- Network Segment: ${networkSegment}
- MAC OUI: ${macOUI}
${deviceName ? `- Device Name: ${deviceName}` : ''}

Based on the IP address pattern, MAC address manufacturer (OUI), and network context, suggest:
1. What type of device this likely is (router, switch, printer, server, etc.)
2. A professional description suitable for network documentation
3. Your confidence level (1-10)

Consider these factors:
- IP ranges like 192.168.1.1 often indicate routers/gateways
- IP ranges like 192.168.1.10-50 often indicate infrastructure devices
- IP ranges like 192.168.1.100+ often indicate end-user devices
- MAC OUI can indicate manufacturer (Cisco, HP, Dell, etc.)
- Network segment can suggest device role

Respond in JSON format:
{
  "deviceType": "device category",
  "description": "professional description",
  "confidence": confidence_score_1_to_10
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a network administrator expert who analyzes device information to provide accurate device descriptions. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 200,
      temperature: 0.3, // Lower temperature for more consistent results
    });

    const response = completion.choices[0]?.message?.content;
    
    if (!response) {
      throw new Error('No response from OpenAI');
    }

    // Parse JSON response
    const suggestion = JSON.parse(response);
    
    // Validate response structure
    if (!suggestion.deviceType || !suggestion.description || !suggestion.confidence) {
      throw new Error('Invalid response format from OpenAI');
    }

    return {
      description: suggestion.description,
      deviceType: suggestion.deviceType,
      confidence: Math.min(Math.max(suggestion.confidence, 1), 10) // Ensure confidence is between 1-10
    };

  } catch (error) {
    console.error('Error getting device suggestion:', error);
    
    // Fallback suggestions based on IP patterns
    const fallbackSuggestion = getFallbackSuggestion(ip, mac, deviceName);
    
    return {
      description: fallbackSuggestion.description,
      deviceType: fallbackSuggestion.deviceType,
      confidence: 3 // Low confidence for fallback
    };
  }
}

/**
 * Provides fallback suggestions when OpenAI API is unavailable
 */
function getFallbackSuggestion(ip: string, mac: string, deviceName?: string): DeviceSuggestion {
  const ipParts = ip.split('.').map(Number);
  const lastOctet = ipParts[3];
  
  // Basic IP-based heuristics
  if (lastOctet === 1) {
    return {
      description: "Network gateway or primary router device",
      deviceType: "Router/Gateway",
      confidence: 4
    };
  } else if (lastOctet >= 2 && lastOctet <= 50) {
    return {
      description: "Network infrastructure device (switch, access point, or server)",
      deviceType: "Infrastructure Device",
      confidence: 3
    };
  } else if (lastOctet >= 100) {
    return {
      description: "End-user device (computer, printer, or IoT device)",
      deviceType: "End-User Device",
      confidence: 3
    };
  }
  
  return {
    description: "Network device requiring manual identification",
    deviceType: "Unknown Device",
    confidence: 2
  };
}

/**
 * Gets common MAC address manufacturer from OUI
 */
export function getMACManufacturer(mac: string): string {
  const oui = mac.replace(/[:\-\.]/g, '').substring(0, 6).toUpperCase();
  
  // Common OUI mappings (partial list)
  const ouiMap: Record<string, string> = {
    '00005E': 'IANA',
    '000C29': 'VMware',
    '001B21': 'Intel',
    '001E58': 'WatchGuard',
    '002248': 'Cisco',
    '0050C2': 'IEEE Registration Authority',
    '005056': 'VMware',
    '00A0C9': 'Intel',
    '00E04C': 'Realtek',
    '080027': 'Oracle VirtualBox',
    '0C5477': 'Apple',
    '3C970E': 'Wistron NeWeb',
    '525400': 'QEMU/KVM',
    '001C42': 'Parallels',
    '000569': 'VMware ESX Server',
    '005057': 'VMware Workstation',
  };
  
  return ouiMap[oui] || 'Unknown Manufacturer';
}