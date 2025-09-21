import { EventEmitter } from 'events';

export interface NetworkCondition {
  type: '2G' | '3G' | '4G';
  latency: number;
  packetLoss: number;
  bandwidth: number;
  jitter: number;
  signalStrength: 'weak' | 'medium' | 'strong';
}

export interface NigerNetworkProfile {
  name: string;
  description: string;
  conditions: NetworkCondition;
  timeOfDay?: {
    start: number; // Hour (0-23)
    end: number;   // Hour (0-23)
  };
  region: 'niamey' | 'maradi' | 'zinder' | 'tahoua' | 'agadez' | 'tillaberi' | 'dosso' | 'diffa';
  operator: 'orange' | 'airtel' | 'moov';
  prevalence: number; // 0-1 probability of this condition
}

export class NigerNetworkSimulator extends EventEmitter {
  private profiles: NigerNetworkProfile[] = [
    // Orange Niger profiles
    {
      name: 'Orange Niamey 2G Peak',
      description: 'Orange 2G network in Niamey during peak hours',
      conditions: {
        type: '2G',
        latency: 1200,
        packetLoss: 0.05,
        bandwidth: 32, // kbps
        jitter: 400,
        signalStrength: 'medium'
      },
      timeOfDay: { start: 7, end: 9 },
      region: 'niamey',
      operator: 'orange',
      prevalence: 0.4
    },
    {
      name: 'Orange Rural 2G',
      description: 'Orange 2G in rural areas',
      conditions: {
        type: '2G',
        latency: 1800,
        packetLoss: 0.08,
        bandwidth: 16, // kbps
        jitter: 600,
        signalStrength: 'weak'
      },
      region: 'agadez',
      operator: 'orange',
      prevalence: 0.6
    },
    {
      name: 'Orange Urban 3G',
      description: 'Orange 3G in major cities',
      conditions: {
        type: '3G',
        latency: 600,
        packetLoss: 0.02,
        bandwidth: 128, // kbps
        jitter: 200,
        signalStrength: 'strong'
      },
      region: 'niamey',
      operator: 'orange',
      prevalence: 0.25
    },

    // Airtel Niger profiles
    {
      name: 'Airtel Maradi 2G',
      description: 'Airtel 2G network in Maradi region',
      conditions: {
        type: '2G',
        latency: 1000,
        packetLoss: 0.04,
        bandwidth: 28, // kbps
        jitter: 350,
        signalStrength: 'medium'
      },
      region: 'maradi',
      operator: 'airtel',
      prevalence: 0.5
    },
    {
      name: 'Airtel Night Low Traffic',
      description: 'Airtel network during night hours (better performance)',
      conditions: {
        type: '2G',
        latency: 800,
        packetLoss: 0.02,
        bandwidth: 40, // kbps
        jitter: 200,
        signalStrength: 'strong'
      },
      timeOfDay: { start: 22, end: 6 },
      operator: 'airtel',
      prevalence: 0.3
    },

    // Moov Niger profiles
    {
      name: 'Moov Zinder 2G Standard',
      description: 'Moov 2G network in Zinder region',
      conditions: {
        type: '2G',
        latency: 1400,
        packetLoss: 0.06,
        bandwidth: 24, // kbps
        jitter: 500,
        signalStrength: 'medium'
      },
      region: 'zinder',
      operator: 'moov',
      prevalence: 0.7
    },
    {
      name: 'Moov Power Outage Degraded',
      description: 'Moov network during power outages (backup power)',
      conditions: {
        type: '2G',
        latency: 2200,
        packetLoss: 0.12,
        bandwidth: 12, // kbps
        jitter: 800,
        signalStrength: 'weak'
      },
      operator: 'moov',
      prevalence: 0.15
    },

    // Weather-affected conditions
    {
      name: 'Harmattan Season Degraded',
      description: 'Network degradation during Harmattan (dust storms)',
      conditions: {
        type: '2G',
        latency: 2000,
        packetLoss: 0.10,
        bandwidth: 18, // kbps
        jitter: 700,
        signalStrength: 'weak'
      },
      prevalence: 0.2 // During November-March
    },
    {
      name: 'Rainy Season Network',
      description: 'Network conditions during rainy season',
      conditions: {
        type: '2G',
        latency: 1600,
        packetLoss: 0.07,
        bandwidth: 20, // kbps
        jitter: 550,
        signalStrength: 'weak'
      },
      prevalence: 0.25 // During June-September
    }
  ];

