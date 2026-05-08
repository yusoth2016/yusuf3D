import { X, Code, Save, FileCode, Play, Bot, Send, History, RotateCcw, Sparkles, Plus, Trash2, Download } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { toast } from 'sonner';

interface CodeEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CodeFile {
  name: string;
  language: string;
  content: string;
}

interface CodeVersion {
  version: number;
  prompt: string;
  timestamp: string;
  code: string;
  fileName: string;
}

const DEFAULT_FILES: CodeFile[] = [
  {
    name: 'App.tsx',
    language: 'typescript',
    content: `// Welcome to the Code Editor!
// You can view and edit application code here.

import { useState } from 'react';

function App() {
  const [message, setMessage] = useState('Hello, World!');

  return (
    <div>
      <h1>{message}</h1>
      <button onClick={() => setMessage('Code Editor Active!')}>
        Click Me
      </button>
    </div>
  );
}

export default App;`
  },
  {
    name: 'styles.css',
    language: 'css',
    content: `/* Custom Styles */

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.button {
  background-color: #3b82f6;
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: all 0.3s;
}

.button:hover {
  background-color: #2563eb;
  transform: translateY(-2px);
}`
  },
  {
    name: 'config.json',
    language: 'json',
    content: `{
  "appName": "Yusuf's3Dprints",
  "version": "1.0.0",
  "features": {
    "userAccounts": true,
    "workerMode": true,
    "premiumMembership": true,
    "ownerDashboard": true
  },
  "settings": {
    "pointsPerDollar": 1,
    "reviewFrequency": 10,
    "estimatedDeliveryDays": 7
  }
}`
  },
  {
    name: 'script.js',
    language: 'javascript',
    content: `// JavaScript Utilities

function calculateTotal(items) {
  return items.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

function generateTrackingNumber() {
  const timestamp = Date.now().toString().slice(-8);
  return \`YF\${timestamp}\`;
}

console.log('Utilities loaded!');`
  }
];

