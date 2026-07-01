import Editor from '@monaco-editor/react';
import { useTheme } from '../context/ThemeContext.jsx';
import React, { useEffect, useState } from 'react';

export const JsonBlock = React.memo(function JsonBlock({ value, language = 'json', height = 240, onChange, readOnly = false }) {
  const { theme } = useTheme();
  const [effectiveTheme, setEffectiveTheme] = useState('vs-dark');

  useEffect(() => {
    if (theme === 'system') {
      const isLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      setEffectiveTheme(isLight ? 'light' : 'vs-dark');
    } else {
      setEffectiveTheme(theme === 'light' ? 'light' : 'vs-dark');
    }
  }, [theme]);

  const text = typeof value === 'string' ? value : JSON.stringify(value || {}, null, 2);
  
  return (
    <div className={`overflow-hidden rounded-lg border border-line flex flex-col ${height === '100%' ? 'flex-1 min-h-0' : ''}`} style={height !== '100%' ? { height } : undefined}>
      <Editor
        height={height}
        theme={effectiveTheme}
        language={language}
        value={text}
        onChange={onChange}
        options={{ minimap: { enabled: false }, readOnly, fontSize: 13, wordWrap: 'on', scrollBeyondLastLine: false }}
      />
    </div>
  );
});
