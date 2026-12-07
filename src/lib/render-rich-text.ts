import katex from 'katex';
import { marked } from 'marked';

marked.setOptions({
  breaks: true,
  gfm: true,
});

function renderLatexSegments(input: string): { textWithPlaceholders: string; mathBlocks: string[] } {
  const mathBlocks: string[] = [];

  // Preserve fenced code blocks and inline code spans before parsing $...$
  const codePlaceholders: string[] = [];
  let protectedText = input.replace(/```[\s\S]*?```|`[^`\n]+`/g, (match) => {
    const idx = codePlaceholders.length;
    codePlaceholders.push(match);
    return `@@CODE_BLOCK_${idx}@@`;
  });

  // Display math $$...$$
  protectedText = protectedText.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr: string) => {
    const idx = mathBlocks.length;
    try {
      const rendered = katex.renderToString(expr.trim(), {
        displayMode: true,
        throwOnError: false,
      });
      mathBlocks.push(`<div class="my-3 overflow-x-auto py-1">${rendered}</div>`);
    } catch {
      mathBlocks.push(`<pre>${expr}</pre>`);
    }
    return `@@MATH_BLOCK_${idx}@@`;
  });

  // Inline math $...$
  protectedText = protectedText.replace(/\$([^\n$]+?)\$/g, (_, expr: string) => {
    const idx = mathBlocks.length;
    try {
      const rendered = katex.renderToString(expr.trim(), {
        displayMode: false,
        throwOnError: false,
      });
      mathBlocks.push(rendered);
    } catch {
      mathBlocks.push(expr);
    }
    return `@@MATH_BLOCK_${idx}@@`;
  });

  // Restore code blocks so marked handles syntax highlighting/formatting
  protectedText = protectedText.replace(/@@CODE_BLOCK_(\d+)@@/g, (_, idxStr: string) => {
    return codePlaceholders[Number(idxStr)] ?? '';
  });

  return { textWithPlaceholders: protectedText, mathBlocks };
}

export function renderRichMarkdown(markdownText: string): string {
  if (!markdownText) return '';
  const { textWithPlaceholders, mathBlocks } = renderLatexSegments(markdownText);
  let html = marked.parse(textWithPlaceholders, { async: false }) as string;

  html = html.replace(/@@MATH_BLOCK_(\d+)@@/g, (_, idxStr: string) => {
    return mathBlocks[Number(idxStr)] ?? '';
  });

  return html;
}

export function renderInlineMath(text: string): string {
  if (!text) return '';
  return text
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, expr: string) => {
      try {
        return katex.renderToString(expr.trim(), { displayMode: true, throwOnError: false });
      } catch {
        return expr;
      }
    })
    .replace(/\$([^\n$]+?)\$/g, (_, expr: string) => {
      try {
        return katex.renderToString(expr.trim(), { displayMode: false, throwOnError: false });
      } catch {
        return expr;
      }
    });
}
