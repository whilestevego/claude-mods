// The model's reply as a safe tab title: no control characters (no escape-sequence injection), 4 words, 48 chars.
export function clean(reply: string): string {
  return reply
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
    .replace(/["'`*_#.]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4)
    .join(' ')
    .slice(0, 48)
}

/**
 * Your first 3 requests (what the session set out to do), your last 7, and Claude's latest reply, from the transcript;
 * markup-only messages (commands, notices) are skipped.
 */
export function context(messages: ReadonlyArray<{ role: string; text: string }>): {
  opening: string[]
  recent: string[]
  answer: string
} {
  const said = messages.filter(m => m.text.trim() && !m.text.trimStart().startsWith('<'))
  const prompts = said.filter(m => m.role === 'user').map(m => m.text)
  const opening = prompts.slice(0, 3)
  return {
    opening,
    recent: prompts.slice(Math.max(opening.length, prompts.length - 7)),
    answer: [...said].reverse().find(m => m.role === 'assistant')?.text ?? '',
  }
}

export function ask(
  opening: readonly string[],
  recent: readonly string[],
  answer: string,
  current = '',
  fresh = false,
): string {
  return [
    'A coding session. Its first requests, which set its goal:',
    ...opening.map(p => `- ${p.slice(0, 400)}`),
    ...(recent.length ? ['', 'Its latest requests, oldest first:', ...recent.map(p => `- ${p.slice(0, 200)}`)] : []),
    '',
    `Latest reply (start): ${answer.slice(0, 300)}`,
    '',
    ...(current
      ? [
          `Current title: ${current}`,
          fresh
            ? 'Write a different title from the current one.'
            : 'Keep the current title unless the overall goal of the session changed. Small follow-ups do not change it.',
        ]
      : []),
    'Name the overall goal of the session in exactly 4 words, Title Case. Reply with the 4 words only.',
  ].join('\n')
}