  private currentCondition: NetworkCondition | null = null;
  private simulationActive: boolean = false;

  constructor() {
    super();
    console.log('🇳🇪 Niger Network Simulator initialized');
    console.log(`📊 Loaded ${this.profiles.length} network profiles`);
  }

  // Get current network condition based on time, region, operator
  public getCurrentNetworkCondition(
    operator: 'orange' | 'airtel' | 'moov',
    region?: string,
    forceProfile?: string
  ): NetworkCondition {

    if (forceProfile) {
      const profile = this.profiles.find(p => p.name === forceProfile);
      if (profile) {
        this.currentCondition = profile.conditions;
        return profile.conditions;
      }
    }

    // Filter profiles by operator
    let candidateProfiles = this.profiles.filter(p => p.operator === operator);

    // Filter by region if specified
    if (region) {
      const regionProfiles = candidateProfiles.filter(p => p.region === region);
      if (regionProfiles.length > 0) {
        candidateProfiles = regionProfiles;
      }
    }

    // Filter by time of day
    const currentHour = new Date().getHours();
    const timeBasedProfiles = candidateProfiles.filter(p => {
      if (!p.timeOfDay) return true;

      const { start, end } = p.timeOfDay;
      if (start <= end) {
        return currentHour >= start && currentHour <= end;
      } else {
        // Overnight period (e.g., 22-6)
        return currentHour >= start || currentHour <= end;
      }
    });

    if (timeBasedProfiles.length > 0) {
      candidateProfiles = timeBasedProfiles;
    }

    // Select profile based on prevalence
    const random = Math.random();
    let cumulativeProbability = 0;

    for (const profile of candidateProfiles) {
      cumulativeProbability += profile.prevalence;
      if (random <= cumulativeProbability) {
        this.currentCondition = profile.conditions;
        this.emit('network_condition_changed', {
          profile: profile.name,
          condition: profile.conditions,
          operator,
          region
        });
        return profile.conditions;
      }
    }

    // Fallback to first available profile
    const fallbackProfile = candidateProfiles[0] || this.profiles[0];
    this.currentCondition = fallbackProfile.conditions;
    return fallbackProfile.conditions;
  }

  // Simulate network delay based on current conditions
  public async simulateNetworkDelay(
    operator: 'orange' | 'airtel' | 'moov',
    region?: string
  ): Promise<number> {
    const condition = this.getCurrentNetworkCondition(operator, region);

    // Calculate delay with jitter
    const baseDelay = condition.latency;
    const jitterVariation = (Math.random() - 0.5) * condition.jitter;
    const totalDelay = Math.max(100, baseDelay + jitterVariation); // Minimum 100ms

    // Apply signal strength multiplier
    let signalMultiplier = 1.0;
    switch (condition.signalStrength) {
      case 'weak':
        signalMultiplier = 1.5;
        break;
      case 'medium':
        signalMultiplier = 1.0;
        break;
      case 'strong':
        signalMultiplier = 0.8;
        break;
    }

    const finalDelay = Math.floor(totalDelay * signalMultiplier);

    console.log(`🌐 Network delay: ${finalDelay}ms (${condition.type}, ${condition.signalStrength} signal)`);

    return new Promise(resolve => {
      setTimeout(() => resolve(finalDelay), finalDelay);
    });
  }

  // Check if packet should be dropped
  public shouldDropPacket(operator: 'orange' | 'airtel' | 'moov', region?: string): boolean {
    const condition = this.getCurrentNetworkCondition(operator, region);
    const shouldDrop = Math.random() < condition.packetLoss;

    if (shouldDrop) {
      console.log(`📦 Packet dropped (${(condition.packetLoss * 100).toFixed(1)}% loss rate)`);
      this.emit('packet_dropped', { condition, operator, region });
    }

    return shouldDrop;
  }

  // Get network bandwidth limitation
  public getBandwidthLimit(operator: 'orange' | 'airtel' | 'moov', region?: string): number {
    const condition = this.getCurrentNetworkCondition(operator, region);
    return condition.bandwidth;
  }

  // Simulate network reconnection scenarios
  public simulateNetworkOutage(durationMs: number = 5000): Promise<void> {
    console.log(`📵 Simulating network outage for ${durationMs}ms`);
    this.simulationActive = false;
    this.emit('network_outage_start', { duration: durationMs });

    return new Promise(resolve => {
      setTimeout(() => {
        this.simulationActive = true;
        console.log('📶 Network restored');
        this.emit('network_outage_end');
        resolve();
      }, durationMs);
    });
  }

