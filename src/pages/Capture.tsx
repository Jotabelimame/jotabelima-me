import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { MediaKind } from '../types'
import { getCurrentPosition, reverseGeocode } from '../lib/geo'
import {
  addCaptureToOperation,
  ensureActiveOperation,
} from '../lib/operations'

export function Capture() {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const [mode, setMode] = useState<MediaKind>('foto')
  const [ready, setReady] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [gpsLabel, setGpsLabel] = useState('Obtendo GPS…')
  const [coords, setCoords] = useState<{ lat: number; lng: number; accuracy?: number }>()
  const [streetLabel, setStreetLabel] = useState('')
  const [neighborhood, setNeighborhood] = useState('')
  const [busy, setBusy] = useState(false)
  const [recording, setRecording] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [opNumber, setOpNumber] = useState<string>()

  useEffect(() => {
    let alive = true
    async function boot() {
      try {
        const op = await ensureActiveOperation()
        if (alive) setOpNumber(op.number)
      } catch {
        if (alive) setCameraError('Não foi possível abrir a operação ativa.')
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: true,
        })
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        if (alive) setReady(true)
      } catch {
        if (alive) {
          setCameraError(
            'Câmera indisponível neste dispositivo/navegador. Você ainda pode simular a captura com uma imagem de arquivo.',
          )
        }
      }

      try {
        const pos = await getCurrentPosition()
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        if (!alive) return
        setCoords({ lat, lng, accuracy: pos.coords.accuracy })
        const geo = await reverseGeocode(lat, lng)
        if (!alive) return
        setStreetLabel(geo.streetLabel)
        setNeighborhood(geo.neighborhood)
        setGpsLabel(`${geo.fullAddress}\n${lat.toFixed(5)}, ${lng.toFixed(5)}`)
      } catch {
        if (alive) setGpsLabel('GPS indisponível — preencha a rua manualmente abaixo.')
      }
    }
    void boot()
    return () => {
      alive = false
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  async function refreshGps() {
    try {
      const pos = await getCurrentPosition()
      const lat = pos.coords.latitude
      const lng = pos.coords.longitude
      setCoords({ lat, lng, accuracy: pos.coords.accuracy })
      const geo = await reverseGeocode(lat, lng)
      setStreetLabel(geo.streetLabel)
      setNeighborhood(geo.neighborhood)
      setGpsLabel(`${geo.fullAddress}\n${lat.toFixed(5)}, ${lng.toFixed(5)}`)
    } catch {
      setMessage('Não foi possível atualizar o GPS.')
    }
  }

  async function persistCapture(kind: MediaKind, dataUrl: string, thumbnailUrl: string) {
    if (!coords) {
      setMessage('Aguarde o GPS ou atualize a localização.')
      return
    }
    if (!streetLabel.trim()) {
      setMessage('Informe a rua da captura.')
      return
    }
    setBusy(true)
    setMessage(null)
    try {
      const op = await ensureActiveOperation()
      await addCaptureToOperation({
        operationId: op.id,
        kind,
        dataUrl,
        thumbnailUrl,
        location: coords,
        streetLabel: streetLabel.trim(),
        neighborhood: neighborhood.trim() || 'Taquaritinga',
      })
      setMessage(
        `Salvo em ${streetLabel}. Se a rua já existia na operação, a mídia foi agrupada (verificar_local_existente).`,
      )
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Falha ao salvar captura.')
    } finally {
      setBusy(false)
    }
  }

  async function takePhoto() {
    const video = videoRef.current
    if (!video || !ready) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 1280
    canvas.height = video.videoHeight || 720
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86)
    await persistCapture('foto', dataUrl, dataUrl)
  }

  function startVideo() {
    const stream = streamRef.current
    if (!stream) return
    chunksRef.current = []
    const recorder = new MediaRecorder(stream)
    recorderRef.current = recorder
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      const reader = new FileReader()
      reader.onload = () => {
        const dataUrl = String(reader.result)
        const video = videoRef.current
        let thumb = dataUrl
        if (video) {
          const canvas = document.createElement('canvas')
          canvas.width = video.videoWidth || 640
          canvas.height = video.videoHeight || 360
          canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height)
          thumb = canvas.toDataURL('image/jpeg', 0.7)
        }
        void persistCapture('video', dataUrl, thumb)
      }
      reader.readAsDataURL(blob)
    }
    recorder.start()
    setRecording(true)
  }

  function stopVideo() {
    recorderRef.current?.stop()
    setRecording(false)
  }

  async function onShutter() {
    if (busy) return
    if (mode === 'foto') {
      await takePhoto()
      return
    }
    if (recording) stopVideo()
    else startVideo()
  }

  async function onFileFallback(file?: File | null) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result)
      void persistCapture(
        file.type.startsWith('video/') ? 'video' : 'foto',
        dataUrl,
        dataUrl,
      )
    }
    reader.readAsDataURL(file)
  }

  return (
    <main className="page capture-screen">
      <div>
        <h1 className="page-title">Captura inteligente</h1>
        <p className="page-lead">
          {opNumber
            ? `Operação ${opNumber} · GPS + geocodificação automática`
            : 'Abrindo operação ativa…'}
        </p>
      </div>

      <div className="camera-stage">
        {cameraError && !ready ? (
          <div className="camera-fallback">
            <div>
              <strong>Câmera não liberada</strong>
              <p style={{ margin: '0.5rem 0 0' }}>{cameraError}</p>
            </div>
          </div>
        ) : (
          <video ref={videoRef} playsInline muted autoPlay />
        )}
        <div className="camera-overlay">
          <div className="gps-chip">{gpsLabel}</div>
          <div className="mode-toggle">
            <button
              type="button"
              className={mode === 'foto' ? 'active' : undefined}
              onClick={() => setMode('foto')}
              disabled={recording}
            >
              FOTO
            </button>
            <button
              type="button"
              className={mode === 'video' ? 'active' : undefined}
              onClick={() => setMode('video')}
              disabled={recording}
            >
              VÍDEO
            </button>
          </div>
        </div>
      </div>

      <div className="capture-actions">
        <button
          type="button"
          className={`shutter ${recording ? 'recording' : ''}`}
          aria-label={mode === 'foto' ? 'Tirar foto' : recording ? 'Parar vídeo' : 'Gravar vídeo'}
          onClick={() => void onShutter()}
          disabled={busy || (!ready && mode === 'video')}
        />
        <div className="row-actions">
          <button type="button" className="btn btn-ghost dark" onClick={() => void refreshGps()}>
            Atualizar GPS
          </button>
          <button
            type="button"
            className="btn btn-ghost dark"
            onClick={() => navigate('/album')}
          >
            Ir ao álbum
          </button>
        </div>
        {!ready && (
          <label className="btn btn-primary btn-block" style={{ textAlign: 'center' }}>
            Escolher foto/vídeo do aparelho
            <input
              type="file"
              accept="image/*,video/*"
              capture="environment"
              hidden
              onChange={(e) => void onFileFallback(e.target.files?.[0])}
            />
          </label>
        )}
      </div>

      <div className="panel">
        <h3>Local detectado</h3>
        <div className="field">
          <label htmlFor="street">Rua</label>
          <input
            id="street"
            value={streetLabel}
            onChange={(e) => setStreetLabel(e.target.value)}
            placeholder="Ex.: Rua Alécio Boreli"
          />
        </div>
        <div className="field">
          <label htmlFor="bairro">Bairro</label>
          <input
            id="bairro"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            placeholder="Ex.: Jd Sesquicentenário"
          />
        </div>
      </div>

      {message && <div className={message.startsWith('Salvo') ? 'success' : 'alert'}>{message}</div>}
    </main>
  )
}
