<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(15,23,42,0.56)] p-4 backdrop-blur-[1px] dark:bg-slate-950/80"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      @click.self="handleCancel"
    >
      <div
        class="w-full max-w-[440px] rounded-[16px] border border-[#cbd5e1] bg-white px-[22px] py-5 shadow-[0_20px_40px_rgba(15,23,42,0.24)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div class="mb-3 flex items-start justify-between gap-3">
          <div class="flex items-start gap-3">
            <div
              class="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]"
              :class="iconBadgeClass"
            >
              <AlertTriangle :size="18" />
            </div>

            <div>
              <span
                v-if="eyebrow"
                class="mb-0.5 block text-[10.5px] font-bold tracking-[0.08em] uppercase"
                :class="eyebrowClass"
              >
                {{ eyebrow }}
              </span>
              <h2
                :id="titleId"
                class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100"
              >
                {{ title }}
              </h2>
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar"
            :disabled="loading"
            class="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] transition hover:bg-[#f8fafc] hover:text-[#0f172a] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="handleCancel"
          >
            <X :size="16" />
          </button>
        </div>

        <p
          class="m-0 text-[13px] leading-relaxed text-[#475569] dark:text-slate-400"
          v-html="formattedMessage"
        />

        <slot />

        <div class="mt-6 flex flex-col-reverse items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          <button
            ref="cancelButtonRef"
            type="button"
            :disabled="loading"
            class="cursor-pointer transition disabled:cursor-not-allowed disabled:opacity-50"
            :class="cancelButtonClass"
            @click="handleCancel"
          >
            {{ cancelText }}
          </button>

          <button
            type="button"
            :disabled="loading"
            class="cursor-pointer rounded-[10px] border transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            :class="[confirmButtonClass, confirmSizeClass]"
            @click="handleConfirm"
          >
            {{ loading ? loadingText : confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { AlertTriangle, X } from '@lucide/vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  eyebrow: {
    type: String,
    default: 'CONFIRMAÇÃO',
  },
  title: {
    type: String,
    default: 'Confirmar ação',
  },
  message: {
    type: String,
    default: 'Tem a certeza de que pretende continuar?',
  },
  confirmText: {
    type: String,
    default: 'Confirmar',
  },
  cancelText: {
    type: String,
    default: 'Cancelar',
  },
  loadingText: {
    type: String,
    default: 'A processar...',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  variant: {
    type: String,
    default: 'danger',
  },
  irreversible: {
    type: Boolean,
    default: undefined,
  },
})

const emit = defineEmits(['confirm', 'cancel', 'update:open'])

const titleId = `confirm-modal-title-${Math.random().toString(36).slice(2, 8)}`
const cancelButtonRef = ref(null)

const isIrreversibleAction = computed(() =>
  props.irreversible !== undefined ? props.irreversible : props.variant === 'danger'
)

const formattedMessage = computed(() =>
  String(props.message || '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
)

const iconBadgeClass = computed(() => {
  if (props.variant === 'warning') {
    return 'bg-[#fef3c7] text-[#b45309] dark:bg-amber-500/20 dark:text-amber-400'
  }
  if (props.variant === 'neutral') {
    return 'bg-[#eff6ff] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400'
  }
  return 'bg-[#fee2e2] text-[#dc2626] dark:bg-red-500/20 dark:text-red-400'
})

const eyebrowClass = computed(() => {
  if (props.variant === 'warning') {
    return 'text-[#b45309] dark:text-amber-400'
  }
  if (props.variant === 'neutral') {
    return 'text-[#1d4ed8] dark:text-blue-400'
  }
  return 'text-[#dc2626] dark:text-red-400'
})

const confirmSizeClass = computed(() => {
  if (isIrreversibleAction.value) {
    return 'h-8 rounded-[8px] px-3 text-[11.5px] font-medium opacity-80 hover:opacity-100 disabled:opacity-40'
  }
  return 'h-9 px-4 text-[12.5px] font-semibold'
})

const confirmButtonClass = computed(() => {
  if (props.variant === 'warning') {
    return 'border-[#fcd34d] bg-[#fffbeb]/80 text-[#92400e] hover:bg-[#fef3c7] dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300/90 dark:hover:bg-amber-950/60'
  }
  if (props.variant === 'neutral') {
    return 'border-[#cbd5e1] bg-[#f8fafc] text-[#475569] hover:bg-[#f1f5f9] dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:bg-slate-800'
  }
  return 'border-[#fca5a5] bg-[#fef2f2]/80 text-[#b91c1c] hover:bg-[#fee2e2] dark:border-red-800/60 dark:bg-red-950/30 dark:text-red-300/90 dark:hover:bg-red-950/60'
})

const cancelButtonClass = computed(() => {
  if (isIrreversibleAction.value) {
    return 'h-11 rounded-[12px] border-2 border-[#0f172a] bg-[#0f172a] px-5 text-[13.5px] font-extrabold text-white shadow-[0_6px_16px_rgba(15,23,42,0.28)] ring-2 ring-[#0f172a]/15 hover:bg-[#1e293b] dark:border-blue-400 dark:bg-blue-600 dark:text-white dark:shadow-[0_6px_18px_rgba(37,99,235,0.35)] dark:ring-blue-400/25 dark:hover:bg-blue-500 sm:min-w-[140px]'
  }
  return 'h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#334155] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
})

function closeModal() {
  emit('update:open', false)
}

function handleCancel() {
  if (props.loading) return
  emit('cancel')
  closeModal()
}

function handleConfirm() {
  if (props.loading) return
  emit('confirm')
}

function handleKeyDown(event) {
  if (!props.open) return
  if (event.key === 'Escape') {
    event.preventDefault()
    handleCancel()
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
      await nextTick()
      if (isIrreversibleAction.value) {
        cancelButtonRef.value?.focus()
      }
    } else {
      window.removeEventListener('keydown', handleKeyDown)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>