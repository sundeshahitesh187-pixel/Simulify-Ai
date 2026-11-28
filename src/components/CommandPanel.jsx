import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  FlaskConical,
  ImagePlus,
  Loader2,
  RefreshCw,
  Sparkles,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { findMatchingPreset } from '../data/flagshipPresets';
import { searchTopics } from '../data/searchCatalog';

const COMMAND_TABS = [
  { id: 'practicals', label: 'Virtual Practicals', icon: FlaskConical },
  { id: 'upload', label: 'Upload Diagram', icon: ImagePlus },
  { id: 'camera', label: 'Live Camera Snap', icon: Camera },
  { id: 'topic', label: 'Ask Any Topic / Numerical', icon: Wand2 },
];

const SUBJECT_COLORS = {
  Physics: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  Chemistry: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Biology: 'border-teal-500/30 bg-teal-500/10 text-teal-300',
  Mathematics: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  'Computer Science': 'border-amber-500/30 bg-amber-500/10 text-amber-300',
};

export default function CommandPanel({
  activePresetId,
  onSelectPreset,
  onRunTopicSimulation,
  onRunImageSimulation,
  isSimulating,
  scanStatus,
}) {
  const [activeTab, setActiveTab] = useState('practicals');
  const [practicalInput, setPracticalInput] = useState('');
  const [topicInput, setTopicInput] = useState('');
  const [imageHint, setImageHint] = useState('');
  const [uploadedPreview, setUploadedPreview] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Instant type-ahead suggestions state
  const [suggestions, setSuggestions] = useState([]);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchBoxRef = useRef(null);

  const activeInput = activeTab === 'topic' ? topicInput : practicalInput;

  // Update suggestions dynamically as user types in either practical or topic input
  useEffect(() => {
    const trimmed = activeInput.trim();
    if (trimmed.length >= 1) {
      const matches = searchTopics(trimmed, 8);
      setSuggestions(matches);
      setIsSuggestionsOpen(matches.length > 0);
      setHighlightedIndex(-1);
    } else {
      setSuggestions([]);
      setIsSuggestionsOpen(false);
      setHighlightedIndex(-1);
    }
  }, [activeInput]);

  // Close suggestions on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setIsSuggestionsOpen(false);
      }
    }
    document.addEventListener('pointerdown', handleClickOutside);
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, []);

  function handleSelectSuggestion(item) {
    setIsSuggestionsOpen(false);
    if (activeTab === 'topic') {
      setTopicInput(item.title);
    } else {
      setPracticalInput(item.title);
    }
    if (item.presetId) {
      onSelectPreset(item.presetId);
    } else {
      onRunTopicSimulation(item.title, '3d');
    }
  }

  function handleInputKeyDown(e) {
    if (isSuggestionsOpen && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (highlightedIndex >= 0 && suggestions[highlightedIndex]) {
          handleSelectSuggestion(suggestions[highlightedIndex]);
          return;
        }
        setIsSuggestionsOpen(false);
        handleAnalyzeClick();
        return;
      }
      if (e.key === 'Escape') {
        setIsSuggestionsOpen(false);
        return;
      }
    } else if (e.key === 'Enter') {
      handleAnalyzeClick();
    }
  }

  // Camera state
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [capturedPhoto, setCapturedPhoto] = useState('');

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    if (activeTab !== 'camera') {
      stopCamera();
    }
  }, [activeTab]);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  async function startCamera() {
    setCameraError('');
    setCapturedPhoto('');
    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch (err) {
      setCameraError(
        err?.message || 'Camera permission denied or no webcam detected on this device.'
      );
    }
  }

  function captureSnapshot() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 960;
    canvas.height = video.videoHeight || 540;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setCapturedPhoto(dataUrl);
    stopCamera();
  }

  function handleFileChange(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleAnalyzeClick() {
    if (isSimulating) return;
    if (activeTab === 'practicals') {
      const q = practicalInput.trim();
      if (!q) return;
      onRunTopicSimulation(q, 'practical');
    } else if (activeTab === 'topic') {
      const q = topicInput.trim();
      if (!q) return;
      onRunTopicSimulation(q, 'topic');
    } else if (activeTab === 'upload') {
      if (!uploadedPreview) return;
      onRunImageSimulation(uploadedPreview, imageHint);
    } else if (activeTab === 'camera') {
      if (!capturedPhoto) return;
      onRunImageSimulation(capturedPhoto, imageHint);
    }
  }

  const canAnalyze =
    (activeTab === 'practicals' && practicalInput.trim().length > 0) ||
    (activeTab === 'topic' && topicInput.trim().length > 0) ||
    (activeTab === 'upload' && Boolean(uploadedPreview)) ||
    (activeTab === 'camera' && Boolean(capturedPhoto));

  return (
    <div className="rounded-xl glass-panel p-4 sm:p-5">
      {/* Top Row: 4 Segmented Input Tabs */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1E293B] bg-[#0B0F17] p-1">
          {COMMAND_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative z-10 flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="command-tab-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-md bg-[#1B2436] border border-[#2D3B52]"
                  />
                )}
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Primary Action Button */}
        <button
          type="button"
          disabled={!canAnalyze || isSimulating}
          onClick={handleAnalyzeClick}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isSimulating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{scanStatus || 'Building Simulation...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Analyze &amp; Simulate</span>
            </>
          )}
        </button>
      </div>

      {/* Dynamic Input Body */}
      <div className="mt-4">
        {activeTab === 'practicals' && (
          <div ref={searchBoxRef} className="relative space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={practicalInput}
                onChange={(e) => {
                  setPracticalInput(e.target.value);
                  setIsSuggestionsOpen(true);
                }}
                onFocus={() => {
                  if (practicalInput.trim().length >= 1) setIsSuggestionsOpen(true);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Enter any college or school lab practical (e.g., Optical Fiber, Ohm's Law, LCR, Pendulum, Photosynthesis)..."
                className="flex-1 rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            {/* Instant Master STEM Catalog Type-Ahead Dropdown */}
            {isSuggestionsOpen && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-[#2D3B52] bg-[#0F1520]/98 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-[#1E293B] px-3.5 py-1.5 bg-[#0B0F17]/85">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-400 font-semibold">
                    Master STEM Catalog Matches ({suggestions.length})
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    ↑↓ navigate · ↵ or click to launch
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#1E293B]/60">
                  {suggestions.map((item, idx) => {
                    const isHighlighted = idx === highlightedIndex;
                    const subjectClass =
                      SUBJECT_COLORS[item.subject] || 'border-slate-700 bg-slate-800 text-slate-300';
                    return (
                      <button
                        key={item.id || item.title}
                        type="button"
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => handleSelectSuggestion(item)}
                        className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                          isHighlighted
                            ? 'bg-cyan-500/15 text-cyan-100'
                            : 'text-slate-200 hover:bg-[#1A2232]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                              item.presetId ? 'bg-cyan-400' : 'bg-emerald-400'
                            }`}
                          />
                          <div className="truncate">
                            <span className="text-xs sm:text-sm font-medium text-slate-100">
                              {item.title}
                            </span>
                            {item.domain && (
                              <span className="ml-2 font-mono text-[11px] text-slate-400 hidden sm:inline">
                                · {item.domain}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${subjectClass}`}>
                            {item.subject}
                          </span>
                          <span
                            className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                              item.presetId
                                ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200 font-semibold'
                                : 'border-slate-700 bg-slate-800/60 text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'topic' && (
          <div ref={searchBoxRef} className="relative space-y-2.5">
            <input
              type="text"
              value={topicInput}
              onChange={(e) => {
                setTopicInput(e.target.value);
                setIsSuggestionsOpen(true);
              }}
              onFocus={() => {
                if (topicInput.trim().length >= 1) setIsSuggestionsOpen(true);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder='Ask ANY Maths equation, Physics numerical, Chemistry or Biology concept (e.g. "Titration", "Photoelectric", "DNA", "Dijkstra")...'
              className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />

            {/* Instant Master STEM Catalog Type-Ahead Dropdown */}
            {isSuggestionsOpen && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-[#2D3B52] bg-[#0F1520]/98 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-[#1E293B] px-3.5 py-1.5 bg-[#0B0F17]/85">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-400 font-semibold">
                    Master STEM Catalog Matches ({suggestions.length})
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    ↑↓ navigate · ↵ or click to launch
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#1E293B]/60">
                  {suggestions.map((item, idx) => {
                    const isHighlighted = idx === highlightedIndex;
                    const subjectClass =
                      SUBJECT_COLORS[item.subject] || 'border-slate-700 bg-slate-800 text-slate-300';
                    return (
                      <button
                        key={item.id || item.title}
                        type="button"
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => handleSelectSuggestion(item)}
                        className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                          isHighlighted
                            ? 'bg-cyan-500/15 text-cyan-100'
                            : 'text-slate-200 hover:bg-[#1A2232]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                              item.presetId ? 'bg-cyan-400' : 'bg-emerald-400'
                            }`}
                          />
                          <div className="truncate">
                            <span className="text-xs sm:text-sm font-medium text-slate-100">
                              {item.title}
                            </span>
                            {item.domain && (
                              <span className="ml-2 font-mono text-[11px] text-slate-400 hidden sm:inline">
                                · {item.domain}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${subjectClass}`}>
                            {item.subject}
                          </span>
                          <span
                            className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                              item.presetId
                                ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200 font-semibold'
                                : 'border-slate-700 bg-slate-800/60 text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'upload' && (
          <div className="space-y-2.5">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileChange(e.dataTransfer.files?.[0]);
              }}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-dashed p-3.5 transition-colors ${
                isDragging
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : 'border-white/20 bg-[#070B14]/70 hover:border-cyan-400/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-300">
                  <Upload className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-200">
                    Drop any textbook diagram or handwritten Maths/Physics question
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Supports PNG, JPG, WEBP — Browser OCR (Tesseract.js) + Groq AI
                  </p>
                </div>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
              {uploadedPreview && (
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-cyan-400/40">
                  <img
                    src={uploadedPreview}
                    alt="Diagram preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setUploadedPreview('');
                    }}
                    className="absolute top-0.5 right-0.5 rounded-full bg-black/75 p-0.5 text-white hover:bg-red-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </label>

            <input
              type="text"
              value={imageHint}
              onChange={(e) => setImageHint(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeClick()}
              placeholder="Optional: Describe diagram or topic if handwritten (e.g., 'Series LCR Circuit', 'Photosynthesis')"
              className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
          </div>
        )}

        {activeTab === 'camera' && (
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row items-center gap-3 rounded-xl border border-white/15 bg-[#070B14] p-3">
              {!cameraActive && !capturedPhoto && (
                <div className="flex w-full items-center justify-between gap-3">
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-200">
                      Live Camera Snap for Notebook Sketches &amp; Stage Demos
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Point webcam at any circuit, ray diagram, or handwritten equation.
                    </p>
                    {cameraError && (
                      <p className="mt-1 text-[11px] text-amber-400">{cameraError}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Open Camera</span>
                  </button>
                </div>
              )}

              {cameraActive && (
                <div className="flex w-full flex-col sm:flex-row items-center gap-3">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-44 w-full sm:w-72 rounded-lg border border-cyan-400/40 bg-black object-cover"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={captureSnapshot}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      <Camera className="h-4 w-4" />
                      <span>Capture Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {capturedPhoto && (
                <div className="flex w-full flex-col sm:flex-row items-center gap-3">
                  <img
                    src={capturedPhoto}
                    alt="Captured snapshot"
                    className="h-36 w-full sm:w-64 rounded-lg border border-emerald-400/50 object-cover"
                  />
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-emerald-300">
                      Snapshot ready! Click &quot;Analyze &amp; Simulate with AI&quot;.
                    </span>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Retake</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <input
              type="text"
              value={imageHint}
              onChange={(e) => setImageHint(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeClick()}
              placeholder="Optional: Describe diagram or topic if handwritten (e.g., 'Ohm's Law Circuit', 'Simple Pendulum')"
              className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
}
