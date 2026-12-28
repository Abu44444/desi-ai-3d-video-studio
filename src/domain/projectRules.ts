export const PROJECT_RULES = {
  minimumDurationSeconds: 45,
  maximumDurationSeconds: 60,
  maximumParts: 6,
  maximumPartDurationSeconds: 10,
  aspectRatio: '9:16',
  targetWidth: 1080,
  targetHeight: 1920,
  characterId: 'CH-001',
  characterName: 'गट्टू चाचा',
} as const

export type ProductionPart = {
  id: string
  sequenceNumber: number
  durationSeconds: number
}

export function validateProductionParts(parts: ProductionPart[]) {
  const errors: string[] = []
  if (parts.length === 0) errors.push('कम से कम एक प्रोडक्शन पार्ट जोड़ें।')
  if (parts.length > PROJECT_RULES.maximumParts) errors.push('एक एपिसोड में अधिकतम 6 पार्ट हो सकते हैं।')
  const seen = new Set<number>()
  for (const part of parts) {
    if (!Number.isInteger(part.sequenceNumber) || part.sequenceNumber < 1) {
      errors.push('हर पार्ट का क्रमांक 1 या उससे बड़ा पूर्णांक होना चाहिए।')
    }
    if (seen.has(part.sequenceNumber)) errors.push('एक ही एपिसोड में पार्ट क्रमांक दोहराया नहीं जा सकता।')
    seen.add(part.sequenceNumber)
    if (!Number.isInteger(part.durationSeconds) || part.durationSeconds <= 0 || part.durationSeconds > PROJECT_RULES.maximumPartDurationSeconds) {
      errors.push('हर पार्ट की अवधि 0 से अधिक और अधिकतम 10 सेकंड होनी चाहिए।')
    }
  }
  const total = parts.reduce((sum, part) => sum + part.durationSeconds, 0)
  if (parts.length > 0 && (total < PROJECT_RULES.minimumDurationSeconds || total > PROJECT_RULES.maximumDurationSeconds)) {
    errors.push('फाइनल वीडियो की कुल नियोजित अवधि 45 से 60 सेकंड होनी चाहिए।')
  }
  return { valid: errors.length === 0, errors, totalDurationSeconds: total }
}