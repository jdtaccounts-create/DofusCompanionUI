<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UI_FOUNDATION_BY_ID,
  UI_FOUNDATIONS,
  type CatalogFoundation,
} from "./foundations";
import { UI_CATALOG } from "./registry";
import CatalogComponentCard from "./CatalogComponentCard.vue";
import DcAction from "../primitives/DcAction.vue";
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
import {
  deriveEquipmentGridGeometry,
  EQUIPMENT_GRID_CANDIDATE,
} from "./labs/equipmentGridCandidate";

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
    name: "Frost coloré et Item Slots",
    status: "stable",
    note: "DcColoredFrost est canonique ; les 16 Item Slots pilote et les trois Exos rapides sont COVERED. Les cartes/panneaux de panoplie restent hors contrat.",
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
    note: "DcScrollArea est le contrat commun stable : Conditions et la géométrie Scroll gap 8 de la Forgemagie globale sont COVERED. La composition FM complète reste non couverte ; les autres scrolls legacy restent à traiter par famille.",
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
      { css: "rgb(43 214 255)" },
      { css: "rgb(255 255 255)" },
      { css: "rgb(255 88 193)" },
    ],
    emitterColor: { css: "rgb(248 252 255)" },
  },
} as const;
const previousPresetStyle = {
  "--dc-accent-color-1": accentProfiles.presetGradient.colors[0].css,
  "--dc-accent-color-2": accentProfiles.presetGradient.colors[1].css,
  "--dc-accent-color-3": accentProfiles.presetGradient.colors[2].css,
};
const candidateSlotRows = [1, 2, 3, 4, 5] as const;
const candidateBottomSlots = [1, 2, 3, 4, 5, 6] as const;
const candidateEquipmentGeometry = deriveEquipmentGridGeometry(
  EQUIPMENT_GRID_CANDIDATE.slotSize,
  EQUIPMENT_GRID_CANDIDATE.gap,
);
const candidateEquipmentCssVars = {
  "--catalog-equipment-slot-size": `${EQUIPMENT_GRID_CANDIDATE.slotSize}px`,
  "--catalog-equipment-gap": "var(--dc-space-content)",
};
const selectedCompact = ref<Record<string, boolean>>({
  dark: true,
  light: true,
});
const catalogSearchQuery = ref<Record<string, string>>({ dark: "", light: "" });
const catalogDenseNumber = ref<Record<string, string>>({ dark: "995", light: "995" });
const catalogTextField = ref<Record<CatalogThemeId, string>>({ dark: "Nom du build", light: "Nom du build" });
const catalogSegmentedChoice = ref<Record<CatalogThemeId, string>>({ dark: "first", light: "second" });
const catalogCompactLabeledNumber = ref<Record<CatalogThemeId, string>>({ dark: "200", light: "200" });
const actionTooltipVisible = ref<Record<string, boolean>>({
  dark: false,
  light: false,
});
const disabledTooltipVisible = ref<Record<string, boolean>>({
  dark: false,
  light: false,
});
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
        ><a href="#catalog-dark-actions">Actions</a
        ><a href="#catalog-dark-controls">Champs et contrôles</a
        ><a href="#catalog-dark-scroll">Scroll</a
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
            Liquid reste explicitement sans aperçu tant que son renderer partagé
            n’est pas intégré au catalogue.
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
                >Aperçu visuel indisponible — renderer Liquid non intégré au
                catalogue</strong
              ><span
                >Cette boîte documente uniquement l’absence d’aperçu ; elle ne
                simule pas Liquid Glass.</span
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
            ><div class="catalog-liquid-notice">
              <strong
                >Aperçu visuel indisponible — renderer Liquid non intégré au
                catalogue</strong
              ><span>Le placeholder ne représente pas l’optique Liquid.</span>
            </div>
            <template #states
              ><p>Ouvert ; cursor-lit par le renderer partagé.</p></template
            ></CatalogComponentCard
          >
        </div>
      </section>
      <section
        :id="`catalog-${theme.id}-frost-accent-lab`"
        class="catalog-section catalog-accent-lab"
        :style="candidateEquipmentCssVars"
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
            <p>Trois radials fixes cyan/blanc/rose et une seule zone de bord de 1 px peinte par un gradient conique.</p>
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
            <DcColoredFrost as="button" :profile="accentProfiles.presetGradient" accent-level="asserted" semantic-state="danger" pressable aria-label="Specimen Frost accentué danger temporaire">Condition invalide</DcColoredFrost>
            <p>Danger masque temporairement la topologie du profil : un seul radial et un seul liseré Danger, sans émetteur. À sa sortie, le preset sous-jacent revient intact.</p>
          </DcFrostPanel>
        </div>
        <div class="catalog-accent-lab-notice">
          <strong>Émission extérieure</strong>
          <span>Non représentée volontairement : la primitive expose un marqueur et une couleur d’émetteur génériques au renderer partagé. Le preset montre aussi qu’une couleur mono d’émission peut être résolue séparément des trois couleurs peintes. Portée et intensité appartiennent au renderer ; aucun glow ou faux halo extérieur n’est créé en CSS.</span>
        </div>
        <div class="catalog-accent-preset-comparison">
          <article>
            <header><strong>Interprétation précédente</strong><span class="catalog-status" data-status="legacy">RÉFÉRENCE LAB PRÉCÉDENTE / REJETÉE</span></header>
            <div
              class="catalog-accent-previous-preset"
              :style="previousPresetStyle"
              role="img"
              aria-label="Ancienne interprétation rejetée du preset gradient"
            ><span class="material-icons catalog-accent-content-icon">auto_awesome</span></div>
            <p>Anciennes ellipses proportionnelles 48/42/48 % et bord cyan uniforme hérité de la première couleur : le contour multicolore n’existait pas.</p>
          </article>
          <article>
            <header><strong>Reproduction canonique</strong><span class="catalog-status" data-status="stable">STABLE</span></header>
            <DcColoredFrost
              as="button"
              class="catalog-accent-real-slot"
              :profile="accentProfiles.presetGradient"
              accent-level="asserted"
              radius="compact"
              aria-label="Reproduction corrigée du preset gradient"
            ><span class="material-icons catalog-accent-content-icon">auto_awesome</span></DcColoredFrost>
            <p>Trois radials fixes et un unique pixel de bord multicolore, sans pseudo-élément, masque, inset, second contour ni glow CSS extérieur.</p>
          </article>
        </div>
        <div class="catalog-accent-geometry">
          <header>
            <p class="catalog-eyebrow">RÉFÉRENCE PILOTE · GÉOMÉTRIE ENTIÈRE</p>
            <h4>Spécimens à l’échelle des consommateurs couverts</h4>
          </header>
          <p class="catalog-accent-geometry-note">La composition pilote desktop utilise ici des slots fixes de 88 px ; aucune formule responsive de shrink n’est conservée. Les glyphes restent du contenu témoin non filtré.</p>
          <div class="catalog-accent-real-specimens">
            <section class="catalog-accent-real-group" aria-labelledby="accent-exo-heading">
              <header><strong id="accent-exo-heading">Exos Full HD · 118 × 34 px</strong><span>3 contrôles égaux, gap 8 px, largeur utile 370 px.</span></header>
              <div class="catalog-accent-exo-specimens" aria-label="Comparaison Exo 118 par 34 pixels">
                 <DcColoredFrost as="button" class="catalog-accent-real-exo" radius="compact" aria-label="Exo inactif 118 par 34"><span class="material-icons">star</span><span>neutre</span></DcColoredFrost>
                 <DcColoredFrost as="button" class="catalog-accent-real-exo" radius="compact" :profile="accentProfiles.iconDominant" accent-level="asserted" aria-label="Exo actif 118 par 34"><span class="material-icons">star</span><span>actif</span></DcColoredFrost>
                 <DcColoredFrost as="button" class="catalog-accent-real-exo" radius="compact" :profile="accentProfiles.iconDominant" accent-level="asserted" aria-label="Exo focus 118 par 34"><span class="material-icons">star</span><span>Tab</span></DcColoredFrost>
              </div>
              <p>Toggle persistant : l’état actif reste stable au hover et n’ajoute aucune intensification transitoire.</p>
            </section>
            <section class="catalog-accent-real-group" aria-labelledby="accent-slot-heading">
              <header><strong id="accent-slot-heading">Slot Full HD · 88 × 88 px</strong><span>Cases carrées ; gap horizontal et vertical 8 px.</span></header>
              <div class="catalog-accent-slot-specimens" aria-label="Comparaison Slot 88 par 88 pixels">
                 <DcColoredFrost as="button" class="catalog-accent-real-slot" radius="compact" aria-label="Slot neutre 88 par 88"><span class="material-icons catalog-accent-content-icon">inventory_2</span></DcColoredFrost>
                 <DcColoredFrost as="button" class="catalog-accent-real-slot" radius="compact" :profile="accentProfiles.iconDominant" accent-level="asserted" pressable aria-label="Slot icon dominant affirmé et pressable"><span class="material-icons catalog-accent-content-icon">diamond</span></DcColoredFrost>
                 <DcColoredFrost as="button" class="catalog-accent-real-slot" radius="compact" :profile="accentProfiles.iconDominant" accent-level="asserted" pressed aria-label="Slot icon dominant intensifié"><span class="material-icons catalog-accent-content-icon">diamond</span></DcColoredFrost>
                 <DcColoredFrost as="button" class="catalog-accent-real-slot" radius="compact" :profile="accentProfiles.setDominant" accent-level="tinted" pressable aria-label="Slot set dominant teinté et pressable"><span class="material-icons catalog-accent-content-icon">workspace_premium</span></DcColoredFrost>
                 <DcColoredFrost as="button" class="catalog-accent-real-slot" radius="compact" :profile="accentProfiles.setDominant" accent-level="asserted" pressable aria-label="Slot set dominant affirmé et pressable"><span class="material-icons catalog-accent-content-icon">workspace_premium</span></DcColoredFrost>
                 <DcColoredFrost as="button" class="catalog-accent-real-slot" radius="compact" :profile="accentProfiles.presetGradient" accent-level="asserted" pressable aria-label="Slot preset gradient affirmé et pressable"><span class="material-icons catalog-accent-content-icon">auto_awesome</span></DcColoredFrost>
                 <DcColoredFrost as="button" class="catalog-accent-real-slot" radius="compact" :profile="accentProfiles.presetGradient" accent-level="asserted" pressed aria-label="Slot preset gradient intensifié"><span class="material-icons catalog-accent-content-icon">auto_awesome</span></DcColoredFrost>
                 <DcColoredFrost as="button" class="catalog-accent-real-slot" radius="compact" :profile="accentProfiles.setDominant" accent-level="asserted" aria-label="Slot focus affirmé"><span class="material-icons catalog-accent-content-icon">workspace_premium</span></DcColoredFrost>
              </div>
            </section>
          </div>
          <div class="catalog-accent-candidate-layout">
            <header>
               <strong>Composition centrale pilote · grille paramétrique 6 × 6</strong>
              <span>Le cadre est un gabarit géométrique : le renderer Liquid n’est pas monté dans le catalogue.</span>
            </header>
            <div class="catalog-accent-candidate-scroll">
               <div class="catalog-accent-candidate-figure" :aria-label="`Composition pilote ${EQUIPMENT_GRID_CANDIDATE.slotSize} et gap ${EQUIPMENT_GRID_CANDIDATE.gap}, total ${candidateEquipmentGeometry.totalWidth}`">
                 <DcFrostPanel
                   v-for="slot in candidateSlotRows"
                   :key="`left-${slot}`"
                   as="div"
                   :surface="false"
                   class="catalog-accent-candidate-slot"
                   :style="{ gridColumn: '1', gridRow: String(slot) }"
                 >{{ EQUIPMENT_GRID_CANDIDATE.slotSize }}</DcFrostPanel>
                 <div class="catalog-accent-candidate-liquid-frame">Cadre Liquid<br>{{ candidateEquipmentGeometry.frameWidth }} × {{ candidateEquipmentGeometry.frameHeight }}<br><small>renderer non monté</small></div>
                 <DcFrostPanel
                   v-for="slot in candidateSlotRows"
                   :key="`right-${slot}`"
                   as="div"
                   :surface="false"
                   class="catalog-accent-candidate-slot"
                   :style="{ gridColumn: '6', gridRow: String(slot) }"
                 >{{ EQUIPMENT_GRID_CANDIDATE.slotSize }}</DcFrostPanel>
                 <DcFrostPanel
                   v-for="slot in candidateBottomSlots"
                   :key="`bottom-${slot}`"
                   as="div"
                   :surface="false"
                   class="catalog-accent-candidate-slot"
                   :style="{ gridColumn: String(slot), gridRow: '6' }"
                 >{{ EQUIPMENT_GRID_CANDIDATE.slotSize }}</DcFrostPanel>
               </div>
            </div>
          </div>
          <div class="catalog-accent-candidate-formulas">
             <p><strong>Source unique</strong> · t = {{ EQUIPMENT_GRID_CANDIDATE.slotSize }} px ; g = {{ EQUIPMENT_GRID_CANDIDATE.gap }} px via <code>--dc-space-content</code>.</p>
             <p><strong>Cadre</strong> · largeur 4t + 3g = {{ candidateEquipmentGeometry.frameWidth }} px ; hauteur 5t + 4g = {{ candidateEquipmentGeometry.frameHeight }} px.</p>
             <p><strong>Total</strong> · largeur et hauteur 6t + 5g = {{ candidateEquipmentGeometry.totalWidth }} px — gap explicite, jamais <code>space-between</code>.</p>
          </div>
          <div class="catalog-accent-legacy-reference">
            <strong>Référence legacy rejetée · DPR 1 · 1280 × 720</strong>
            <p>Slots 68,328 × 68,328 px ; pile verticale 3,594 px ; piste/rangée basse 508,656 px ; espace inférieur <code>space-between</code> 19,734 px. Ces fractions sont historiques et ne sont plus utilisées par la composition pilote.</p>
          </div>
        </div>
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
              <DcAction variant="text" aria-label="Importer"
                ><span class="material-icons">content_paste</span
                ><span>Importer</span></DcAction
              ><span>Largeur au contenu.</span>
            </div>
            <template #states
              ><div class="catalog-state-grid">
                <span>Repos / hover</span
                ><DcAction variant="text"
                  ><span class="material-icons">content_paste</span
                  ><span>Importer</span></DcAction
                ><span>Pressed</span
                ><DcAction variant="text" class="q-btn--active"
                  ><span class="material-icons">content_paste</span
                  ><span>Importer</span></DcAction
                ><span>Disabled</span
                ><DcAction variant="text" disabled
                  ><span class="material-icons">content_paste</span
                  ><span>Importer</span></DcAction
                >
              </div></template
            ></CatalogComponentCard
          ><CatalogComponentCard
            :id="`component-action-text-compact-colored-${theme.id}`"
            component-id="frost-action"
            contract-id="actionTextCompactColored"
            name="DcAction text compacte Danger"
            :theme-id="theme.id"
            @foundation-navigate="navigateFoundation"
            ><div class="catalog-live-inline">
              <DcAction variant="text" density="dense" material="colored" semantic-state="danger" aria-label="Voir les problèmes"
                ><span class="material-icons">error_outline</span
                ><span>Conditions (1)</span></DcAction
              ><span>État visuel Danger, action informative non destructive.</span>
            </div>
            <template #states
              ><div class="catalog-state-grid">
                <span>Repos / hover</span
                ><DcAction variant="text" density="dense" material="colored" semantic-state="danger" aria-label="Conditions"
                  ><span class="material-icons">error_outline</span
                  ><span>Conditions (1)</span></DcAction
                ><span>Pressed</span
                ><DcAction variant="text" density="dense" material="colored" semantic-state="danger" class="dc-frost-colored--pressed" aria-label="Pressed"
                  ><span class="material-icons">error_outline</span
                  ><span>Conditions (1)</span></DcAction
                ><span>Focus clavier</span
                ><DcAction variant="text" density="dense" material="colored" semantic-state="danger" aria-label="Focus clavier"
                  ><span class="material-icons">error_outline</span
                  ><span>Conditions (1)</span></DcAction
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
            <template #states><p>Tabuler dans le viewport, utiliser molette/flèches puis glisser le pouce. Le rail est absent sans overflow.</p></template
          ></CatalogComponentCard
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
        <DcFrostPanel as="article" :surface="false" class="catalog-dense-stat-readout dc-dense-stat-readout dc-dense-stat-readout__grid" aria-label="Relevé de statistiques dense">
          <div class="dc-dense-stat-readout__column">
            <div class="dc-dense-stat-readout__row" data-dense-stat-state="normal">
              <strong class="dc-dense-data-value">99 999</strong><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">favorite</span><span class="dc-dense-data-label">Normal</span>
            </div>
            <div class="dc-dense-stat-readout__row" data-dense-stat-state="buff">
              <strong class="dc-dense-data-value">12</strong><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">bolt</span><span class="dc-dense-data-label">Buff</span>
            </div>
          </div>
          <div class="dc-dense-stat-readout__column">
            <div class="dc-dense-stat-readout__row" data-dense-stat-state="capped">
              <strong class="dc-dense-data-value">51</strong><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">shield</span><span class="dc-dense-data-label">Capped</span>
            </div>
            <div class="dc-dense-stat-readout__row" data-dense-stat-state="negative">
              <strong class="dc-dense-data-value">-9 999</strong><span class="catalog-dense-stat-icon material-icons" aria-hidden="true">remove_circle</span><span class="dc-dense-data-label">Negative</span>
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
                @pointerenter="actionTooltipVisible[theme.id] = true"
                @pointerleave="actionTooltipVisible[theme.id] = false"
                @focus="actionTooltipVisible[theme.id] = true"
                @blur="actionTooltipVisible[theme.id] = false"
                ><span class="material-icons">info</span></DcAction
              ><DcTooltip
                v-if="actionTooltipVisible[theme.id]"
                :id="`catalog-action-tooltip-${theme.id}`"
                class="catalog-tooltip"
                >Importe un build depuis un code valide présent dans le
                presse-papiers.</DcTooltip
              ><span v-else>Survoler ou tabuler sur l’action.</span>
            </div>
            <template #states
              ><p>
                Masquée / visible au survol ou au focus de l’appelant.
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
                @pointerenter="disabledTooltipVisible[theme.id] = true"
                @pointerleave="disabledTooltipVisible[theme.id] = false"
                ><DcAction disabled
                  ><span class="material-icons">save</span></DcAction
                ></span
              ><DcTooltip
                v-if="disabledTooltipVisible[theme.id]"
                class="catalog-tooltip"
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
                  ? "Structure ouverte ; aperçu Liquid indisponible."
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
                >Aperçu visuel indisponible — renderer Liquid non intégré au
                catalogue</strong
              ><span
                >Le template est stable ; cette boîte ne représente pas sa coque
                Liquid.</span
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
                >Aperçu visuel indisponible — renderer Liquid non intégré au
                catalogue</strong
              ><span
                >Le template de surface de travail ne représente pas sa coque
                Liquid ici.</span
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
  font: var(--dc-type-label);
}
.catalog-heading > p,
.catalog-section-heading > p,
.catalog-component-role,
.catalog-component-states p,
.catalog-work-row p,
.catalog-registry-row p {
  color: var(--dc-text-muted);
  font: var(--dc-type-content);
  line-height: 1.5;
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
  font: var(--dc-type-content);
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
  font: var(--dc-type-content);
  line-height: 1.5;
}
.catalog-status {
  display: inline-block;
  color: var(--dc-text-muted);
  font: var(--dc-type-content);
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
  font: var(--dc-type-label);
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
  font: var(--dc-type-content);
}
.catalog-foundation-details dd {
  margin: 0;
  font: var(--dc-type-content);
  line-height: 1.5;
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
  font: var(--dc-type-content);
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
  font: var(--dc-type-content);
}
.catalog-liquid-notice {
  display: grid;
  gap: 4px;
  color: var(--dc-text-muted);
  font: var(--dc-type-content);
  line-height: 1.5;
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
  font: var(--dc-type-content);
}
.catalog-component-states {
  margin-top: var(--dc-space-content);
}
.catalog-component-states h5 {
  margin-bottom: 4px;
  font: var(--dc-type-content);
}
.catalog-state-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--dc-space-content);
}
.catalog-state-grid > span {
  color: var(--dc-text-muted);
  font: var(--dc-type-content);
}
.catalog-number-dense-states {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--dc-space-content);
  color: var(--dc-text-muted);
  font: var(--dc-type-content);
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
  font: var(--dc-type-content);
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
  font: var(--dc-type-content);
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
  font: var(--dc-type-label);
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
.catalog-dense-stat-icon {
  width: 18px;
  height: 18px;
  font-size: 18px;
  line-height: 1;
}
.catalog-dense-data-links {
  margin: 0;
  color: var(--dc-text-muted);
  font: var(--dc-type-content);
  line-height: 1.5;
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
.catalog-accent-lab-card > header,
.catalog-accent-preset-comparison article > header,
.catalog-accent-geometry > header,
.catalog-accent-real-group > header,
.catalog-accent-candidate-layout > header,
.catalog-accent-legacy-reference {
  display: grid;
  gap: 4px;
}
.catalog-accent-lab-card > header {
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
}
.catalog-accent-lab-card strong,
.catalog-accent-geometry h4,
.catalog-accent-real-group > header > strong,
.catalog-accent-candidate-layout > header > strong,
.catalog-accent-legacy-reference > strong {
  font: var(--dc-type-content);
}
.catalog-accent-lab-card > .dc-frost-colored {
  min-height: 34px;
  padding-inline: var(--dc-space-content);
  color: var(--dc-text);
  font: var(--dc-type-content);
  cursor: pointer;
}
.catalog-accent-lab-card p,
.catalog-accent-preset-comparison p,
.catalog-accent-lab-notice,
.catalog-accent-real-group > p,
.catalog-accent-real-group > header > span,
.catalog-accent-candidate-layout > header > span,
.catalog-accent-candidate-formulas p,
.catalog-accent-legacy-reference p,
.catalog-accent-geometry-note {
  margin: 0;
  color: var(--dc-text-muted);
  font: var(--dc-type-content);
  line-height: 1.5;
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
  font: var(--dc-type-content);
}
.catalog-accent-preset-comparison {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: var(--dc-space-content);
}
.catalog-accent-preset-comparison article {
  display: grid;
  grid-template-columns: var(--catalog-equipment-slot-size) minmax(0, 1fr);
  align-items: center;
  gap: var(--dc-space-content);
  padding: var(--dc-space-content);
  border: var(--dc-material-border-width) solid var(--dc-frost-rim);
  border-radius: var(--dc-radius-action);
}
.catalog-accent-preset-comparison article > header {
  grid-column: 1 / -1;
}
.catalog-accent-previous-preset,
.catalog-accent-preset-comparison .catalog-accent-real-slot {
  width: var(--catalog-equipment-slot-size);
  height: var(--catalog-equipment-slot-size);
  padding: 0;
}
.catalog-accent-previous-preset {
  border-radius: var(--dc-radius-compact);
}
.catalog-accent-previous-preset {
  box-sizing: border-box;
  display: grid;
  place-items: center;
  color: var(--dc-text);
  border: var(--dc-material-border-width) solid color-mix(in srgb, var(--dc-accent-color-1) 82%, var(--dc-frost-rim));
  background:
    radial-gradient(ellipse 108% 132% at 4% 96%, color-mix(in srgb, var(--dc-accent-color-1) 48%, transparent) 0%, transparent 100%),
    radial-gradient(ellipse 92% 112% at 50% 44%, color-mix(in srgb, var(--dc-accent-color-2) 42%, transparent) 0%, transparent 100%),
    radial-gradient(ellipse 108% 132% at 96% 4%, color-mix(in srgb, var(--dc-accent-color-3) 48%, transparent) 0%, transparent 100%),
    var(--dc-frost-colored-base);
  box-shadow: none;
}
.catalog-theme[data-dc-theme="light"] .catalog-accent-previous-preset {
  border-color: color-mix(in srgb, var(--dc-accent-color-1) 74%, rgb(29 29 31 / 34%));
  background:
    radial-gradient(ellipse 108% 132% at 4% 96%, color-mix(in srgb, var(--dc-accent-color-1) 40%, transparent) 0%, transparent 100%),
    radial-gradient(ellipse 92% 112% at 50% 44%, color-mix(in srgb, var(--dc-accent-color-2) 36%, transparent) 0%, transparent 100%),
    radial-gradient(ellipse 108% 132% at 96% 4%, color-mix(in srgb, var(--dc-accent-color-3) 40%, transparent) 0%, transparent 100%),
    var(--dc-frost-colored-base);
}
.catalog-accent-geometry {
  display: grid;
  gap: var(--dc-space-content);
  padding: var(--dc-space-content);
  border: var(--dc-material-border-width) solid var(--dc-frost-rim);
  border-radius: var(--dc-radius-action);
}
.catalog-accent-real-specimens {
  display: grid;
  gap: var(--dc-space-content);
}
.catalog-accent-real-group {
  display: grid;
  gap: 4px;
}
.catalog-accent-exo-specimens {
  display: grid;
  grid-template-columns: repeat(3, 118px);
  gap: var(--dc-space-content);
  width: 370px;
  max-width: 100%;
}
.catalog-accent-slot-specimens {
  display: grid;
  grid-template-columns: repeat(7, var(--catalog-equipment-slot-size));
  gap: var(--catalog-equipment-gap);
  width: max-content;
  max-width: 100%;
}
.catalog-accent-real-exo,
.catalog-accent-real-slot,
.catalog-accent-candidate-slot {
  box-sizing: border-box;
  color: var(--dc-text);
  font: var(--dc-type-content);
  appearance: none;
  text-align: center;
}
.catalog-accent-real-exo,
.catalog-accent-real-slot {
  padding: 0;
  cursor: pointer;
}
.catalog-accent-real-exo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 118px;
  height: 34px;
}
.catalog-accent-real-slot {
  display: grid;
  place-items: center;
  width: var(--catalog-equipment-slot-size);
  height: var(--catalog-equipment-slot-size);
}
.catalog-accent-content-icon {
  font-size: 40px;
  line-height: 1;
}
.catalog-accent-candidate-layout {
  display: grid;
  gap: var(--dc-space-content);
}
.catalog-accent-candidate-scroll {
  max-width: 100%;
  overflow-x: auto;
  padding-bottom: 4px;
}
.catalog-accent-candidate-figure {
  display: grid;
  grid-template-columns: repeat(6, var(--catalog-equipment-slot-size));
  grid-template-rows: repeat(6, var(--catalog-equipment-slot-size));
  gap: var(--catalog-equipment-gap);
  width: max-content;
}
.catalog-accent-candidate-liquid-frame {
  box-sizing: border-box;
  grid-column: 2 / span 4;
  grid-row: 1 / span 5;
  display: grid;
  place-content: center;
  border: var(--dc-material-border-width) dashed var(--dc-frost-rim);
  border-radius: var(--dc-radius-liquid);
  color: var(--dc-text-muted);
  font: var(--dc-type-content);
  line-height: 1.5;
  text-align: center;
}
.catalog-accent-candidate-liquid-frame small {
  font: var(--dc-type-content);
}
.catalog-accent-candidate-slot {
  display: grid;
  place-items: center;
  border-radius: var(--dc-radius-compact);
}
.catalog-accent-candidate-formulas {
  display: grid;
  gap: 4px;
}
.catalog-accent-candidate-formulas strong,
.catalog-accent-legacy-reference strong {
  color: var(--dc-text);
}
.catalog-accent-candidate-formulas code,
.catalog-accent-legacy-reference code {
  color: var(--dc-text);
  font: var(--dc-type-content);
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
  .catalog-accent-exo-specimens,
  .catalog-accent-slot-specimens {
    overflow-x: auto;
    max-width: 100%;
  }
}
</style>
