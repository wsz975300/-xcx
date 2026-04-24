App({
  onLaunch() {
    const storageKey = 'VOCABULARY_LIST'
    const vocab = wx.getStorageSync(storageKey)

    if (!Array.isArray(vocab)) {
      wx.setStorageSync(storageKey, [])
    }
  },

  globalData: {
    appName: '单词查询/翻译助手'
  }
})
