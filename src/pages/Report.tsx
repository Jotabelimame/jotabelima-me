import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Occurrence, OccurrenceSeverity } from '../types'
import { createId, createProtocol } from '../lib/protocol'
import { getCurrentPosition, reverseGeocode, TAQUARITINGA_CENTER } from '../lib/geo'
import { saveOccurrence } from '../lib/storage'

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Não foi possível ler a foto.'))
    reader.readAsDataURL(file)
  })
}

export function Report() {
  const navigate = useNavigate()
  const [description, setDescription] = useState('')
  const [address, setAddress] = useState('')
  const [neighborhood, setNeighborhood] = useState('')
  const [severity, setSeverity] = useState<OccurrenceSeverity>('media')
  const [reporterName, setReporterName] = useState('')
  const [reporterContact, setReporterContact] = useState('')
  const [photoDataUrl, setPhotoDataUrl] = useState<string>()
  const [lat, setLat] = useState<number>(TAQUARITINGA_CENTER.lat)
  const [lng, setLng] = useState<number>(TAQUARITINGA_CENTER.lng)
  const [accuracy, setAccuracy] = useState<number>()
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function locateMe() {
    setLocating(true)
    setError(null)
    try {
      const pos = await getCurrentPosition()
      const nextLat = pos.coords.latitude
      const nextLng = pos.coords.longitude
      setLat(nextLat)
      setLng(nextLng)
      setAccuracy(pos.coords.accuracy)
      const geo = await reverseGeocode(nextLat, nextLng)
      if (geo) {
        setAddress(geo.address)
        setNeighborhood(geo.neighborhood)
      }
    } catch {
      setError(
        'Não foi possível obter sua localização. Permita o GPS ou preencha o endereço manualmente.',
      )
    } finally {
      setLocating(false)
    }
  }

  async function onPhotoChange(file?: File | null) {
    if (!file) {
      setPhotoDataUrl(undefined)
      return
    }
    if (!file.type.startsWith('image/')) {
      setError('Envie apenas arquivos de imagem.')
      return
    }
    if (file.size > 6 * 1024 * 1024) {
      setError('A foto deve ter no máximo 6 MB.')
      return
    }
    const dataUrl = await readFileAsDataUrl(file)
    setPhotoDataUrl(dataUrl)
    setError(null)
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!description.trim() || !address.trim()) {
      setError('Descrição e endereço são obrigatórios.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const now = new Date().toISOString()
      const occurrence: Occurrence = {
        id: createId(),
        protocol: createProtocol(),
        description: description.trim(),
        address: address.trim(),
        neighborhood: neighborhood.trim() || 'Taquaritinga',
        severity,
        status: 'aberta',
        photoDataUrl,
        location: { lat, lng, accuracy },
        reporterName: reporterName.trim() || undefined,
        reporterContact: reporterContact.trim() || undefined,
        createdAt: now,
        updatedAt: now,
      }
      await saveOccurrence(occurrence)
      navigate(`/ocorrencia/${occurrence.id}`, {
        replace: true,
        state: { justCreated: true },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao salvar ocorrência.')
      setSubmitting(false)
    }
  }

  return (
    <main className="page">
      <h1 className="page-title">Registrar buraco</h1>
      <p className="page-lead">
        Capture a foto do local, confirme a localização e envie. Você receberá um
        protocolo para acompanhar.
      </p>

      <form className="form" onSubmit={(e) => void onSubmit(e)}>
        <div className="field">
          <label htmlFor="photo">Foto do buraco</label>
          <input
            id="photo"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => void onPhotoChange(e.target.files?.[0])}
          />
          {photoDataUrl && (
            <img className="photo-preview" src={photoDataUrl} alt="Prévia da ocorrência" />
          )}
          <span className="hint">Use a câmera traseira para melhor enquadramento.</span>
        </div>

        <div className="field">
          <label>Localização</label>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn-ghost dark"
              onClick={() => void locateMe()}
              disabled={locating}
            >
              {locating ? 'Obtendo GPS…' : 'Usar minha localização'}
            </button>
          </div>
          <span className="hint">
            Lat {lat.toFixed(5)}, Lng {lng.toFixed(5)}
            {accuracy ? ` · precisão ~${Math.round(accuracy)} m` : ''}
          </span>
        </div>

        <div className="field">
          <label htmlFor="address">Endereço / referência</label>
          <input
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Ex.: Rua XV de Novembro, 120 — próximo ao mercado"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="neighborhood">Bairro</label>
          <input
            id="neighborhood"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            placeholder="Ex.: Centro, Caic, Jardim América"
          />
        </div>

        <div className="field">
          <label htmlFor="severity">Severidade</label>
          <select
            id="severity"
            value={severity}
            onChange={(e) => setSeverity(e.target.value as OccurrenceSeverity)}
          >
            <option value="baixa">Baixa — pequeno afundamento</option>
            <option value="media">Média — atrapalha o tráfego</option>
            <option value="alta">Alta — risco imediato</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="description">Descrição</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Conte o tamanho, se há água acumulada, risco para bikes/motos…"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="name">Seu nome (opcional)</label>
          <input
            id="name"
            value={reporterName}
            onChange={(e) => setReporterName(e.target.value)}
            placeholder="Como prefere ser chamado"
          />
        </div>

        <div className="field">
          <label htmlFor="contact">Telefone ou e-mail (opcional)</label>
          <input
            id="contact"
            value={reporterContact}
            onChange={(e) => setReporterContact(e.target.value)}
            placeholder="Para retorno da equipe, se necessário"
          />
        </div>

        {error && <div className="alert">{error}</div>}

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? 'Salvando…' : 'Enviar ocorrência'}
        </button>
      </form>
    </main>
  )
}
