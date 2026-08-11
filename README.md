# Tapa Buraco Taquaritinga — PWA Operacional

Aplicativo de campo (PWA) para a equipe de tapa-buraco de **Taquaritinga/SP**.  
Conceito visual pronto para apresentar ao **Secretário Tadeu Barelli** e base da interface real.

## Telas

1. **Início (Dashboard)** — botão *Iniciar Nova Operação*, operações recentes (ex.: `047/2026`) e resumo do dia (km², kg, ruas)
2. **Captura Inteligente** — câmera, GPS, geocodificação reversa, alternância FOTO/VÍDEO
3. **Álbum da Operação** — mídias por rua, *Adicionar mais fotos* com `verificar_local_existente`, QR por rua, massa do caminhão
4. **Relatório Final** — prévia A4, PDF, *Enviar para Secretaria*, *Compartilhar via WhatsApp*

## Como rodar

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Firebase Hosting

Projeto: `tapa-buraco-taquaritinga`  
Pasta publicada: `dist` (SPA com rewrite para `index.html`)

```bash
# login (uma vez)
npx firebase login

# build + deploy
npm run deploy
```

URLs esperadas após o deploy:
- https://tapa-buraco-taquaritinga.web.app
- https://tapa-buraco-taquaritinga.firebaseapp.com

## Observações

- Dados ficam no dispositivo (IndexedDB) neste protótipo.
- A lógica `verificar_local_existente` está espelhada em TypeScript (`src/lib/locationMatch.ts`) para conectar depois ao backend Python.
- Upload real à Secretaria e integração WhatsApp Business podem ser ligados na próxima etapa.
