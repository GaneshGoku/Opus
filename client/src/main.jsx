import { createRoot } from 'react-dom/client';
import { Activity } from 'lucide-react';
import './index.css';
function App() {
  return (
    <main className="min-h-screen grid place-items-center bg-slate-950 text-white">
      <section className="p-8">
        <Activity className="text-teal-300 mb-6" size={48} />
        <h1 className="text-6xl font-bold tracking-tight">OpsDesk</h1>
        <p className="text-xl mt-3 text-slate-300">Detect. Track. Resolve.</p>
        <p className="text-teal-300 mt-10 text-xs tracking-widest uppercase">
          Local development · Phase 1
        </p>
      </section>
    </main>
  );
}
createRoot(document.getElementById('root')).render(<App />);
