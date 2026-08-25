<script setup lang="ts">
defineOptions({ inheritAttrs: false })
</script>

<template>
  <div v-bind="$attrs" class="dc-frost-tooltip dc-frost-panel" role="tooltip">
    <slot />
  </div>
</template>
