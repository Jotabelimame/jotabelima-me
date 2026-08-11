import { jsPDF } from 'jspdf'
import type { Operation } from '../types'
import { qrDataUrl } from './qr'

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export async function buildOperationPdf(operation: Operation): Promise<jsPDF> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const margin = 16
  let y = 18

  doc.setFillColor(11, 31, 51)
  doc.rect(0, 0, 210, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('Tapa Buraco — Taquaritinga/SP', margin, 12)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('Relatório de Operação · Secretaria de Serviços Municipais', margin, 20)

  y = 40
  doc.setTextColor(11, 31, 51)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text(`Operação ${operation.number}`, margin, y)
  y += 8
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text(operation.title, margin, y)
  y += 7
  doc.setTextColor(90, 107, 120)
  doc.text(`Aberta em ${formatDate(operation.createdAt)}`, margin, y)
  y += 6
  doc.text(
    `Massa do caminhão: ${
      operation.truckMassKg != null
        ? `${operation.truckMassKg.toLocaleString('pt-BR')} kg`
        : 'não informada'
    }`,
    margin,
    y,
  )
  y += 10

  const areaM2 = operation.streets.reduce((s, st) => s + st.estimatedAreaM2, 0)
  doc.setTextColor(11, 31, 51)
  doc.setFont('helvetica', 'bold')
  doc.text('Resumo', margin, y)
  y += 6
  doc.setFont('helvetica', 'normal')
  doc.text(`Ruas atendidas: ${operation.streets.length}`, margin, y)
  y += 5
  doc.text(`Mídias capturadas: ${operation.media.length}`, margin, y)
  y += 5
  doc.text(
    `Área estimada: ${(areaM2 / 10_000).toFixed(4)} ha (${areaM2} m²)`,
    margin,
    y,
  )
  y += 10

  doc.setFont('helvetica', 'bold')
  doc.text('Ruas da operação', margin, y)
  y += 7

  for (const street of operation.streets) {
    if (y > 250) {
      doc.addPage()
      y = 20
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(11, 31, 51)
    doc.text(`${street.label} — ${street.neighborhood}`, margin, y)
    y += 5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(90, 107, 120)
    doc.text(
      `${street.mediaIds.length} mídia(s) · ~${street.estimatedAreaM2} m² · GPS ${street.location.lat.toFixed(5)}, ${street.location.lng.toFixed(5)}`,
      margin,
      y,
    )
    y += 4

    try {
      const qr = await qrDataUrl(street.qrPayload)
      doc.addImage(qr, 'PNG', 160, y - 2, 28, 28)
    } catch {
      // QR opcional no PDF
    }
    y += 30
  }

  y = Math.max(y, 270)
  doc.setFontSize(9)
  doc.setTextColor(120, 120, 120)
  doc.text(
    'Documento gerado pelo PWA Tapa Buraco Taquaritinga · Apresentação Sec. Tadeu Barelli',
    margin,
    285,
  )

  return doc
}

export async function downloadOperationPdf(operation: Operation): Promise<void> {
  const doc = await buildOperationPdf(operation)
  doc.save(`operacao-${operation.number.replace('/', '-')}.pdf`)
}

export function whatsappShareUrl(operation: Operation): string {
  const areaM2 = operation.streets.reduce((s, st) => s + st.estimatedAreaM2, 0)
  const lines = [
    `*Tapa Buraco Taquaritinga*`,
    `Operação *${operation.number}*`,
    operation.title,
    ``,
    `Ruas: ${operation.streets.length}`,
    `Mídias: ${operation.media.length}`,
    `Massa: ${operation.truckMassKg?.toLocaleString('pt-BR') ?? '—'} kg`,
    `Área estimada: ${areaM2} m²`,
    ``,
    ...operation.streets.map(
      (s) => `• ${s.label} (${s.neighborhood}) — QR/local no relatório`,
    ),
    ``,
    `Secretaria de Serviços Municipais`,
  ]
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`
}
