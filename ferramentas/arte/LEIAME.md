# Ferramentas de arte

Pacotes usados (todos Quaternius, licença CC0 — uso comercial livre, sem crédito obrigatório):

- Stylized Nature MegaKit → `david-runner/src/assets/kit/nature.glb`
- Universal Animation Library 1 e 2 → `david-runner/src/assets/heroes/davi-anims.json`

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
