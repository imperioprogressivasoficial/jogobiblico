# Ferramentas de arte

Pacotes usados (todos Quaternius, licença CC0 — uso comercial livre, sem crédito obrigatório):

- Stylized Nature MegaKit → `david-runner/src/assets/kit/nature.glb`
- Universal Animation Library 1 e 2 → `david-runner/src/assets/heroes/davi-anims.json`
- Farm Animals (https://opengameart.org/content/lowpoly-animated-farm-animal-pack) → `david-runner/src/assets/bichos/ovelha.glb`

Baixar de: https://opengameart.org/content/stylized-nature-megakit,
/universal-animation-library e /universal-animation-library-2.

## Animações (sem mexer no modelo do herói)

    python retarget.py davi.glb davi-anims.json AnimationLibrary_Godot_Standard.glb UAL2_Standard.glb

Precisa de numpy e scipy. Lê só o esqueleto do herói e gera rotações por osso a 30 qps.
Para outro herói com o mesmo esqueleto (Hips, Spine02, LeftArm...), é só trocar o .glb.

## Cenário

    python montar_kit_natureza.py -- <pasta glTF do pacote> nature.glb

Roda com o módulo `bpy` (Blender). A textura `Leaves_TwistedTree_C.png` do pacote é
vermelha (outono); antes de rodar, ela foi recolorida para verde.

## Ovelha

    python -I montar_ovelha.py -- Sheep.blend bruta.glb
    node comprimir_glb.mjs bruta.glb david-runner/src/assets/bichos/ovelha.glb

Malha, esqueleto e animações são do pacote; o script dá lã em caracóis, rosto com olhos e a
animação de pastar. O compressor precisa de `@gltf-transform/core`, `/extensions`, `/functions` e `meshoptimizer`.

## Golias (3D a partir da arte aprovada, sem gastar créditos)

Pasta `golias/`. Gerador TRELLIS-image-large (Microsoft, licença MIT) rodando só no processador (~13 min em 4 núcleos).

1. `patch_trellis.py` adapta o TRELLIS para CPU; `conv_cpu.py` vai para `modules/sparse/conv/` e substitui o spconv,
   que sem placa de vídeo recusa ou calcula errado. Em `conv_spconv.py`, `SparseConv3d.forward` chama `subm(...)` quando está em CPU.
2. `trellis_cpu.py arte_rgba.png saida/` gera a malha e as cores (retoma de onde parou).
3. `alinha.py` acha a câmera da arte; `reduz.py` baixa para 30 mil triângulos.
4. `pinta.py` projeta a ARTE original na frente do modelo (é o que deixa o rosto fiel). Na cabeça só se usa um ajuste rígido:
   ajuste livre (fluxo óptico) entorta o sorriso.
5. `ossos.py` põe esqueleto, pesos e os clipes Idle, Laugh, Throw e Hit.
6. `node comprimir_glb.mjs golias_ossos.glb david-runner/src/assets/bosses/golias.glb --uv`

O mesmo caminho serve para Samuel, Jessé, Saul e Eliabe (trocar as juntas em `ossos.py`).
