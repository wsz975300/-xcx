const STORAGE_KEY = 'QUERY_HISTORY_LIST'

function getHistoryList() {
  const list = wx.getStorageSync(STORAGE_KEY)
  return Array.isArray(list) ? list : []
}

function saveHistoryList(list) {
  wx.setStorageSync(STORAGE_KEY, Array.isArray(list) ? list : [])
}

function addHistoryItem(item) {
  if (!item || !item.word) return

  const list = getHistoryList().filter(
    (i) => i.word.toLowerCase() !== item.word.toLowerCase()
  )

  list.unshift({
    word: item.word,
    translation: item.translation || '',
    createdAt: item.createdAt || Date.now()
  })

  saveHistoryList(list.slice(0, 20))
}

function clearHistory() {
  saveHistoryList([])
}

module.exports = {
  getHistoryList,
  addHistoryItem,
  clearHistory
}
