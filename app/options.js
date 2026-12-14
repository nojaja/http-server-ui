'use strict'

const minimist = require('minimist')

// コマンドライン引数を取り出す。
// 開発時は `electron . [path] [options]` なので先頭2つ（electron本体と "."）を除く。
// パッケージ版は `http-server-ui.exe [path] [options]` なので先頭1つ（実行ファイル）だけ除く。
function cliArgs (argv, isPackaged) {
  return argv.slice(isPackaged ? 1 : 2)
}

// optimist の `.boolean('cors').boolean('log-ip').argv` と同じ解釈をする
function parseArgs (args) {
  return minimist(args, {
    boolean: ['cors', 'log-ip']
  })
}

// http-server.createServer に渡すオプションを組み立てる
function buildServerOptions (argv, env, logFn) {
  env = env || {}
  const options = {
    root: argv._[0],
    cache: argv.c,
    timeout: argv.t,
    showDir: argv.d,
    autoIndex: argv.i,
    gzip: argv.g || argv.gzip,
    brotli: argv.b || argv.brotli,
    robots: argv.r || argv.robots,
    ext: argv.e || argv.ext,
    logFn: logFn,
    proxy: argv.P || argv.proxy,
    showDotfiles: argv.dotfiles,
    username: argv.username || env.NODE_HTTP_SERVER_USERNAME,
    password: argv.password || env.NODE_HTTP_SERVER_PASSWORD
  }

  if (argv.cors) {
    options.cors = true
    if (typeof argv.cors === 'string') {
      options.corsHeaders = argv.cors
    }
  }

  const ssl = argv.S || argv.ssl
  if (ssl) {
    options.https = {
      cert: argv.C || argv.cert || 'cert.pem',
      key: argv.K || argv.key || 'key.pem'
    }
  }

  return options
}

module.exports = { cliArgs, parseArgs, buildServerOptions }
