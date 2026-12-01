import { useEffect, useState } from 'react'
import { fetchCryptos } from '../services/cryptoService'
import type { Crypto } from '../types/crypto'
import type { Currency } from '../types/api'
import type { AppStatus } from '../types/app'

export function useCryptos(selectedCurrency: Currency, requestKey: number) {
  const [cryptos, setCryptos] = useState<Crypto[]>([])
  const [status, setStatus] = useState<AppStatus>('initial')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    setErrorMessage('')

    async function loadCryptos() {
      try {
        const result = await fetchCryptos(
          selectedCurrency,
          controller.signal,
        )

        setCryptos(result)
        setStatus(result.length > 0 ? 'success' : 'empty')
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Ocurrió un error inesperado al consultar las cotizaciones.',
        )
        setStatus('error')
      }
    }

    loadCryptos()

    return () => {
      controller.abort()
    }
  }, [selectedCurrency, requestKey])

  return {
    cryptos,
    status,
    errorMessage,
  }
}