import { useState, useRef, useEffect } from 'react';
import { Target, Trash2, Plus, Search, RefreshCw, ChevronDown } from 'lucide-react';
import { Card } from '../Card.jsx';
import Editor from '@monaco-editor/react';

export function PositionsEditor({ request, onChange }) {
  // We'll use Monaco editor for the raw request body.
  const handleMethodChange = (e) => {
    onChange({ ...request, method: e.target.value });
  };
  
  const handleUrlChange = (e) => {
    onChange({ ...request, url: e.target.value });
  };
  
  const handleRawTextChange = (value) => {
    onChange({ ...request, rawText: value || '' });
  };

  const addPosition = () => {
    onChange({ ...request, rawText: request.rawText + '§' });
  };

  const clearPositions = () => {
    onChange({ ...request, rawText: request.rawText.replace(/§/g, '') });
  };

  const autoDetect = () => {
    // Basic mock auto detect that highlights common parameters
    let newText = request.rawText;
    newText = newText.replace(/cat=1/g, 'cat=§1§');
    onChange({ ...request, rawText: newText });
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <Card title="Positions configuration" noPadding>
        <div className="p-4 border-b border-line text-sm text-secondary">
          Configure where payloads will be injected in the target request. Click on any parameter, header, or value to add it to attack positions.
        </div>
        
        {/* Top Action Bar */}
        <div className="flex items-center gap-3 p-4 border-b border-line bg-surface/30">
          <div className="relative">
            <select
              value={request.method}
              onChange={handleMethodChange}
              className="appearance-none bg-ink border border-line rounded-md pl-3 pr-8 py-1.5 text-sm font-semibold focus:outline-none focus:border-accent text-primary h-9"
            >
              {['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'].map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-2.5 text-secondary pointer-events-none" />
          </div>
          <input
            type="text"
            value={request.url}
            onChange={handleUrlChange}
            className="flex-1 bg-ink border border-line rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-accent text-primary h-9 font-mono"
            placeholder="http://example.com/api?id=1"
          />
          <button
            onClick={clearPositions}
            className="px-3 py-1.5 bg-ink text-error border border-error/50 rounded-md hover:bg-error/10 transition-colors flex items-center gap-1.5 text-sm font-medium h-9"
          >
            Clear positions
          </button>
        </div>

        {/* Text Area block */}
        <div className="flex-1 flex flex-col min-h-[300px] bg-ink relative border-b border-line p-2">
          <Editor
            height="100%"
            theme="vs-dark"
            language="text"
            value={request.rawText}
            onChange={handleRawTextChange}
            options={{ 
              minimap: { enabled: false }, 
              fontSize: 13, 
              fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
              wordWrap: 'on', 
              scrollBeyondLastLine: false,
              lineNumbers: 'off',
              glyphMargin: false,
              folding: false,
              lineDecorationsWidth: 0,
              lineNumbersMinChars: 0,
              renderLineHighlight: 'none'
            }}
          />
        </div>

        {/* Bottom Bar Actions */}
        <div className="flex items-center justify-between p-4 bg-surface/30 border-b border-line">
          <div className="flex items-center gap-3">
            <button
              onClick={addPosition}
              className="px-3 py-1.5 bg-ink text-primary border border-line rounded hover:bg-surface transition-colors flex items-center gap-1.5 text-sm h-9"
            >
              <Plus size={16} /> Add <span className="font-mono text-accent">§</span>
            </button>
            <button
              onClick={autoDetect}
              className="px-3 py-1.5 bg-ink text-primary border border-line rounded hover:bg-surface transition-colors flex items-center gap-1.5 text-sm h-9"
            >
              <Search size={16} /> Auto-detect parameters
            </button>
          </div>
          <button
            className="px-3 py-1.5 bg-ink text-primary border border-line rounded hover:bg-surface transition-colors flex items-center gap-1.5 text-sm h-9"
          >
            <RefreshCw size={16} /> Refresh request
          </button>
        </div>

        {/* Info Box */}
        <div className="p-6">
          <div className="border border-info/30 bg-info/5 rounded-lg p-4 border-l-4 border-l-info">
            <h4 className="font-semibold text-primary mb-2 text-sm">How to use:</h4>
            <ol className="text-sm text-secondary space-y-1.5 list-decimal list-inside">
              <li>Click on parameters, headers, or values to add <span className="font-mono text-accent">§</span> markers</li>
              <li>Configure payloads in the Payloads tab</li>
              <li>Start the attack to test your payloads</li>
            </ol>
          </div>
        </div>
      </Card>
    </div>
  );
}
