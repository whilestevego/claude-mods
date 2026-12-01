import { test, expect } from 'claude-code/testing'

import { ask, clean, context } from './title'

test('clean', () => {
  expect(clean('Rate Limit Gauge Fix')).toBe('Rate Limit Gauge Fix')
  expect(clean('"Building Claude Mods Today." extra words')).toBe('Building Claude Mods Today')
  expect(clean('Evil\u001b]2;pwned\u0007 Title')).toBe('Evil ]2;pwned Title')
  expect(clean('x'.repeat(30) + ' ' + 'y'.repeat(30)).length).toBe(48)
  expect(clean('')).toBe('')
})

test('ask keeps it short', () => {
  const q = ask(Array(3).fill('x'.repeat(1000)), Array(7).fill('z'.repeat(1000)), 'y'.repeat(1000), 'Old Title Here Now')
  expect(q.length).toBeLessThan(4000)
  expect(q).toContain('exactly 4 words')
  expect(q).toContain('Current title: Old Title Here Now')
  expect(ask(['a'], [], 'b')).not.toContain('Current title')
  expect(ask(['a'], [], 'b', 'Old')).toContain('Keep the current title')
  expect(ask(['a'], [], 'b', 'Old', true)).toContain('different title')
})

test('context: the first 3 and last 7 requests and the latest reply, skipping markup', () => {
  const messages = [
    ...Array.from({ length: 12 }, (_, i) => ({ role: 'user', text: `ask ${i}` })),
    { role: 'user', text: '<command-name>/title</command-name>' },
    { role: 'assistant', text: 'first answer' },
    { role: 'user', text: '' },
    { role: 'assistant', text: 'last answer' },
    { role: 'assistant', text: '' },
  ]
  const c = context(messages)
  expect(c.opening).toEqual(['ask 0', 'ask 1', 'ask 2'])
  expect(c.recent).toEqual(Array.from({ length: 7 }, (_, i) => `ask ${i + 5}`))
  expect(c.answer).toBe('last answer')
  expect(context(messages.slice(0, 4)).recent).toEqual(['ask 3'])
  expect(context([])).toEqual({ opening: [], recent: [], answer: '' })
})
