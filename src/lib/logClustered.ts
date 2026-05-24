import { LogEntry } from "@/context/SimulationContext";

export interface LogCluster {
  signature: string;
  count: number;
  method: string;
  path: string;
  statusCode: number;
  service: string;
  avgResponseTime: number;
  lastSeen: string;
  sampleMessage: string;
}

// Helper to abstract dynamic UUIDs, numbers, and hex strings into templates
function getPathSignature(path: string): string {
  // Replace standard UUIDs
  let sig = path.replace(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g, "{uuid}");
  
  // Replace pure numeric indices
  sig = sig.replace(/\/\d+(?=\/|$)/g, "/{id}");
  
  // Replace common hex hashes
  sig = sig.replace(/[0-9a-fA-F]{24}/g, "{oid}");

  return sig;
}

/**
 * Aggregates logs into unique clustered groups based on signature matching.
 */
export function clusterLogs(logs: LogEntry[]): LogCluster[] {
  const clusters: Record<string, {
    logs: LogEntry[];
    sumResponseTime: number;
  }> = {};

  for (const log of logs) {
    const pathSig = getPathSignature(log.path);
    // Combine method, status, service, and signature path to form unique key
    const key = `${log.method}::${pathSig}::${log.statusCode}::${log.service}`;

    if (!clusters[key]) {
      clusters[key] = {
        logs: [],
        sumResponseTime: 0,
      };
    }
    clusters[key].logs.push(log);
    clusters[key].sumResponseTime += log.responseTime;
  }

  return Object.keys(clusters).map((key) => {
    const group = clusters[key];
    const firstLog = group.logs[0];
    const total = group.logs.length;
    
    // Sort logs descending by timestamp to find last seen
    const sorted = [...group.logs].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return {
      signature: getPathSignature(firstLog.path),
      count: total,
      method: firstLog.method,
      path: firstLog.path,
      statusCode: firstLog.statusCode,
      service: firstLog.service,
      avgResponseTime: Math.round(group.sumResponseTime / total),
      lastSeen: sorted[0].timestamp,
      sampleMessage: sorted[0].message,
    };
  });
}
