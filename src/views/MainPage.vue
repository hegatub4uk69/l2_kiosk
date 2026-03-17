<template>
  <v-container class="d-flex justify-center fill-height pa-4">
    <v-sheet
      class="pa-8 print-panel"
      width="100%"
      max-width="1000px"
    >
      <div class="d-flex align-center mb-15">
        <v-icon
          icon="mdi-printer"
          size="100"
          color="#52525a"
          class="mr-5 pr-1"
        />
        <h1 style="font-size: 80px; color: #52525a">Печать результатов</h1>
      </div>

      <div class="d-flex align-center mb-8">
        <v-icon
          icon="mdi-qrcode-scan"
          size="100"
          color="#52525a"
          class="mr-6 flex-shrink-0"
        />

        <v-text-field
          ref="barcodeField"
          v-model="barcodeInput"
          placeholder="Отсканируйте QR-код"
          variant="filled"
          density="comfortable"
          hide-details="auto"
          clearable
          @keyup.enter="printPDF"
          class="flex-grow-1 large-input no-focus-field"
          bg-color="white"
          height="70px"
          autofocus
          :disabled="isLoading || isCountdownActive || alert_active"
        >
          <template v-slot:append-inner v-if="isLoading">
            <v-progress-circular
              indeterminate
              color="primary"
              size="30"
            />
          </template>
        </v-text-field>
      </div>

      <v-expand-transition>
        <div v-show="isCountdownActive">
          <v-card
            key="countdown"
            class="mb-8 countdown-card"
            color="primary"
            variant="tonal"
            rounded="lg"
          >
            <v-card-text class="text-center py-6">
              <div class="text-h4 font-weight-medium mb-2">
                <v-icon icon="mdi-timer-sand" size="40" class="mr-2" />
                Загрузка...
              </div>
              <v-progress-linear
                :model-value="countdownProgress"
                color="primary"
                height="10"
                rounded
                class="mt-4"
              />
            </v-card-text>
          </v-card>
        </div>
      </v-expand-transition>

      <v-expand-transition>
        <div v-show="alert_active">
          <v-alert
            key="alert"
            :type="alert_type"
            border="start"
            variant="tonal"
            icon-size="70px"
            prominent
          >
            <div class="text-h5 font-weight-medium">{{ alert_title }}</div>
          </v-alert>
        </div>
      </v-expand-transition>
    </v-sheet>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import API from '@/utils/api.js'
import {getErrorMessage} from "@/utils/errorHandler.js";

const barcodeInput = ref('')
const barcodeField = ref(null)
const isLoading = ref(false)
const isCountdownActive = ref(false)
const countdown = ref(3)
const countdownProgress = ref(100)
const currentPdfData = ref(null)
const alert_title = ref('')
const alert_type = ref('')
const alert_active = ref(false)

const startCountdown = (pdfData) => {
  currentPdfData.value = pdfData

  isCountdownActive.value = true
  countdown.value = 3
  countdownProgress.value = 100

  const timer = setInterval(() => {
    countdown.value -= 1
    countdownProgress.value = (countdown.value / 3) * 100

    if (countdown.value <= 0) {
      clearInterval(timer)

      isCountdownActive.value = false

      if (currentPdfData.value) {
        printPdfDocument(currentPdfData.value)
        currentPdfData.value = null
      }

      setTimeout(() => {
        barcodeInput.value = ''
        barcodeField.value?.focus()
      }, 100)
    }
  }, 1000)
}

const printPdfDocument = (base64Data) => {
  try {
    const binaryString = window.atob(base64Data)
    const bytes = new Uint8Array(binaryString.length)

    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }

    const blob = new Blob([bytes], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)

    const iframe = document.createElement('iframe')
    iframe.style.display = 'none'
    iframe.src = url
    document.body.appendChild(iframe)

    iframe.contentWindow.print()

    setTimeout(() => {
      window.URL.revokeObjectURL(url)
      document.body.removeChild(iframe)
    }, 1000)

  } catch (e) {
    console.error('Error printing PDF:', e)
  }
}

const printPDF = async () => {
  if (!barcodeInput.value.trim() || isLoading.value || isCountdownActive.value) {
    return
  }

  isLoading.value = true

  try {
    const response = await API.post('if/result/pdf-from-qr', { pk: barcodeInput.value }).catch(err => {
      const error = getErrorMessage(err)
      alert_type.value = 'error'
      alert_title.value = error.message
      alert_active.value = true
      setTimeout(() => {
        alert_active.value = false
        alert_title.value = ''
        alert_type.value = ''
        barcodeInput.value = ''
        barcodeField.value?.focus()
      }, 5000)
    })
    if (response.data.error_message)
    {
      alert_type.value = 'error'
      alert_title.value = response.data.error_message
      alert_active.value = true
      setTimeout(() => {
        alert_active.value = false
        alert_title.value = ''
        alert_type.value = ''
        barcodeInput.value = ''
        barcodeField.value?.focus()
      }, 5000)
    }
    else {
      startCountdown(response.data.result)
    }
  } catch (e) {
    console.error('Error:', e)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.no-focus-field :deep(.v-field__overlay) {
  opacity: 0 !important;
}

.print-panel {
  background-color: white;
  min-height: 80vh;
}

.countdown-card {
  border: 2px solid #1976D2;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
  100% {
    opacity: 1;
  }
}

:deep(.large-input .v-field) {
  min-height: 70px !important;
  font-size: 1.5rem !important;
}

:deep(.large-input .v-field__input) {
  font-size: 1.5rem !important;
  padding: 16px 20px !important;
}

:deep(.large-input .v-label) {
  font-size: 1.2rem !important;
  transform-origin: top left;
}

:deep(.large-input .v-field__clearable) {
  font-size: 1.5rem !important;
  opacity: 0.8;
}

@media (max-width: 960px) {
  .print-panel {
    min-height: auto;
  }
}
</style>
