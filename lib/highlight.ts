export type TokenKind = 'plain' | 'keyword' | 'name' | 'string' | 'number'
export type Token = { kind: TokenKind; text: string }

/** Enough grammar for the two snippets ogimg writes: TypeScript and HTML. */
const patterns: [TokenKind, RegExp][] = [
  ['string', /'(?:\\.|[^'\\])*'|"[^"]*"/y],
  ['keyword', /<\/?[a-z]+|\/?>|\b(?:import|type|from|export|const)\b/y],
  ['name', /[\w:]+(?=:\s)|[\w:-]+(?==")|\bMetadata\b/y],
  ['number', /\b\d+\b/y],
]

/** Splits code into lines of colored pieces. */
export function highlight(code: string): Token[][] {
  return code.split('\n').map((line) => {
    const tokens: Token[] = []
    let at = 0
    while (at < line.length) {
      let found: Token | undefined
      for (const [kind, pattern] of patterns) {
        pattern.lastIndex = at
        const match = pattern.exec(line)
        if (!match) continue
        found = { kind, text: match[0] }
        break
      }
      // A word is taken whole, so "typed" never starts with the keyword "type".
      const next = found ?? {
        kind: 'plain' as const,
        text: /^\w+|^\W/.exec(line.slice(at))?.[0] ?? line[at],
      }
      const last = tokens.at(-1)
      if (next.kind === 'plain' && last?.kind === 'plain')
        last.text += next.text
      else tokens.push(next)
      at += next.text.length
    }
    return tokens
  })
}
