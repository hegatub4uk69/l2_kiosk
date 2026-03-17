<template>
  <v-container class="d-flex justify-center fill-height pa-4">
    <v-sheet
      class="pa-8 print-panel"
      width="100%"
      max-width="1000px"
      elevation="6"
      rounded="xl"
    >
      <div class="d-flex align-center mb-10">
        <v-icon
          icon="mdi-printer"
          size="80"
          color="primary"
          class="mr-6"
        />
        <h1 class="text-h1 font-weight-bold">Печать результатов</h1>
      </div>

      <div class="d-flex align-center mb-8">
        <v-icon
          icon="mdi-qrcode-scan"
          size="70"
          color="secondary"
          class="mr-6 flex-shrink-0"
        />

        <v-text-field
          ref="barcodeField"
          v-model="barcodeInput"
          label="QR-код документа"
          placeholder="Отсканируйте QR-код"
          variant="outlined"
          density="comfortable"
          hide-details="auto"
          clearable
          @keyup.enter="printPDF"
          class="flex-grow-1 large-input"
          bg-color="grey-lighten-4"
          height="70px"
          autofocus
          :disabled="isLoading || isCountdownActive"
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

      <!-- Блок обратного отсчета перед печатью -->
      <v-slide-y-transition>
        <v-card
          v-if="isCountdownActive"
          class="mb-8 countdown-card"
          color="primary"
          variant="tonal"
          rounded="lg"
        >
          <v-card-text class="text-center py-6">
            <div class="text-h4 font-weight-medium mb-2">
              <v-icon icon="mdi-timer-sand" size="40" class="mr-2" />
              Печать через {{ countdown }} сек.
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
      </v-slide-y-transition>

      <div class="mb-8">
        <v-card variant="outlined" class="documents-list" rounded="lg">
          <v-list lines="two" v-if="documents.length" class="pa-0">
            <v-list-item
              v-for="(doc, index) in documents"
              :key="index"
              :title="doc.name"
              :subtitle="`Документ: ${doc.pdf.substring(0, 20)}...`"
              class="document-item pa-6"
            >
              <template v-slot:prepend>
                <v-icon icon="mdi-file-document" size="40" color="primary" class="mr-4" />
              </template>

              <template v-slot:title>
                <div class="text-h5 font-weight-medium">{{ doc.name }}</div>
              </template>

              <template v-slot:subtitle>
                <div class="text-h6 text-grey">
                  {{ new Date(doc.addedAt).toLocaleTimeString() }}
                </div>
              </template>

              <template v-slot:append>
                <v-btn
                  icon="mdi-close"
                  size="x-large"
                  variant="text"
                  color="grey-darken-1"
                  @click="removeDocument(index)"
                  class="delete-btn"
                  :disabled="isCountdownActive"
                />
              </template>
            </v-list-item>
          </v-list>

          <v-card-text v-else class="text-center text-grey py-12">
            <v-icon icon="mdi-inbox" size="80" class="mb-4" color="grey-lighten-1" />
            <div class="text-h4 font-weight-medium mb-2">Список документов пуст</div>
            <div class="text-h6 text-grey">Отсканируйте QR-код для получения документа</div>
          </v-card-text>
        </v-card>
      </div>

    </v-sheet>
  </v-container>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import API from '@/utils/api.js'

const barcodeInput = ref('')
const barcodeField = ref(null)
const documents = ref([])
const isLoading = ref(false)
const isCountdownActive = ref(false)
const countdown = ref(5)
const countdownProgress = ref(100)
const currentPdfData = ref(null)

// Простой и надежный вариант таймера
const startCountdown = (pdfData) => {
  // Сохраняем данные
  currentPdfData.value = pdfData

  // Активируем блок и устанавливаем начальные значения
  isCountdownActive.value = true
  countdown.value = 5
  countdownProgress.value = 100

  // Запускаем интервал
  const timer = setInterval(() => {
    // Уменьшаем счетчик
    countdown.value -= 1
    countdownProgress.value = (countdown.value / 5) * 100

    // Когда дошли до 0
    if (countdown.value <= 0) {
      // Останавливаем интервал
      clearInterval(timer)

      // Скрываем блок ДО печати
      isCountdownActive.value = false

      // Теперь печатаем
      if (currentPdfData.value) {
        printPdfDocument(currentPdfData.value)
        currentPdfData.value = null
      }

      // Возвращаем фокус
      setTimeout(() => {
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

const addDocument = (pdf) => {
  documents.value.push({
    name: `Результаты по направлению`,
    pdf: pdf,
    addedAt: new Date()
  })
  barcodeInput.value = ''
}

const printPDF = async () => {
  if (!barcodeInput.value.trim() || isLoading.value || isCountdownActive.value) {
    return
  }

  isLoading.value = true

  try {
    const response = await API.post('if/result/pdf', { pk: barcodeInput.value })

    // Добавляем документ в список
    addDocument(response.data.result)

    // Запускаем обратный отсчет (не await, чтобы не блокировать)
    startCountdown(response.data.result)

  } catch (e) {
    console.error('Error:', e)
  } finally {
    isLoading.value = false
  }
}

const removeDocument = (index) => {
  if (!isCountdownActive.value) {
    documents.value.splice(index, 1)
  }
}
</script>

<style scoped>
.print-panel {
  background-color: white;
  min-height: 80vh;
}

/* Стили для блока обратного отсчета */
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

.text-h1 {
  font-size: 4rem !important;
  line-height: 1.2;
  font-weight: 700 !important;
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

.document-item {
  border-bottom: 1px solid #e0e0e0;
  min-height: 100px !important;
  padding: 20px 24px !important;
}

.document-item:last-child {
  border-bottom: none;
}

.document-item:hover {
  background-color: #f5f5f5;
}

.delete-btn {
  opacity: 0.7;
  transition: all 0.2s ease;
}

.delete-btn:hover {
  opacity: 1;
  background-color: rgba(255, 82, 82, 0.1) !important;
  color: #ff5252 !important;
}

.documents-list {
  max-height: 400px;
  overflow-y: auto;
}

.documents-list::-webkit-scrollbar {
  width: 10px;
}

.documents-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.documents-list::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 10px;
}

.documents-list::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

@media (max-width: 960px) {
  .text-h1 {
    font-size: 2.5rem !important;
  }

  .print-panel {
    min-height: auto;
  }

  .document-item {
    padding: 16px !important;
  }
}
</style>
