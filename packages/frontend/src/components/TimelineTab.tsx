/**
 * TimelineTab Component - Shows cascade history and system timeline
 */

import { motion } from 'framer-motion';
import {
  Zap,
  Cloud,
  Thermometer,
  Wind,
  Droplets,
  Activity,
} from 'lucide-react';
import type { CascadeEvent, SystemState, WeatherData } from '../types';

interface TimelineTabProps {
  cascades: CascadeEvent[];
  systemState: SystemState | null;
  weather: WeatherData | null;
}

const weatherIcons: Record<string, typeof Cloud> = {
  clear: Cloud,
  cloudy: Cloud,
  rain: Droplets,
  storm: Zap,
  extreme_heat: Thermometer,
  extreme_cold: Thermometer,
};

const weatherColors: Record<string, string> = {
  clear: 'text-cyan-400',
  cloudy: 'text-slate-400',
  rain: 'text-blue-400',
  storm: 'text-purple-400',
  extreme_heat: 'text-red-400',
  extreme_cold: 'text-blue-300',
};

export function TimelineTab({ cascades, systemState, weather }: TimelineTabProps) {
  const WeatherIcon = weather ? weatherIcons[weather.condition] || Cloud : Cloud;

  return (
    <div className="space-y-6">
      {/* Current Conditions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* System Health */}
        <div className="glass-panel p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary-400" />
            System Health
          </h3>
          {systemState && (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-400">Average Health</span>
                  <span>{(systemState.averageHealth * 100).toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-red-500 via-amber-500 to-emerald-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${systemState.averageHealth * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-400">Average Risk</span>
                  <span className={systemState.averageRiskScore > 0.5 ? 'text-red-400' : ''}>
                    {(systemState.averageRiskScore * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full ${
                      systemState.averageRiskScore > 0.7 ? 'bg-red-500' :
                      systemState.averageRiskScore > 0.5 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${systemState.averageRiskScore * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-400">Average Load</span>
                  <span>{(systemState.averageLoad * 100).toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${systemState.averageLoad * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Weather Conditions */}
        <div className="glass-panel p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <Cloud className="w-4 h-4 text-primary-400" />
            Weather Conditions
          </h3>
          {weather && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl bg-white/5 ${weatherColors[weather.condition]}`}>
                  <WeatherIcon className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-2xl font-bold capitalize">
                    {weather.condition.replace(/_/g, ' ')}
                  </p>
                  <p className="text-sm text-slate-400">
                    Stress multiplier: {weather.stressMultiplier.toFixed(2)}x
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-slate-400" />
                  <span>{weather.temperature.toFixed(1)}°C</span>
                </div>
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-slate-400" />
                  <span>{weather.humidity.toFixed(0)}% humidity</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wind className="w-4 h-4 text-slate-400" />
                  <span>{weather.windSpeed.toFixed(1)} km/h</span>
                </div>
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-slate-400" />
                  <span>{weather.precipitation.toFixed(1)} mm</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cascade History */}
      <div>
        <h3 className="font-medium mb-4">
          Cascade Events ({cascades.length})
        </h3>

        {cascades.length === 0 ? (
          <div className="text-center py-12 text-slate-400 glass-panel">
            <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No cascade events recorded</p>
            <p className="text-sm mt-1">System is stable</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {cascades.map((cascade, index) => (
              <motion.div
                key={cascade.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-panel p-4 border border-red-500/30"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium flex items-center gap-2">
                      <Zap className="w-4 h-4 text-red-400" />
                      Cascade Event
                    </h4>
                    <p className="text-sm text-slate-400">
                      Origin: {cascade.originNode}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-red-400">
                      {cascade.affectedNodes.length}
                    </p>
                    <p className="text-xs text-slate-500">affected nodes</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Severity</p>
                    <p className="font-mono">{(cascade.severity * 100).toFixed(0)}%</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Impact Score</p>
                    <p className="font-mono text-red-400">
                      {(cascade.impactScore * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Status</p>
                    <p className={cascade.mitigated ? 'text-emerald-400' : 'text-red-400'}>
                      {cascade.mitigated ? 'Mitigated' : 'Active'}
                    </p>
                  </div>
                </div>

                {/* Propagation Path */}
                {cascade.propagationPath.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <p className="text-xs text-slate-500 mb-2">Propagation Path:</p>
                    <div className="flex flex-wrap gap-1 text-xs">
                      {cascade.propagationPath.slice(0, 5).map((step, i) => (
                        <span key={i} className="flex items-center gap-1">
                          <span className="text-slate-400">{step.from.slice(-4)}</span>
                          <span className="text-slate-600">→</span>
                          <span className="text-slate-300">{step.to.slice(-4)}</span>
                          {i < Math.min(cascade.propagationPath.length - 1, 4) && (
                            <span className="text-slate-600 mx-1">|</span>
                          )}
                        </span>
                      ))}
                      {cascade.propagationPath.length > 5 && (
                        <span className="text-slate-500">
                          +{cascade.propagationPath.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
