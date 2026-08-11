import { useEffect, useState } from 'react'
import { qrDataUrl } from '../lib/qr'

export function QrBlock({
  payload,
  caption,
}: {
  payload: string
  caption?: string
}) {
  const [src, setSrc] = useState<string>()

  useEffect(() => {
    let alive = true
    void qrDataUrl(payload).then((url) => {
      if (alive) setSrc(url)
    })
    return () => {
      alive = false
    }
  }, [payload])

  return (
    <div className="qr-block">
      {src ? (
        <img src={src} alt="QR Code da rua" width={140} height={140} />
      ) : (
        <div className="qr-placeholder">Gerando QR…</div>
      )}
      {caption && <p>{caption}</p>}
    </div>
  )
}
