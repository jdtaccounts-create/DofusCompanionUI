import { createApp, defineComponent, h, ref } from 'vue'
import type { AccentProfile } from '../../src/contracts'
import DcColoredFrost from '../../src/primitives/DcColoredFrost.vue'
import '../../src/styles.css'

export function mountColoredFrostCornerFixture() {
  const preset: AccentProfile = {
    source: 'preset-gradient',
    colors: [
      { css: 'var(--dc-legendary-cyan)' },
      { css: 'var(--dc-legendary-neutral)' },
      { css: 'var(--dc-legendary-pink)' },
    ],
  }
  const set: AccentProfile = { source: 'set-dominant', colors: [{ css: 'rgb(76 198 237)' }] }
  const cases = [
    { id: 'preset-tinted', profile: preset, accentLevel: 'tinted' as const, selected: false },
    { id: 'preset-asserted', profile: preset, accentLevel: 'asserted' as const, selected: true },
    { id: 'set-tinted', profile: set, accentLevel: 'tinted' as const, selected: false },
    { id: 'set-asserted', profile: set, accentLevel: 'asserted' as const, selected: true },
    { id: 'neutral-unselected', selected: false },
    { id: 'neutral-selected', selected: true },
  ]
  const disabled = ref<Record<string, boolean>>({})
  const selected = ref<Record<string, boolean>>(Object.fromEntries(cases.map(value => [value.id, value.selected])))
  document.body.innerHTML = '<button id="before">Before</button><main id="fixture"></main>'
  const app = createApp(defineComponent({
    setup: () => () => cases.map(value => h(DcColoredFrost, {
      ...value,
      selectable: true,
      pressable: true,
      selected: selected.value[value.id],
      disabled: disabled.value[value.id] ?? false,
      class: 'corner-fixture-card',
      'data-corner-case': value.id,
      'aria-label': value.id,
    }, () => h('span', 'Shared Frost surface'))),
  }))
  app.mount('#fixture')
  const style = document.createElement('style')
  style.textContent = `
    body { margin: 0; padding: 24px; background: rgb(30 30 30); }
    :root[data-theme='light'] body { background: rgb(225 225 225); }
    #before { margin-bottom: 16px; }
    #fixture { display: grid; gap: 16px; width: 337px; }
    .corner-fixture-card { box-sizing: border-box; width: 337px; height: 88px; padding: 16px; text-align: start; }
  `
  document.head.append(style)
  return {
    setDisabled: (id: string, value: boolean) => { disabled.value[id] = value },
    setSelected: (id: string, value: boolean) => { selected.value[id] = value },
    cleanup: () => { app.unmount(); style.remove() },
  }
}
