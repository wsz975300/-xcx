const sha256Impl = require('./sha256.js')

const APP_KEY = '5f544a8cb850df3f'
const APP_SECRET = 'LigT5gtSRebP45Lp6bGQupqPl2SfaQDo'
const API_URL = 'https://openapi.youdao.com/api'
const DEBUG = false

function createSalt() {
  return Date.now().toString()
}

function createCurtime() {
  return Math.floor(Date.now() / 1000).toString()
}

function truncate(q) {
  if (!q) return ''
  const len = q.length
  if (len <= 20) return q
  return q.slice(0, 10) + len + q.slice(len - 10, len)
}

function sha256(ascii) {
  return sha256Impl(ascii)
}

function log(...args) {
  if (DEBUG) console.log(...args)
}

function signRequest(q, salt, curtime) {
  const signStr = APP_KEY + truncate(q) + salt + curtime + APP_SECRET
  const sign = sha256(signStr)
  log('[Youdao] signStr:', signStr)
  log('[Youdao] sign:', sign)
  return sign
}

function normalizeResult(data) {
  if (!data) return null

  const translation = Array.isArray(data.translation) ? data.translation.join('\n') : ''
  const basic = data.basic || {}
  const explains = Array.isArray(basic.explains) ? basic.explains : []
  const phonetics = {
    uk: basic['uk-phonetic'] || '',
    us: basic['us-phonetic'] || ''
  }
  const web = Array.isArray(data.web) ? data.web : []

  return {
    query: data.query || '',
    translation,
    explains,
    phonetics,
    web,
    word: data.query || '',
    ukphone: phonetics.uk,
    usphone: phonetics.us
  }
}

function normalizeChineseResult(data, query) {
  if (!data) return null

  const translation = Array.isArray(data.translation) ? data.translation.join('\n') : ''
  const basic = data.basic || {}
  const explains = Array.isArray(basic.explains) ? basic.explains : []
  const phonetics = {
    uk: basic['uk-phonetic'] || '',
    us: basic['us-phonetic'] || ''
  }
  const web = Array.isArray(data.web) ? data.web : []

  return {
    query: query || data.query || '',
    translation,
    explains,
    phonetics,
    web,
    word: query || data.query || '',
    ukphone: phonetics.uk,
    usphone: phonetics.us,
    sourceLang: 'zh-CHS',
    targetLang: 'en'
  }
}

function getErrorMessage(errorCode) {
  const map = {
    '101': '必填参数为空',
    '102': '不支持的语言类型',
    '103': '翻译文本过长',
    '108': '应用ID或应用密钥不正确',
    '202': '签名检验失败，请检查 AppKey/AppSecret 是否正确',
    '203': '访问IP地址不在可选IP列表中',
    '401': '账户已经欠费'
  }
  return map[errorCode] || `翻译失败，错误码：${errorCode}`
}

function translateWord(q, targetLang = 'en') {
  return new Promise((resolve, reject) => {
    const word = String(q || '').trim()
    if (!word) {
      reject(new Error('请输入要查询的内容'))
      return
    }

    const to = String(targetLang || 'en').trim() || 'en'
    const salt = createSalt()
    const curtime = createCurtime()
    const sign = signRequest(word, salt, curtime)
    const data = {
      q: word,
      from: 'auto',
      to,
      appKey: APP_KEY,
      salt,
      sign,
      signType: 'v3',
      curtime
    }

    log('[Youdao] request data:', data)

    wx.request({
      url: API_URL,
      method: 'GET',
      data,
      success(res) {
        const resData = res.data || {}
        log('[Youdao] response:', resData)

        if (resData.errorCode && resData.errorCode !== '0') {
          reject(new Error(getErrorMessage(resData.errorCode)))
          return
        }

        if (/[\u4e00-\u9fa5]/.test(word)) {
          resolve(normalizeChineseResult(resData, word))
          return
        }

        resolve(normalizeResult(resData))
      },
      fail(err) {
        log('[Youdao] request fail:', err)
        reject(new Error(err.errMsg || '网络请求失败，请检查网络或合法域名配置'))
      }
    })
  })
}

function buildPronunciationUrl(word, type = 'us') {
  const base = 'https://dict.youdao.com/dictvoice'
  const speaker = type === 'uk' ? 1 : 0
  return `${base}?audio=${encodeURIComponent(word)}&type=${speaker}`
}

function isEnglishWord(word) {
  const text = String(word || '').trim()
  return /^[a-zA-Z][a-zA-Z\-']*$/.test(text)
}

function isEnglishSentence(word) {
  const text = String(word || '').trim()
  return /^[a-zA-Z][a-zA-Z0-9\s\-,'’.!?;:()\/]*$/.test(text)
}

function tryBuildPronunciationUrl(word, type = 'us') {
  if (!isEnglishSentence(word)) return ''
  return buildPronunciationUrl(word, type)
}

module.exports = {
  translateWord,
  buildPronunciationUrl,
  tryBuildPronunciationUrl
}
