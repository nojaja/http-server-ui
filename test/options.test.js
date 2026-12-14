'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { cliArgs, parseArgs, buildServerOptions } = require('../app/options')

test('開発時（electron .）は先頭2つの引数を除く', () => {
  assert.deepEqual(cliArgs(['electron', '.', 'public', '-p', '9000'], false), ['public', '-p', '9000'])
})

test('パッケージ版は実行ファイルだけを除く', () => {
  assert.deepEqual(cliArgs(['http-server-ui.exe', 'public', '-p', '9000'], true), ['public', '-p', '9000'])
})

test('パスとポートとオプションを読み取る', () => {
  const argv = parseArgs(['public', '-p', '9000', '-g', '--log-ip', '-c-1'])
  assert.deepEqual(argv._, ['public'])
  assert.equal(argv.p, 9000)
  assert.equal(argv.g, true)
  assert.equal(argv['log-ip'], true)
  assert.equal(argv.c, -1)
})

test('cors と log-ip は指定がなければ false', () => {
  const argv = parseArgs([])
  assert.equal(argv.cors, false)
  assert.equal(argv['log-ip'], false)
})

test('サーバーオプションを組み立てる', () => {
  const logFn = () => {}
  const argv = parseArgs(['site', '--cors', '-P', 'http://example.com', '--username', 'u'])
  const options = buildServerOptions(argv, { NODE_HTTP_SERVER_PASSWORD: 'p' }, logFn)
  assert.equal(options.root, 'site')
  assert.equal(options.cors, true)
  assert.equal(options.corsHeaders, undefined)
  assert.equal(options.proxy, 'http://example.com')
  assert.equal(options.username, 'u')
  assert.equal(options.password, 'p')
  assert.equal(options.logFn, logFn)
  assert.equal(options.https, undefined)
})

test('-S を付けると証明書と鍵の既定パスが入る', () => {
  const options = buildServerOptions(parseArgs(['-S']), {})
  assert.deepEqual(options.https, { cert: 'cert.pem', key: 'key.pem' })
})

test('-S と -C -K で証明書と鍵のパスを変えられる', () => {
  const options = buildServerOptions(parseArgs(['-S', '-C', 'a.pem', '-K', 'b.pem']), {})
  assert.deepEqual(options.https, { cert: 'a.pem', key: 'b.pem' })
})