  // Get current network statistics
  public getNetworkStats(): any {
    const condition = this.currentCondition;
    if (!condition) {
      return { error: 'No current network condition' };
    }

    return {
      networkType: condition.type,
      latency: condition.latency,
      packetLoss: condition.packetLoss,
      bandwidth: condition.bandwidth,
      jitter: condition.jitter,
      signalStrength: condition.signalStrength,
      simulationActive: this.simulationActive,
      timestamp: new Date().toISOString()
    };
  }

  // List all available profiles
  public getAvailableProfiles(): NigerNetworkProfile[] {
    return this.profiles.map(profile => ({
      ...profile,
      conditions: { ...profile.conditions }
    }));
  }

  // Add custom network profile
  public addNetworkProfile(profile: NigerNetworkProfile): void {
    this.profiles.push(profile);
    console.log(`➕ Added network profile: ${profile.name}`);
  }

  // Simulate specific weather conditions
  public setWeatherCondition(condition: 'harmattan' | 'rainy' | 'normal'): void {
    let weatherMultiplier = 1.0;
    let packetLossIncrease = 0;

    switch (condition) {
      case 'harmattan':
        weatherMultiplier = 1.6; // Dust storms increase latency
        packetLossIncrease = 0.03;
        console.log('🌪️ Harmattan weather conditions applied');
        break;
      case 'rainy':
        weatherMultiplier = 1.3; // Rain affects signal quality
        packetLossIncrease = 0.02;
        console.log('🌧️ Rainy season conditions applied');
        break;
      case 'normal':
        weatherMultiplier = 1.0;
        packetLossIncrease = 0;
        console.log('☀️ Normal weather conditions');
        break;
    }

    // Apply weather effects to all profiles
    this.profiles.forEach(profile => {
      profile.conditions.latency = Math.floor(profile.conditions.latency * weatherMultiplier);
      profile.conditions.packetLoss = Math.min(0.2, profile.conditions.packetLoss + packetLossIncrease);
    });

    this.emit('weather_condition_changed', { condition, weatherMultiplier, packetLossIncrease });
  }

  // Simulate time-based network variations
  public enableTimeBasedSimulation(intervalMs: number = 60000): void {
    setInterval(() => {
      const hour = new Date().getHours();

      // Peak hours: increased latency and packet loss
      if ((hour >= 7 && hour <= 9) || (hour >= 12 && hour <= 14) || (hour >= 18 && hour <= 20)) {
        this.profiles.forEach(profile => {
          profile.conditions.latency = Math.floor(profile.conditions.latency * 1.3);
          profile.conditions.packetLoss = Math.min(0.15, profile.conditions.packetLoss * 1.5);
        });
        console.log('⏰ Peak hour network degradation applied');
      }
      // Night hours: better performance
      else if (hour >= 22 || hour <= 6) {
        this.profiles.forEach(profile => {
          profile.conditions.latency = Math.floor(profile.conditions.latency * 0.8);
          profile.conditions.packetLoss = Math.max(0.01, profile.conditions.packetLoss * 0.7);
        });
        console.log('🌙 Night hour network optimization applied');
      }

      this.emit('time_based_adjustment', { hour, adjustment: 'applied' });
    }, intervalMs);

    console.log('⏱️ Time-based network simulation enabled');
  }

  // Health check for network simulator
  public healthCheck(): { status: string; details: any } {
    return {
      status: this.simulationActive ? 'healthy' : 'degraded',
      details: {
        profilesLoaded: this.profiles.length,
        currentCondition: this.currentCondition,
        simulationActive: this.simulationActive,
        lastUpdate: new Date().toISOString()
      }
    };
  }

  public destroy(): void {
    this.simulationActive = false;
    this.removeAllListeners();
    console.log('🇳🇪 Niger Network Simulator destroyed');
  }
}

// Export singleton instance
export const nigerNetworkSimulator = new NigerNetworkSimulator();

// Utility functions for easy integration
export async function simulateNigerUSSDLatency(
  operator: 'orange' | 'airtel' | 'moov',
  region?: string
): Promise<number> {
  return nigerNetworkSimulator.simulateNetworkDelay(operator, region);
}

export function checkNigerPacketLoss(
  operator: 'orange' | 'airtel' | 'moov',
  region?: string
): boolean {
  return nigerNetworkSimulator.shouldDropPacket(operator, region);
}

console.log('🇳🇪🌐 Niger Network Simulator module loaded - Ready for realistic network simulation');