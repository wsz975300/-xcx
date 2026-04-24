const {
  getVocabularyList,
  removeVocabulary,
  clearVocabulary
} = require('../../utils/storage.js')
const { buildPronunciationUrl } = require('../../utils/api.js')

Page({
  data: {
    list: [],
    emptyText: '当前还没有生词，去首页添加一些吧'
  },

  onShow() {
    this.loadList()
    this.audioCtx = wx.createInnerAudioContext()
  },

  onHide() {
    if (this.audioCtx) {
      this.audioCtx.destroy()
      this.audioCtx = null
    }
  },

  onUnload() {
    if (this.audioCtx) {
      this.audioCtx.destroy()
      this.audioCtx = null
    }
  },

  loadList() {
    this.setData({
      list: getVocabularyList()
    })
  },

  playPronunciation(e) {
    const { word, type } = e.currentTarget.dataset
    if (!word) return

    if (!this.audioCtx) {
      this.audioCtx = wx.createInnerAudioContext()
    }

    const url = buildPronunciationUrl(word, type || 'us')
    this.audioCtx.stop()
    this.audioCtx.src = url
    this.audioCtx.play()
  },

  deleteItem(e) {
    const { word } = e.currentTarget.dataset
    if (!word) return

    wx.showModal({
      title: '删除生词',
      content: `确定要从生词本删除「${word}」吗？`,
      success: (res) => {
        if (res.confirm) {
          removeVocabulary(word)
          this.loadList()
          wx.showToast({
            title: '已删除',
            icon: 'none'
          })
        }
      }
    })
  },

  clearAll() {
    if (!this.data.list.length) return

    wx.showModal({
      title: '清空生词本',
      content: '确定要清空所有生词吗？',
      success: (res) => {
        if (res.confirm) {
          clearVocabulary()
          this.loadList()
          wx.showToast({
            title: '已清空',
            icon: 'none'
          })
        }
      }
    })
  }
})
