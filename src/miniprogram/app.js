App({
  onLaunch: function () {
    this.globalData = {
      env: "cloud1-1ggz96rg2d593efc",
      userInfo: null,
      userProfile: null
    };
    
    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力");
    } else {
      wx.cloud.init({
        env: this.globalData.env,
        traceUser: true,
      });
    }
  },

  getUserProfile: function() {
    return this.globalData.userProfile;
  },

  setUserProfile: function(profile) {
    this.globalData.userProfile = profile;
  }
});
