import { useRef, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { exportProgress, importProgress, resetProgress } from '../utils/progress';

export default function Layout() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);

  function handleReset() {
    if (window.confirm('Reset all saved progress? This cannot be undone.')) {
      resetProgress();
      setImportMessage(null);
    }
  }

  function handleExport() {
    const data = exportProgress();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `uwdb-exam-trainer-progress-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const text = await file.text();
    const result = importProgress(text);
    setImportMessage(
      result.success ? 'Progress imported successfully.' : (result.error ?? 'Could not import that file.'),
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <NavLink to="/" className="font-semibold text-gray-900">
            UW Digital Business Exam Trainer
          </NavLink>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900')}
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/mock-test"
              className={({ isActive }) => (isActive ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900')}
            >
              Mock Test
            </NavLink>
            <NavLink
              to="/pixel-mode"
              className={({ isActive }) => (isActive ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900')}
            >
              🕹️ Pixel Mode
            </NavLink>
            <NavLink
              to="/review"
              className={({ isActive }) => (isActive ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900')}
            >
              Review
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-gray-200 py-4 space-y-2">
        <div className="max-w-5xl mx-auto px-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-gray-400">
          <button onClick={handleExport} className="hover:text-gray-600">
            Export Progress
          </button>
          <button onClick={handleImportClick} className="hover:text-gray-600">
            Import Progress
          </button>
          <button onClick={handleReset} className="hover:text-red-600">
            Reset Progress
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleFileChange}
          className="hidden"
        />
        {importMessage && <p className="text-center text-xs text-gray-500">{importMessage}</p>}
        <p className="text-center text-xs text-gray-400">
          Progress is saved locally in your browser. No account or internet connection required.
        </p>
      </footer>
    </div>
  );
}
