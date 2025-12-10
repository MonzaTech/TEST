/**
 * ControlPanel Component - Simulation controls and threat deployment
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Zap,
  Shield,
  AlertTriangle,
  Cloud,
  Bug,
  Server,
  Activity,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react';
import type { Node, WeatherData } from '../types';

interface ControlPanelProps {
  isRunning: boolean;
  criticalNodes: Node[];
  warningNodes: Node[];
  weather: WeatherData | null;
  onTriggerCascade: (nodeId: string, severity?: number) => Promise<unknown>;
  onDeployThreat: (type: string, severity: number, target?: string) => Promise<void>;
  onClearThreat: () => Promise<void>;
  onMitigateAll: () => Promise<unknown>;
}

const threatTypes = [
  { id: 'cyber_attack', label: 'Cyber Attack', icon: Bug, color: 'text-purple-400' },
  { id: 'physical_intrusion', label: 'Physical Intrusion', icon: Shield, color: 'text-red-400' },
  { id: 'equipment_failure', label: 'Equipment Failure', icon: Server, color: 'text-amber-400' },
  { id: 'overload', label: 'System Overload', icon: Activity, color: 'text-orange-400' },
  { id: 'weather_stress', label: 'Weather Stress', icon: Cloud, color: 'text-cyan-400' },
];

const weatherColors: Record<string, string> = {
  clear: 'text-cyan-400',
  cloudy: 'text-slate-400',
  rain: 'text-blue-400',
  storm: 'text-purple-400',
  extreme_heat: 'text-red-400',
  extreme_cold: 'text-blue-300',
};

export function ControlPanel({
  isRunning,
  criticalNodes,
  warningNodes,
  weather,
  onTriggerCascade,
  onDeployThreat,
  onClearThreat,
  onMitigateAll,
}: ControlPanelProps) {
  const [showThreatPanel, setShowThreatPanel] = useState(false);
  const [showCascadePanel, setShowCascadePanel] = useState(false);
  const [selectedThreat, setSelectedThreat] = useState('cyber_attack');
  const [threatSeverity, setThreatSeverity] = useState(0.6);
  const [cascadeSeverity, setCascadeSeverity] = useState(0.7);
  const [isMitigating, setIsMitigating] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [isCascading, setIsCascading] = useState(false);

  const handleMitigateAll = async () => {
    setIsMitigating(true);
    try {
      await onMitigateAll();
    } finally {
      setIsMitigating(false);
    }
  };

  const handleDeployThreat = async () => {
    setIsDeploying(true);
    try {
      await onDeployThreat(selectedThreat, threatSeverity);
    } finally {
      setIsDeploying(false);
    }
  };

  const handleTriggerCascade = async (nodeId: string) => {
    setIsCascading(true);
    try {
      await onTriggerCascade(nodeId, cascadeSeverity);
    } finally {
      setIsCascading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Status Summary */}
      <div className="glass-panel p-4">
        <h3 className="font-medium mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary-400" />
          System Status
        </h3>

        <div className="space-y-3">
          {/* Simulation Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Simulation</span>
            <span className={`px-2 py-1 text-xs rounded ${
              isRunning 
                ? 'bg-emerald-500/10 text-emerald-400' 
                : 'bg-slate-500/10 text-slate-400'
            }`}>
              {isRunning ? 'RUNNING' : 'STOPPED'}
            </span>
          </div>

          {/* Weather */}
          {weather && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Weather</span>
              <span className={`text-sm capitalize ${weatherColors[weather.condition]}`}>
                {weather.condition.replace(/_/g, ' ')}
              </span>
            </div>
          )}

          {/* Critical Count */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Critical Nodes</span>
            <span className={`font-mono ${
              criticalNodes.length > 0 ? 'text-red-400' : 'text-emerald-400'
            }`}>
              {criticalNodes.length}
            </span>
          </div>

          {/* Warning Count */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Warning Nodes</span>
            <span className={`font-mono ${
              warningNodes.length > 0 ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {warningNodes.length}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-panel p-4">
        <h3 className="font-medium mb-4">Quick Actions</h3>

        <div className="space-y-2">
          {/* Mitigate All Critical */}
          <button
            onClick={handleMitigateAll}
            disabled={isMitigating || criticalNodes.length === 0}
            className="w-full btn-primary flex items-center justify-center gap-2"
          >
            {isMitigating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Shield className="w-4 h-4" />
            )}
            Mitigate All Critical ({criticalNodes.length})
          </button>

          {/* Clear Threat */}
          <button
            onClick={onClearThreat}
            className="w-full btn-ghost flex items-center justify-center gap-2"
          >
            <AlertTriangle className="w-4 h-4" />
            Clear Active Threat
          </button>
        </div>
      </div>

      {/* Threat Deployment */}
      <div className="glass-panel overflow-hidden">
        <button
          onClick={() => setShowThreatPanel(!showThreatPanel)}
          className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
        >
          <span className="font-medium flex items-center gap-2">
            <Bug className="w-4 h-4 text-purple-400" />
            Deploy Threat
          </span>
          {showThreatPanel ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showThreatPanel && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="p-4 pt-0 space-y-4 border-t border-white/10"
          >
            {/* Threat Type Selection */}
            <div className="space-y-2">
              <label className="text-sm text-slate-400">Threat Type</label>
              <div className="grid grid-cols-1 gap-2">
                {threatTypes.map((threat) => {
                  const Icon = threat.icon;
                  const isSelected = selectedThreat === threat.id;
                  return (
                    <button
                      key={threat.id}
                      onClick={() => setSelectedThreat(threat.id)}
                      className={`
                        p-2 rounded-lg border text-left text-sm flex items-center gap-2 transition-all
                        ${isSelected 
                          ? 'border-primary-500 bg-primary-500/10' 
                          : 'border-white/10 hover:border-white/20'
                        }
                      `}
                    >
                      <Icon className={`w-4 h-4 ${threat.color}`} />
                      {threat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Severity Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label className="text-slate-400">Severity</label>
                <span className="font-mono">{(threatSeverity * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.1"
                value={threatSeverity}
                onChange={(e) => setThreatSeverity(parseFloat(e.target.value))}
                className="w-full accent-primary-500"
              />
            </div>

            {/* Deploy Button */}
            <button
              onClick={handleDeployThreat}
              disabled={isDeploying}
              className="w-full btn-danger flex items-center justify-center gap-2"
            >
              {isDeploying ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
              Deploy Threat
            </button>
          </motion.div>
        )}
      </div>

      {/* Cascade Simulation */}
      <div className="glass-panel overflow-hidden">
        <button
          onClick={() => setShowCascadePanel(!showCascadePanel)}
          className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
        >
          <span className="font-medium flex items-center gap-2">
            <Zap className="w-4 h-4 text-red-400" />
            Trigger Cascade
          </span>
          {showCascadePanel ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showCascadePanel && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="p-4 pt-0 space-y-4 border-t border-white/10"
          >
            {/* Severity Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label className="text-slate-400">Cascade Severity</label>
                <span className="font-mono">{(cascadeSeverity * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="1"
                step="0.1"
                value={cascadeSeverity}
                onChange={(e) => setCascadeSeverity(parseFloat(e.target.value))}
                className="w-full accent-red-500"
              />
            </div>

            {/* Critical Nodes List */}
            {criticalNodes.length > 0 ? (
              <div className="space-y-2">
                <label className="text-sm text-slate-400">Select Origin Node</label>
                <div className="max-h-[200px] overflow-y-auto space-y-1">
                  {criticalNodes.slice(0, 10).map((node) => (
                    <button
                      key={node.id}
                      onClick={() => handleTriggerCascade(node.id)}
                      disabled={isCascading}
                      className="w-full p-2 rounded-lg border border-red-500/30 bg-red-500/10 
                               text-left text-sm hover:bg-red-500/20 transition-colors
                               disabled:opacity-50"
                    >
                      <div className="flex items-center justify-between">
                        <span>{node.name}</span>
                        <span className="text-xs text-red-400">
                          {(node.riskScore * 100).toFixed(0)}% risk
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">
                No critical nodes available for cascade simulation
              </p>
            )}
          </motion.div>
        )}
      </div>

      {/* Info Panel */}
      <div className="glass-panel p-4 text-xs text-slate-500">
        <p className="mb-2">
          <strong className="text-slate-400">Tip:</strong> Use threat deployment 
          to stress-test your infrastructure&apos;s resilience.
        </p>
        <p>
          Cascade simulation triggers a chain reaction from the selected 
          critical node to test failure propagation.
        </p>
      </div>
    </div>
  );
}
