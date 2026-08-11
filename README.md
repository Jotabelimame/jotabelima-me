# Tapa Buraco Taquaritinga

PWA para cidadãos de **Taquaritinga-SP** registrarem e acompanharem buracos nas vias públicas.

## O que o app faz

- Registrar ocorrência com foto, GPS, endereço e severidade
- Gerar protocolo `TAQ-AAAA-######`
- Consultar andamento por protocolo
- Ver mapa público das ocorrências ativas
- Instalar como app (PWA) com suporte offline básico
- Persistir dados no dispositivo (IndexedDB)

## Stack

- React + TypeScript + Vite
- React Router
- Leaflet / OpenStreetMap
- `vite-plugin-pwa` (service worker + manifest)
- IndexedDB via `idb`

## Desenvolvimento

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Observações

Este repositório entrega um **protótipo municipal instalável**. Os dados ficam no navegador do usuário. Em produção, o próximo passo é conectar a uma API/backend da prefeitura e um painel operacional para a equipe de serviços urbanos.
