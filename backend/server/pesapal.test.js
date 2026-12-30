import test from 'node:test'
import assert from 'node:assert/strict'
import { createPesapalClient } from './pesapal.js'

const credentials = {
  PESAPAL_MODE: 'sandbox',
  PESAPAL_CONSUMER_KEY: 'sandbox-key',
  PESAPAL_CONSUMER_SECRET: 'sandbox-secret',
}

function jsonResponse(body) {
  return {
    ok: true,
    async json() {
      return body
    },
  }
}

test('Pesapal client authenticates and uses API 3.0 checkout and status endpoints', async () => {
  const calls = []
  const client = createPesapalClient({
    env: credentials,
    fetchImpl: async (url, options) => {
      calls.push({ url, options })
      if (url.endsWith('/api/Auth/RequestToken')) {
        return jsonResponse({ status: '200', error: null, token: 'test-token' })
      }
      if (url.includes('/SubmitOrderRequest')) {
        return jsonResponse({
          status: '200',
          error: null,
          redirect_url: 'https://cybqa.pesapal.com/checkout',
        })
      }
      return jsonResponse({ status: '200', error: null, status_code: 1 })
    },
  })

  const order = { id: 'CE-test-order', amount: 12000, currency: 'UGX' }
  await client.submitOrder(order)
  await client.getTransactionStatus('tracking-id')

  assert.equal(calls[0].url, 'https://cybqa.pesapal.com/pesapalv3/api/Auth/RequestToken')
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    consumer_key: 'sandbox-key',
    consumer_secret: 'sandbox-secret',
  })
  assert.equal(calls[1].options.headers.Authorization, 'Bearer test-token')
  assert.deepEqual(JSON.parse(calls[1].options.body), order)
  assert.match(calls[3].url, /GetTransactionStatus\?orderTrackingId=tracking-id$/)
  assert.equal(calls[3].options.headers.Authorization, 'Bearer test-token')
})

test('Pesapal client rejects credentials that are not configured', () => {
  const client = createPesapalClient({ env: { PESAPAL_MODE: 'sandbox' } })
  assert.throws(() => client.assertConfigured(), { code: 'PESAPAL_NOT_CONFIGURED' })
})
