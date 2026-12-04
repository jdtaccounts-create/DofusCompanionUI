<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UI_FOUNDATION_BY_ID,
  UI_FOUNDATIONS,
  type CatalogFoundation,
} from "./foundations";
import { UI_CATALOG } from "./registry";
import CatalogComponentCard from "./CatalogComponentCard.vue";
import InlineActionSpecimen from "./InlineActionSpecimen.vue";
import DcAction from "../primitives/DcAction.vue";
import DcCheckControl from "../primitives/DcCheckControl.vue";
import DcItemAction from "../primitives/DcItemAction.vue";
import DcCompactControl from "../primitives/DcCompactControl.vue";
import DcCompactRack from "../primitives/DcCompactRack.vue";
import DcCompactLabeledNumber from "../primitives/DcCompactLabeledNumber.vue";
import DcField from "../primitives/DcField.vue";
import DcScrollArea from "../primitives/DcScrollArea.vue";
import DcQuasarFieldAdapter from "../adapters/DcQuasarFieldAdapter.vue";
import DcFrostOverlay from "../primitives/DcFrostOverlay.vue";
import DcFrostPanel from "../primitives/DcFrostPanel.vue";
import DcColoredFrost from "../primitives/DcColoredFrost.vue";
import DcMenuAction from "../primitives/DcMenuAction.vue";
import DcTooltip from "../primitives/DcTooltip.vue";
import DcSegmentedChoice from "../primitives/DcSegmentedChoice.vue";
import EdgeBlurScrollLab from "./EdgeBlurScrollLab.vue";
import ScrollAreaSpecimens from "./ScrollAreaSpecimens.vue";
import LiquidOverlaySpecimen from "./LiquidOverlaySpecimen.vue";

const themes = [
  { id: "dark", label: "Mode sombre" },
  { id: "light", label: "Mode clair" },
] as const;
type CatalogThemeId = (typeof themes)[number]["id"];
const segmentedChoiceOptions = [
  { value: "first", label: "Option A", accent: "rgb(26 184 255)" },
  { value: "second", label: "Option B", accent: "rgb(255 61 186)" },
] as const;
const foundationCategories = [
  "Typographies",
  "Typographies spécifiques / à auditer",
  "Couleurs et pigments",
  "Espacements et insets",
  "Rayons et bordures",
  "Élévations et opacités",
  "Transitions d’état visuel",
  "Règles de géométrie",
] as const;
const foundationsByCategory = computed(() =>
  foundationCategories
    .map((category) => ({
      category,
      entries: UI_FOUNDATIONS.filter((entry) => entry.category === category),
    }))
    .filter((group) => group.entries.length > 0),
);
const statusLabels: Record<string, string> = {
  stable: "STABLE · contrat canonique réutilisable",
  experimental: "EXPERIMENTAL",
  legacy: "LEGACY",
  uncertain: "UNCERTAIN · validation humaine requise",
  reference: "RÉFÉRENCE DE CHANTIER / À REVALIDER",
  deferred: "DIFFÉRÉ / EN ATTENTE",
};
const statusLegend = [
  { status: "stable", meaning: "Contrat canonique réutilisable." },
  { status: "experimental", meaning: "Visible, mais non promu comme contrat." },
  { status: "legacy", meaning: "Compatibilité historique hors standard." },
  { status: "uncertain", meaning: "Décision ou validation humaine encore requise." },
  {
    status: "reference",
    meaning: "Référence de chantier à revalider avant promotion.",
  },
  { status: "deferred", meaning: "Chantier volontairement reporté." },
] as const;
const workReferences = [
  {
    name: "Frost coloré",
    status: "stable",
    note: "DcColoredFrost et ses profils résolus sont canoniques. Les compositions qui les consomment restent la responsabilité de chaque application hôte.",
  },
  {
    name: "Cartes d’items",
    status: "experimental",
    note: "Famille réservée au chantier de standardisation dédié.",
  },
  {
    name: "Variantes DcField non stabilisées",
    status: "deferred",
    note: "Les formats numériques autres que number-dense capacité 3 restent hors contrat. Search, text et number-dense capacité 3 sont STABLE et exclus de cette zone.",
  },
  {
    name: "Scrolls",
    status: "stable",
    note: "DcScrollArea est le contrat commun stable. Le choix du couloir 8 ou 14 appartient à la géométrie du conteneur hôte.",
  },
] as const;
/* Laboratoire autonome : profils génériques uniquement. Les couleurs et les
   coefficients répliquent des références observées, sans promotion STABLE. */
const accentProfiles = {
  iconDominant: {
    source: "icon-dominant",
    colors: [{ css: "rgb(76 198 237)" }],
  },
  setDominant: {
    source: "set-dominant",
    colors: [{ css: "rgb(232 200 72)" }],
  },
  presetGradient: {
    source: "preset-gradient",
    colors: [
      { css: "var(--dc-legendary-cyan)" },
      { css: "var(--dc-legendary-neutral)" },
      { css: "var(--dc-legendary-pink)" },
    ],
    emitterColor: { css: "var(--dc-legendary-neutral)" },
  },
} as const;
const selectedCompact = ref<Record<string, boolean>>({
  dark: true,
  light: true,
});
const selectedSurface = ref<Record<CatalogThemeId, boolean>>({ dark: false, light: true });
function toggleSelectedSurface(themeId: CatalogThemeId) {
  selectedSurface.value[themeId] = !selectedSurface.value[themeId];
}
const catalogSearchQuery = ref<Record<string, string>>({ dark: "", light: "" });
const catalogDenseNumber = ref<Record<string, string>>({ dark: "995", light: "995" });
const catalogTextField = ref<Record<CatalogThemeId, string>>({ dark: "Texte d’exemple", light: "Texte d’exemple" });
const catalogCheckControl = ref<Record<CatalogThemeId, boolean>>({ dark: false, light: true });
const catalogSegmentedChoice = ref<Record<CatalogThemeId, string>>({ dark: "first", light: "second" });
const catalogCompactLabeledNumber = ref<Record<CatalogThemeId, string>>({ dark: "200", light: "200" });
const actionTooltipVisible = ref<Record<string, boolean>>({
  dark: false,
  light: false,
});
type TooltipPresence = { trigger: boolean; surface: boolean; focus: boolean };
const actionTooltipPresence = ref<Record<CatalogThemeId, TooltipPresence>>({
  dark: { trigger: false, surface: false, focus: false },
  light: { trigger: false, surface: false, focus: false },
});
const disabledTooltipVisible = ref<Record<string, boolean>>({
  dark: false,
  light: false,
});
const disabledTooltipPresence = ref<Record<CatalogThemeId, TooltipPresence>>({
  dark: { trigger: false, surface: false, focus: false },
  light: { trigger: false, surface: false, focus: false },
});
const tooltipCloseTimers = new Map<string, number>();
const contextMenuOpen = ref<Record<string, boolean>>({
  dark: false,
  light: false,
});
const highlightedFoundation = ref<string | null>(null);
const returnTarget = ref<{ id: string; name: string } | null>(null);
function statusLabel(status: string) {
  return statusLabels[status] ?? status.toUpperCase();
}
function foundation(id: string) {
  return UI_FOUNDATION_BY_ID.get(id);
}
function foundationValue(entry: CatalogFoundation, themeId: "dark" | "light") {
  return themeId === "dark" ? entry.dark : entry.light;
}
function setTooltipPresence(
  kind: "action" | "disabled",
  themeId: CatalogThemeId,
  part: keyof TooltipPresence,
  present: boolean,
) {
  const presence = kind === "action" ? actionTooltipPresence.value : disabledTooltipPresence.value;
  const visible = kind === "action" ? actionTooltipVisible.value : disabledTooltipVisible.value;
  presence[themeId][part] = present;
  const timerKey = `${kind}:${themeId}`;
  const pending = tooltipCloseTimers.get(timerKey);
  if (pending !== undefined) window.clearTimeout(pending);
  if (present) {
    visible[themeId] = true;
    tooltipCloseTimers.delete(timerKey);
    return;
  }
  tooltipCloseTimers.set(timerKey, window.setTimeout(() => {
    if (!Object.values(presence[themeId]).some(Boolean)) visible[themeId] = false;
    tooltipCloseTimers.delete(timerKey);
  }, 0));
}
function propertyValue(
  property: CatalogFoundation["properties"][number],
  themeId: "dark" | "light",
) {
  return themeId === "light"
    ? (property.light ?? property.dark)
    : property.dark;
}
function specimenStyle(entry: CatalogFoundation) {
  const specimen = entry.specimen;
  return specimen?.kind === "typography"
    ? {
        fontFamily: "var(--dc-font-ui)",
        fontSize: specimen.fontSize,
        fontWeight: specimen.fontWeight,
        lineHeight: specimen.lineHeight,
      }
    : {};
}
function navigateFoundation(payload: {
  foundationId: string;
  event: MouseEvent;
}) {
  const target = document.getElementById(`foundation-${payload.foundationId}`);
  if (!target) return;
  const component = (
    payload.event.currentTarget as HTMLElement
  ).closest<HTMLElement>("[data-component-name]");
  if (component?.id)
    returnTarget.value = {
      id: component.id,
      name: component.dataset.componentName || "le composant",
    };
  highlightedFoundation.value = payload.foundationId;
  window.location.hash = `foundation-${payload.foundationId}`;
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  target.focus({ preventScroll: true });
}
function returnToComponent() {
  if (returnTarget.value)
    document
      .getElementById(returnTarget.value.id)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
}
</script>

