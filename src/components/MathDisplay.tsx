import { Equal } from 'lucide-react';

interface MathDisplayProps {
  latex: string;
  block?: boolean;
}

export default function MathDisplay({ latex, block = false }: MathDisplayProps) {
  // A clean parser to convert standard LaTeX/Math syntax into neat, readable text
  const cleanFormula = (raw: string) => {
    let text = raw;

    // Common replacements for LaTeX syntax to unicode for clean presentation
    text = text.replace(/\\int/g, '∫');
    text = text.replace(/\\cos/g, 'cos');
    text = text.replace(/\\sin/g, 'sin');
    text = text.replace(/\\lambda/g, 'λ');
    text = text.replace(/\\omega/g, 'ω');
    text = text.replace(/\\theta/g, 'θ');
    text = text.replace(/\\tau/g, 'τ');
    text = text.replace(/\\pi/g, 'π');
    text = text.replace(/\\approx/g, '≈');
    text = text.replace(/\\det/g, 'det');
    text = text.replace(/\\alpha/g, 'α');
    text = text.replace(/\\beta/g, 'β');
    text = text.replace(/\\delta/g, 'δ');
    text = text.replace(/\\Delta/g, 'Δ');
    text = text.replace(/\\partial/g, '∂');
    text = text.replace(/\\infty/g, '∞');
    text = text.replace(/\\rightarrow/g, '→');
    text = text.replace(/\\quad/g, '  ');
    text = text.replace(/\\text\{([^}]+)\}/g, '$1');
    text = text.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)');
    text = text.replace(/\\pm/g, '±');
    text = text.replace(/\\,dx/g, ' dx');
    text = text.replace(/\\,/g, ' ');
    text = text.replace(/\\cdot/g, ' · ');
    text = text.replace(/\\times/g, ' × ');
    text = text.replace(/\\le/g, '≤');
    text = text.replace(/\\ge/g, '≥');
    text = text.replace(/\\neq/g, '≠');
    text = text.replace(/\\hat\{([^}]+)\}/g, 'ŷ');
    text = text.replace(/_\{([^}]+)\}/g, '_{$1}');

    // Clean up matrix delimiters
    text = text.replace(/\\begin\{pmatrix\}/g, '[ ');
    text = text.replace(/\\end\{pmatrix\}/g, ' ]');
    text = text.replace(/\\begin\{matrix\}/g, '[ ');
    text = text.replace(/\\end\{matrix\}/g, ' ]');
    text = text.replace(/\\\\/g, ' | '); // Matrix row divider
    text = text.replace(/&/g, '  '); // Matrix column divider

    return text;
  };

  const processed = cleanFormula(latex);

  if (block) {
    return (
      <div className="my-3 p-3.5 bg-slate-900 border-l-4 border-blue-500 rounded-r-xl shadow-inner font-mono text-sm text-slate-100 flex items-center justify-between overflow-x-auto" id="math-display-block">
        <div className="flex-grow text-center tracking-wide pr-3">
          {processed}
        </div>
        <div className="text-slate-500 text-[10px] uppercase select-none tracking-wider font-sans border border-slate-700 px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
          <Equal size={8} /> Math Block
        </div>
      </div>
    );
  }

  return (
    <code className="px-1.5 py-0.5 mx-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-xs font-semibold text-blue-700 break-all" id="math-display-inline">
      {processed}
    </code>
  );
}