export function CodeEditorDialog({ open, onOpenChange }: CodeEditorDialogProps) {
  const [files, setFiles] = useState<CodeFile[]>(DEFAULT_FILES);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [code, setCode] = useState(files[0].content);
  const [theme, setTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const [versions, setVersions] = useState<CodeVersion[]>([]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const promptInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      const savedFiles = localStorage.getItem('codeEditorFiles');
      if (savedFiles) {
        try {
          const parsed = JSON.parse(savedFiles);
          setFiles(parsed);
        } catch {
          // Use default files
        }
      }

      const savedVersions = localStorage.getItem('codeEditorVersions');
      if (savedVersions) {
        try {
          setVersions(JSON.parse(savedVersions));
        } catch {
          setVersions([]);
        }
      }
    }
  }, [open]);

  useEffect(() => {
    if (files[currentFileIndex]) {
      setCode(files[currentFileIndex].content);
    }
  }, [currentFileIndex, files]);

  const handleSave = () => {
    const updatedFiles = [...files];
    updatedFiles[currentFileIndex] = {
      ...updatedFiles[currentFileIndex],
      content: code
    };
    setFiles(updatedFiles);
    localStorage.setItem('codeEditorFiles', JSON.stringify(updatedFiles));
    toast.success(`💾 Saved ${files[currentFileIndex].name} successfully!`);
  };

  const handleRun = () => {
    if (files[currentFileIndex].language === 'javascript' ||
        files[currentFileIndex].language === 'typescript') {
      toast.info('Code execution simulated - check browser console');
      console.log('--- Code Execution ---');
      console.log(code);
      console.log('--- End Execution ---');
    } else {
      toast.warning('This file type cannot be executed');
    }
  };

  const simulateAiCodeGeneration = (prompt: string, currentCode: string, language: string): string => {
    const lower = prompt.toLowerCase();
    const isTS = language === 'typescript';
    const isJS = language === 'javascript' || isTS;
    const isCSS = language === 'css';
    const isJSON = language === 'json';

    // Email validation
    if (lower.includes('email') && lower.includes('validat')) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Email validation function\nfunction validateEmail(email${isTS ? ': string' : ''})${isTS ? ': boolean' : ''} {\n  const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\n  return emailRegex.test(email);\n}\n`;
    }

    // Password validation
    if (lower.includes('password') && lower.includes('validat')) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Password validation (min 8 chars, uppercase, lowercase, number)\nfunction validatePassword(password${isTS ? ': string' : ''})${isTS ? ': boolean' : ''} {\n  if (password.length < 8) return false;\n  if (!/[A-Z]/.test(password)) return false;\n  if (!/[a-z]/.test(password)) return false;\n  if (!/[0-9]/.test(password)) return false;\n  return true;\n}\n`;
    }

    // Fetch/API calls
    if ((lower.includes('fetch') || lower.includes('api')) && lower.includes('data')) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Fetch data from API\nasync function fetchData(url${isTS ? ': string' : ''})${isTS ? ': Promise<any>' : ''} {\n  try {\n    const response = await fetch(url);\n    if (!response.ok) {\n      throw new Error(\`HTTP error! status: \${response.status}\`);\n    }\n    const data = await response.json();\n    return data;\n  } catch (error) {\n    console.error('Error fetching data:', error);\n    throw error;\n  }\n}\n`;
    }

    // Debounce function
    if (lower.includes('debounce')) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Debounce function to limit execution rate\nfunction debounce${isTS ? '<T extends (...args: any[]) => any>' : ''}(func${isTS ? ': T' : ''}, wait${isTS ? ': number' : ''})${isTS ? ': (...args: Parameters<T>) => void' : ''} {\n  let timeout${isTS ? ': NodeJS.Timeout | null' : ''} = null;\n  return function(...args${isTS ? ': Parameters<T>' : ''}) {\n    if (timeout) clearTimeout(timeout);\n    timeout = setTimeout(() => func(...args), wait);\n  };\n}\n`;
    }

    // Throttle function
    if (lower.includes('throttle')) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Throttle function to limit execution rate\nfunction throttle${isTS ? '<T extends (...args: any[]) => any>' : ''}(func${isTS ? ': T' : ''}, limit${isTS ? ': number' : ''})${isTS ? ': (...args: Parameters<T>) => void' : ''} {\n  let inThrottle${isTS ? ': boolean' : ''} = false;\n  return function(...args${isTS ? ': Parameters<T>' : ''}) {\n    if (!inThrottle) {\n      func(...args);\n      inThrottle = true;\n      setTimeout(() => inThrottle = false, limit);\n    }\n  };\n}\n`;
    }

    // Local storage wrapper
    if (lower.includes('localstorage') || lower.includes('local storage')) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Local storage utility functions\nconst storage = {\n  set(key${isTS ? ': string' : ''}, value${isTS ? ': any' : ''})${isTS ? ': void' : ''} {\n    try {\n      localStorage.setItem(key, JSON.stringify(value));\n    } catch (error) {\n      console.error('Error saving to localStorage:', error);\n    }\n  },\n  get${isTS ? '<T>' : ''}(key${isTS ? ': string' : ''})${isTS ? ': T | null' : ''} {\n    try {\n      const item = localStorage.getItem(key);\n      return item ? JSON.parse(item) : null;\n    } catch (error) {\n      console.error('Error reading from localStorage:', error);\n      return null;\n    }\n  },\n  remove(key${isTS ? ': string' : ''})${isTS ? ': void' : ''} {\n    localStorage.removeItem(key);\n  },\n  clear()${isTS ? ': void' : ''} {\n    localStorage.clear();\n  }\n};\n`;
    }

    // Date formatting
    if (lower.includes('date') && (lower.includes('format') || lower.includes('display'))) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Format date to readable string\nfunction formatDate(date${isTS ? ': Date | string' : ''})${isTS ? ': string' : ''} {\n  const d = new Date(date);\n  const options${isTS ? ': Intl.DateTimeFormatOptions' : ''} = { \n    year: 'numeric', \n    month: 'long', \n    day: 'numeric',\n    hour: '2-digit',\n    minute: '2-digit'\n  };\n  return d.toLocaleDateString('en-US', options);\n}\n`;
    }

    // Deep clone
    if (lower.includes('clone') || lower.includes('copy')) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Deep clone an object\nfunction deepClone${isTS ? '<T>' : ''}(obj${isTS ? ': T' : ''})${isTS ? ': T' : ''} {\n  if (obj === null || typeof obj !== 'object') return obj;\n  if (obj instanceof Date) return new Date(obj.getTime())${isTS ? ' as any' : ''};\n  if (obj instanceof Array) {\n    const clonedArr = [];\n    obj.forEach(item => clonedArr.push(deepClone(item)));\n    return clonedArr${isTS ? ' as any' : ''};\n  }\n  const clonedObj${isTS ? ': any' : ''} = {};\n  Object.keys(obj).forEach(key => {\n    clonedObj[key] = deepClone(obj[key]);\n  });\n  return clonedObj;\n}\n`;
    }

    // Random ID generator
    if (lower.includes('id') && (lower.includes('generate') || lower.includes('random') || lower.includes('unique'))) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Generate unique random ID\nfunction generateId()${isTS ? ': string' : ''} {\n  return Date.now().toString(36) + Math.random().toString(36).substring(2);\n}\n`;
    }

    // CSS animations
    if (isCSS && (lower.includes('animation') || lower.includes('animate'))) {
      return `${currentCode}\n\n/* Smooth fade-in animation */\n@keyframes fadeIn {\n  from {\n    opacity: 0;\n    transform: translateY(10px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n\n.fade-in {\n  animation: fadeIn 0.3s ease-out forwards;\n}\n\n/* Pulse animation */\n@keyframes pulse {\n  0%, 100% {\n    transform: scale(1);\n  }\n  50% {\n    transform: scale(1.05);\n  }\n}\n\n.pulse {\n  animation: pulse 2s ease-in-out infinite;\n}\n`;
    }

    // CSS responsive grid
    if (isCSS && lower.includes('grid')) {
      return `${currentCode}\n\n/* Responsive grid layout */\n.responsive-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));\n  gap: 1.5rem;\n  padding: 1rem;\n}\n\n@media (max-width: 640px) {\n  .responsive-grid {\n    grid-template-columns: 1fr;\n    gap: 1rem;\n  }\n}\n`;
    }

    // React component
    if ((lower.includes('react') || lower.includes('component')) && isTS) {
      const name = lower.match(/component (\w+)/)?.[1] || 'MyComponent';
      const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
      return `${currentCode}\n\nimport { useState } from 'react';\n\ninterface ${capitalized}Props {\n  title: string;\n  onAction?: () => void;\n}\n\nexport function ${capitalized}({ title, onAction }: ${capitalized}Props) {\n  const [count, setCount] = useState(0);\n\n  return (\n    <div className="p-4 border rounded-lg">\n      <h2 className="text-xl font-bold mb-2">{title}</h2>\n      <p className="mb-4">Count: {count}</p>\n      <button\n        onClick={() => setCount(count + 1)}\n        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"\n      >\n        Increment\n      </button>\n      {onAction && (\n        <button\n          onClick={onAction}\n          className="ml-2 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"\n        >\n          Action\n        </button>\n      )}\n    </div>\n  );\n}\n`;
    }

    // Sort array
    if (lower.includes('sort')) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Sort array by property or value\nfunction sortArray${isTS ? '<T>' : ''}(arr${isTS ? ': T[]' : ''}, key${isTS ? '?: keyof T' : ''})${isTS ? ': T[]' : ''} {\n  return [...arr].sort((a, b) => {\n    const aVal = key ? a[key] : a;\n    const bVal = key ? b[key] : b;\n    if (aVal < bVal) return -1;\n    if (aVal > bVal) return 1;\n    return 0;\n  });\n}\n`;
    }

    // Filter array
    if (lower.includes('filter')) {
      return `${currentCode}\n\n${isTS ? '// ' : ''}Filter array by search term\nfunction filterBySearch${isTS ? '<T extends Record<string, any>>' : ''}(arr${isTS ? ': T[]' : ''}, searchTerm${isTS ? ': string' : ''}, fields${isTS ? ': (keyof T)[]' : ''})${isTS ? ': T[]' : ''} {\n  const term = searchTerm.toLowerCase();\n  return arr.filter(item =>\n    fields.some(field =>\n      String(item[field]).toLowerCase().includes(term)\n    )\n  );\n}\n`;
    }

    // Comments/documentation
    if (lower.includes('comment') || lower.includes('document')) {
      const lines = currentCode.split('\n');
      const commented = lines.map(line => {
        if (line.trim() && !line.trim().startsWith('//') && !line.trim().startsWith('/*')) {
          return `${isJS ? '// ' : isCSS ? '/* ' : ''}${line}${isCSS ? ' */' : ''}`;
        }
        return line;
      });
      return commented.join('\n');
    }

    // Default: intelligent code enhancement
    return `${currentCode}\n\n${isJS ? '//' : isCSS ? '/*' : ''} AI Enhancement: ${prompt}${isCSS ? ' */' : ''}\n${isJS ? '//' : isCSS ? '/*' : ''} Try more specific prompts like:${isCSS ? ' */' : ''}\n${isJS ? '//' : isCSS ? '/*' : ''} - "add email validation function"${isCSS ? ' */' : ''}\n${isJS ? '//' : isCSS ? '/*' : ''} - "add debounce function"${isCSS ? ' */' : ''}\n${isJS ? '//' : isCSS ? '/*' : ''} - "add fetch data from API"${isCSS ? ' */' : ''}\n${isJS ? '//' : isCSS ? '/*' : ''} - "create React component"${isCSS ? ' */' : ''}\n`;
  };

  const handleAiSubmit = async () => {
    if (!aiPrompt.trim()) {
      toast.error('Please enter a prompt for the AI assistant');
      return;
    }

    setIsProcessing(true);

    // Simulate AI processing delay for realistic feel
    await new Promise(resolve => setTimeout(resolve, 1200));

    const currentFile = files[currentFileIndex];
    const newCode = simulateAiCodeGeneration(aiPrompt, code, currentFile.language);

    // Create new version
    const newVersion: CodeVersion = {
      version: versions.length + 1,
      prompt: aiPrompt,
      timestamp: new Date().toISOString(),
      code: newCode,
      fileName: currentFile.name
    };

    const updatedVersions = [...versions, newVersion];
    setVersions(updatedVersions);
    setCode(newCode);
    setAiPrompt('');
    setIsProcessing(false);

    localStorage.setItem('codeEditorVersions', JSON.stringify(updatedVersions));

    toast.success(`✨ AI applied changes - Version ${newVersion.version} created`);
  };

  const handleRestoreVersion = (version: CodeVersion) => {
    setCode(version.code);
    toast.success(`Restored to Version ${version.version}`);
  };

  const handleNewFile = () => {
    const fileName = prompt('Enter file name (e.g., myComponent.tsx):');
    if (!fileName) return;

    const extension = fileName.split('.').pop()?.toLowerCase() || 'txt';
    const languageMap: Record<string, string> = {
      'tsx': 'typescript',
      'ts': 'typescript',
      'jsx': 'javascript',
      'js': 'javascript',
      'css': 'css',
      'json': 'json',
      'html': 'html',
      'md': 'markdown'
    };

    const newFile: CodeFile = {
      name: fileName,
      language: languageMap[extension] || 'plaintext',
      content: `// New file: ${fileName}\n`
    };

    const updatedFiles = [...files, newFile];
    setFiles(updatedFiles);
    setCurrentFileIndex(updatedFiles.length - 1);
    setCode(newFile.content);
    localStorage.setItem('codeEditorFiles', JSON.stringify(updatedFiles));
    toast.success(`Created ${fileName}`);
  };

  const handleDeleteFile = () => {
    if (files.length === 1) {
      toast.error('Cannot delete the last file');
      return;
    }

    const confirmed = confirm(`Delete ${files[currentFileIndex].name}?`);
    if (!confirmed) return;

    const updatedFiles = files.filter((_, index) => index !== currentFileIndex);
    setFiles(updatedFiles);
    const newIndex = Math.max(0, currentFileIndex - 1);
    setCurrentFileIndex(newIndex);
    setCode(updatedFiles[newIndex].content);
    localStorage.setItem('codeEditorFiles', JSON.stringify(updatedFiles));
    toast.success(`Deleted ${files[currentFileIndex].name}`);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = files[currentFileIndex].name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${files[currentFileIndex].name}`);
  };

  if (!open) return null;

  const currentFile = files[currentFileIndex];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
      <div className="bg-white rounded-xl max-w-6xl w-full h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <Code className="w-6 h-6 text-blue-600" />
            <div>
              <h3>Code Editor</h3>
              <p className="text-sm text-gray-500">Owner Development Environment</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAiPanel(!showAiPanel)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm ${
                showAiPanel
                  ? 'bg-purple-600 text-white'
                  : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
              }`}
            >
              <Bot className="w-4 h-4" />
              AI Assistant
            </button>
            <button
              onClick={() => setTheme(theme === 'vs-dark' ? 'light' : 'vs-dark')}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
            >
              {theme === 'vs-dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button
              onClick={handleRun}
              className="flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
            >
              <Play className="w-4 h-4" />
              Run
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
            <button
              onClick={() => onOpenChange(false)}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* File Explorer Sidebar */}
          <div className="w-64 border-r bg-gray-50 overflow-y-auto flex flex-col">
            <div className="p-3 border-b bg-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Files</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleNewFile}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                    title="New File"
                  >
                    <Plus className="w-4 h-4 text-green-600" />
                  </button>
                  <button
                    onClick={handleDeleteFile}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                    title="Delete File"
                    disabled={files.length === 1}
                  >
                    <Trash2 className={`w-4 h-4 ${files.length === 1 ? 'text-gray-300' : 'text-red-600'}`} />
                  </button>
                </div>
              </div>
            </div>
            <div className="p-2 flex-1 overflow-y-auto">
              {files.map((file, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentFileIndex(index)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors mb-1 ${
                    currentFileIndex === index
                      ? 'bg-blue-100 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{file.name}</span>
                  </div>
                  <div className="text-xs text-gray-500 ml-6">{file.language}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Editor Area */}
          <div className="flex-1 flex flex-col">
            <div className="px-4 py-2 bg-gray-100 border-b flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">{currentFile.name}</span>
                <span className="text-xs text-gray-500">({currentFile.language})</span>
                {versions.length > 0 && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                    v{versions.length}
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-500">
                Lines: {code.split('\n').length}
              </div>
            </div>
            <div className="flex-1">
              <Editor
                height="100%"
                language={currentFile.language}
                value={code}
                onChange={(value) => setCode(value || '')}
                theme={theme}
                options={{
                  fontSize: 14,
                  minimap: { enabled: true },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on',
                }}
              />
            </div>
          </div>

          {/* AI Assistant Panel */}
          {showAiPanel && (
            <div className="w-80 border-l bg-gray-50 flex flex-col">
              <div className="p-3 border-b bg-purple-50">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-medium text-purple-900">AI Code Assistant</span>
                </div>
                <p className="text-xs text-purple-700 mt-1">
                  Smart code generation - Describe what you want to add or change
                </p>
              </div>

              {/* AI Prompt Input */}
              <div className="p-3 border-b">
                <textarea
                  ref={promptInputRef}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      handleAiSubmit();
                    }
                  }}
                  placeholder="e.g., Add a function to validate email addresses..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows={4}
                  disabled={isProcessing}
                />
                <button
                  onClick={handleAiSubmit}
                  disabled={isProcessing || !aiPrompt.trim()}
                  className="w-full mt-2 flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
                >
                  {isProcessing ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Generate Code
                    </>
                  )}
                </button>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Press Ctrl+Enter to submit
                </p>
              </div>

              {/* Version History */}
              <div className="flex-1 overflow-y-auto p-3">
                <div className="flex items-center gap-2 mb-3">
                  <History className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Version History</span>
                  <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs">
                    {versions.length}
                  </span>
                </div>

                {versions.length > 0 ? (
                  <div className="space-y-2">
                    {versions.slice().reverse().map((version) => (
                      <div
                        key={version.version}
                        className="bg-white border border-gray-200 rounded-lg p-3 hover:border-purple-300 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-purple-600">
                              v{version.version}
                            </span>
                            <span className="text-xs text-gray-500">
                              {new Date(version.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <button
                            onClick={() => handleRestoreVersion(version)}
                            className="p-1 hover:bg-purple-100 rounded transition-colors"
                            title="Restore this version"
                          >
                            <RotateCcw className="w-3 h-3 text-purple-600" />
                          </button>
                        </div>
                        <p className="text-xs text-gray-700 line-clamp-2">
                          {version.prompt}
                        </p>
                        <div className="text-xs text-gray-500 mt-1">
                          {version.fileName}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Sparkles className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-xs text-gray-500">No versions yet</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Use AI Assistant to create versions
                    </p>
                  </div>
                )}
              </div>

              {/* AI Tips */}
              <div className="p-3 border-t bg-blue-50">
                <div className="text-xs text-blue-900 font-medium mb-2">💡 Try these prompts:</div>
                <div className="space-y-1">
                  <button
                    onClick={() => setAiPrompt('add email validation function')}
                    className="w-full text-left text-xs text-blue-700 hover:text-blue-900 hover:underline"
                  >
                    • add email validation function
                  </button>
                  <button
                    onClick={() => setAiPrompt('add debounce function')}
                    className="w-full text-left text-xs text-blue-700 hover:text-blue-900 hover:underline"
                  >
                    • add debounce function
                  </button>
                  <button
                    onClick={() => setAiPrompt('add local storage utilities')}
                    className="w-full text-left text-xs text-blue-700 hover:text-blue-900 hover:underline"
                  >
                    • add local storage utilities
                  </button>
                  <button
                    onClick={() => setAiPrompt('create React component')}
                    className="w-full text-left text-xs text-blue-700 hover:text-blue-900 hover:underline"
                  >
                    • create React component
                  </button>
                  <button
                    onClick={() => setAiPrompt('add CSS animations')}
                    className="w-full text-left text-xs text-blue-700 hover:text-blue-900 hover:underline"
                  >
                    • add CSS animations
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="px-4 py-2 bg-gray-100 border-t flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-4">
            <span>👑 Owner Mode</span>
            <span>•</span>
            <span>Monaco Editor v4.7.0</span>
            {versions.length > 0 && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <History className="w-3 h-3" />
                  {versions.length} version{versions.length !== 1 ? 's' : ''}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span>UTF-8</span>
            <span>•</span>
            <span>{currentFile.language.toUpperCase()}</span>
            {showAiPanel && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1 text-purple-600">
                  <Bot className="w-3 h-3" />
                  AI Active
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