<template>
  <main class="dc-ui-catalog">
    <header class="catalog-heading">
      <h1>Dofus Companion UI — catalogue vivant</h1>
      <p>
        Référence visuelle, navigable et testable du socle commun. Les liens
        signalent uniquement une fondation réellement consommée ; une valeur
        locale garde explicitement sa provenance.
      </p>
      <nav class="catalog-navigation" aria-label="Navigation du catalogue">
        <a href="#catalog-foundations">Fondations</a
        ><a href="#catalog-dark-materials">Matériaux</a
        ><a href="#catalog-dark-frost-accent-lab">Frost accentué</a
        ><a href="#catalog-dark-frost-selectable">Frost sélectionnable · expérimental</a
        ><a href="#catalog-dark-actions">Actions</a
        ><a href="#catalog-dark-controls">Champs et contrôles</a
        ><a href="#catalog-dark-scroll">Scroll</a
        ><a href="#catalog-dark-scroll-edge-lab">Scroll sans rail · labo</a
        ><a href="#catalog-dark-dense-data">Hiérarchie dense</a
        ><a href="#catalog-dark-tooltips">Tooltips</a
        ><a href="#catalog-dark-templates">Menus et templates</a
        ><a href="#catalog-dark-templates">Actions de menu</a
        ><a href="#catalog-work">Références de chantier</a>
      </nav>
      <dl class="catalog-status-legend">
        <div v-for="entry in statusLegend" :key="entry.status">
          <dt class="catalog-status" :data-status="entry.status">
            {{ statusLabel(entry.status) }}
          </dt>
          <dd>{{ entry.meaning }}</dd>
        </div>
      </dl>
    </header>
    <section
      id="catalog-foundations"
      class="catalog-section catalog-foundations"
    >
      <header class="catalog-section-heading">
        <div>
          <p class="catalog-eyebrow">FONDATIONS</p>
          <h2>Standards réellement réutilisables</h2>
        </div>
        <p>
          Ordre fixe : identité/token, statut, rôle, portée, valeurs, specimen,
          règle/dérivation, référence documentaire.
        </p>
      </header>
      <div v-if="returnTarget" class="catalog-return-row">
        <DcAction
          variant="text"
          aria-label="Retour au composant précédent"
          @click="returnToComponent"
          ><span class="material-icons">arrow_upward</span
          ><span>Retour à {{ returnTarget.name }}</span></DcAction
        >
      </div>
      <section
        v-for="group in foundationsByCategory"
        :key="group.category"
        class="catalog-foundation-group"
      >
        <h3>{{ group.category }}</h3>
        <div class="catalog-foundation-list">
          <DcFrostPanel
            v-for="entry in group.entries"
            :id="`foundation-${entry.id}`"
            :key="entry.id"
            as="article"
            :surface="false"
            class="catalog-foundation"
            :data-highlight="highlightedFoundation === entry.id || undefined"
            tabindex="-1"
            ><h4>{{ entry.name }}</h4>
            <span class="catalog-status" :data-status="entry.status">{{
              statusLabel(entry.status)
            }}</span>
            <dl class="catalog-foundation-details">
              <div>
                <dt>Identité / token</dt>
                <dd>
                  <code v-if="entry.token">{{ entry.token }}</code
                  ><span v-else>{{ entry.definition }}</span>
                </dd>
              </div>
              <div>
                <dt>Statut</dt>
                <dd>{{ statusLabel(entry.status) }}</dd>
              </div>
              <div>
                <dt>Rôle</dt>
                <dd>{{ entry.role }}</dd>
              </div>
              <div>
                <dt>Portée</dt>
                <dd>{{ entry.scope }}</dd>
              </div>
              <div>
                <dt>Valeur(s)</dt>
                <dd>
                  {{ entry.dark
                  }}<span
                    v-if="entry.light !== entry.dark"
                    class="catalog-secondary"
                    >Clair : {{ entry.light }}</span
                  ><span v-else class="catalog-secondary"
                    >Identique sombre / clair</span
                  >
                </dd>
              </div>
              <template
                v-for="property in entry.properties"
                :key="property.label"
                ><div>
                  <dt>{{ property.label }}</dt>
                  <dd
                    v-if="
                      property.inheritedFrom &&
                      foundation(property.inheritedFrom)
                    "
                  >
                    <a
                      :href="`#foundation-${property.inheritedFrom}`"
                      @click.prevent="
                        navigateFoundation({
                          foundationId: property.inheritedFrom,
                          event: $event,
                        })
                      "
                      >{{ foundation(property.inheritedFrom)?.name }} ·
                      {{ foundation(property.inheritedFrom)?.token }}</a
                    >
                  </dd>
                  <dd v-else-if="property.state === 'unspecified'">
                    Non spécifié par ce contrat
                  </dd>
                  <dd v-else-if="property.state === 'not-applicable'">
                    Non applicable
                  </dd>
                  <dd v-else>
                    {{ propertyValue(property, "dark")
                    }}<span
                      v-if="
                        propertyValue(property, 'light') !==
                        propertyValue(property, 'dark')
                      "
                      class="catalog-secondary"
                      >Clair : {{ propertyValue(property, "light") }}</span
                    >
                  </dd>
                </div></template
              >
              <div>
                <dt>Référence documentaire</dt>
                <dd>{{ entry.sourceName }} · {{ entry.sourceReference }}</dd>
              </div>
            </dl>
            <div
              v-if="entry.specimen?.kind === 'typography'"
              class="catalog-typography-specimen"
            >
              <span>Specimen</span>
              <p :style="specimenStyle(entry)">{{ entry.specimen.text }}</p>
            </div>
            <div v-else-if="entry.swatch" class="catalog-swatch">
              <span
                :style="{ background: foundationValue(entry, 'dark') }"
              /><code>{{ foundationValue(entry, "dark") }}</code
              ><span
                v-if="entry.light !== entry.dark"
                :style="{ background: foundationValue(entry, 'light') }"
              /><code v-if="entry.light !== entry.dark">{{
                foundationValue(entry, "light")
              }}</code>
            </div></DcFrostPanel
          >
        </div>
      </section>
      <section class="catalog-contract-colours" aria-label="Ombres des matériaux couverts">
        <div class="catalog-foundation-list">
          <DcFrostPanel as="article" :surface="false" class="catalog-foundation">
            <h4>DcAction</h4>
            <span class="catalog-status" data-status="stable">{{ statusLabel('stable') }}</span>
            <dl class="catalog-foundation-details">
              <div><dt>Rôle</dt><dd>Élévation d’une action Frost interactive.</dd></div>
              <div><dt>Ombre</dt><dd>rgb(0 0 0 / 8%) sombre<span class="catalog-secondary">Clair : rgb(0 0 0 / 6%)</span></dd></div>
            </dl>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-foundation">
            <h4>DcFrostPanel</h4>
            <span class="catalog-status" data-status="stable">{{ statusLabel('stable') }}</span>
            <dl class="catalog-foundation-details">
              <div><dt>Rôle</dt><dd>Élévation d’une surface Frost passive.</dd></div>
              <div><dt>Ombre</dt><dd>rgb(0 0 0 / 11%) sombre<span class="catalog-secondary">Clair : rgb(0 0 0 / 8%)</span></dd></div>
            </dl>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-foundation">
            <h4>DcFrostOverlay commun</h4>
            <span class="catalog-status" data-status="stable">{{ statusLabel('stable') }}</span>
            <dl class="catalog-foundation-details">
              <div><dt>Héritage</dt><dd>Hérite de l’ombre de DcFrostPanel.</dd></div>
              <div><dt>Compatibilité</dt><dd>Le 0 18px 42px reste propre à une recette Frost Overlay legacy de l'hôte.</dd></div>
            </dl>
          </DcFrostPanel>
        </div>
      </section>
    </section>
    <section
      v-for="theme in themes"
      :id="`catalog-${theme.id}`"
      :key="theme.id"
      class="catalog-theme"
      :class="`dc-theme-${theme.id}`"
      :data-dc-theme="theme.id"
    >
      <header class="catalog-section-heading catalog-theme-heading">
        <div>
          <p class="catalog-eyebrow">THÈME</p>
          <h2>{{ theme.label }}</h2>
        </div>
      </header>
      <section :id="`catalog-${theme.id}-materials`" class="catalog-section">
        <header class="catalog-section-heading">
          <div>
            <p class="catalog-eyebrow">MATÉRIAUX</p>
            <h3>Primitives de surface</h3>
          </div>
          <p>
            Le témoin Liquid Overlay ouvre le renderer partagé sur une scène
            contrastée, avec une référence Structural sans voile.
          </p>
        </header>
        <div class="catalog-grid">
          <CatalogComponentCard
            :id="`component-frost-panel-${theme.id}`"
            component-id="frost-panel"
            contract-id="frostPanel"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><DcFrostPanel
              as="div"
              :surface="false"
              class="catalog-live-surface"
              ><strong>Sous-panneau passif</strong
              ><span>Surface Frost réelle.</span></DcFrostPanel
            ><template #states
              ><p>
                Repos ; réponse curseur seulement sur une surface passive
                autorisée.
              </p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-frost-overlay-${theme.id}`"
            component-id="frost-overlay"
            contract-id="frostOverlay"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><DcFrostOverlay class="catalog-live-surface"
              ><strong>Dialogue Frost</strong
              ><span>Overlay Frost réel, sans Liquid.</span></DcFrostOverlay
            ><template #states
              ><p>Ouvert ; surface passive.</p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-liquid-panel-${theme.id}`"
            component-id="liquid-panel"
            contract-id="liquidPanel"
            :theme-id="theme.id"
            specimen-label="APERÇU"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-liquid-notice">
              <strong
                >Référence Structural dans le témoin Liquid Overlay</strong
              ><span
                >Ouvrir le témoin voisin pour voir le matériau réel ; cette
                notice ne simule pas Liquid Glass.</span
              >
            </div>
            <template #states
              ><p>Repos ; cursor-lit par le renderer partagé.</p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-liquid-overlay-${theme.id}`"
            component-id="liquid-overlay"
            contract-id="liquidOverlay"
            :theme-id="theme.id"
            specimen-label="APERÇU"
            @foundation-navigate="navigateFoundation"
            ><LiquidOverlaySpecimen :theme="theme.id" />
            <template #states
              ><p>Ouvert ; cursor-lit par le renderer partagé.</p></template
            ></CatalogComponentCard
          >
        </div>
      </section>
      <section
        :id="`catalog-${theme.id}-frost-accent-lab`"
        class="catalog-section catalog-accent-lab"
      >
        <header class="catalog-section-heading">
          <div>
            <p class="catalog-eyebrow">CONTRAT STABLE</p>
            <h3>Frost accentué</h3>
          </div>
          <p>
            STABLE : extension générique du Frost à base colorée opaque, sans
            glow CSS extérieur. L'émission générique n'est jamais simulée dans
            le catalogue.
          </p>
        </header>
        <div class="catalog-accent-lab-grid">
          <DcFrostPanel as="article" :surface="false" class="catalog-accent-lab-card">
            <header><strong>A — neutre / inactive</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost as="button" aria-label="Specimen Frost inactif">Sans profil actif</DcColoredFrost>
            <p>Fond et liseré Frost neutres ; aucun profil résolu, aucun marqueur d’émetteur, aucune émission.</p>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-accent-lab-card">
            <header><strong>A2 — neutre pressable</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost as="button" type="button" pressable aria-label="Specimen Frost neutre pressable">Sans profil actif</DcColoredFrost>
            <p>Repos et hover identiques au neutre passif. Tab pour Focus ; maintenir le clic ou Espace pour le pressed neutre, puis relâcher. Aucune sélection persistante.</p>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-accent-lab-card">
            <header><strong>A3 — pressed neutre (témoin)</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost as="button" type="button" pressable pressed aria-label="Specimen Frost neutre pressed">Sans profil actif</DcColoredFrost>
            <p>Témoin de comparaison figé uniquement dans le catalogue : pigment pressed commun, liseré et ombre inchangés. Ce n’est pas un toggle.</p>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-accent-lab-card">
            <header><strong>B — icon-dominant affirmé</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost as="button" :profile="accentProfiles.iconDominant" accent-level="asserted" aria-label="Specimen profil icon dominant affirmé">Profil résolu</DcColoredFrost>
            <p>Base colorée opaque commune, radial fixe 118 × 118 px, pigment 15 % sombre / 12 % clair et stop transparent 73 %. Aucun glow CSS extérieur.</p>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-accent-lab-card">
            <header><strong>C — set-dominant teinté</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost as="button" :profile="accentProfiles.setDominant" accent-level="tinted" aria-label="Specimen profil set dominant teinté">Profil associé</DcColoredFrost>
            <p>Même fond accentué, mais liseré Frost neutre et aucun marqueur d’émetteur.</p>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-accent-lab-card">
            <header><strong>D — preset-gradient actif</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost as="button" :profile="accentProfiles.presetGradient" accent-level="asserted" aria-label="Specimen preset gradient affirmé">Preset résolu</DcColoredFrost>
            <p>Trois couleurs résolues : base neutre, influences spatiales cyan/rose et une seule arête physique de 1 px.</p>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-accent-lab-card">
            <header><strong>E — pressed actif opt-in</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost as="button" :profile="accentProfiles.iconDominant" accent-level="asserted" pressed aria-label="Specimen accent pressed">Même profil intensifié</DcColoredFrost>
            <p>Recette intensifiée disponible uniquement pour une surface momentanément pressable : radial 124 × 124 px, pigment 36 % sombre / 30 % clair. Un toggle persistant ne l’emploie pas.</p>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-accent-lab-card">
            <header><strong>F — focus clavier actif</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost as="button" :profile="accentProfiles.setDominant" accent-level="asserted" aria-label="Specimen Frost accentué focusable">Tabuler ici</DcColoredFrost>
            <p>Au focus clavier, Focus remplace le seul liseré accentué. Aucun second contour ni ring.</p>
          </DcFrostPanel>
          <DcFrostPanel as="article" :surface="false" class="catalog-accent-lab-card">
            <header><strong>G — état Danger prioritaire</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost as="button" :profile="accentProfiles.presetGradient" accent-level="asserted" semantic-state="danger" pressable aria-label="Specimen Frost accentué danger temporaire">État invalide</DcColoredFrost>
            <p>Danger masque temporairement la topologie du profil : un champ homogène et un seul liseré Danger, sans émetteur. À sa sortie, le preset sous-jacent revient intact.</p>
          </DcFrostPanel>
        </div>
        <div class="catalog-accent-lab-notice">
          <strong>Émission extérieure</strong>
          <span>Non représentée volontairement : la primitive expose des marqueurs et couleurs d’émetteur génériques au renderer partagé. Un preset peut projeter ses couleurs spatiales sans modifier portée ni intensité ; ces paramètres appartiennent exclusivement au renderer. Aucun glow ou faux halo extérieur n’est créé en CSS.</span>
        </div>
      </section>
      <section :id="`catalog-${theme.id}-frost-selectable`" class="catalog-section" :data-dc-theme="theme.id">
        <header class="catalog-section-heading">
          <div>
            <p class="catalog-eyebrow">CONTRAT EXPÉRIMENTAL · QA HUMAINE REQUISE</p>
            <h3>Surface Frost neutre à sélection persistante</h3>
          </div>
          <p>Extension contrôlée de DcColoredFrost. Le contenu et les dimensions viennent du consumer ; aucun layout métier n’est inclus.</p>
        </header>
        <CatalogComponentCard
          :id="`component-frost-selectable-surface-${theme.id}`"
          component-id="frost-selectable-surface"
          contract-id="frostSelectableSurface"
          :theme-id="theme.id"
          name="Surface Frost sélectionnable — expérimental"
          specimen-label="QA humaine en attente"
          @foundation-navigate="navigateFoundation"
        >
          <div class="catalog-selectable-demo">
            <DcColoredFrost
              selectable
              pressable
              :selected="selectedSurface[theme.id]"
              class="catalog-selectable-surface"
              aria-describedby="catalog-selectable-surface-description"
              @click="toggleSelectedSurface(theme.id)"
            >
              <span class="catalog-selectable-media" aria-hidden="true">48</span>
              <span class="catalog-selectable-copy">
                <strong>Surface de démonstration</strong>
                <span>Contenu générique · métadonnée</span>
              </span>
            </DcColoredFrost>
            <p id="catalog-selectable-surface-description">Exemple générique de surface sélectionnable, sans contenu métier.</p>
            <DcColoredFrost
              selectable
              selected
              disabled
              class="catalog-selectable-surface catalog-selectable-surface--disabled"
              aria-label="Surface sélectionnée et désactivée — spécimen"
            >
              <span class="catalog-selectable-media" aria-hidden="true">48</span>
              <span class="catalog-selectable-copy">
                <strong>Exemple désactivé</strong>
                <span>Selected reste distinct de disabled</span>
              </span>
            </DcColoredFrost>
          </div>
          <template #states>
            <p>Tabuler, puis activer avec Entrée/Espace : le parent contrôle aria-pressed. Le relâchement du pressed ne perd pas la sélection.</p>
          </template>
        </CatalogComponentCard>
      </section>
      <section :id="`catalog-${theme.id}-actions`" class="catalog-section">
        <header class="catalog-section-heading">
          <div>
            <p class="catalog-eyebrow">ACTIONS</p>
            <h3>DcAction</h3>
          </div>
          <p>
            Hover est fonctionnel mais visuellement identique au repos ; pressed
            est le feedback transitoire.
          </p>
        </header>
        <div class="catalog-grid">
          <CatalogComponentCard
            :id="`component-action-icon-${theme.id}`"
            component-id="frost-action"
            contract-id="actionIcon"
            name="DcAction icon neutre"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcAction aria-label="Fermer — specimen live"
                ><span class="material-icons">close</span></DcAction
              ><span>Cliquer, survoler, puis tabuler.</span>
            </div>
            <template #states
              ><div class="catalog-state-grid">
                <span>Repos / hover</span
                ><DcAction aria-label="Fermer"
                  ><span class="material-icons">close</span></DcAction
                ><span>Pressed</span
                ><DcAction class="q-btn--active" aria-label="Pressed"
                  ><span class="material-icons">close</span></DcAction
                ><span>Disabled</span
                ><DcAction disabled aria-label="Disabled"
                  ><span class="material-icons">close</span></DcAction
                >
              </div></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-action-icon-dense-${theme.id}`"
            component-id="frost-action"
            contract-id="actionIconDense"
            name="DcAction icon dense"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcAction density="dense" aria-label="Options" data-app-tooltip="Options"
                ><span class="material-icons">more_horiz</span></DcAction
              ><span>28 × 28 px ; glyph 20 × 20 px.</span>
            </div>
            <template #states
              ><div class="catalog-state-grid">
                <span>Repos / hover / tooltip</span
                ><DcAction density="dense" aria-label="Options"
                  ><span class="material-icons">more_horiz</span></DcAction
                ><span>Pressed</span
                ><DcAction density="dense" class="q-btn--active" aria-label="Pressed"
                  ><span class="material-icons">more_horiz</span></DcAction
                ><span>Disabled</span
                ><DcAction density="dense" disabled aria-label="Disabled"
                  ><span class="material-icons">more_horiz</span></DcAction
                >
              </div></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-action-destructive-${theme.id}`"
            component-id="frost-action"
            contract-id="actionDestructive"
            name="DcAction icon destructive"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcAction tone="destructive" aria-label="Supprimer"
                ><span class="material-icons">delete</span></DcAction
              ><span>Même shell, foreground seul destructif.</span>
            </div>
            <template #states
              ><p>
                Repos, hover, focus, pressed et disabled : contrat DcAction
                partagé.
              </p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-action-text-${theme.id}`"
            component-id="frost-action"
            contract-id="actionText"
            name="DcAction text neutre"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcAction variant="text" aria-label="Copier"
                ><span class="material-icons">content_copy</span
                ><span>Copier</span></DcAction
              ><span>Largeur au contenu.</span>
            </div>
            <template #states
              ><div class="catalog-state-grid">
                <span>Repos / hover</span
                ><DcAction variant="text"
                  ><span class="material-icons">content_copy</span
                  ><span>Copier</span></DcAction
                ><span>Pressed</span
                ><DcAction variant="text" class="q-btn--active"
                  ><span class="material-icons">content_copy</span
                  ><span>Copier</span></DcAction
                ><span>Disabled</span
                ><DcAction variant="text" disabled
                  ><span class="material-icons">content_copy</span
                  ><span>Copier</span></DcAction
                >
              </div></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-inline-action-${theme.id}`"
            component-id="inline-action"
            contract-id="inlineAction"
            name="Action texte inline"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><InlineActionSpecimen />
            <template #states><p>Enabled ; hover et active stables ; focus-visible clavier. Aucun disabled.</p></template>
            </CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-action-text-compact-colored-${theme.id}`"
            component-id="frost-action"
            contract-id="actionTextCompactColored"
            name="DcAction text compacte Danger"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcAction variant="text" density="dense" material="colored" semantic-state="danger" aria-label="Voir les alertes"
                ><span class="material-icons">error_outline</span
                ><span>Alertes (1)</span></DcAction
              ><span>État visuel Danger, action informative non destructive.</span>
            </div>
            <template #states
              ><div class="catalog-state-grid">
                <span>Repos / hover</span
                ><DcAction variant="text" density="dense" material="colored" semantic-state="danger" aria-label="Alertes"
                  ><span class="material-icons">error_outline</span
                  ><span>Alertes (1)</span></DcAction
                ><span>Pressed</span
                ><DcAction variant="text" density="dense" material="colored" semantic-state="danger" class="dc-frost-colored--pressed" aria-label="Pressed"
                  ><span class="material-icons">error_outline</span
                  ><span>Alertes (1)</span></DcAction
                ><span>Focus clavier</span
                ><DcAction variant="text" density="dense" material="colored" semantic-state="danger" aria-label="Focus clavier"
                  ><span class="material-icons">error_outline</span
                  ><span>Alertes (1)</span></DcAction
                >
              </div></template
            ></CatalogComponentCard
          >
        </div>
      </section>
      <section :id="`catalog-${theme.id}-controls`" class="catalog-section">
        <header class="catalog-section-heading">
          <div>
            <p class="catalog-eyebrow">CHAMPS ET CONTRÔLES</p>
            <h3>Contrats interactifs couverts</h3>
          </div>
        </header>
        <div class="catalog-grid">
          <CatalogComponentCard
            :id="`component-field-search-${theme.id}`"
            component-id="frost-field"
            contract-id="fieldSearch"
            name="DcField search"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><DcQuasarFieldAdapter
              v-model="catalogSearchQuery[theme.id]"
              variant="search"
              dense
              standout
              clearable
              placeholder="Rechercher…"
              aria-label="Recherche — specimen live"
              ><template #prepend
                ><q-icon name="search" /></template></DcQuasarFieldAdapter
            ><template #states
              ><p>
                Repos, hover neutre et focus réel. Disabled non stabilisé.
              </p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-field-number-dense-${theme.id}`"
            component-id="frost-field"
            contract-id="fieldNumberDense"
            name="DcField number dense — capacité 3"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcField
                v-model="catalogDenseNumber[theme.id]"
                variant="number-dense"
                type="number"
                min="0"
                max="995"
                aria-label="Valeur numérique dense — specimen live"
              />
              <span>Saisir 7, 75, 750 ou 995.</span>
            </div>
            <template #states
              ><div class="catalog-number-dense-states">
                <span>Largeur extérieure</span><strong>48 px</strong>
                <span>Hauteur extérieure</span><strong>28 px</strong>
                <span>Padding horizontal</span><strong>8 px × 2</strong>
                <span>Focus</span><strong>Liseré Focus au clavier</strong>
              </div></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-field-text-${theme.id}`"
            component-id="frost-field"
            contract-id="fieldText"
            name="DcField text"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcField
                v-model="catalogTextField[theme.id]"
                class="catalog-text-field"
                variant="text"
                placeholder="Texte"
                aria-label="Champ texte — specimen live"
              />
              <span>28 px ; sa largeur reste fournie par l’hôte.</span>
            </div>
            <template #states
              ><p>Repos et focus clavier ; aucun radial ni ombre.</p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-item-action-${theme.id}`"
            component-id="item-action"
            contract-id="itemAction"
            name="DcItemAction · expérimental"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcItemAction aria-label="Ouvrir un élément de catalogue — specimen live">
                <template #media><span class="material-icons" aria-hidden="true">inventory_2</span></template>
                Élément du catalogue
                <template #metadata>Métadonnée générique</template>
                <template #trailing><span class="material-icons" aria-hidden="true">arrow_forward</span></template>
              </DcItemAction>
            </div>
            <template #states
              ><p>
                Action native sans surface. API et projection médias restent
                expérimentales, sans certification runtime.
              </p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-check-control-${theme.id}`"
            component-id="frost-check-control"
            contract-id="checkControl"
            name="DcCheckControl · expérimental"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcCheckControl
                v-model="catalogCheckControl[theme.id]"
                aria-label="Case à cocher expérimentale — specimen live"
              />
              <span>État {{ catalogCheckControl[theme.id] ? "coché" : "non coché" }} · revue visuelle requise.</span>
            </div>
            <template #states
              ><p>
                API booléenne native ; taille, rayon, coche et rendu restent
                expérimentaux. Ce specimen ne vaut pas promotion ni
                certification.
              </p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-scroll-area-${theme.id}`"
            component-id="scroll-area"
            contract-id="scrollArea"
            name="DcScrollArea"
            :theme-id="theme.id"
            class="catalog-scroll-component"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-scroll-specimens">
              <section class="catalog-scroll-specimen">
                <strong>Vertical · gap 8 · overflow</strong>
                <DcScrollArea axis="vertical" :gap="8" label="Specimen scroll vertical gap 8" class="catalog-scroll-area catalog-scroll-area--vertical">
                  <div class="catalog-scroll-content"><div v-for="index in 8" :key="`vertical-8-${index}`" class="catalog-scroll-row">Ligne {{ index }}</div></div>
                </DcScrollArea>
              </section>
              <section class="catalog-scroll-specimen">
                <strong>Vertical · gap 14 · overflow</strong>
                <DcScrollArea axis="vertical" :gap="14" label="Specimen scroll vertical gap 14" class="catalog-scroll-area catalog-scroll-area--vertical">
                  <div class="catalog-scroll-content"><div v-for="index in 8" :key="`vertical-14-${index}`" class="catalog-scroll-row">Ligne {{ index }}</div></div>
                </DcScrollArea>
              </section>
              <section class="catalog-scroll-specimen">
                <strong>Horizontal · gap 8 · overflow</strong>
                <DcScrollArea axis="horizontal" :gap="8" label="Specimen scroll horizontal gap 8" class="catalog-scroll-area catalog-scroll-area--horizontal">
                  <div class="catalog-scroll-horizontal-content">Défilement horizontal neutre — contenu volontairement plus long que le viewport.</div>
                </DcScrollArea>
              </section>
              <section class="catalog-scroll-specimen">
                <strong>Sans overflow</strong>
                <DcScrollArea axis="vertical" :gap="14" label="Specimen scroll sans overflow" class="catalog-scroll-area catalog-scroll-area--short">
                  <div class="catalog-scroll-content"><div class="catalog-scroll-row">Aucune scrollbar rendue.</div></div>
                </DcScrollArea>
              </section>
            </div>
            <ScrollAreaSpecimens />
            <template #states><p>Rail par défaut : molette, clavier et pouce draggable. Edge-fade : tester haut/milieu/bas, mutations et parcours Tab dans les contrôles réels. À 64 px ou moins, seul le masque est neutralisé.</p></template
          ></CatalogComponentCard
          ><section :id="`catalog-${theme.id}-scroll-edge-lab`" class="catalog-section catalog-edge-blur-scroll-section">
            <EdgeBlurScrollLab />
          </section>
          ><CatalogComponentCard
            :id="`component-segmented-choice-${theme.id}`"
            component-id="segmented-choice"
            contract-id="segmentedChoice"
            name="DcSegmentedChoice"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcSegmentedChoice
                class="catalog-segmented-choice"
                :model-value="catalogSegmentedChoice[theme.id]"
                :options="segmentedChoiceOptions"
                aria-label="Choix exclusif — specimen live"
                @update:model-value="catalogSegmentedChoice[theme.id] = $event"
              />
              <span>Choix exclusif ; Tab puis flèches, Début ou Fin.</span>
            </div>
            <template #states
              ><p>Option selected colorée, rim externe unique et Focus clavier.</p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-compact-labeled-number-${theme.id}`"
            component-id="compact-labeled-number"
            contract-id="compactLabeledNumber"
            name="DcCompactLabeledNumber"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcCompactLabeledNumber class="catalog-compact-labeled-number">
                <template #label>Libellé</template>
                <input
                  v-model="catalogCompactLabeledNumber[theme.id]"
                  type="number"
                  min="1"
                  max="200"
                  aria-label="Valeur compacte libellée — specimen live"
                >
              </DcCompactLabeledNumber>
              <span>Une coque ; valeur capacité 3 sans séparateur.</span>
            </div>
            <template #states
              ><p>Repos et focus-within ; aucun shell interne, ombre ou radial.</p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-compact-control-${theme.id}`"
            component-id="frost-compact-control"
            contract-id="compactControl"
            name="DcCompactControl"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcCompactControl
                depth="stacked"
                :aria-pressed="selectedCompact[theme.id]"
                @click="selectedCompact[theme.id] = !selectedCompact[theme.id]"
                >Terre</DcCompactControl
              ><span>Cliquer pour basculer selected.</span>
            </div>
            <template #states
              ><div class="catalog-state-grid">
                <span>Base</span><DcCompactControl>+</DcCompactControl
                ><span>Stacked</span
                ><DcCompactControl depth="stacked">+</DcCompactControl
                ><span>Selected</span
                ><DcCompactControl depth="stacked" aria-pressed="true"
                  >+</DcCompactControl
                ><span>Disabled</span
                ><DcCompactControl disabled>+</DcCompactControl>
              </div></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-compact-rack-${theme.id}`"
            component-id="frost-compact-rack"
            contract-id="compactRack"
            name="DcCompactRack"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><DcCompactRack class="catalog-rack-live"
              ><DcCompactControl depth="stacked">A</DcCompactControl
              ><DcCompactControl depth="stacked" aria-pressed="true"
                >B</DcCompactControl
              ></DcCompactRack
            ><template #states
              ><p>
                Support passif ; les enfants portent base, stacked ou selected.
              </p></template
            ></CatalogComponentCard
          >
        </div>
      </section>
      <section :id="`catalog-${theme.id}-dense-data`" class="catalog-section catalog-dense-data">
        <header class="catalog-section-heading">
          <div>
            <p class="catalog-eyebrow">COMPOSITION STABLE</p>
            <h3>Données denses et compteurs</h3>
          </div>
          <p>
            Hiérarchie réutilisable de données répétitives ; elle ne porte ni
            grille métier, ni texte, ni interaction d’un écran hôte.
          </p>
        </header>
        <DcFrostPanel as="article" :surface="false" class="catalog-dense-data-specimen">
          <div class="catalog-dense-data-grid" aria-label="Hiérarchie de données générique">
            <header class="catalog-dense-data-grid-heading dc-dense-data-heading">
              <span>Valeur</span><span>Base</span><span>Réserve</span>
            </header>
            <div class="catalog-dense-data-row">
              <span class="dc-dense-data-label">Libellé générique</span>
              <strong class="dc-dense-data-value">395</strong>
              <span class="dc-dense-data-label">Unité</span>
            </div>
            <div class="catalog-dense-data-row">
              <span class="dc-dense-data-label">Autre libellé</span>
              <strong class="dc-dense-data-value">100</strong>
              <span class="dc-dense-data-label">État</span>
            </div>
            <footer class="catalog-dense-data-grid-footer">
              <span class="dc-dense-data-footer-label">Budget disponible</span>
              <strong class="dc-dense-data-budget">0 / 995</strong>
              <span class="dc-dense-data-label">Ratio métier</span>
            </footer>
          </div>
        </DcFrostPanel>
        <DcFrostPanel as="article" :surface="false" class="catalog-dense-stat-line-specimen" aria-label="Ligne de statistique dense">
          <div class="dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5">
            <span class="dc-dense-stat-line__icon"><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">favorite</span></span>
            <strong class="dc-dense-data-value dc-dense-stat-line__value">99 999</strong>
            <span class="dc-dense-data-label dc-dense-stat-line__label">Libellé résiduel</span>
          </div>
          <div class="dc-dense-stat-line" data-dense-stat-line-icon-track="roomy" data-dense-stat-line-value-capacity="capacity-4">
            <span class="dc-dense-stat-line__icon"><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">shield</span></span>
            <strong class="dc-dense-data-value dc-dense-stat-line__value">9 999</strong>
            <span class="dc-dense-data-label dc-dense-stat-line__label">Piste roomy</span>
          </div>
        </DcFrostPanel>
        <DcFrostPanel as="article" :surface="false" class="catalog-dense-stat-readout dc-dense-stat-readout dc-dense-stat-readout__grid" aria-label="Relevé de statistiques dense">
          <div class="dc-dense-stat-readout__column">
            <div class="dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" data-dense-stat-state="normal">
              <span class="dc-dense-stat-line__icon"><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">favorite</span></span><strong class="dc-dense-data-value dc-dense-stat-line__value">99 999</strong><span class="dc-dense-data-label dc-dense-stat-line__label">Normal</span>
            </div>
            <div class="dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" data-dense-stat-state="buff">
              <span class="dc-dense-stat-line__icon"><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">bolt</span></span><strong class="dc-dense-data-value dc-dense-stat-line__value">12</strong><span class="dc-dense-data-label dc-dense-stat-line__label">Buff</span>
            </div>
          </div>
          <div class="dc-dense-stat-readout__column">
            <div class="dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" data-dense-stat-state="capped">
              <span class="dc-dense-stat-line__icon"><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">shield</span></span><strong class="dc-dense-data-value dc-dense-stat-line__value">51</strong><span class="dc-dense-data-label dc-dense-stat-line__label">Capped</span>
            </div>
            <div class="dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" data-dense-stat-state="negative">
              <span class="dc-dense-stat-line__icon"><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">remove_circle</span></span><strong class="dc-dense-data-value dc-dense-stat-line__value">-9 999</strong><span class="dc-dense-data-label dc-dense-stat-line__label">Negative</span>
            </div>
          </div>
        </DcFrostPanel>
        <p class="catalog-dense-data-links">
          Fondations consommées : <a href="#foundation-type-label-ui">Label UI</a>
          · <a href="#foundation-type-content-ui">Contenu UI</a>
          · <a href="#foundation-text-muted">Texte secondaire</a>
          · <a href="#foundation-text-primary">Texte principal</a>
          · <a href="#foundation-numeric-tabular">Chiffres tabulaires</a>
          · <a href="#foundation-data-state-negative">Negative</a>
          · <a href="#foundation-data-state-capped">Capped</a>
          · <a href="#foundation-data-state-buff">Buff</a>.
        </p>
      </section>
      <section :id="`catalog-${theme.id}-tooltips`" class="catalog-section">
        <header class="catalog-section-heading">
          <div>
            <p class="catalog-eyebrow">TOOLTIPS</p>
            <h3>Frost Tooltip simple</h3>
          </div>
          <p>Les familles riches restent explicitement hors contrat.</p>
        </header>
        <div class="catalog-grid">
          <CatalogComponentCard
            :id="`component-tooltip-${theme.id}`"
            component-id="frost-tooltip"
            contract-id="tooltip"
            name="Aide d’action"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-tooltip-trigger">
              <DcAction
                :aria-describedby="
                  actionTooltipVisible[theme.id]
                    ? `catalog-action-tooltip-${theme.id}`
                    : undefined
                "
                @pointerenter="setTooltipPresence('action', theme.id, 'trigger', true)"
                @pointerleave="setTooltipPresence('action', theme.id, 'trigger', false)"
                @focus="setTooltipPresence('action', theme.id, 'focus', true)"
                @blur="setTooltipPresence('action', theme.id, 'focus', false)"
                ><span class="material-icons">info</span></DcAction
              ><DcTooltip
                v-if="actionTooltipVisible[theme.id]"
                :id="`catalog-action-tooltip-${theme.id}`"
                class="catalog-tooltip"
                @pointerenter="setTooltipPresence('action', theme.id, 'surface', true)"
                @pointerleave="setTooltipPresence('action', theme.id, 'surface', false)"
                >Copie la valeur sélectionnée dans le presse-papiers.</DcTooltip
              ><span v-else>Survoler ou tabuler sur l’action.</span>
            </div>
            <template #states
              ><p>
                Persiste au survol du déclencheur ou de la surface ; reste passive.
              </p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-tooltip-disabled-${theme.id}`"
            component-id="frost-tooltip"
            contract-id="tooltip"
            name="Explication disabled"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-tooltip-trigger">
              <span
                class="catalog-disabled-tooltip-anchor"
                @pointerenter="setTooltipPresence('disabled', theme.id, 'trigger', true)"
                @pointerleave="setTooltipPresence('disabled', theme.id, 'trigger', false)"
                ><DcAction disabled
                  ><span class="material-icons">save</span></DcAction
                ></span
              ><DcTooltip
                v-if="disabledTooltipVisible[theme.id]"
                class="catalog-tooltip"
                @pointerenter="setTooltipPresence('disabled', theme.id, 'surface', true)"
                @pointerleave="setTooltipPresence('disabled', theme.id, 'surface', false)"
                >Aucune modification à sauvegarder</DcTooltip
              ><span v-else>Survoler la zone disabled.</span>
            </div>
            <template #states
              ><p>
                Disabled réel ; aide conditionnelle via son ancre non
                actionnable.
              </p></template
            ></CatalogComponentCard
          >
        </div>
      </section>
      <section :id="`catalog-${theme.id}-templates`" class="catalog-section">
        <header class="catalog-section-heading">
          <div>
            <p class="catalog-eyebrow">MENUS ET TEMPLATES</p>
            <h3>Compositions connues</h3>
          </div>
        </header>
        <div class="catalog-grid">
          <CatalogComponentCard
            :id="`component-context-menu-${theme.id}`"
            component-id="context-menu"
            contract-id="contextMenu"
            name="DcContextMenu"
            :theme-id="theme.id"
            specimen-label="INTERACTION"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcAction
                :aria-expanded="contextMenuOpen[theme.id]"
                @click="contextMenuOpen[theme.id] = !contextMenuOpen[theme.id]"
                ><span class="material-icons">more_horiz</span></DcAction
              ><span>{{
                contextMenuOpen[theme.id]
                  ? "Structure ouverte ; matériau réel dans le témoin Liquid Overlay, mode menu."
                  : "Ouvrir la structure du menu."
              }}</span>
            </div>
            <template #states
              ><p>
                Fermé / ouvert ; déclencheur et lignes d’action sont des
                contrats séparés.
              </p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-menu-action-${theme.id}`"
            component-id="menu-action"
            contract-id="menuAction"
            name="DcMenuAction"
            :theme-id="theme.id"
            specimen-label="ÉTATS TESTABLES"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-menu-action-list">
              <DcMenuAction icon="restart_alt" label="Action de menu" />
              <DcMenuAction label="Action sans icône" />
              <DcMenuAction icon="delete" label="Supprimer" destructive />
              <DcMenuAction icon="block" label="Action indisponible" disabled />
            </div>
            <template #states
              ><p>
                Repos, hover, focus-visible, pressed, disabled et destructive B ;
                aucune ombre, ripple ni cursor light.
              </p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-overlay-dialog-${theme.id}`"
            component-id="overlay-dialog"
            contract-id="overlayDialog"
            name="DcOverlayDialog"
            :theme-id="theme.id"
            specimen-label="APERÇU"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-liquid-notice">
              <strong
                >Témoin Liquid Overlay · mode dialog</strong
              ><span
                >Le témoin de la section Surfaces monte ce template avec le
                renderer partagé, un champ et un scroll imbriqué.</span
              >
            </div>
            <template #states
              ><p>Fermé / ouvert dans la composition applicative.</p></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-workspace-overlay-${theme.id}`"
            component-id="workspace-overlay"
            contract-id="workspaceOverlay"
            name="DcWorkspaceOverlay"
            :theme-id="theme.id"
            specimen-label="APERÇU"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-liquid-notice">
              <strong
                >Témoin Liquid Overlay · mode workspace</strong
              ><span
                >Le témoin de la section Surfaces montre le voile du grand
                workspace sans filtrer son contenu.</span
              >
            </div>
            <template #states
              ><p>
                Fermé / ouvert ; cursor-lit dans le renderer partagé.
              </p></template
            ></CatalogComponentCard
          >
        </div>
      </section>
    </section>
    <section id="catalog-registry" class="catalog-section">
      <header class="catalog-section-heading">
        <div>
          <p class="catalog-eyebrow">REGISTRE</p>
          <h2>Contrats machine-readable</h2>
        </div>
        <p>
          Le registre encode les primitives et leurs fondations effectivement
          consommées.
        </p>
      </header>
      <div class="catalog-registry-list">
        <DcFrostPanel
          v-for="entry in UI_CATALOG"
          :key="entry.id"
          as="article"
          :surface="false"
          class="catalog-registry-row"
          ><div>
            <h3>{{ entry.id }}</h3>
            <p>{{ entry.role }} · {{ entry.material }}</p>
          </div>
          <div>
            <span class="catalog-status" :data-status="entry.status">{{
              statusLabel(entry.status)
            }}</span>
            <p>
              Fondations :
              <template
                v-for="(foundationId, index) in entry.foundationRefs"
                :key="foundationId"
                ><a
                  :href="`#foundation-${foundationId}`"
                  @click.prevent="
                    navigateFoundation({ foundationId, event: $event })
                  "
                  >{{ foundation(foundationId)?.name }}</a
                ><span v-if="index < entry.foundationRefs.length - 1">
                  ·
                </span></template
              >
            </p>
          </div></DcFrostPanel
        >
      </div>
    </section>
    <section id="catalog-work" class="catalog-section">
      <header class="catalog-section-heading">
        <div>
          <p class="catalog-eyebrow">PÉRIMÈTRES NON PROMUS</p>
          <h2>Références de chantier</h2>
        </div>
      </header>
      <div class="catalog-work-list">
        <DcFrostPanel
          v-for="entry in workReferences"
          :key="entry.name"
          as="article"
          :surface="false"
          class="catalog-work-row"
          ><div>
            <h3>{{ entry.name }}</h3>
            <p>{{ entry.note }}</p>
          </div>
          <span class="catalog-status" :data-status="entry.status">{{
            statusLabel(entry.status)
          }}</span></DcFrostPanel
        >
      </div>
    </section>
  </main>
