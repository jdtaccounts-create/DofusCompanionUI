<script setup lang="ts">
import { computed } from 'vue'
import DcFrostPanel from '../primitives/DcFrostPanel.vue'
import CatalogContractDetails from './CatalogContractDetails.vue'
import { UI_CATALOG, UI_CATALOG_BY_ID } from './registry'
import { UI_CATALOG_CONTRACTS } from './contracts'

const props = defineProps<{
  componentId: typeof UI_CATALOG[number]['id']
  contractId: string
  themeId: 'dark' | 'light'
  name?: string
  specimenLabel?: string
}>()

const emit = defineEmits<{
  foundationNavigate: [payload: { foundationId: string, event: MouseEvent }]
}>()

const entry = computed(() => UI_CATALOG_BY_ID.get(props.componentId))
const displayName = computed(() => props.name ?? entry.value?.role ?? props.componentId)
const status = computed(() => entry.value?.status ?? 'stable')
const statusLabel = (value: string) => ({
  stable: 'STABLE · contrat canonique réutilisable',
  experimental: 'EXPERIMENTAL',
  legacy: 'LEGACY',
  reference: 'RÉFÉRENCE DE CHANTIER / À REVALIDER',
}[value] ?? value.toUpperCase())
</script>

<template>
  <DcFrostPanel as="article" :surface="false" class="catalog-component" :data-component-name="displayName">
    <header class="catalog-component-heading">
      <div>
        <h4>{{ displayName }}</h4>
        <span class="catalog-status" :data-status="status">{{ statusLabel(status) }}</span>
        <p class="catalog-component-role">{{ entry?.role }}</p>
      </div>
      <p>{{ specimenLabel ?? 'SPECIMEN LIVE' }}</p>
    </header>
    <section class="catalog-component-specimen"><slot /></section>
    <section class="catalog-component-states"><h5>États</h5><slot name="states" /></section>
    <CatalogContractDetails
      :lines="UI_CATALOG_CONTRACTS[contractId] ?? []"
      :theme-id="themeId"
      @foundation-navigate="emit('foundationNavigate', $event)"
    />
  </DcFrostPanel>
</template>

<style scoped>
.catalog-component-heading { display: flex; justify-content: space-between; align-items: start; gap: var(--dc-space-content); }
.catalog-component-heading h4, .catalog-component-heading p { margin: 0; }
.catalog-component-heading h4 { font: var(--dc-type-label); }
.catalog-component-heading > p, .catalog-component-role, .catalog-component-states p { color: var(--dc-text-muted); font: var(--dc-type-content); line-height: 1.5; }
.catalog-component-role { margin-top: 4px !important; }
.catalog-component-states { margin-top: var(--dc-space-content); }
.catalog-component-states h5 { margin: 0 0 4px; font: var(--dc-type-content); }
.catalog-status { display: inline-block; color: var(--dc-text-muted); font: var(--dc-type-content); }
.catalog-status[data-status='stable'] { color: var(--dc-text); }
.catalog-status[data-status='legacy'] { color: var(--dc-danger); }
</style>
