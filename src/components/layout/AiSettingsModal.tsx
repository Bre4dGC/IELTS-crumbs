import { useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  DEFAULT_AI_CONFIG,
  DEV_PROXY_API_URL,
  getAiConfig,
  resetAiConfig,
  saveAiConfig,
  testAiConnection,
  type AiConnectionTestResult,
} from '../../services/aiClient';

export interface AiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AiSettingsModal({ isOpen, onClose }: AiSettingsModalProps) {
  const [apiUrl, setApiUrl] = useState(DEFAULT_AI_CONFIG.apiUrl);
  const [apiKey, setApiKey] = useState(DEFAULT_AI_CONFIG.apiKey);
  const [model, setModel] = useState(DEFAULT_AI_CONFIG.model);
  const [showKey, setShowKey] = useState(false);

  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<AiConnectionTestResult | null>(
    null,
  );

  useEffect(() => {
    if (isOpen) {
      const current = getAiConfig();
      setApiUrl(current.apiUrl);
      setApiKey(current.apiKey);
      setModel(current.model);
      setShowKey(false);
      setTestResult(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveAiConfig({ apiUrl, apiKey, model });
    onClose();
  };

  const handleReset = () => {
    const defaults = resetAiConfig();
    setApiUrl(defaults.apiUrl);
    setApiKey(defaults.apiKey);
    setModel(defaults.model);
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    const result = await testAiConnection({ apiUrl, apiKey, model });
    setTestResult(result);
    setIsTesting(false);
  };

  const isUsingDevProxy = apiUrl.trim() === DEV_PROXY_API_URL;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="animate-modal-backdrop fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-settings-title"
        className="animate-modal-panel relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2
            id="ai-settings-title"
            className="text-lg font-semibold tracking-[-0.015em] text-slate-900"
          >
            AI settings &amp; diagnostics
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI settings"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="space-y-4 px-6 py-5">
            <p className="text-[13px] leading-relaxed text-slate-600">
              Configure any OpenAI-compatible chat completions endpoint. Settings stay in your browser and are excluded from JSON backups.
            </p>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="ai-api-url"
                  className="block text-sm font-medium text-slate-700"
                >
                  API URL
                </label>

                {import.meta.env.DEV && (
                  <button
                    type="button"
                    onClick={() => {
                      setApiUrl(
                        isUsingDevProxy
                          ? DEFAULT_AI_CONFIG.apiUrl
                          : DEV_PROXY_API_URL,
                      );
                      setTestResult(null);
                    }}
                    className="text-[13px] font-medium text-indigo-600 transition-colors duration-150 hover:text-indigo-700"
                  >
                    {isUsingDevProxy
                      ? 'Use direct URL'
                      : 'Use local Vite proxy'}
                  </button>
                )}
              </div>

              <input
                id="ai-api-url"
                type="text"
                value={apiUrl}
                onChange={(event) => {
                  setApiUrl(event.target.value);
                  setTestResult(null);
                }}
                placeholder={DEFAULT_AI_CONFIG.apiUrl}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ai-api-key"
                className="block text-sm font-medium text-slate-700"
              >
                API key
              </label>
              <div className="relative">
                <input
                  id="ai-api-key"
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(event) => {
                    setApiKey(event.target.value);
                    setTestResult(null);
                  }}
                  placeholder="Enter API key"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ai-model"
                className="block text-sm font-medium text-slate-700"
              >
                Model
              </label>
              <input
                id="ai-model"
                type="text"
                value={model}
                onChange={(event) => {
                  setModel(event.target.value);
                  setTestResult(null);
                }}
                placeholder={DEFAULT_AI_CONFIG.model}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-700">
                  Diagnostics
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                >
                  {isTesting ? (
                    <>
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      Testing...
                    </>
                  ) : (
                    <>
                      <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                      Test connection
                    </>
                  )}
                </Button>
              </div>

              {testResult && (
                <div
                  role={testResult.ok ? 'status' : 'alert'}
                  className={
                    testResult.ok
                      ? 'space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/80 p-3.5 text-[13px] text-emerald-900'
                      : 'space-y-2 rounded-lg border border-rose-200 bg-rose-50/90 p-3.5 text-[13px] text-rose-800'
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold">
                      {testResult.ok ? (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="h-4 w-4 text-rose-600"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {testResult.ok ? 'Connected' : 'Connection failed'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 tabular-nums">
                      {testResult.statusCode ? (
                        <Badge variant={testResult.ok ? 'success' : 'danger'}>
                          HTTP {testResult.statusCode}
                        </Badge>
                      ) : testResult.errorKind === 'cors_or_network' ? (
                        <Badge variant="danger">Network / CORS</Badge>
                      ) : testResult.errorKind === 'timeout' ? (
                        <Badge variant="warning">Timeout</Badge>
                      ) : null}
                      <Badge variant="neutral">{testResult.latencyMs} ms</Badge>
                    </div>
                  </div>

                  {testResult.ok && testResult.replyPreview && (
                    <p className="rounded-md border border-emerald-200/70 bg-white/80 px-2.5 py-2 text-slate-700">
                      Reply: {testResult.replyPreview}
                    </p>
                  )}

                  {!testResult.ok && (
                    <>
                      <p>{testResult.errorMessage}</p>
                      {testResult.hint && (
                        <p className="text-rose-700/90">{testResult.hint}</p>
                      )}
                      {testResult.serverBody && (
                        <pre className="max-h-36 overflow-auto rounded-md border border-rose-200/80 bg-white/80 p-2.5 text-[12px] leading-relaxed whitespace-pre-wrap break-words text-slate-700">
                          {testResult.serverBody}
                        </pre>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 px-6 py-4">
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset defaults
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save settings
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
