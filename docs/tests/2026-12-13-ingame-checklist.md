> **Summary.** One in-game test session for kitsuneislife on a new world, covering everything merged on 2026-12-13 (hub, quest book, HUD and minimap, void and graves, flora, islets and stepping stones, lighthouses, Moog's Paths), the two side branches if they are merged (P14 creatures and bosses, client polish mods), and a guided test of the Dungeons and their keys. Steps are in Portuguese; each says how to set it up fast and what "good" looks like. Record what fails in `docs/log/` and under the matching decision.

# In-game checklist (2026-12-13)

## Before you start
- O Prism sincroniza o pack ao abrir. Crie um **mundo novo** com cheats ligados: o hub, as ilhas, os faróis e as pedras-ponte só aparecem em mundo novo.
- Atalhos úteis: `F3+H` (ids nos tooltips), `F1` (esconde a HUD para print), `F2` (print), `F5` (terceira pessoa).
- Modos: `/gamemode creative`, `/gamemode survival`, `/gamemode spectator` (voar através de tudo).
- Se algo falhar, anote o passo, um print e a hora; o log fica em `logs/latest.log` da instância.

## 1. First join, hub and the waystone trip (D-320 to D-323)
1. Entre no mundo **em sobrevivência** e espere alguns segundos sem mexer.
   - Bom: você nasce no caminho sul de uma ilhota redonda de grama, olhando para a pedra-guia no centro da praça. Portão norte com lanternas e a placa "Boas-vindas a / The Commons / Toque na / pedra-guia!", bancos e uma azaleia a leste, a placa de madeira escura a oeste.
   - Bom: a Estrelinha cumprimenta e depois diz "Toca na pedra-guia pra poder voltar aqui!".
2. Tente quebrar um bloco do hub e colocar um bloco nele.
   - Bom: nada quebra e nada é colocado.
3. Clique com o botão direito na pedra-guia.
   - Bom: "Ela lembra de você. Bora pra sua ilha!" e, uns 4 s depois, você vai para a sua ilha. "The Commons" já está na sua lista de pedras-guia.
4. (Opcional, em outro mundo novo) Não toque na pedra-guia por 2 minutos.
   - Bom: a Estrelinha leva você mesmo assim, e "The Commons" está na lista.
5. Volte ao hub (pedra-guia "The Commons", ou `/tp @s 5 68 9`) e olhe a placa oeste.
   - Bom: o quadro "Ancient Forge" fica rente à placa, pequeno, legível de perto (some a uns 20 blocos). Nada flutua no céu perto do spawn.

## 2. Quest book in slot 1 and the Littlestar line (D-350, D-351, D-312, D-313)
1. Ao chegar na ilha, olhe a barra de atalhos.
   - Bom: o livro de quests está no **slot 1**; o que o kit inicial tinha ali foi para outro slot. A Estrelinha diz "Abre seu livro de quests! Tá na sua barra."
   - Bom: **não** há "Materials and You" (Tinkers) nem "Chronicle of Shadows" (Apotheosis) no inventário.
2. Abra o livro.
   - Bom: capítulos nesta ordem: Boas-vindas, Álbum da Estrelinha, Atos I a VI, Terras Selvagens, Estações e Cozinha, Bestiário, Mercado, Oficina, Co-op, Masmorras; por último Final e Ascensão, trancados.
   - Bom: títulos com "&" aparecem certos. No Álbum, "Um Desejo Pego" e "O Nome Dela" não mostram uma estrela dentro da estrela.
3. Faça a quest "Sua Própria Ilha" (Boas-vindas).
   - Bom: nenhuma segunda viagem e nenhuma fala extra.
4. Procure "fallen star" no JEI e pegue uma na mão.
   - Bom: a textura não tem linha vazia entre a ponta e os braços.

## 3. HUD: minimap, coin and stars, with and without effects (D-370)
1. Olhe o canto superior direito sem efeitos.
   - Bom: minimapa redondo pequeno, moldura preta fina, norte fixo, sem letras de bússola, **sem coordenadas** e sem pontos de mobs. Logo abaixo, a moeda com o número de esmeraldas e, embaixo, a estrela com o número de estrelas, alinhadas à direita com a moldura.
2. `/give @s minecraft:emerald 12`, depois jogue algumas fora.
   - Bom: o número da moeda acompanha.
3. `/effect give @s minecraft:speed 60` (efeito bom).
   - Bom: o ícone fica no topo; o minimapa desce uma fileira e a moeda e a estrela descem junto, sem sobrepor.
4. `/effect give @s minecraft:weakness 60` (efeito ruim, segunda fileira).
   - Bom: o minimapa desce mais uma fileira, moeda e estrela junto.
5. `/effect clear @s`: tudo volta ao lugar.
6. Teclas: `M` abre o mapa-múndi, `U` a lista de pontos. `B` abre a mochila, `Z` troca a barra (Quark), `Y` não abre nada do Xaero.
7. `/time set 13000` e `/weather rain`.
   - Bom: a janela do céu (canto superior esquerdo) e o balão da Estrelinha não encostam no minimapa.

## 4. Void fall and graves (D-330 to D-332)
1. `/gamemode survival`, com itens no inventário, ande para fora da beirada da sua ilha.
   - Bom: você some no vazio, volta caindo do céu (com cegueira) **sobre o último chão em que pisou**, perde 2 corações e não morre. Ao pousar, a Estrelinha diz "Cerca na beirada? Só uma ideia..." (só na primeira queda).
2. Caia de novo em menos de 30 s.
   - Bom: desta vez você volta sobre o seu ponto de renascer (cama ou ilha).
3. Com itens no inventário, `/kill @s`.
   - Bom: um túmulo no chão sólido mais próximo; ao renascer, a dica do túmulo. Abra o túmulo: itens e XP voltam inteiros.
4. `/execute in minecraft:the_nether run tp @s 0 80 0`, depois `/kill @s`.
   - Bom: túmulo no chão mais próximo do Nether.
5. No JEI: "strange scroll", "strange tablet", "fishing rod of misadventure".
   - Bom: nenhum tem receita.

## 5. Flora, leaves and animation packs (D-305, D-309 to D-311)
1. Opções > Pacotes de recursos, de baixo para cima: Simple Grass Flowers, Better Leaves, Fresh Animations, FA Extensions, FA Player.
   - Numa instância antiga do Prism ative-os à mão; numa nova devem vir ativos.
2. `/gamemode spectator`, `/tp @s 1400 140 0` (Terras Selvagens), espere carregar.
   - Bom: folhas cheias (Better Leaves) com a cor da estação, folhas caindo, pólen perto das flores, tufos e flores do Serene Shrubbery em campos e florestas.
3. Olhe uma vaca, um zumbi e o seu personagem com `F5`.
   - Bom: animações do Fresh Animations nos mobs e no jogador; segurar um cajado do Iron's Spells não quebra a pose.

## 6. Islets, stepping stones and rivers from the air (D-314, D-360, D-361)
1. Em espectador, `/tp @s 390 120 390` e olhe em volta.
   - Bom: uma pedra-ponte (ilhota de uns 15 blocos, topo em y 71 a 79) perto deste ponto; nenhuma dentro de uma casa de jogador.
2. `/tp @s 902 140 390`, depois `/tp @s 1158 160 134`.
   - Bom: as pedras crescem perto das Terras Selvagens (até uns 45 blocos, topo em y 120 a 130).
   - Bom: nenhuma pedra-ponte nem ilhota tem uma fenda fina horizontal de 1 bloco a cada 16 blocos de altura (corrigido em 2026-12-14; se aparecer, anote as coordenadas).
3. `/tp @s 1600 200 0` e olhe para baixo e em volta.
   - Bom: ilhas grandes e médias, ilhotas de 20 a 80 blocos entre elas, quase nenhum cisco de 1 a 5 blocos.
   - Bom: rios e lagos são poças niveladas; **nenhuma coluna de água caindo no vazio** e nenhuma areia caindo da borda enquanto os chunks carregam.
4. `/time add 120000` algumas vezes até o inverno (veja a HUD), olhe um rio; depois até a primavera.
   - Bom: a água congela e descongela sem vazar.

## 7. Lighthouses at night and the one-way trip (D-390 to D-393)
Faróis: Norte 128 -336, Leste 336 128, Sul -128 336, Oeste -336 -128.
1. `/time set 13000`, `/gamemode creative`, `/tp @s 128 90 -300`.
   - Bom: ilhota com torre listrada de vermelho, sala da lâmpada acesa e dois raios de partículas girando devagar (uma volta a cada 8 s, mais ou menos). O cais aponta para o hub.
2. `/time set 1000`.
   - Bom: as lâmpadas apagam.
3. `/gamemode survival`: tente quebrar um bloco do farol e colocar um bloco a menos de 4 blocos dele.
   - Bom: não deixa, e aparece "O farol se cuida sozinho. Construa em volta, não nele."
4. Sem o estágio, clique direito na pedra-guia do farol (128 65 -332).
   - Bom: aparece "O farol dorme..." e o menu normal da pedra abre. A pedra se chama "North Light" e é global.
5. `/kubejs stages add @s lighthouse_keeper` (ou complete a quest "The Lighthouse Keeper", que abre com o Ato II).
   - Bom: a Estrelinha diz "O farol acordou! A pedra dele vai longe."
6. Clique direito na pedra-guia **sem agachar**.
   - Bom: partículas, som de farol, e você aparece em chão seguro além de 1000 blocos, **olhando para longe do hub**, com queda lenta por 5 s e "O Farol do Norte levou você às Terras Selvagens...". Nunca no vazio, nunca na água.
   - Se aparecer "O farol ainda procura chão seguro", espere um minuto e tente de novo.
   - Este passo é o mais importante: o teleporte nunca rodou num servidor antes da correção desta revisão.
7. Volte (qualquer pedra-guia, "The Commons"). No farol, **agachado**, clique na pedra: abre o menu normal.
8. Repita nos outros três (pedras em 332 65 128, -128 65 332, -332 65 -128).
   - Bom: a quest "All Four Lights" completa; figurinha do farol no Álbum.
9. Numa noite de Chuva de Estrelas (veja a HUD do céu), use um farol.
   - Bom: "Estão caindo estrelas aqui esta noite!" e duas estrelas caem perto de onde você pousou, uma vez por noite.
10. Pise no chão a mais de 2500 blocos do centro: quest "The Far Shore" completa.

## 8. Moog's Paths at a Wilds village (D-362)
1. `/locate structure #starcrumbs:wilds/villages`, depois `/tp @s <x> 200 <z>` em espectador.
   - Bom: três estradas de terra com lanternas saindo da vila; placas de caminho nas bifurcações.
2. Siga uma estrada até a beirada da ilha.
   - Bom: ela termina na borda; **nada de caminho ou ponte sobre o vazio**.
3. `/locate structure #starcrumbs:wilds/landmarks`.
   - Bom: uma trilha marcada por pilhas de pedra sai do prédio.

## 9. New Wilds mobs and a boss gateway (only if `claude/mobs-bosses-6100cf` is merged)
1. Em criativo, num lugar das Terras Selvagens: `/summon friendsandfoes:crab`, `/summon friendsandfoes:penguin`, `/summon friendsandfoes:moobloom`, `/summon friendsandfoes:mauler`, `/summon friendsandfoes:glare`, `/summon mowziesmobs:naga`, `/summon mowziesmobs:foliaath`, `/summon quark:shiba`.
   - Bom: todos aparecem com modelo e animação; o minimapa **não** mostra pontos de mobs.
   - Bom (sobrevivência, alguns dias): eles aparecem sozinhos só nas Terras Selvagens, nunca na sua ilha. Anote se viu nagas na praia (podem ser raras, risco conhecido).
2. `/execute in minecraft:the_nether run tp @s 0 80 0`: foxhounds nos ermos e no vale das almas, wraiths no vale das almas.
3. Porta de chefe do Ato II, numa plataforma longe de casa: `/give @s gateways:gate_pearl{gateway:"starcrumbs:sun_grove"}` e use a pérola no chão.
   - Bom: portal com barra de chefe, ondas de umvuthana e depois Umvuthi, que **acorda** quando você chega perto e não quebra blocos; recompensa ao fim. Anote se as ondas de umvuthana pagaram algo (risco conhecido).
4. O chamado do Escultor (Ato III): `/give @s starcrumbs:sculptor_call`, use **no meio da ilha, olhando para chão livre**.
   - Bom: o Escultor e um pilar aparecem 4 blocos à frente; falar com ele inicia o teste de escalada; usar de novo com ele por perto diz que ele está ocupado.
   - Anote: perto da beirada ele pode cair no vazio, e olhando para uma parede pode nascer dentro dela (risco conhecido).
5. (Opcional) `/give @s gateways:gate_pearl{gateway:"starcrumbs:abyssal_rift"}` e `{gateway:"starcrumbs:storm_spire"}` (Atos V e VI), longe de casa.
   - Bom: o Leviatã e a Cila lutam de verdade fora d'água, acordam quando você chega perto e não quebram blocos. Anote se ficarem parados ou morrerem sozinhos no seco.

## 10. Tooltips and client polish (only if `claude/polish-mods-2477d0` is merged)
1. Passe o mouse em: estrela caída, controlador da fundição, liga de andesita, sigilo do Nether, lingote de cobalto, lingote de manyullyn, élitro, espada de netherite, pérola de porta.
   - Bom: cada um tem a moldura da sua família ou ato; a da estrela caída é a mais rica (cantos de estrela, lua crescente). As linhas do pack que dizem "para que serve" continuam dentro da moldura.
2. Role a barra: o seletor desliza. Abra um baú: o item sob o mouse levanta, um item raro brilha. JEI e o livro de quests funcionam normal.
3. Pegue itens do chão: a lista aparece no canto **inferior direito**, sem cobrir a barra nem a mão secundária. Quebre pedregulho do gerador: **não** entra na lista.
4. Voe rápido para as Terras Selvagens: os chunks distantes aparecem com fade e sobem de baixo; os perto de você não se mexem.
5. Em Controles, procure teclas em vermelho (conflito), em especial as do Tooltip Overhaul (fixar e comparar) e do Chunks Fade In.

## 11. Dungeons and dungeon keys (Dimensional Dungeons)
Objetivo: abrir uma masmorra básica, uma avançada e uma temática, entrar, lutar, pegar loot e voltar. Jogue em sobrevivência; use cheats só para preparar.

**Preparar**
1. `/gamemode survival`, na sua ilha, num espaço plano de pelo menos 6 x 7 blocos longe da beirada.
2. `/give @s dimdungeons:block_gilded_portal 16`
3. `/give @s dimdungeons:block_portal_keyhole 1`
   - No jogo normal a fechadura sai de portal dourado + bola de slime + baú com armadilha (sem forma); confira no JEI que a receita aparece assim.
4. Leia a quest "Uma Porta no Céu" (Ato III) no livro: é o caminho normal e dá a primeira chave.

**Montar a porta**
5. Monte uma moldura como a de um portal do Nether com os blocos de portal dourado e ponha a **fechadura no topo, ao centro**.
   - Bom: a moldura fica de pé; nada acontece ainda. Anote se a descrição da quest bastou para montar sem ajuda.

**Masmorra básica (Ato III)**
6. `/dimdungeons givekey basic @s`
   - No jogo: recompensa de "Uma Porta no Céu", a repetível "Basic Delve" (2 pérolas de volta) ou 24 esmeraldas no Mercado.
   - Bom: uma chave ativada; o tooltip diz o tipo e o destino.
7. Clique direito na fechadura com a chave, e entre.
   - Bom: o portal abre e leva a uma masmorra.
8. Explore, lute, abra os baús.
   - Bom: cada jogador tem o seu baú (Lootr). O loot é do Ato III: nada de netherite, caixas de shulker, totens ou itens do End. Às vezes um baú é um mímico.
9. Volte com uma **pérola de volta** (`/give @s dimdungeons:item_homeward_pearl 2`, use uma).
   - Bom: você volta para a frente da porta na sua ilha, com o loot.

**Masmorra avançada (Ato IV)**
10. `/dimdungeons givekey advanced @s`
   - No jogo: "Advanced Delve" (sino secreto + 2 pérolas), matar Ignis ou a Monstruosidade de novo, ou o Mercado a partir do Ato V.
11. Use na mesma fechadura e entre.
   - Bom: masmorra maior; baús com cobalto, quartzo, lágrimas de ghast, varas de blaze, essência arcana, livros encantados, equipamento com afixos, gemas e artefatos; nada do Ato V em diante.
12. Leve um item com afixo à mesa de salvamento (Apotheosis) e salve.
   - Bom: vira materiais e a quest "salvage" completa.

**Masmorra temática "Burning" (Ato V)**
13. `/dimdungeons givekey basic @s 1`
   - No jogo: "Burning Delve" (sino + 2 pérolas + 4 varas de blaze) ou 40 esmeraldas no Mercado.
   - Bom: blazes, brutos e esqueletos wither; o loot paga coisas do Ato V.

**Quests do capítulo**
14. Abra o capítulo Masmorras com um amigo no time, se puder.
   - Bom: as repetíveis dão uma chave para **cada** colega do time.

**Anote no fim**: se achar a fechadura e montar a porta foi claro, se cada masmorra pareceu difícil demais ou fácil demais para o ato, e se o loot valeu a chave.
