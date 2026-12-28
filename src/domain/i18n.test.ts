import { describe, expect, it } from 'vitest'
import { translateUiText } from './i18n'

describe('studio UI language dictionary', () => {
  it('translates Hindi navigation and settings labels into English', () => {
    expect(translateUiText('होम', 'en')).toBe('Home')
    expect(translateUiText('ऑटोमेशन', 'en')).toBe('Automation')
    expect(translateUiText('सेटिंग और बैकअप', 'en')).toBe('Settings and backup')
  })

  it('translates English labels back into Hindi', () => {
    expect(translateUiText('Home', 'hi')).toBe('होम')
    expect(translateUiText('Automation', 'hi')).toBe('ऑटोमेशन')
    expect(translateUiText('Settings and backup', 'hi')).toBe('सेटिंग और बैकअप')
  })

  it('leaves user-entered or unknown content unchanged', () => {
    expect(translateUiText('Gattu Chacha Episode 7', 'en')).toBe('Gattu Chacha Episode 7')
  })
})
