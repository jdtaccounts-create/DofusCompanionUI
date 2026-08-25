<script setup lang="ts">
import { computed } from 'vue'
import { UI_FOUNDATION_BY_ID } from './foundations'
import { CATALOG_CONTRACT_ORDER, CATALOG_CONTRACT_SECTION_LABELS, type CatalogContractLine } from './contracts'

const props = defineProps<{
  lines: readonly CatalogContractLine[]
  themeId: 'dark' | 'light'
}>()

const emit = defineEmits<{
  foundationNavigate: [payload: { foundationId: string, event: MouseEvent }]
}>()

const groups = computed(() => CATALOG_CONTRACT_ORDER.map((section) => ({
  section,
  label: CATALOG_CONTRACT_SECTION_LABELS[section],
  lines: props.lines.filter((line) => line.section === section),
})).filter((group) => group.lines.length > 0))

function foundationValue(foundationId: string) {
  const foundation = UI_FOUNDATION_BY_ID.get(foundationId)
  if (!foundation) return ''
  return props.themeId === 'dark' ? foundation.dark : foundation.light
}

function traceLabel(trace: CatalogContractLine['trace']) {
  return {
    foundation: 'FONDATION COMMUNE',
    specific: 'SPÉCIFIQUE AU CONTRAT',
    derived: 'DÉRIVÉ',
    legacy: 'LEGACY / À AUDITER',
  }[trace]
}
</script>

<template>
  <dl class="catalog-contract">
    <div v-for="group in groups" :key="group.section" class="catalog-contract-group" :data-contract-section="group.section">
      <dt class="catalog-contract-group-title">{{ group.label }}</dt>
      <dd>
        <dl>
          <div v-for="line in group.lines" :key="line.label" :data-contract-trace="line.trace">
            <dt>{{ line.label }}</dt>
            <dd>
              <a
                v-if="line.foundationId && UI_FOUNDATION_BY_ID.has(line.foundationId)"
                :href="`#foundation-${line.foundationId}`"
                @click.prevent="emit('foundationNavigate', { foundationId: line.foundationId, event: $event })"
              >{{ UI_FOUNDATION_BY_ID.get(line.foundationId)?.name }} · {{ UI_FOUNDATION_BY_ID.get(line.foundationId)?.token ?? 'règle documentée' }} · {{ foundationValue(line.foundationId) }}</a>
              <span v-else>{{ line.value }}</span>
              <small v-if="line.trace !== 'foundation'" class="catalog-contract-trace">{{ traceLabel(line.trace) }}</small>
            </dd>
          </div>
        </dl>
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.catalog-contract { display: grid; gap: var(--dc-space-content); margin: var(--dc-space-content) 0 0; }
.catalog-contract-group { display: grid; gap: 4px; }
.catalog-contract-group > dd { margin: 0; }.catalog-contract-group > dd > dl { display: grid; gap: 4px; margin: 0; }
.catalog-contract-group > dd > dl > div { display: grid; gap: 2px; }.catalog-contract-group-title { color: var(--dc-text); font: var(--dc-type-content); }
.catalog-contract dt { color: var(--dc-text-muted); font: var(--dc-type-content); }.catalog-contract dd { margin: 0; font: var(--dc-type-content); line-height: 1.5; }
.catalog-contract a { color: var(--dc-text); text-decoration: none; }.catalog-contract a:focus-visible { color: var(--dc-focus); outline: none; }
.catalog-contract-trace { display: block; color: var(--dc-text-muted); font: var(--dc-type-content); }
</style>
