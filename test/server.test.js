'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const httpServer = require('http-server')
const { parseArgs, buildServerOptions } = require('../app/options')

// app/main.js と同じ組み立てで http-server を起動し、ファイル配信と404を確かめる
test('組み立てたオプションでファイルを配信し、404をログに渡す', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'http-server-ui-'))
  fs.writeFileSync(path.join(root, 'hello.txt'), 'hello')

  const logs = []
  const options = buildServerOptions(parseArgs([root, '-c-1']), {}, (req, res, error) => {
    logs.push({ url: req.url, status: error ? error.status : 200 })
  })
  const server = httpServer.createServer(options)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.server.address()

  try {
    const ok = await fetch(`http://127.0.0.1:${port}/hello.txt`)
    assert.equal(ok.status, 200)
    assert.equal(await ok.text(), 'hello')

    const missing = await fetch(`http://127.0.0.1:${port}/missing.txt`)
    assert.equal(missing.status, 404)
    await missing.text()

    assert.ok(logs.some((l) => l.url === '/hello.txt' && l.status === 200))
    assert.ok(logs.some((l) => l.url === '/missing.txt' && l.status === 404))
  } finally {
    server.close()
    fs.rmSync(root, { recursive: true, force: true })
  }
})
