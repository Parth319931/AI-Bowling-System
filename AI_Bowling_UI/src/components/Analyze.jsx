import React, { useState, useRef, useEffect } from 'react';
import { Upload, Play, Loader2 } from 'lucide-react';
import { analyzeFile } from '../api';

/**
 * Analyze Component
 * 
 * Allows users to upload a video or keypoint CSV file and analyze it using the backend.
 * Displays results including phases timeline, suggestions, and line plots for metrics.
 * 
 * TO USE THIS COMPONENT:
 * 1. Import it in App.jsx: import Analyze from './components/Analyze';
 * 2. Add it to the App component JSX, e.g., after Hero or in a suitable section:
 *    <Analyze />
 */
const Analyze = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  
  const wristSpeedCanvasRef = useRef(null);
  const hipYCanvasRef = useRef(null);

  // Draw line plot on canvas
  const drawLinePlot = (canvasRef, frames, values, title, color = '#10b981') => {
    if (!canvasRef.current || !frames || !values || frames.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Set canvas background
    ctx.fillStyle = '#f9fafb';
    ctx.fillRect(0, 0, width, height);

    // Find min/max for scaling
    const minFrame = Math.min(...frames);
    const maxFrame = Math.max(...frames);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const valueRange = maxValue - minValue || 1;

    // Draw axes
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Draw title
    ctx.fillStyle = '#374151';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, width / 2, 20);

    // Draw axis labels
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#6b7280';
    ctx.textAlign = 'right';
    ctx.fillText('Frame', width - padding, height - 10);
    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Value', 0, 0);
    ctx.restore();

    // Draw grid lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (height - 2 * padding) * (1 - i / 5);
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();

      // Y-axis labels
      const value = minValue + (valueRange * i / 5);
      ctx.fillStyle = '#6b7280';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(value.toFixed(1), padding - 5, y + 4);
    }

    // Draw data line
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();

    const plotWidth = width - 2 * padding;
    const plotHeight = height - 2 * padding;

    frames.forEach((frame, index) => {
      const x = padding + ((frame - minFrame) / (maxFrame - minFrame || 1)) * plotWidth;
      const y = height - padding - ((values[index] - minValue) / valueRange) * plotHeight;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw data points
    ctx.fillStyle = color;
    frames.forEach((frame, index) => {
      const x = padding + ((frame - minFrame) / (maxFrame - minFrame || 1)) * plotWidth;
      const y = height - padding - ((values[index] - minValue) / valueRange) * plotHeight;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
      ctx.fill();
    });
  };

  // Draw plots when results change
  useEffect(() => {
    if (results) {
      if (results.wrist_speed && results.wrist_speed.frames && results.wrist_speed.values) {
        drawLinePlot(
          wristSpeedCanvasRef,
          results.wrist_speed.frames,
          results.wrist_speed.values,
          'Wrist Speed',
          '#10b981'
        );
      }
      if (results.hip_y && results.hip_y.frames && results.hip_y.values) {
        drawLinePlot(
          hipYCanvasRef,
          results.hip_y.frames,
          results.hip_y.values,
          'Hip Y Position',
          '#3b82f6'
        );
      }
    }
  }, [results]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setResults(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const data = await analyzeFile(file);
      setResults(data);
    } catch (err) {
      setError(err.message || 'An error occurred during analysis');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="analyze" className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Upload & Analyze</h2>
          
          {/* File Input Section */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Video or Keypoint CSV File
            </label>
            <div className="flex items-center space-x-4">
              <label className="flex-1 cursor-pointer">
                <input
                  type="file"
                  accept="video/*,.csv,.mp4,.avi,.mov"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={loading}
                />
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-green-500 transition-colors">
                  <div className="flex items-center justify-center space-x-2 text-gray-600">
                    <Upload className="w-5 h-5" />
                    <span>{file ? file.name : 'Click to select file'}</span>
                  </div>
                </div>
              </label>
              <button
                onClick={handleAnalyze}
                disabled={!file || loading}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2 font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    <span>Analyze</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Results Display */}
          {results && (
            <div className="space-y-6">
              {/* Phases Timeline */}
              {results.phases && results.phases.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Phases Timeline</h3>
                  <div className="space-y-2">
                    {results.phases.map((phase, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 p-3 rounded-lg border border-gray-200"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900 capitalize">
                            {phase.name}
                          </span>
                          <span className="text-sm text-gray-600">
                            Frames {phase.start_frame} - {phase.end_frame}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Events */}
              {results.events && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Key Events</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {Object.entries(results.events).map(([key, value]) => (
                      <div key={key} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="text-sm text-gray-600 capitalize">
                          {key.replace(/_/g, ' ')}
                        </div>
                        <div className="text-lg font-semibold text-gray-900">Frame {value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Angles */}
              {results.angles && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Angles</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(results.angles).map(([key, value]) => (
                      <div key={key} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="text-sm text-gray-600 capitalize">
                          {key.replace(/_/g, ' ')}
                        </div>
                        <div className="text-lg font-semibold text-gray-900">
                          {value.toFixed(1)}°
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Wrist Speed Chart */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Wrist Speed</h3>
                  {results.wrist_speed && results.wrist_speed.frames && results.wrist_speed.values ? (
                    <canvas
                      ref={wristSpeedCanvasRef}
                      width={400}
                      height={250}
                      className="border border-gray-200 rounded-lg"
                    />
                  ) : (
                    <div className="bg-gray-50 p-8 rounded-lg border border-gray-200 text-center text-gray-500">
                      No wrist speed data available
                    </div>
                  )}
                </div>

                {/* Hip Y Position Chart */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Hip Y Position</h3>
                  {results.hip_y && results.hip_y.frames && results.hip_y.values ? (
                    <canvas
                      ref={hipYCanvasRef}
                      width={400}
                      height={250}
                      className="border border-gray-200 rounded-lg"
                    />
                  ) : (
                    <div className="bg-gray-50 p-8 rounded-lg border border-gray-200 text-center text-gray-500">
                      No hip Y position data available
                    </div>
                  )}
                </div>
              </div>

              {/* Suggestions */}
              {results.suggestions && results.suggestions.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Suggestions</h3>
                  <ul className="space-y-2">
                    {results.suggestions.map((suggestion, index) => (
                      <li
                        key={index}
                        className="bg-blue-50 p-3 rounded-lg border border-blue-200 text-gray-800"
                      >
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Analyze;


