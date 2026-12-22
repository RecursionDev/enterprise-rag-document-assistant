/**
 * Safely renders structured AI responses (paragraphs, bullet lists, blockquotes,
 * bold/italic text, inline code, and clickable citation chips like [1]) using
 * pure React JSX — zero dangerouslySetInnerHTML.
 */

function renderInline(text, sources, onCitationClick, keyPrefix) {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[\s*(?:(?:passage|source)\s+)?\d+\s*\])/gi
  const parts = String(text || '').split(tokenRegex)

  return parts.map((part, idx) => {
    const key = `${keyPrefix}_${idx}`
    if (!part) return null

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key}>
          {renderInline(part.slice(2, -2), sources, onCitationClick, `${key}_b`)}
        </strong>
      )
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={key} className="msg-inline-code">
          {part.slice(1, -1)}
        </code>
      )
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key}>
          {renderInline(part.slice(1, -1), sources, onCitationClick, `${key}_i`)}
        </em>
      )
    }

    const citeMatch = /^\[\s*(?:(?:passage|source)\s+)?(\d+)\s*\]$/i.exec(part)
    if (citeMatch) {
      const rank = Number(citeMatch[1])
      const matchedSource = (sources || []).find((s) => Number(s.rank) === rank)
      if (matchedSource && typeof onCitationClick === 'function') {
        return (
          <button
            key={key}
            type="button"
            className="citation-chip"
            title={`Jump to source [${rank}]: ${matchedSource.fileName}`}
            onClick={() => onCitationClick(matchedSource)}
          >
            {rank}
          </button>
        )
      }
      return (
        <span key={key} className="citation-chip">
          {rank}
        </span>
      )
    }

    return <span key={key}>{part}</span>
  })
}

export default function RichMessageContent({ content, sources = [], onCitationClick }) {
  const lines = String(content || '').split('\n')
  const blocks = []
  let listBuffer = []

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: 'list', items: [...listBuffer] })
      listBuffer = []
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      flushList()
      continue
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      listBuffer.push(line.slice(2))
      continue
    }

    flushList()

    if (line.startsWith('> ')) {
      blocks.push({ type: 'quote', text: line.slice(2) })
    } else {
      blocks.push({ type: 'paragraph', text: line })
    }
  }

  flushList()

  return (
    <div className="msg-content">
      {blocks.map((block, idx) => {
        if (block.type === 'list') {
          return (
            <ul key={`b_${idx}`}>
              {block.items.map((item, itemIdx) => (
                <li key={`li_${idx}_${itemIdx}`}>
                  {renderInline(item, sources, onCitationClick, `li_${idx}_${itemIdx}`)}
                </li>
              ))}
            </ul>
          )
        }

        if (block.type === 'quote') {
          return (
            <blockquote key={`b_${idx}`}>
              {renderInline(block.text, sources, onCitationClick, `q_${idx}`)}
            </blockquote>
          )
        }

        return (
          <p key={`b_${idx}`}>
            {renderInline(block.text, sources, onCitationClick, `p_${idx}`)}
          </p>
        )
      })}
    </div>
  )
}
