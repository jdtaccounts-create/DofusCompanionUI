import { createApp, defineComponent, h, ref } from 'vue'
import DcColoredFrost from '../../src/primitives/DcColoredFrost.vue'
import '../../src/styles.css'

export function mountFrostSelectableFixture() {
  document.body.innerHTML = '<button id="before">Before</button><main id="fixture"></main><button id="after">After</button>'
  const selected = ref<Record<'dark' | 'light', boolean>>({ dark: false, light: false })
  const activations = ref(0)
  const profile = { source: 'icon-dominant' as const, colors: [{ css: 'rgb(76 198 237)' }] }
  const app = createApp(defineComponent({
    setup() {
      const surface = (theme: 'dark' | 'light', id: string, label: string) => h(DcColoredFrost, {
        selectable: true,
        pressable: true,
        selected: selected.value[theme],
        class: 'fixture-card',
        'data-theme-card': `${theme}-${id}`,
        'aria-label': `${label} — ${theme}`,
        'aria-describedby': 'fixture-description',
        onClick: () => { selected.value[theme] = !selected.value[theme]; activations.value++ },
      }, () => [
        h('span', { class: 'fixture-media', 'aria-hidden': 'true' }, 'Media'),
        h('span', { class: 'fixture-copy' }, [h('strong', `${label} title`), h('span', 'Secondary metadata')]),
      ])
      return () => h('div', [
        ...(['dark', 'light'] as const).map(theme => h('section', {
          class: `dc-theme-${theme}`,
          'data-dc-theme': theme,
          'data-theme-scope': theme,
        }, [
          surface(theme, 'primary', 'Selectable surface'),
          surface(theme, 'secondary', 'Second surface'),
          h(DcColoredFrost, {
            selectable: true, selected: true, disabled: true,
            class: 'fixture-card', 'data-theme-card': `${theme}-disabled`,
            'aria-label': `Disabled selected — ${theme}`,
          }, () => 'Disabled content'),
          h(DcColoredFrost, {
            selectable: true, selected: false, profile, accentLevel: 'tinted',
            class: 'fixture-card', 'data-theme-card': `${theme}-accented`,
            'aria-label': `Accented surface — ${theme}`,
            onClick: () => { activations.value++ },
          }, () => 'Accent identity'),
        ])),
        h('p', { id: 'fixture-description' }, 'Accessible generic surface description'),
      ])
    },
  }))
  app.mount('#fixture')

  const style = document.createElement('style')
  style.textContent = `
    body { padding: 24px; display: grid; gap: 12px; }
    [data-theme-scope] { display: grid; gap: 12px; padding: 12px; }
    .fixture-card { display: grid; grid-template-columns: 48px max-content; align-items: center; gap: 8px; padding: 12px; text-align: start; }
    .fixture-media { display: grid; width: 48px; height: 48px; place-items: center; background: var(--dc-gray-030-240); }
    .fixture-copy { display: grid; gap: 4px; }
  `
  document.head.append(style)
  return {
    selected,
    activations,
    cleanup: () => { app.unmount(); style.remove(); document.body.innerHTML = '' },
  }
}
