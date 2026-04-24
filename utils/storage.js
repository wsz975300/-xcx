const STORAGE_KEY = 'VOCABULARY_LIST'

function getVocabularyList() {
  const list = wx.getStorageSync(STORAGE_KEY)
  return Array.isArray(list) ? list : []
}

function saveVocabularyList(list) {
  wx.setStorageSync(STORAGE_KEY, Array.isArray(list) ? list : [])
}

function addVocabulary(item) {
  if (!item || !item.word) return false

  const list = getVocabularyList()
  const exists = list.some((v) => v.word.toLowerCase() === item.word.toLowerCase())
  if (exists) return false

  list.unshift({
    word: item.word,
    ukphone: item.ukphone || '',
    usphone: item.usphone || '',
    translation: item.translation || '',
    explains: item.explains || [],
    createdAt: item.createdAt || Date.now()
  })

  saveVocabularyList(list)
  return true
}

function removeVocabulary(word) {
  const list = getVocabularyList().filter(
    (item) => item.word.toLowerCase() !== String(word || '').toLowerCase()
  )
  saveVocabularyList(list)
}

function clearVocabulary() {
  saveVocabularyList([])
}

module.exports = {
  getVocabularyList,
  addVocabulary,
  removeVocabulary,
  clearVocabulary
}
