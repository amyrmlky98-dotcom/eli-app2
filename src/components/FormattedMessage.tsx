import {Check, Copy} from 'lucide-react';
import {Fragment, useState, type ReactNode} from 'react';

interface FormattedMessageProps {
  text: string;
  isStreaming?: boolean;
  isUser?: boolean;
}

function convertLatexToReadable(rawExpr: string): string {
  let expr = rawExpr.trim();
  expr = expr.replace(/\\(left|right)\s*/g, '');
  expr = expr.replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, '$1');

  // Resolve fractions (handling nested braces cleanly in multiple passes)
  for (let i = 0; i < 4; i++) {
    const next = expr.replace(
      /\\(?:d|t)?frac\{([^{}]+)\}\{([^{}]+)\}/g,
      (_m, num: string, den: string) => {
        const cleanNum = num.trim();
        const cleanDen = den.trim();
        const wrapNum = /[+\-\s]/.test(cleanNum) ? `(${cleanNum})` : cleanNum;
        const wrapDen = /[+\-\s]/.test(cleanDen) ? `(${cleanDen})` : cleanDen;
        return `${wrapNum}/${wrapDen}`;
      },
    );
    if (next === expr) break;
    expr = next;
  }

  expr = expr
    .replace(/\\sqrt\[([^\]]+)\]\{([^{}]+)\}/g, '($2)^(1/$1)')
    .replace(/\\sqrt\{([^{}]+)\}/g, (_m, inner: string) =>
      inner.trim().length === 1 ? `√${inner.trim()}` : `√(${inner.trim()})`,
    )
    .replace(/\\times\b/g, ' × ')
    .replace(/\\div\b/g, ' ÷ ')
    .replace(/\\cdot\b/g, ' · ')
    .replace(/\\pm\b/g, ' ± ')
    .replace(/\\(neq|ne)\b/g, ' ≠ ')
    .replace(/\\(leq|le)\b/g, ' ≤ ')
    .replace(/\\(geq|ge)\b/g, ' ≥ ')
    .replace(/\\approx\b/g, ' ≈ ')
    .replace(/\\infty\b/g, '∞')
    .replace(/\\pi\b/g, 'π')
    .replace(/\\alpha\b/g, 'α')
    .replace(/\\beta\b/g, 'β')
    .replace(/\\theta\b/g, 'θ')
    .replace(/\\(rightarrow|to)\b/g, ' → ')
    .replace(/\\(leftarrow)\b/g, ' ← ')
    .replace(/\^\\circ|\\degree\b/g, '°')
    .replace(/\^\{?2\}?(?![0-9])/g, '²')
    .replace(/\^\{?3\}?(?![0-9])/g, '³')
    .replace(/\^\{([^{}]+)\}/g, '^($1)')
    .replace(/_\{([^{}]+)\}/g, '_$1')
    .replace(/\\[,;! ]/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return expr;
}

