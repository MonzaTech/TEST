/**
 * AlertsTab Component - Displays system alerts
 */

import { motion } from 'framer-motion';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  Bell,
  CheckCircle,
} from 'lucide-react';
import type { Alert } from '../types';

interface AlertsTabProps {
  alerts: Alert[];
}

const severityConfig: Record<string, {
  icon: typeof AlertTriangle;
  color: string;
  bgColor: string;
  borderColor: string;
}> = {
  emergency: {
    icon: AlertTriangle,
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
  },
  critical: {
    icon: AlertCircle,
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
  },
  warning: {
    icon: Bell,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
  },
  info: {
    icon: Info,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
  },
};

export function AlertsTab({ alerts }: AlertsTabProps) {
  const activeAlerts = alerts.filter((a) => a.status === 'active');
  const acknowledgedAlerts = alerts.filter((a) => a.status === 'acknowledged');
  const resolvedAlerts = alerts.filter((a) => a.status === 'resolved');

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Alert Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-panel p-4">
          <div className="flex items-center gap-2 text-sm text-red-400 mb-1">
            <AlertTriangle className="w-4 h-4" />
            Active
          </div>
          <p className="text-3xl font-bold">{activeAlerts.length}</p>
        </div>
        <div className="glass-panel p-4">
          <div className="flex items-center gap-2 text-sm text-amber-400 mb-1">
            <Bell className="w-4 h-4" />
            Acknowledged
          </div>
          <p className="text-3xl font-bold">{acknowledgedAlerts.length}</p>
        </div>
        <div className="glass-panel p-4">
          <div className="flex items-center gap-2 text-sm text-emerald-400 mb-1">
            <CheckCircle className="w-4 h-4" />
            Resolved
          </div>
          <p className="text-3xl font-bold">{resolvedAlerts.length}</p>
        </div>
      </div>

      {/* Active Alerts */}
      <div>
        <h3 className="font-medium mb-4">Active Alerts</h3>

        {activeAlerts.length === 0 ? (
          <div className="text-center py-12 text-slate-400 glass-panel">
            <CheckCircle className="w-12 h-12 mx-auto mb-4 text-emerald-400 opacity-50" />
            <p>No active alerts</p>
            <p className="text-sm mt-1">All systems operating normally</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {activeAlerts.map((alert, index) => {
              const config = severityConfig[alert.severity] || severityConfig.info;
              const Icon = config.icon;

              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`
                    glass-panel p-4 border
                    ${config.borderColor}
                  `}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg ${config.bgColor}`}>
                      <Icon className={`w-5 h-5 ${config.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">{alert.title}</h4>
                          <p className="text-sm text-slate-400 mt-1">
                            {alert.message}
                          </p>
                        </div>
                        <span className={`
                          px-2 py-1 text-xs rounded uppercase font-medium
                          ${config.bgColor} ${config.color}
                        `}>
                          {alert.severity}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                        <span>Type: {alert.type}</span>
                        <span>Nodes: {alert.nodeIds.length}</span>
                        <span>{formatTime(alert.triggeredAt)}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Resolved */}
      {resolvedAlerts.length > 0 && (
        <div>
          <h3 className="font-medium mb-4 text-slate-400">Recently Resolved</h3>
          <div className="space-y-2 max-h-[200px] overflow-y-auto">
            {resolvedAlerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className="glass-panel p-3 opacity-60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm">{alert.title}</span>
                  </div>
                  <span className="text-xs text-slate-500">
                    {formatTime(alert.resolvedAt || alert.triggeredAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
