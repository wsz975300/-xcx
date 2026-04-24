function debounce(fn, delay = 500) {
  let timer = null
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

function formatDate(date = new Date(), fmt = 'YYYY-MM-DD') {
  const d = date instanceof Date ? date : new Date(date)

  const pad = (n) => String(n).padStart(2, '0')
  const map = {
    YYYY: d.getFullYear(),
    MM: pad(d.getMonth() + 1),
    DD: pad(d.getDate()),
    HH: pad(d.getHours()),
    mm: pad(d.getMinutes()),
    ss: pad(d.getSeconds())
  }

  let result = fmt
  Object.keys(map).forEach((k) => {
    result = result.replace(k, map[k])
  })
  return result
}

function isEnglishText(str) {
  const text = (str || '').trim()
  return /^[a-zA-Z][a-zA-Z0-9\s\-,'’.!?;:()\/]*$/.test(text)
}

function isChineseText(str) {
  const text = (str || '').trim()
  return /[\u4e00-\u9fa5]/.test(text)
}

function detectLanguage(str) {
  if (isChineseText(str)) return 'zh-CHS'
  if (isEnglishText(str)) return 'en'
  return 'auto'
}

module.exports = {
  debounce,
  formatDate,
  isEnglishText,
  isChineseText,
  detectLanguage
}
