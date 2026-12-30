import process from 'node:process'

const PESAPAL_BASE_URLS = {
  sandbox: 'https://cybqa.pesapal.com/pesapalv3',
  live: 'https://pay.pesapal.com/v3',
}

function createPesapalError(message, code = 'PESAPAL_REQUEST_FAILED') {
  const error = new Error(message)
  error.code = code
  return error
}

export function createPesapalClient({ env = process.env, fetchImpl = globalThis.fetch } = {}) {
  const mode = env.PESAPAL_MODE || 'sandbox'
  const baseUrl = PESAPAL_BASE_URLS[mode]

  function assertConfigured() {
    if (!baseUrl) {
      throw createPesapalError('PESAPAL_MODE must be sandbox or live.', 'PESAPAL_NOT_CONFIGURED')
    }
    if (!env.PESAPAL_CONSUMER_KEY || !env.PESAPAL_CONSUMER_SECRET) {
      throw createPesapalError('Pesapal credentials are not configured.', 'PESAPAL_NOT_CONFIGURED')
    }
  }

  async function parseResponse(response) {
    let result
    try {
      result = await response.json()
    } catch {
      throw createPesapalError('Pesapal returned an unreadable response.')
    }

    if (!response.ok || result?.status !== '200' || result.error) {
      throw createPesapalError(
        result?.error?.message || result?.message || 'Pesapal could not process the request.',
      )
    }
    return result
  }

  async function requestToken() {
    assertConfigured()
    const response = await fetchImpl(`${baseUrl}/api/Auth/RequestToken`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        consumer_key: env.PESAPAL_CONSUMER_KEY,
        consumer_secret: env.PESAPAL_CONSUMER_SECRET,
      }),
      signal: AbortSignal.timeout(10000),
    })
    const result = await parseResponse(response)
    if (typeof result.token !== 'string' || !result.token) {
      throw createPesapalError('Pesapal did not return an access token.')
    }
    return result.token
  }

  async function requestWithToken(path, token, options = {}) {
    const response = await fetchImpl(`${baseUrl}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
      signal: AbortSignal.timeout(10000),
    })
    return parseResponse(response)
  }

  return {
    assertConfigured,
    async submitOrder(order) {
      const token = await requestToken()
      return requestWithToken('/api/Transactions/SubmitOrderRequest', token, {
        method: 'POST',
        body: JSON.stringify(order),
      })
    },
    async getTransactionStatus(orderTrackingId) {
      const token = await requestToken()
      const query = new URLSearchParams({ orderTrackingId })
      return requestWithToken(
        `/api/Transactions/GetTransactionStatus?${query}`,
        token,
      )
    },
  }
}
