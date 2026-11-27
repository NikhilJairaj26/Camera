import type { ReactNode } from "react";

type Node = {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string }[];
  content?: Node[];
};

/** Minimal server renderer for Tiptap JSON (paragraphs, headings, lists, quotes, bold/italic). */
export function RichText({ doc }: { doc: unknown }) {
  return <>{render((doc as Node)?.content ?? [])}</>;
}

function render(nodes: Node[]): ReactNode[] {
  return nodes.map((n, i) => {
    const kids = render(n.content ?? []);
    switch (n.type) {
      case "paragraph":
        return <p key={i}>{kids}</p>;
      case "heading":
        return n.attrs?.level === 3 ? <h3 key={i}>{kids}</h3> : <h2 key={i}>{kids}</h2>;
      case "bulletList":
        return <ul key={i}>{kids}</ul>;
      case "orderedList":
        return <ol key={i}>{kids}</ol>;
      case "listItem":
        return <li key={i}>{kids}</li>;
      case "blockquote":
        return <blockquote key={i}>{kids}</blockquote>;
      case "text": {
        let t: ReactNode = n.text;
        for (const m of n.marks ?? [])
          t = m.type === "bold" ? <strong>{t}</strong> : m.type === "italic" ? <em>{t}</em> : t;
        return <span key={i}>{t}</span>;
      }
      default:
        return null;
    }
  });
}
