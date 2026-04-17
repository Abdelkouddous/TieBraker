import { useState, useRef, useEffect } from 'react';
import { Scale, ListTodo, Table as TableIcon, LayoutDashboard, Sparkles, Loader2, RefreshCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getDecisionAnalysis, type AnalysisFormat } from './services/gemini';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const FORMATS: { id: AnalysisFormat; label: string; icon: any; description: string }[] = [
  { id: 'pros-cons', label: 'Pros & Cons', icon: ListTodo, description: 'A clear list of advantages and disadvantages.' },
  { id: 'table', label: 'Comparison Table', icon: TableIcon, description: 'Side-by-side comparison across key factors.' },
  { id: 'swot', label: 'SWOT Analysis', icon: LayoutDashboard, description: 'Evaluate Strengths, Weaknesses, Opportunities, and Threats.' },
];

export default function App() {
  const [dilemma, setDilemma] = useState('');
  const [format, setFormat] = useState<AnalysisFormat>('pros-cons');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const resultRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dilemma.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const markdown = await getDecisionAnalysis(dilemma, format);
      setResult(markdown);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [result]);

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <header className="bg-surface border-b border-border sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-6 flex items-end justify-between">
          <div className="flex flex-col">
            <h1 className="text-[32px] font-serif italic tracking-[-1px] text-accent leading-none">
              The Tiebreaker
            </h1>
            <p className="text-[12px] uppercase tracking-[2px] text-text-dim mt-1.5 leading-none">
              A.I. Decision Intelligence
            </p>
          </div>
          <div className="text-right flex flex-col items-end">
            <h2 className="text-[20px] font-normal mb-1 text-text-main">{dilemma ? "Active Session" : "New Decision"}</h2>
            <span className="text-text-dim text-[13px]">Consulting AI Engine</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
        
        <section className="text-center max-w-2xl mx-auto mb-4">
          <h2 className="text-[32px] font-serif italic text-accent mb-4">
            Untangle your toughest decisions.
          </h2>
          <p className="text-lg text-text-dim">
            Describe the choice you're facing, select an analysis framework, and let AI help you see the situation clearly.
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Input Form */}
          <div className="lg:col-span-5 w-full bg-surface rounded border border-border p-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              
              <div className="space-y-2">
                <label htmlFor="dilemma" className="block text-[14px] text-text-main">
                  What decision are you trying to make?
                </label>
                <textarea
                  id="dilemma"
                  rows={4}
                  value={dilemma}
                  onChange={(e) => setDilemma(e.target.value)}
                  placeholder="e.g., Should I take a new job offer with higher pay but worse hours, or stay at my current comfortable job?"
                  className="w-full rounded border border-border bg-bg px-4 py-3 text-[14px] text-text-main placeholder-text-dim focus:border-accent focus:outline-none transition-all resize-none"
                  disabled={isAnalyzing}
                />
              </div>

              <div className="space-y-3">
                <label className="block text-[14px] text-text-main">
                  Analysis Framework
                </label>
                <div className="grid gap-3">
                  {FORMATS.map((f) => {
                    const isSelected = format === f.id;
                    const Icon = f.icon;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        disabled={isAnalyzing}
                        onClick={() => setFormat(f.id)}
                        className={cn(
                          "relative flex items-start gap-4 p-4 rounded border text-left transition-all",
                          isSelected 
                            ? "border-accent bg-accent/5" 
                            : "border-border hover:border-accent/50 hover:bg-surface-hover"
                        )}
                      >
                        <div className={cn(
                          "mt-0.5 p-1.5",
                          isSelected ? "text-accent" : "text-text-dim"
                        )}>
                          <Icon size={18} />
                        </div>
                        <div className="flex-1">
                          <div className={cn(
                            "text-[14px] font-medium",
                            isSelected ? "text-text-main" : "text-text-main"
                          )}>
                            {f.label}
                          </div>
                          <div className={cn(
                            "text-[12px] mt-1",
                            isSelected ? "text-accent/80" : "text-text-dim"
                          )}>
                            {f.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={!dilemma.trim() || isAnalyzing}
                className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent/90 text-bg px-6 py-3.5 rounded text-[12px] font-bold uppercase tracking-[1px] transition-all disabled:opacity-50 disabled:cursor-not-allowed border-none mt-2"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Analyzing Options...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Break the Tie
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Output Area */}
          <div className="lg:col-span-7 w-full" ref={resultRef}>
            <AnimatePresence mode="popLayout">
              {!result && !isAnalyzing && !error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 rounded border-2 border-dashed border-border bg-surface/50"
                >
                  <div className="w-16 h-16 bg-surface border border-border flex items-center justify-center text-text-dim mb-6 relative">
                    <Scale size={32} />
                    <Sparkles size={16} className="absolute -top-2 -right-2 text-accent" />
                  </div>
                  <h3 className="text-lg font-medium text-text-main mb-2">Awaiting your dilemma</h3>
                  <p className="text-[14px] text-text-dim max-w-sm">
                    Enter the details of your decision on the left, and we'll generate a structured analysis to help you move forward.
                  </p>
                </motion.div>
              )}

              {isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-surface rounded border border-border p-8 min-h-[400px]"
                >
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center border border-accent/20">
                      <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
                    </div>
                    <div className="h-6 w-48 bg-border rounded animate-pulse" />
                  </div>
                  <div className="space-y-4">
                    <div className="h-4 bg-border rounded animate-pulse w-full" />
                    <div className="h-4 bg-border rounded animate-pulse w-5/6" />
                    <div className="h-4 bg-border rounded animate-pulse w-4/6" />
                    <div className="h-10 bg-border rounded animate-pulse w-full mt-8" />
                    <div className="h-10 bg-border rounded animate-pulse w-full" />
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-950/30 text-red-400 p-6 rounded border border-red-900/50"
                >
                  <h3 className="font-semibold mb-2 flex items-center gap-2 text-[14px]">
                    Something went wrong
                  </h3>
                  <p className="text-[14px] text-red-300">{error}</p>
                </motion.div>
              )}

              {result && !isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-surface rounded border border-border p-8"
                >
                  <div className="flex items-center justify-between mb-8 border-b border-border pb-4">
                    <div className="font-serif italic text-[16px] text-accent flex items-center gap-2">
                      <Sparkles size={16} />
                      Analysis Complete
                    </div>
                    <button 
                      onClick={() => {
                        setResult(null);
                        setDilemma('');
                      }}
                      className="text-text-dim hover:text-text-main flex items-center gap-1.5 text-[11px] transition-colors uppercase tracking-wider font-bold"
                    >
                      <RefreshCcw size={14} />
                      Start Over
                    </button>
                  </div>
                  
                  <div className="prose max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {result}
                    </ReactMarkdown>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
