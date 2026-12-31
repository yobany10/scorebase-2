export const BUZZER_CONNECTION_ERROR_MESSAGE = 'We encountered an error. Please try again later.'

export const reportBuzzerConnectionError = (message, error) => {
  console.error(message, error)
  return BUZZER_CONNECTION_ERROR_MESSAGE
}