function renderInline(line: string, isUser: boolean): ReactNode[] {
  const tokens = line.split(
    /(`[^`]+`|\$\$[^$]+\$\$|\$[^\n$]*?[a-zA-Z\\^{}=+\-*/()][^\n$]*?\$|\\\[[\s\S]+?\\\]|\\\([^\n]+?\\\)|\*\*[^*]+\*\*)/g,
  );
  return tokens.map((token, idx) => {
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      return (
        <code
          key={idx}
          dir="ltr"
          className={`inline-block font-mono text-[0.85em] px-1.5 py-0.5 rounded-md mx-0.5 ${
            isUser
              ? 'bg-white/20 text-white'
              : 'bg-canvas text-espresso border border-border-warm'
          }`}
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (
      (token.startsWith('$$') && token.endsWith('$$') && token.length >= 4) ||
      (token.startsWith('\\[') && token.endsWith('\\]') && token.length >= 4) ||
      (token.startsWith('\\(') && token.endsWith('\\)') && token.length >= 4) ||
      (token.startsWith('$') && token.endsWith('$') && token.length >= 3)
    ) {
      const inner =
        token.startsWith('$$') || token.startsWith('\\[') || token.startsWith('\\(')
          ? token.slice(2, -2)
          : token.slice(1, -1);
      const readable = convertLatexToReadable(inner);
      return (
        <span
          key={idx}
          dir="ltr"
          className={`inline-block font-medium px-1.5 py-0.5 rounded-md mx-0.5 ${
            isUser ? 'bg-white/15 text-white' : 'bg-canvas/90 text-espresso border border-border-warm/80'
          }`}
        >
          {readable}
        </span>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong key={idx} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

function CodeBlock({code, language}: {code: string; language: string}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      dir="ltr"
      className="my-2.5 rounded-xl overflow-hidden border border-border-warm bg-[#231e1a] text-[#f5efe6]"
    >
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#2e2722] text-xs text-[#d6ccbe]">
        <span className="font-mono">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/10 transition-colors text-[#f5efe6]"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'کپی شد' : 'کپی'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function FormattedMessage({text, isStreaming = false, isUser = false}: FormattedMessageProps) {
  const parts = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-[15px] leading-[1.8] break-words">
      {parts.map((part, partIndex) => {
        if (part.startsWith('```') && part.endsWith('```') && part.length >= 6) {
          const inner = part.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const language = firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : '';
          const code = firstNewline !== -1 ? inner.slice(firstNewline + 1).trimEnd() : inner.trim();
          return <CodeBlock key={partIndex} code={code} language={language} />;
        }

        const lines = part.split('\n');
        const isLastPart = partIndex === parts.length - 1;

        return (
          <div key={partIndex} className="space-y-1.5">
            {lines.map((line, lineIndex) => {
              const trimmed = line.trim();
              const isLastLine = isLastPart && lineIndex === lines.length - 1;
              const cursor = isLastLine && isStreaming ? <span className="streaming-cursor" /> : null;

              if (!trimmed) {
                return isLastLine && isStreaming ? (
                  <p key={lineIndex}>
                    {cursor}
                  </p>
                ) : (
                  <div key={lineIndex} className="h-1" />
                );
              }

              if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
                return <hr key={lineIndex} className="my-2 border-border-warm/80" />;
              }

              if (/^#{1,6}$/.test(trimmed)) {
                return isLastLine && isStreaming ? (
                  <p key={lineIndex}>{cursor}</p>
                ) : null;
              }

              const headingMatch = trimmed.match(/^#{1,6}\s+(.*)$/);
              if (headingMatch) {
                return (
                  <div
                    key={lineIndex}
                    className={`font-bold pt-1.5 text-[15.5px] leading-snug ${
                      isUser ? 'text-white' : 'text-espresso'
                    }`}
                  >
                    {renderInline(headingMatch[1], isUser)}
                    {cursor}
                  </div>
                );
              }

              const bulletMatch = trimmed.match(/^[-•*]\s+(.*)$/);
              if (bulletMatch) {
                return (
                  <div key={lineIndex} className="flex items-start gap-2 ps-1">
                    <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-current opacity-55 shrink-0" />
                    <span className="flex-1">
                      {renderInline(bulletMatch[1], isUser)}
                      {cursor}
                    </span>
                  </div>
                );
              }

              const orderedMatch = trimmed.match(/^(\d+[.)]|[۰-۹]+[.)])\s+(.*)$/);
              if (orderedMatch) {
                return (
                  <div key={lineIndex} className="flex items-start gap-2 ps-1">
                    <span className="font-semibold opacity-75 tabular-nums shrink-0">
                      {orderedMatch[1]}
                    </span>
                    <span className="flex-1">
                      {renderInline(orderedMatch[2], isUser)}
                      {cursor}
                    </span>
                  </div>
                );
              }

              return (
                <p key={lineIndex}>
                  {renderInline(line, isUser)}
                  {cursor}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
