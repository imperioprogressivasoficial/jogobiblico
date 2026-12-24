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
