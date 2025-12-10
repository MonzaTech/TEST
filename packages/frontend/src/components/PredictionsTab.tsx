/**
 * PredictionsTab Component - Displays predictions and accuracy metrics
 */

import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Clock,
  TrendingUp,
  Activity,
  CheckCircle,
} from 'lucide-react';
import type { Prediction, Pattern } from '../types';

interface SimpleAccuracy {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
}

interface PredictionsTabProps {
  predictions: Prediction[];
  patterns: Pattern[];
  accuracy: SimpleAccuracy | null;
}

const predictionTypeColors: Record<string, string> = {
  cascade_failure: 'text-red-400 bg-red-500/10 border-red-500/30',
  thermal_overload: 'text-orange-400 bg-orange-500/10 border-orange-500/30',
  equipment_degradation: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  cyber_intrusion: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  load_imbalance: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
};

const priorityColors: Record<string, string> = {
  immediate: 'bg-red-500 text-white',
  high: 'bg-orange-500 text-white',
  medium: 'bg-amber-500 text-black',
  low: 'bg-slate-500 text-white',
};

export function PredictionsTab({ predictions, patterns, accuracy }: PredictionsTabProps) {
  const sortedPredictions = [...predictions].sort((a, b) => {
    // Sort by probability * (1 / hoursToEvent) to prioritize urgent high-probability events
    const scoreA = a.probability / Math.max(a.hoursToEvent, 0.1);
    const scoreB = b.probability / Math.max(b.hoursToEvent, 0.1);
    return scoreB - scoreA;
  });

  return (
    <div className="space-y-6">
      {/* Accuracy Metrics */}
      {accuracy && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel p-4">
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
              <Activity className="w-4 h-4" />
              Accuracy
            </div>
            <p className="text-2xl font-bold text-emerald-400">
              {(accuracy.accuracy * 100).toFixed(1)}%
            </p>
          </div>
          <div className="glass-panel p-4">
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
              <CheckCircle className="w-4 h-4" />
              Precision
            </div>
            <p className="text-2xl font-bold">
              {(accuracy.precision * 100).toFixed(1)}%
            </p>
          </div>
          <div className="glass-panel p-4">
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
              <TrendingUp className="w-4 h-4" />
              Recall
            </div>
            <p className="text-2xl font-bold">
              {(accuracy.recall * 100).toFixed(1)}%
            </p>
          </div>
          <div className="glass-panel p-4">
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
              <Activity className="w-4 h-4" />
              F1 Score
            </div>
            <p className="text-2xl font-bold text-primary-400">
              {(accuracy.f1Score * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      )}

      {/* Active Patterns Summary */}
      {patterns.length > 0 && (
        <div className="glass-panel p-4">
          <h3 className="font-medium mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Detected Patterns ({patterns.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {patterns.map((pattern) => (
              <span
                key={pattern.id}
                className="px-3 py-1 text-sm rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400"
              >
                {pattern.type.replace(/_/g, ' ')}
                <span className="ml-2 opacity-60">
                  {(pattern.severity * 100).toFixed(0)}%
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Predictions List */}
      <div className="space-y-4">
        <h3 className="font-medium">
          Active Predictions ({predictions.length})
        </h3>

        {sortedPredictions.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50 text-emerald-400" />
            <p>No active predictions</p>
            <p className="text-sm mt-1">The system is operating normally</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {sortedPredictions.map((prediction, index) => (
              <motion.div
                key={prediction.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`
                  glass-panel p-4 border
                  ${predictionTypeColors[prediction.type] || 'border-white/10'}
                `}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium">{prediction.nodeName}</h4>
                    <p className="text-sm text-slate-400 capitalize">
                      {prediction.type.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${
                      prediction.probability > 0.8 ? 'text-red-400' :
                      prediction.probability > 0.6 ? 'text-amber-400' : 'text-slate-300'
                    }`}>
                      {(prediction.probability * 100).toFixed(0)}%
                    </p>
                    <p className="text-xs text-slate-500">probability</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm mb-3">
                  <div className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-4 h-4" />
                    <span>
                      {prediction.hoursToEvent < 1
                        ? `${(prediction.hoursToEvent * 60).toFixed(0)} min`
                        : `${prediction.hoursToEvent.toFixed(1)} hrs`}
                    </span>
                  </div>
                  <div className="text-slate-500">
                    Confidence: {(prediction.confidence * 100).toFixed(0)}%
                  </div>
                </div>

                <p className="text-sm text-slate-300 mb-3">
                  {prediction.reasoning}
                </p>

                {/* Contributing Factors */}
                {prediction.contributingFactors.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-slate-500 mb-1">Contributing Factors:</p>
                    <div className="flex flex-wrap gap-1">
                      {prediction.contributingFactors.map((factor, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 text-xs bg-white/5 rounded"
                        >
                          {factor}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested Actions */}
                {prediction.suggestedActions.length > 0 && (
                  <div className="border-t border-white/10 pt-3">
                    <p className="text-xs text-slate-500 mb-2">Recommended Actions:</p>
                    <div className="space-y-1">
                      {prediction.suggestedActions.slice(0, 3).map((action, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-sm"
                        >
                          <span>{action.action}</span>
                          <span className={`px-2 py-0.5 text-xs rounded ${priorityColors[action.priority]}`}>
                            {action.priority}
                          </span>
                        </div>
                      ))}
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
