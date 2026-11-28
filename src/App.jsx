import React, { useCallback, useEffect, useState } from 'react';
import { FLAGSHIP_PRESETS, findMatchingPreset } from './data/flagshipPresets';
import {
  generateSimulationFromImage,
  generateSimulationFromTopic,
  getStoredApiKey,
  remixSimulation,
} from './services/groqService';
import Navbar from './components/Navbar';
import OverviewView from './components/OverviewView';
import CommandPanel from './components/CommandPanel';
import SimulationStage from './components/SimulationStage';
import StemTutorPanel from './components/StemTutorPanel';
import LabCopilot from './components/LabCopilot';
import ApiSettingsModal from './components/ApiSettingsModal';
import ToastContainer from './components/ToastContainer';

export default function App() {
  const [activeView, setActiveView] = useState('overview');
  const [lang, setLang] = useState('en');
  const [activePresetId, setActivePresetId] = useState(null);
  const [activeLab, setActiveLab] = useState(null);
  const [baseLabSnapshot, setBaseLabSnapshot] = useState(null);
  const [resetNonce, setResetNonce] = useState(0);

  const [isSimulating, setIsSimulating] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [isRemixing, setIsRemixing] = useState(false);
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(() => Boolean(getStoredApiKey()));
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Listen for postMessage events from inside sandboxed simulations (e.g., LCR Record Reading)
  useEffect(() => {
    function handleMessage(event) {
      if (event?.data?.type === 'SIMULIFY_LOG_READING') {
        addToast('Reading Logged', 'success');
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [addToast]);

  function refreshConnectionStatus() {
    setIsConnected(Boolean(getStoredApiKey()));
  }

  function handleSelectPreset(presetId) {
    const found = FLAGSHIP_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(found.id);
    setActiveLab(found);
    setBaseLabSnapshot(found);
    setResetNonce((n) => n + 1);
    setActiveView('studio');
  }

  async function handleRunTopicSimulation(topic, mode) {
    const dedicatedPreset = findMatchingPreset(topic);
    if (dedicatedPreset) {
      setActivePresetId(dedicatedPreset.id);
      setActiveLab(dedicatedPreset);
      setBaseLabSnapshot(dedicatedPreset);
      setResetNonce((n) => n + 1);
      setActiveView('studio');
      addToast(`Loaded Dedicated Lab: ${dedicatedPreset.title}`, 'success');
      return;
    }

    setIsSimulating(true);
    try {
      const result = await generateSimulationFromTopic({ topic, mode });
      setActivePresetId(null);
      setActiveLab(result);
      setBaseLabSnapshot(result);
      setResetNonce((n) => n + 1);
      setActiveView('studio');
      addToast(`Simulation Ready: ${result.title}`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsSimulating(false);
    }
  }

  async function handleRunImageSimulation(base64DataUrl, hint) {
    setIsSimulating(true);
    setScanStatus('Scanning diagram...');
    try {
      const result = await generateSimulationFromImage({
        base64DataUrl,
        hint,
        onProgress: setScanStatus,
      });
      setActivePresetId(result.matchedPresetId || null);
      setActiveLab(result);
      setBaseLabSnapshot(result);
      setResetNonce((n) => n + 1);
      setActiveView('studio');
      addToast(
        result.matchedPresetId
          ? `Matched Lab: ${result.title}`
          : `Diagram Simulated: ${result.title}`,
        'success'
      );
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsSimulating(false);
      setScanStatus('');
    }
  }

  async function handleRemixSimulation(instruction) {
    if (!activeLab?.simulation_html) {
      addToast('Please select or launch a lab first before remixing.', 'info');
      return;
    }
    setIsRemixing(true);
    try {
      const remixed = await remixSimulation({
        currentHtml: activeLab.simulation_html,
        instruction,
        activeTitle: activeLab.title,
        subject: activeLab.subject,
      });
      setActivePresetId(null);
      setActiveLab((prev) => ({
        ...prev,
        title: remixed.title || prev.title,
        simulation_html: remixed.simulation_html,
      }));
      setResetNonce((n) => n + 1);
      addToast(remixed.change_summary || 'Simulation Upgraded', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsRemixing(false);
    }
  }

  function handleResetLab() {
    if (!baseLabSnapshot) return;
    setActiveLab(baseLabSnapshot);
    setResetNonce((n) => n + 1);
    addToast('Lab parameters & stage reset', 'info');
  }

  return (
    <div className="relative min-h-screen bg-[#0B0F17] text-slate-100 overflow-x-hidden">
      {/* Precision Laboratory Grid & Subtle Ambient Vignette */}
      <div className="pointer-events-none fixed inset-0 quantum-dot-grid" />
      <div className="pointer-events-none fixed top-0 left-1/2 h-[420px] w-[1000px] -translate-x-1/2 quantum-spotlight" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          activeView={activeView}
          onChangeView={setActiveView}
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'hinglish' : 'en'))}
          isConnected={isConnected}
          onOpenApiModal={() => setIsApiModalOpen(true)}
        />

        <main className="flex-1 pb-14">
          {activeView === 'overview' ? (
            <OverviewView
              onLaunchStudio={() => setActiveView('studio')}
              onRunLcrPractical={() => handleSelectPreset('lcr-resonance')}
            />
          ) : (
            <div className="mx-auto max-w-[1440px] space-y-4 px-4 pt-2">
              <CommandPanel
                activePresetId={activePresetId}
                onSelectPreset={handleSelectPreset}
                onRunTopicSimulation={handleRunTopicSimulation}
                onRunImageSimulation={handleRunImageSimulation}
                isSimulating={isSimulating}
                scanStatus={scanStatus}
              />

              {/* Split Workspace: 65% Left Stage / 35% Right AI Tutor */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-8">
                  <SimulationStage
                    activeLab={activeLab}
                    activePresetId={activePresetId}
                    isHandcodedPreset={Boolean(activePresetId)}
                    resetNonce={resetNonce}
                    onResetLab={handleResetLab}
                    onLogReading={() => addToast('Reading Logged', 'success')}
                    isSimulating={isSimulating}
                    scanStatus={scanStatus}
                    isRemixing={isRemixing}
                    onRemixSimulation={handleRemixSimulation}
                  />
                </div>
                <div className="lg:col-span-4">
                  <StemTutorPanel activeLab={activeLab} lang={lang} />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Floating Context-Aware AI Chatbot */}
      <LabCopilot activeLab={activeLab} lang={lang} onNotify={addToast} />

      {/* API Settings Modal */}
      <ApiSettingsModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        onSaved={refreshConnectionStatus}
        onNotify={addToast}
      />

      {/* Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
