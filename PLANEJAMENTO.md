# Jogo idle de mineração — planejamento

Nome: a definir depois (decisão do Lucas, 2026-12-30).

## Conceito (definido pelo Lucas)
- Idle/gerenciamento tipo RollerCoin, jogo de verdade, sem RMT.
- Estação onde monta PCs peça por peça para minerar moeda fictícia; vários PCs.
- Pets com buff, itens de coleção, zoológico em tela separada que gera dinheiro com visitantes.
- Regra central: toda melhoria é visual. Gabinete novo muda a skin; quarto melhora por níveis (tapete, quadro, decoração); tudo comprável e upável, alguns itens com várias opções.
- Sala viva: cachorro e outros animais andam pela sala.
- O PC é mais importante que o monitor (monitor é apoio visual).
- Sala maior que a referência, ou compra de mais espaços; câmera move com WASD ou mouse (arrastar/scroll).
- Mesas em fileiras lado a lado, sem cadeiras; mesa começa cabendo 1 PC, upgrade para 2, etc.
- Estética: pixel art detalhado, vista de cima inclinada (ângulo RollerCoin), UI azul-marinho escura. Nada de cartoon/mobile/isométrico apertado.
- Referência visual aprovada: fileiras de mesas (imagem de 2026-12-30 neste chat). É só referência: cada asset, UI/UX e HUD precisa de aprovação do Lucas antes de entrar.

## Stack proposta
- TypeScript + Vite (build/dev server, HMR).
- Phaser 3 para a cena do jogo (sprites, animações, câmera com WASD/arrastar, tilemap/grade da sala).
- UI/HUD em HTML/CSS sobre o canvas (painéis, loja, quests) — mais fácil de iterar e aprovar visualmente.
- Estado do jogo em módulo próprio (economia, tick idle, save em localStorage; offline earnings calculados no load).
- Assets: sprites pixel art gerados por imagem e aprovados um a um pelo Lucas; atlas via TexturePacker ou grade simples no início.
- Testes: Vitest para a lógica de economia (custos, produção, offline).
- Git/GitHub: repositório do Lucas quando ele aprovar (subir só com OK dele).

## Fases
1. Fundação: projeto Vite+TS+Phaser, câmera WASD/mouse, sala vazia grande em grade, HUD base (moedas, hash, bateria).
2. Core loop: 1 mesa, 1 PC montável peça por peça (gabinete, GPU, CPU, RAM, fonte, refrigeração), moeda subindo, loja de peças com skins de gabinete.
3. Expansão: comprar mesas/fileiras, upgrade de mesa (1→2 PCs), mais PCs, energia/bateria, quests diárias.
4. Sala viva: pets andando (corgi primeiro), buffs, decoração comprável/upável (tapete, quadro, sofá, neon...).
5. Zoológico: tela separada, animais colecionáveis, visitantes gerando dinheiro, habitats upáveis.
6. Polimento: save/load robusto, offline earnings, balanceamento, sons.

## Processo de aprovação
- Antes de cada asset/UI/HUD entrar no jogo, Lucas aprova a imagem/mockup.
- Referências geradas até aqui ficam como direção, não como asset final.

## Padrão de assets (decidido 2026-12-30)
- PCs e monitores já nascem como spritesheet animada, mesmo os simples (ex.: gabinete retrô só com luz verde piscando) — vira o padrão para os próximos, que terão mais detalhes (ventoinhas, RGB, vapor).
- Animais ficam para depois, com padrão próprio e animação completa: todas as direções (cima, baixo, lados) — não usar o corgi lateral de teste como padrão.
