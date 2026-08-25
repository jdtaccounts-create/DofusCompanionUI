<script setup lang="ts">
defineOptions({ inheritAttrs: false })
</script>

<template>
  <div v-bind="$attrs" class="dc-frost-compact-rack dc-frost-panel" data-frost-surface>
    <slot />
  </div>
</template>
