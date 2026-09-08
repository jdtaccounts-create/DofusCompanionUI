<script setup lang="ts">
import { ref } from 'vue'
import DcScrollArea from '../primitives/DcScrollArea.vue'
import DcCompactControl from '../primitives/DcCompactControl.vue'
import DcField from '../primitives/DcField.vue'
import DcFrostPanel from '../primitives/DcFrostPanel.vue'
import DcColoredFrost from '../primitives/DcColoredFrost.vue'
import DcAction from '../primitives/DcAction.vue'
import '../materials/catalogScrollAreaSpecimens.css'

const fade = ref<InstanceType<typeof DcScrollArea> | null>(null)
const height = ref(80)
const count = ref(3)
const value = ref('Texte sélectionnable')
const clicks = ref(0)
const focusCues = ['rail', 'edge-fade'] as const
function move(position: number) {
  const element = fade.value?.viewportElement
  if (element) element.scrollTop = (element.scrollHeight - element.clientHeight) * position
}
</script>

<template>
  <section class="catalog-scroll-cues" aria-label="Comparaison des signaux de scroll">
    <p>Rail : position relative. Edge-fade : continuation directionnelle, linéaire, sans blur ni espace de rail.</p>
    <div class="catalog-scroll-cues__toolbar">
      <DcCompactControl data-scroll-move="top" @click="move(0)">Haut</DcCompactControl>
      <DcCompactControl data-scroll-move="middle" @click="move(0.5)">Milieu</DcCompactControl>
      <DcCompactControl data-scroll-move="bottom" @click="move(1)">Bas</DcCompactControl>
      <DcCompactControl data-scroll-add @click="count++">Ajouter une ligne</DcCompactControl>
      <DcCompactControl data-scroll-remove @click="count = Math.max(0, count - 1)">Retirer une ligne</DcCompactControl>
      <span>{{ clicks }} activations</span>
    </div>
    <div class="catalog-scroll-cues__pair">
      <section>
        <h4>Rail historique · gap 14</h4>
        <DcScrollArea label="Contenu riche avec rail" data-scroll-rich-rail class="catalog-scroll-cues__rich">
          <div class="catalog-scroll-cues__body">
            <DcCompactControl @click="clicks++">Action initiale</DcCompactControl>
            <DcFrostPanel class="catalog-scroll-cues__large">Grand bloc de contenu réel, supérieur à 200 px. Aucun fragment ni duplication de ce contenu.</DcFrostPanel>
            <DcField v-model="value" variant="text" aria-label="Texte avec rail" />
            <p v-for="index in count" :key="index">Contenu mutable {{ index }} — une ligne ajoutée ou retirée actualise le scroll.</p>
            <DcCompactControl @click="clicks++">Action finale</DcCompactControl>
          </div>
        </DcScrollArea>
      </section>
      <section>
        <h4>Edge-fade vertical · 32 px</h4>
        <DcScrollArea ref="fade" visual-cue="edge-fade" label="Contenu riche avec edge-fade" data-scroll-rich-fade class="catalog-scroll-cues__rich">
          <div class="catalog-scroll-cues__body">
            <DcCompactControl data-scroll-first @click="clicks++">Action initiale</DcCompactControl>
            <DcFrostPanel class="catalog-scroll-cues__large">Grand bloc de contenu réel, supérieur à 200 px. Aucun fragment ni duplication de ce contenu.</DcFrostPanel>
            <DcField v-model="value" variant="text" aria-label="Texte avec edge-fade" />
            <p v-for="index in count" :key="index">Contenu mutable {{ index }} — une ligne ajoutée ou retirée actualise le scroll.</p>
            <DcCompactControl data-scroll-last @click="clicks++">Action finale</DcCompactControl>
          </div>
        </DcScrollArea>
      </section>
    </div>
    <h4>Ownership du focus — zone ou contrôle, jamais les deux</h4>
    <p>Cliquer une carte ne dessine aucun rectangle de zone. Depuis « Entrer au clavier », Tab cible le viewport : son ring apparaît, puis les flèches/PageDown défilent. Tab suivant : seule la carte porte son focus ; elle est révélée hors du fade.</p>
    <div class="catalog-scroll-cues__pair">
      <section v-for="cue in focusCues" :key="cue" :data-scroll-focus-specimen="cue">
        <h4>{{ cue }}</h4>
        <DcAction variant="text" data-scroll-focus-entry>Entrer au clavier</DcAction>
        <DcScrollArea :visual-cue="cue" :label="`Navigation clavier ${cue}`" class="catalog-scroll-cues__rich" data-scroll-focus-zone>
          <div class="catalog-scroll-cues__body">
            <div class="catalog-scroll-cues__focus-space" aria-hidden="true" />
            <DcColoredFrost as="button" type="button" pressable data-scroll-focus-first class="catalog-scroll-cues__focus-card" @click="clicks++">Premier contrôle</DcColoredFrost>
            <DcColoredFrost as="button" type="button" pressable data-scroll-focus-oversized class="catalog-scroll-cues__focus-card catalog-scroll-cues__focus-card--oversized" @click="clicks++">Contrôle plus haut que la zone nette — révélé par centrage, sans redimensionnement.</DcColoredFrost>
            <DcColoredFrost as="button" type="button" pressable data-scroll-focus-last class="catalog-scroll-cues__focus-card" @click="clicks++">Dernier contrôle</DcColoredFrost>
            <div class="catalog-scroll-cues__focus-space" aria-hidden="true" />
          </div>
        </DcScrollArea>
        <DcAction variant="text" data-scroll-focus-exit>Sortir de la zone</DcAction>
      </section>
    </div>
    <h4>Navigation directe vers les descendants — viewport hors Tab</h4>
    <p>Depuis Entrer, Tab cible directement le premier contrôle, puis le dernier et Sortir. Shift+Tab revient sans étape de viewport ; le contrôle hors champ est révélé.</p>
    <div class="catalog-scroll-cues__pair">
      <section v-for="cue in focusCues" :key="cue" :data-scroll-tab-opt-out="cue">
        <h4>{{ cue }}</h4>
        <DcAction variant="text" data-scroll-tab-entry>Entrer</DcAction>
        <DcScrollArea :visual-cue="cue" :viewport-tabbable="false" :label="`Parcours des descendants ${cue}`" class="catalog-scroll-cues__rich" data-scroll-tab-zone>
          <div class="catalog-scroll-cues__body">
            <DcColoredFrost as="button" type="button" pressable data-scroll-tab-first class="catalog-scroll-cues__focus-card" @click="clicks++">Premier contrôle</DcColoredFrost>
            <div class="catalog-scroll-cues__focus-card--oversized" aria-hidden="true" />
            <DcColoredFrost as="button" type="button" pressable data-scroll-tab-last class="catalog-scroll-cues__focus-card" @click="clicks++">Dernier contrôle</DcColoredFrost>
          </div>
        </DcScrollArea>
        <DcAction variant="text" data-scroll-tab-exit>Sortir</DcAction>
      </section>
    </div>
    <h4>Sans overflow — aucun masque</h4>
    <DcScrollArea visual-cue="edge-fade" label="Liste courte sans fade" data-scroll-short class="catalog-scroll-cues__short">Contenu entièrement lisible.</DcScrollArea>
    <h4>Garde technique — pas un usage de composition recommandé</h4>
    <div class="catalog-scroll-cues__toolbar">
      <DcCompactControl v-for="size in [80, 64, 48]" :key="size" :data-scroll-height="size" @click="height = size">{{ size }} px</DcCompactControl>
    </div>
    <DcScrollArea visual-cue="edge-fade" label="Viewport de test du garde-fou" data-scroll-guard class="catalog-scroll-cues__guard" :style="{ height: `${height}px` }">
      <div class="catalog-scroll-cues__body"><p v-for="index in 10" :key="index">Ligne {{ index }} — scroll toujours fonctionnel.</p></div>
    </DcScrollArea>
  </section>
</template>
