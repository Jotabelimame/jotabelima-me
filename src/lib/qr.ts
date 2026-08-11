import QRCode from 'qrcode'

export async function buildStreetQrPayload(input: {
  operationNumber: string
  streetLabel: string
  neighborhood: string
  lat: number
  lng: number
}): Promise<string> {
  const maps = `https://www.google.com/maps?q=${input.lat},${input.lng}`
  return [
    `Tapa Buraco Taquaritinga`,
    `Operação ${input.operationNumber}`,
    `${input.streetLabel} — ${input.neighborhood}`,
    maps,
  ].join('\n')
}

export async function qrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    margin: 1,
    width: 280,
    color: { dark: '#0B1F33', light: '#FFFFFF' },
  })
}
