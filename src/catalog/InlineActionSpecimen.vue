<script setup lang="ts">
import { ref } from 'vue'
const activations = ref(0)
</script>

<template>
  <div class="catalog-inline-action-specimen">
    <p>Texte normal non cliquable</p>
    <p><button type="button" class="dc-inline-action" data-inline-action="command" @click="activations++">Afficher les détails</button></p>
    <p><a class="dc-inline-action" href="#catalog-foundations" data-inline-action="navigation">Consulter les fondations</a></p>
    <p>Survoler : même apparence. Tab : indicateur Focus. Entrée/Espace : action native.</p>
    <output aria-live="polite">Activations : {{ activations }}</output>
  </div>
</template>

<style scoped>
.catalog-inline-action-specimen { display: grid; gap: var(--dc-space-content); color: var(--dc-gray-245-005); font: var(--dc-type-content); line-height: 1.5; }
.catalog-inline-action-specimen p { margin: 0; }
</style>
