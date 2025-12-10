/**
 * NetworkTab Component - Network visualization and node list
 */

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Zap,
  AlertTriangle,
  Activity,
  Server,
  Radio,
  Droplets,
  Building2,
  Cpu,
} from 'lucide-react';
import type { Node, Pattern } from '../types';

interface NetworkTabProps {
  nodes: Node[];
  patterns: Pattern[];
  onMitigate: (nodeId: string) => Promise<unknown>;
}

const nodeTypeIcons: Record<string, typeof Server> = {
  substation: Zap,
  transformer: Activity,
  generator: Cpu,
  datacenter: Server,
  telecom_tower: Radio,
  water_treatment: Droplets,
  control_center: Building2,
};

const statusColors: Record<string, string> = {
  healthy: 'bg-emerald-500',
  warning: 'bg-amber-500',
  critical: 'bg-red-500',
  failed: 'bg-slate-500',
  offline: 'bg-slate-700',
};

export function NetworkTab({ nodes, patterns, onMitigate }: NetworkTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isMitigating, setIsMitigating] = useState<string | null>(null);

  const filteredNodes = useMemo(() => {
    return nodes.filter((node) => {
      if (search && !node.name.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      if (statusFilter !== 'all' && node.status !== statusFilter) {
        return false;
      }
      if (typeFilter !== 'all' && node.type !== typeFilter) {
        return false;
      }
      return true;
    });
  }, [nodes, search, statusFilter, typeFilter]);

  const sortedNodes = useMemo(() => {
    return [...filteredNodes].sort((a, b) => b.riskScore - a.riskScore);
  }, [filteredNodes]);

  const handleMitigate = async (nodeId: string) => {
    setIsMitigating(nodeId);
    try {
      await onMitigate(nodeId);
    } finally {
      setIsMitigating(null);
    }
  };

  const statusCounts = useMemo(() => {
    return nodes.reduce(
      (acc, node) => {
        acc[node.status] = (acc[node.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
  }, [nodes]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search nodes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto"
        >
          <option value="all">All Status</option>
          <option value="healthy">Healthy ({statusCounts.healthy || 0})</option>
          <option value="warning">Warning ({statusCounts.warning || 0})</option>
          <option value="critical">Critical ({statusCounts.critical || 0})</option>
          <option value="failed">Failed ({statusCounts.failed || 0})</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input-field w-auto"
        >
          <option value="all">All Types</option>
          <option value="substation">Substations</option>
          <option value="transformer">Transformers</option>
          <option value="generator">Generators</option>
          <option value="datacenter">Datacenters</option>
          <option value="telecom_tower">Telecom</option>
          <option value="water_treatment">Water</option>
          <option value="control_center">Control</option>
        </select>
      </div>

      {/* Active Patterns */}
      {patterns.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
          <h3 className="text-amber-400 font-medium mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Active Patterns Detected
          </h3>
          <div className="space-y-2">
            {patterns.slice(0, 3).map((pattern) => (
              <div key={pattern.id} className="text-sm text-slate-300">
                <span className="font-medium">{pattern.type.replace(/_/g, ' ')}</span>
                {' - '}
                <span className="text-slate-400">{pattern.description}</span>
                <span className="ml-2 text-amber-400">
                  ({(pattern.severity * 100).toFixed(0)}% severity)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Node Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto">
        {sortedNodes.map((node) => {
          const Icon = nodeTypeIcons[node.type] || Server;
          const isSelected = selectedNode?.id === node.id;

          return (
            <motion.div
              key={node.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`
                glass-panel p-4 cursor-pointer transition-all
                ${isSelected ? 'ring-2 ring-primary-500' : ''}
                ${node.status === 'critical' ? 'border-red-500/50' : ''}
                ${node.status === 'warning' ? 'border-amber-500/30' : ''}
              `}
              onClick={() => setSelectedNode(isSelected ? null : node)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-white/5`}>
                    <Icon className="w-5 h-5 text-slate-300" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">{node.name}</h4>
                    <p className="text-xs text-slate-500">{node.region}</p>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${statusColors[node.status]}`} />
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-slate-500">Risk</p>
                  <p className={`font-mono ${node.riskScore > 0.7 ? 'text-red-400' : node.riskScore > 0.5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {(node.riskScore * 100).toFixed(0)}%
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Health</p>
                  <p className="font-mono">{(node.health * 100).toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-slate-500">Load</p>
                  <p className="font-mono">{(node.loadRatio * 100).toFixed(0)}%</p>
                </div>
              </div>

              {/* Actions (expanded) */}
              {isSelected && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 pt-4 border-t border-white/10"
                >
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div>
                      <p className="text-slate-500">Temperature</p>
                      <p className="font-mono">{node.temperature.toFixed(1)}°C</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Connections</p>
                      <p className="font-mono">{node.connections.length}</p>
                    </div>
                  </div>
                  {(node.status === 'critical' || node.status === 'warning') && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMitigate(node.id);
                      }}
                      disabled={isMitigating === node.id}
                      className="w-full btn-primary text-sm"
                    >
                      {isMitigating === node.id ? 'Mitigating...' : 'Apply Mitigation'}
                    </button>
                  )}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {sortedNodes.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No nodes match your filters</p>
        </div>
      )}
    </div>
  );
}