</template>

<style scoped>
.dc-ui-catalog {
  min-height: 100vh;
  padding: calc(var(--dc-space-panel) * 2);
  color: var(--dc-text);
  background: var(--dc-catalog-backdrop);
  font-family: var(--dc-font-ui);
}
:global(html:has(.dc-ui-catalog)),
:global(body:has(.dc-ui-catalog)) {
  min-height: 100%;
  background: var(--dc-catalog-backdrop);
}
:global(body:has(.dc-ui-catalog)) {
  overflow-x: hidden;
  overflow-y: auto;
}
.catalog-heading,
.catalog-section {
  width: min(1200px, 100%);
  margin-inline: auto;
}
.catalog-heading {
  margin-bottom: calc(var(--dc-space-panel) * 2);
}
.catalog-heading h1,
.catalog-heading p,
.catalog-section h2,
.catalog-section h3,
.catalog-section h4,
.catalog-section h5,
.catalog-section p {
  margin-top: 0;
}
.catalog-heading h1,
.catalog-section-heading h2,
.catalog-section-heading h3,
.catalog-foundation h4 {
  font: var(--dc-type-heading);
}
.catalog-heading > p,
.catalog-section-heading > p,
.catalog-component-role,
.catalog-component-states p,
.catalog-work-row p,
.catalog-registry-row p {
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-navigation {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dc-space-content);
  margin-top: var(--dc-space-panel);
}
.catalog-navigation a,
.catalog-registry-row a {
  color: var(--dc-text);
  font: var(--dc-type-compact);
  text-decoration: none;
}
.catalog-status-legend {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: var(--dc-space-content);
  margin-top: var(--dc-space-panel);
}
.catalog-status-legend dd {
  margin: 4px 0 0;
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-status {
  display: inline-block;
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-status[data-status="stable"] {
  color: var(--dc-text);
}
.catalog-status[data-status="legacy"] {
  color: var(--dc-danger);
}
.catalog-section {
  margin-bottom: calc(var(--dc-space-panel) * 3);
}
.catalog-theme {
  margin-bottom: calc(var(--dc-space-panel) * 3);
  padding: calc(var(--dc-space-panel) * 2);
  color: var(--dc-text);
  background: var(--dc-catalog-backdrop);
}
.catalog-theme > .catalog-section,
.catalog-theme > .catalog-section-heading {
  width: min(1200px, 100%);
  margin-inline: auto;
}
.catalog-section-heading {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(260px, 420px);
  align-items: end;
  gap: var(--dc-space-panel);
  margin-bottom: var(--dc-space-panel);
}
.catalog-eyebrow {
  margin: 0;
  color: var(--dc-text-muted);
  font: 900 10px/1 var(--dc-font-ui);
  letter-spacing: 0.08em;
}
.catalog-grid,
.catalog-foundation-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--dc-space-panel);
}
.catalog-foundation-group {
  margin-top: calc(var(--dc-space-panel) * 2);
}
.catalog-foundation-group > h3 {
  font: var(--dc-type-heading);
}
.catalog-foundation,
.catalog-component,
.catalog-registry-row,
.catalog-work-row {
  padding: var(--dc-space-content);
}
.catalog-foundation[data-highlight] {
  border-color: var(--dc-focus);
}
.catalog-foundation > .catalog-status {
  margin-top: 4px;
}
.catalog-foundation-details {
  display: grid;
  gap: var(--dc-space-content);
  margin: var(--dc-space-content) 0 0;
}
.catalog-foundation-details div {
  display: grid;
  gap: 2px;
}
.catalog-foundation-details dt {
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-foundation-details dd {
  margin: 0;
  font: var(--dc-type-body);
}
.catalog-foundation-details a {
  color: var(--dc-text);
}
.catalog-secondary {
  display: block;
  color: var(--dc-text-muted);
}
.catalog-typography-specimen,
.catalog-swatch,
.catalog-live-inline,
.catalog-tooltip-trigger,
.catalog-rack-live {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--dc-space-content);
  margin-top: var(--dc-space-content);
}
.catalog-typography-specimen > span,
.catalog-live-inline > span,
.catalog-tooltip-trigger > span {
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-typography-specimen p {
  margin: 0;
}
.catalog-swatch span {
  width: 26px;
  height: 26px;
  border: 1px solid var(--dc-frost-rim);
  border-radius: var(--dc-radius-compact);
}
.catalog-swatch code {
  font: var(--dc-type-body);
}
.catalog-liquid-notice {
  display: grid;
  gap: 4px;
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-component-specimen {
  margin-top: var(--dc-space-content);
}
.catalog-live-surface {
  display: grid;
  gap: 4px;
  padding: var(--dc-space-content);
}
.catalog-live-surface span {
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-component-states {
  margin-top: var(--dc-space-content);
}
.catalog-component-states h5 {
  margin-bottom: 4px;
  font: var(--dc-type-heading);
}
.catalog-state-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--dc-space-content);
}
.catalog-state-grid > span {
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-number-dense-states {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--dc-space-content);
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-scroll-specimens {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--dc-space-content);
}
:deep(.catalog-scroll-component) { grid-column: 1 / -1; }
.catalog-scroll-specimen {
  display: grid;
  min-width: 0;
  gap: var(--dc-space-content);
}
.catalog-scroll-specimen > strong,
.catalog-scroll-row,
.catalog-scroll-horizontal-content {
  color: var(--dc-text);
  font: var(--dc-type-body);
}
.catalog-scroll-area {
  width: 100%;
  border: var(--dc-material-border-width) solid var(--dc-frost-rim);
  border-radius: var(--dc-radius-action);
  background: var(--dc-frost-base);
}
.catalog-scroll-area--vertical { height: calc(var(--dc-control-compact-height) + var(--dc-control-compact-height) + var(--dc-control-compact-height) + var(--dc-space-content) + var(--dc-space-content) + var(--dc-space-content) + var(--dc-space-content)); }
.catalog-scroll-area--horizontal { height: calc(var(--dc-control-compact-height) + var(--dc-space-content) + var(--dc-space-content)); }
.catalog-scroll-area--short { height: calc(var(--dc-control-compact-height) + var(--dc-space-panel) + var(--dc-space-panel) + var(--dc-material-border-width) + var(--dc-material-border-width)); }
.catalog-scroll-row { height: var(--dc-control-compact-height); }
.catalog-scroll-content { display: grid; gap: var(--dc-space-content); }
.catalog-scroll-horizontal-content { width: max-content; white-space: nowrap; }
.catalog-number-dense-states > strong {
  color: var(--dc-text);
  font: var(--dc-type-data);
  text-align: right;
}
.catalog-tooltip {
  max-width: min(320px, 100%);
  padding: 10px 12px;
}
.catalog-disabled-tooltip-anchor {
  display: inline-flex;
}
.catalog-return-row {
  margin-bottom: var(--dc-space-panel);
}
.catalog-registry-list,
.catalog-work-list {
  display: grid;
  gap: var(--dc-space-content);
}
.catalog-registry-row,
.catalog-work-row {
  display: flex;
  justify-content: space-between;
  align-items: start;
  gap: var(--dc-space-panel);
}
.catalog-registry-row h3,
.catalog-work-row h3 {
  font: var(--dc-type-heading);
}
.catalog-contract-colours {
  margin-top: var(--dc-space-panel);
}
.catalog-menu-action-list {
  display: grid;
  gap: var(--dc-space-content);
}
.catalog-dense-data {
  display: grid;
  gap: var(--dc-space-content);
}
.catalog-dense-data-grid {
  display: grid;
  gap: var(--dc-space-content);
}
.catalog-dense-data-grid-heading,
.catalog-dense-data-row,
.catalog-dense-data-grid-footer {
  min-width: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--dc-field-number-dense-capacity-3-width) var(--dc-field-number-dense-capacity-3-width);
  align-items: center;
  column-gap: 4px;
}
.catalog-dense-data-grid-heading {
  height: var(--dc-control-compact-height);
}
.catalog-dense-data-grid-heading > span:not(:first-child) {
  text-align: center;
}
.catalog-dense-data-row {
  height: var(--dc-control-compact-height);
}
.catalog-dense-data-row > strong,
.catalog-dense-data-grid-footer > strong {
  text-align: right;
  white-space: nowrap;
}
.catalog-dense-data-grid-footer {
  height: var(--dc-control-compact-height);
}
.catalog-dense-data-specimen {
  padding: var(--dc-space-content);
}
.catalog-dense-stat-line-specimen {
  min-width: 0;
  display: grid;
  gap: var(--dc-space-content);
  padding: var(--dc-space-content);
}
.catalog-dense-stat-icon {
  width: 18px;
  height: 18px;
  font-size: 18px;
  line-height: 1;
}
.catalog-dense-data-links {
  margin: 0;
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-dense-data-links a {
  color: var(--dc-text);
}
.catalog-text-field {
  width: 220px;
}
.catalog-segmented-choice {
  width: 130px;
}
.catalog-compact-labeled-number {
  width: 114px;
}
.catalog-accent-lab {
  display: grid;
  gap: var(--dc-space-panel);
}
.catalog-accent-lab-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: var(--dc-space-content);
}
.catalog-accent-lab-card {
  display: grid;
  gap: var(--dc-space-content);
  padding: var(--dc-space-content);
}
.catalog-accent-lab-card > header {
  display: grid;
  gap: 4px;
}
.catalog-accent-lab-card > header {
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
}
.catalog-accent-lab-card strong {
  font: var(--dc-type-body);
}
.catalog-accent-lab-card > .dc-frost-colored {
  min-height: 34px;
  padding-inline: var(--dc-space-content);
  font: var(--dc-type-compact);
  cursor: pointer;
}
.catalog-selectable-demo {
  display: grid;
  max-width: 480px;
  gap: var(--dc-space-content);
}
.catalog-selectable-surface {
  display: grid;
  grid-template-columns: var(--dc-item-media-primary-size-48) minmax(0, 1fr);
  align-items: center;
  gap: var(--dc-space-content);
  padding: var(--dc-space-content);
  text-align: start;
  font: var(--dc-type-body);
}
.catalog-selectable-media {
  display: grid;
  inline-size: var(--dc-item-media-primary-size-48);
  block-size: var(--dc-item-media-primary-size-48);
  place-items: center;
  border-radius: var(--dc-radius-internal);
  background: var(--dc-gray-030-240);
  color: var(--dc-gray-165-045);
  font: var(--dc-type-compact);
}
.catalog-selectable-copy {
  display: grid;
  gap: var(--dc-dense-row-gap);
}
.catalog-selectable-copy strong { font: var(--dc-type-heading); }
.catalog-selectable-copy > span { color: var(--dc-gray-165-045); font: var(--dc-type-body); }
.catalog-selectable-demo > p { margin: 0; color: var(--dc-gray-165-045); font: var(--dc-type-body); }
.catalog-selectable-surface--disabled { cursor: not-allowed; }
.catalog-accent-lab-card p,
.catalog-accent-lab-notice {
  margin: 0;
  color: var(--dc-text-muted);
  font: var(--dc-type-body);
}
.catalog-accent-lab-notice {
  display: grid;
  gap: 4px;
  padding: var(--dc-space-content);
  border: var(--dc-material-border-width) solid var(--dc-frost-rim);
  border-radius: var(--dc-radius-action);
}
.catalog-accent-lab-notice strong {
  color: var(--dc-text);
  font: var(--dc-type-body);
}
@media (max-width: 700px) {
  .dc-ui-catalog,
  .catalog-theme {
    padding: var(--dc-space-panel);
  }
  .catalog-section-heading {
    grid-template-columns: 1fr;
  }
  .catalog-registry-row,
  .catalog-work-row {
    flex-direction: column;
  }
}
</style>
