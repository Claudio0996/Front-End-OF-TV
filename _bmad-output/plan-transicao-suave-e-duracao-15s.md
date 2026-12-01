---
title: 'Transição suave entre slides e duração fixa de 15s'
type: feature
ticket: ''
created: '2026-12-01'
status: built
baseline_revision: '0baec24d7a2a6adb18d3e9a3d8293969a44ab825'
route: oneshot
route_source: pinned
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A troca de slides no player é seca (corte), e vídeos avançam ao terminar, então cada conteúdo tem duração diferente. O usuário quer "uma transição mais suave nos slides" e que "todos os conteúdos devem ter 15 segundos, no caso do vídeo, quando ele parar de tocar ele não volta, apenas fica o fim do vídeo ali até dar os 15 segundos".

**Approach:** No `Slider`, um único timer de 15s avança todo slide (imagem ou vídeo); o vídeo toca uma vez sem loop e congela no último quadro. A troca vira um crossfade: o slide novo aparece com fade sobre o anterior, que é removido ao fim da animação.

</frozen-after-approval>

## Implementation Notes

Oneshot: mudança pequena e localizada em `src/features/slider/Slider.jsx` e `Slider.module.css`, sem impacto em API ou admin.

- Timer único de 15s para todo slide; removido `onEnded` do vídeo (sem `loop`, congela no último quadro).
- Crossfade de 1.2s: slide anterior fica montado por baixo (`previous`) até o `animationend` do novo.
- Lint e build passaram.

## Plan Change Log

## Review Triage Log

Pass 1 (quick): 2 medium, 0 high, 3 low, 0 false.
- medium, patch — erro de vídeo durante o fade derrubava a camada visível e mostrava fundo escuro: `goToNext` agora mantém `previous` se já houver um.
- medium, patch (mesma causa) — `goToNext` durante fade sobrescrevia `previous`: resolvido pelo mesmo patch.
- low, rejeitado — lista mudar durante o fade de 1.2s troca a camada de baixo: janela de 1.2s contra refetch de 30s, correção exigiria guardar o objeto do slide no estado.
- low, rejeitado — limpeza só via `animationend`: sem efeito visível, a próxima troca substitui a camada.
- low, patch — alt duplicado no crossfade: camada de saída usa `alt=""`.

## Verification

**Commands:**
- `npm run lint` -- expected: sem erros novos nos arquivos do slider
- `npm run build` -- expected: build conclui

**Manual checks (if no CLI):**
- No player, cada slide fica 15s; vídeo curto para no último quadro até os 15s; a troca é um fade, sem tela preta.
