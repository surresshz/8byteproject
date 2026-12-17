jest.mock('pg', () => ({
  Pool: jest.fn(() => ({ query: jest.fn().mockResolvedValue({ rows: [] }) }))
}))

const request = require('supertest')
const { app } = require('../server')

test('GET /health returns ok', async () => {
  const res = await request(app).get('/health')
  expect(res.status).toBe(200)
  expect(res.body.status).toBe('ok')
})

test('POST /notes returns 400 when body is missing', async () => {
  const res = await request(app).post('/notes').send({ title: 'only title' })
  expect(res.status).toBe(400)
})
