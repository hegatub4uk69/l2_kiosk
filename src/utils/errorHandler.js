// services/errorHandler.js
export const ERROR_TYPES = {
  NETWORK: 'network',
  SERVER: 'server',
  CLIENT: 'client',
  VALIDATION: 'validation',
  UNAUTHORIZED: 'unauthorized',
  FORBIDDEN: 'forbidden',
  NOT_FOUND: 'not_found',
  TIMEOUT: 'timeout',
  ABORT: 'abort',
  UNKNOWN: 'unknown'
}

export const getErrorMessage = (error) => {
  // Проверяем, что это наша кастомная ошибка
  if (error.type && error.message) {
    return error.message
  }

  // Обработка axios ошибок
  if (error.response) {
    // Сервер ответил с ошибкой
    const status = error.response.status

    switch (status) {
      case 400:
        return {
          type: ERROR_TYPES.CLIENT,
          message: error.response.data?.message || 'Неверный запрос. Проверьте введенные данные.',
          status
        }
      case 401:
        return {
          type: ERROR_TYPES.UNAUTHORIZED,
          message: 'Сессия истекла. Пожалуйста, войдите снова.',
          status
        }
      case 403:
        return {
          type: ERROR_TYPES.FORBIDDEN,
          message: 'У вас нет прав для выполнения этого действия.',
          status
        }
      case 404:
        return {
          type: ERROR_TYPES.NOT_FOUND,
          message: 'Запрашиваемый ресурс не найден.',
          status
        }
      case 422:
        return {
          type: ERROR_TYPES.VALIDATION,
          message: error.response.data?.message || 'Ошибка валидации данных.',
          errors: error.response.data?.errors,
          status
        }
      case 429:
        return {
          type: ERROR_TYPES.CLIENT,
          message: 'Слишком много запросов. Пожалуйста, подождите.',
          status
        }
      case 500:
      case 502:
      case 503:
      case 504:
        return {
          type: ERROR_TYPES.SERVER,
          message: 'Неверный qr-код или сервер временно недоступен.',
          status
        }
      default:
        return {
          type: ERROR_TYPES.SERVER,
          message: error.response.data?.message || `Ошибка сервера (${status})`,
          status
        }
    }
  } else if (error.request) {
    // Запрос был отправлен, но ответ не получен
    if (error.code === 'ECONNABORTED') {
      return {
        type: ERROR_TYPES.TIMEOUT,
        message: 'Время ожидания ответа от сервера истекло.',
        status: 408
      }
    }

    return {
      type: ERROR_TYPES.NETWORK,
      message: 'Ошибка сети.',
      status: 0
    }
  } else if (error.code === 'ERR_CANCELED' || axios.isCancel(error)) {
    // Запрос был отменен
    return {
      type: ERROR_TYPES.ABORT,
      message: 'Запрос был отменен.',
      status: 499
    }
  } else {
    // Ошибка при настройке запроса
    return {
      type: ERROR_TYPES.UNKNOWN,
      message: error.message || 'Произошла неизвестная ошибка',
      status: null
    }
  }
}
