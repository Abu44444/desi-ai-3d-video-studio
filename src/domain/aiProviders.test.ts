import { describe, expect, it } from 'vitest'
import { isSecureProviderUrl } from './aiProviders'

describe('isSecureProviderUrl', () => {
  it('accepts valid HTTPS URLs', () => {
    expect(isSecureProviderUrl('https://example.com/docs')).toBe(true)
  })
  it('rejects HTTP and non-web protocols', () => {
    expect(isSecureProviderUrl('http://example.com')).toBe(false)
    expect(isSecureProviderUrl('javascript:alert(1)')).toBe(false)
    expect(isSecureProviderUrl('file:///etc/passwd')).toBe(false)
  })
  it('rejects credentials and malformed URLs', () => {
    expect(isSecureProviderUrl('https://user:pass@example.com')).toBe(false)
    expect(isSecureProviderUrl('not-a-url')).toBe(false)
    expect(isSecureProviderUrl('')).toBe(false)
  })
})
