const { debounce, formatDate, isEnglishText } = require('../../utils/util.js')
const { translateWord } = require('../../utils/api.js')
const { addVocabulary } = require('../../utils/storage.js')
const { getHistoryList, addHistoryItem, clearHistory } = require('../../utils/history.js')

const DAILY_SENTENCES = [
  {
    sentence: 'Small steps every day lead to big changes.',
    translation: '每天迈出一点小步，最终会带来巨大的改变。',
    note: '日常励志表达'
  },
  {
    sentence: 'Practice makes progress, not perfection.',
    translation: '练习带来进步，而不是完美。',
    note: '写作与口语都很常用'
  },
  {
    sentence: 'The best time to start is now.',
    translation: '开始的最佳时机就是现在。',
    note: '简单直接的鼓励表达'
  },
  {
    sentence: 'Keep going, even when it feels difficult.',
    translation: '即使觉得困难，也要继续前进。',
    note: '适合日常鼓励'
  },
  {
    sentence: 'A clear mind helps you make better decisions.',
    translation: '清晰的头脑会帮助你做出更好的决定。',
    note: '实用表达'
  }
]

const TARGET_LANG_OPTIONS = [
  { label: '中文', value: 'zh-CHS' },
  { label: '日语', value: 'ja' },
  { label: '韩语', value: 'ko' },
  { label: '法语', value: 'fr' }
]
const TARGET_LANG_STORAGE_KEY = 'TARGET_LANG'

Page({
  data: {
    keyword: '',
    loading: false,
    result: null,
    historyText: '',
    dailySentence: DAILY_SENTENCES[0],
    dailyDate: '',
    emptyTip: '请输入英文单词、短语或句子开始查询',
    errorText: '',
    hasResult: false,
    historyList: [],
    targetLang: 'en',
    targetLangOptions: TARGET_LANG_OPTIONS
  },

  onLoad() {
    const savedTargetLang = wx.getStorageSync(TARGET_LANG_STORAGE_KEY)
    const targetLang = savedTargetLang && TARGET_LANG_OPTIONS.some((item) => item.value === savedTargetLang)
      ? savedTargetLang
      : 'zh-CHS'

    this.setData({
      targetLang,
      targetLangLabel: TARGET_LANG_OPTIONS.find((item) => item.value === targetLang)?.label || '中文'
    })

    this.audioCtx = wx.createInnerAudioContext()
    this.initDailySentence()
    this.loadHistory()
    this.searchDebounced = debounce(this.handleSearch.bind(this), 500)
  },

  onUnload() {
    if (this.audioCtx) {
      this.audioCtx.destroy()
      this.audioCtx = null
    }
  },


  initDailySentence(forceRefresh = false) {
    const today = formatDate(new Date(), 'YYYY-MM-DD')
    const lastDate = wx.getStorageSync('DAILY_SENTENCE_DATE')
    let dailySentence = wx.getStorageSync('DAILY_SENTENCE_DATA')

    if (forceRefresh || !dailySentence || lastDate !== today) {
      let idx = new Date().getDate() % DAILY_SENTENCES.length
      if (forceRefresh && DAILY_SENTENCES.length > 1) {
        const currentIndex = DAILY_SENTENCES.findIndex((item) => item.sentence === dailySentence?.sentence)
        idx = (currentIndex >= 0 ? currentIndex + 1 : idx + 1) % DAILY_SENTENCES.length
      }
      dailySentence = DAILY_SENTENCES[idx]
      wx.setStorageSync('DAILY_SENTENCE_DATA', dailySentence)
      wx.setStorageSync('DAILY_SENTENCE_DATE', today)
    }

    this.setData({
      dailySentence,
      dailyDate: today
    })
  },

  refreshDailySentence() {
    this.initDailySentence(true)
  },

  loadHistory() {
    this.setData({
      historyList: getHistoryList()
    })
  },

  onInput(e) {
    const keyword = (e.detail.value || '').trim()
    this.setData({
      keyword,
      errorText: '',
      historyText: '',
      hasResult: false
    })

    if (!keyword) {
      this.setData({
        result: null,
        emptyTip: '请输入英文单词、短语或句子开始查询'
      })
      return
    }

    this.searchDebounced(keyword)
  },

  onConfirm() {
    const keyword = this.data.keyword.trim()
    this.handleSearch(keyword)
  },

  onTargetLangChange(e) {
    const index = Number(e.detail.value)
    const selected = TARGET_LANG_OPTIONS[index]
    if (!selected) return

    wx.setStorageSync(TARGET_LANG_STORAGE_KEY, selected.value)
    this.setData({
      targetLang: selected.value,
      targetLangLabel: selected.label
    })

    if (this.data.keyword) {
      this.handleSearch(this.data.keyword.trim())
    }
  },

  handleSearch(keyword) {
    if (!keyword) return

    this.setData({
      loading: true,
      errorText: ''
    })

    translateWord(keyword, this.data.targetLang)
      .then((res) => {
        addHistoryItem({
          word: res.query,
          translation: res.translation
        })

        this.setData({
          loading: false,
          result: res,
          historyText: res.translation || res.query,
          hasResult: true,
          emptyTip: '',
          historyList: getHistoryList()
        })
      })
      .catch((err) => {
        this.setData({
          loading: false,
          result: null,
          hasResult: false,
          errorText: err.message || '查询失败，请稍后重试'
        })
      })
  },


  addToVocabulary() {
    const result = this.data.result
    if (!result || !result.query) return

    const ok = addVocabulary({
      word: result.query,
      ukphone: result.phonetics?.uk || '',
      usphone: result.phonetics?.us || '',
      translation: result.translation || '',
      explains: result.explains || []
    })

    wx.showToast({
      title: ok ? '已加入生词本' : '已存在生词本',
      icon: 'none'
    })
  },

  copyResultTranslation() {
    const text = this.data.result?.translation || ''
    if (!text) return

    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({
          title: '已复制翻译',
          icon: 'none'
        })
      }
    })
  },

  onHistoryTap(e) {
    const { word } = e.currentTarget.dataset
    if (!word) return

    this.setData({
      keyword: word
    })
    this.handleSearch(word)
  },

  clearHistoryList() {
    wx.showModal({
      title: '清空历史记录',
      content: '确定要清空最近查询记录吗？',
      success: (res) => {
        if (res.confirm) {
          clearHistory()
          this.loadHistory()
          wx.showToast({
            title: '已清空',
            icon: 'none'
          })
        }
      }
    })
  },

  clearInput() {
    this.setData({
      keyword: '',
      result: null,
      historyText: '',
      errorText: '',
      hasResult: false,
      emptyTip: '请输入英文单词、短语或句子开始查询'
    })
  }
})
