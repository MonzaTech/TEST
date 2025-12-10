/**
 * Sentinel Grid Frontend - Main Application
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Activity,
  AlertTriangle,
  Network,
  BarChart3,
  Clock,
  Zap,
  Wifi,
  WifiOff,
  Play,
  Pause,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { useSimulation, useWebSocket, useWallet, useAccuracy } from './hooks';
import { NetworkTab } from './components/NetworkTab';
import { PredictionsTab } from './components/PredictionsTab';
import { TimelineTab } from './components/TimelineTab';
import { AlertsTab } from './components/AlertsTab';
import { ControlPanel } from './components/ControlPanel';
import { MetricCard } from './components/MetricCard';

type TabId = 'network' | 'predictions' | 'timeline' | 'alerts';

const tabs: { id: TabId; label: string; icon: typeof Network }[] = [
  { id: 'network', label: 'Network', icon: Network },
  { id: 'predictions', label: 'Predictions', icon: BarChart3 },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('network');
  const { isConnected } = useWebSocket();
  const wallet = useWallet();
  const { metrics: accuracy } = useAccuracy();
  const {
    systemState,
    weather,
    nodes,
    predictions,
    patterns,
    alerts,
    cascades,
    isRunning,
    tickCount,
    isLoading,
    error,
    actions,
  } = useSimulation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-mesh">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-8 text-center"
        >
          <Shield className="w-16 h-16 text-primary-400 mx-auto mb-4 animate-pulse" />
          <h1 className="text-2xl font-bold mb-2">Sentinel Grid</h1>
          <p className="text-slate-400">Initializing infrastructure defense system...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-mesh">
        <div className="glass-panel p-8 text-center max-w-md">
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Connection Error</h1>
          <p className="text-slate-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const nodesList = Object.values(nodes);
  const criticalNodes = nodesList.filter((n) => n.status === 'critical');
  const warningNodes = nodesList.filter((n) => n.status === 'warning');

  return (
    <div className="min-h-screen gradient-mesh">
      {/* Header */}
      <header className="glass-panel-dark sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-[1920px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <Shield className="w-10 h-10 text-primary-400" />
                <motion.div
                  className="absolute inset-0 rounded-full bg-primary-400/30"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">SENTINEL GRID</h1>
                <p className="text-xs text-slate-400">Infrastructure Defense System</p>
              </div>
            </div>

            {/* Status Bar */}
            <div className="flex items-center gap-6">
              {/* Connection Status */}
              <div className="flex items-center gap-2 text-sm">
                {isConnected ? (
                  <>
                    <Wifi className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Live</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4 text-red-400" />
                    <span className="text-red-400">Disconnected</span>
                  </>
                )}
              </div>

              {/* Simulation Controls */}
              <div className="flex items-center gap-2">
                {isRunning ? (
                  <button
                    onClick={actions.stop}
                    className="btn-ghost flex items-center gap-2 text-amber-400"
                  >
                    <Pause className="w-4 h-4" />
                    Pause
                  </button>
                ) : (
                  <button
                    onClick={actions.start}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    Start
                  </button>
                )}
                <button
                  onClick={() => actions.reset()}
                  className="btn-ghost"
                  title="Reset Simulation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Tick Counter */}
              <div className="text-sm text-slate-400">
                <span className="font-mono">Tick #{tickCount}</span>
              </div>

              {/* Wallet */}
              {wallet.connected ? (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                  <Wallet className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-mono text-emerald-400">
                    {wallet.address?.slice(0, 6)}...{wallet.address?.slice(-4)}
                  </span>
                </div>
              ) : (
                <button
                  onClick={wallet.connect}
                  disabled={wallet.isConnecting}
                  className="btn-ghost flex items-center gap-2"
                >
                  <Wallet className="w-4 h-4" />
                  {wallet.isConnecting ? 'Connecting...' : 'Connect Wallet'}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1920px] mx-auto p-6">
        {/* Metrics Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
          <MetricCard
            label="Total Nodes"
            value={systemState?.totalNodes ?? 0}
            icon={Network}
          />
          <MetricCard
            label="Healthy"
            value={systemState?.healthyNodes ?? 0}
            icon={Activity}
            color="emerald"
          />
          <MetricCard
            label="Warning"
            value={systemState?.warningNodes ?? 0}
            icon={AlertTriangle}
            color="amber"
          />
          <MetricCard
            label="Critical"
            value={systemState?.criticalNodes ?? 0}
            icon={Zap}
            color="red"
          />
          <MetricCard
            label="Predictions"
            value={predictions.length}
            icon={BarChart3}
            color="purple"
          />
          <MetricCard
            label="Accuracy"
            value={accuracy ? `${(accuracy.accuracy * 100).toFixed(0)}%` : '--'}
            icon={Activity}
            color="cyan"
          />
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Main Panel */}
          <div className="xl:col-span-3 glass-panel p-6">
            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-lg border transition-all
                      ${isActive ? 'tab-active' : 'tab-inactive'}
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="font-medium">{tab.label}</span>
                    {tab.id === 'alerts' && alerts.length > 0 && (
                      <span className="px-2 py-0.5 text-xs bg-red-500 rounded-full">
                        {alerts.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'network' && (
                  <NetworkTab
                    nodes={nodesList}
                    patterns={patterns}
                    onMitigate={actions.mitigate}
                  />
                )}
                {activeTab === 'predictions' && (
                  <PredictionsTab
                    predictions={predictions}
                    patterns={patterns}
                    accuracy={accuracy}
                  />
                )}
                {activeTab === 'timeline' && (
                  <TimelineTab
                    cascades={cascades}
                    systemState={systemState}
                    weather={weather}
                  />
                )}
                {activeTab === 'alerts' && (
                  <AlertsTab alerts={alerts} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sidebar Control Panel */}
          <div className="xl:col-span-1">
            <ControlPanel
              isRunning={isRunning}
              criticalNodes={criticalNodes}
              warningNodes={warningNodes}
              weather={weather}
              onTriggerCascade={actions.triggerCascade}
              onDeployThreat={actions.deployThreat}
              onClearThreat={actions.clearThreat}
              onMitigateAll={actions.mitigateAll}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-sm text-slate-500">
        <p>Sentinel Grid v1.0.0 | Monza Tech LLC | HUSTLE Defense Accelerator</p>
      </footer>
    </div>
  );
}
