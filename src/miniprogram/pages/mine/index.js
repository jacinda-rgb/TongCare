const app = getApp();

Page({
  data: {
    userInfo: null,
    userProfile: null,
    hasProfile: false
  },

  onLoad: function() {
    this.loadUserInfo();
  },

  onShow: function() {
    this.loadUserProfile();
  },

  loadUserInfo: function() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({ userInfo });
      app.globalData.userInfo = userInfo;
    }
  },

  loadUserProfile: function() {
    const db = wx.cloud.database();
    db.collection('users').get().then(res => {
      if (res.data.length > 0) {
        const profile = res.data[0];
        this.setData({
          userProfile: profile,
          hasProfile: true
        });
        app.setUserProfile(profile);
      }
    }).catch(err => {
      console.log('获取用户档案失败', err);
    });
  },

  onChooseAvatar: function(e) {
    const { avatarUrl } = e.detail;
    const userInfo = this.data.userInfo || {};
    userInfo.avatarUrl = avatarUrl;
    
    this.setData({ userInfo });
    wx.setStorageSync('userInfo', userInfo);
    app.globalData.userInfo = userInfo;
  },

  onInputNickname: function(e) {
    const nickname = e.detail.value;
    if (!nickname) return;
    
    const userInfo = this.data.userInfo || {};
    userInfo.nickName = nickname;
    
    this.setData({ userInfo });
    wx.setStorageSync('userInfo', userInfo);
    app.globalData.userInfo = userInfo;
  },

  onEditProfile: function() {
    wx.navigateTo({
      url: '/pages/edit-profile/index'
    });
  },

  onReminderSettings: function() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  onAbout: function() {
    wx.showModal({
      title: '关于瞳小管',
      content: '版本: 1.0.0\n\n一款专注于美瞳有效期管理的小程序，帮助你告别过期佩戴，守护眼部健康。',
      showCancel: false
    });
  }
});
