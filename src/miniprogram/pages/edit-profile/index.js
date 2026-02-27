const app = getApp();

Page({
  data: {
    leftEyeDegree: '',
    rightEyeDegree: '',
    baseCurve: '',
    loading: false
  },

  onLoad: function() {
    this.loadProfile();
  },

  loadProfile: function() {
    const db = wx.cloud.database();
    db.collection('users').get().then(res => {
      if (res.data.length > 0) {
        const profile = res.data[0];
        this.setData({
          leftEyeDegree: profile.leftEyeDegree || '',
          rightEyeDegree: profile.rightEyeDegree || '',
          baseCurve: profile.baseCurve || '',
          profileId: profile._id
        });
        app.setUserProfile(profile);
      }
    }).catch(err => {
      console.log('获取用户档案失败', err);
    });
  },

  onInputChange: function(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({
      [field]: e.detail.value
    });
  },

  onSave: function() {
    if (!this.data.leftEyeDegree || !this.data.rightEyeDegree) {
      wx.showToast({
        title: '请填写左右眼度数',
        icon: 'none'
      });
      return;
    }

    this.setData({ loading: true });

    const db = wx.cloud.database();
    const data = {
      leftEyeDegree: parseFloat(this.data.leftEyeDegree),
      rightEyeDegree: parseFloat(this.data.rightEyeDegree),
      baseCurve: this.data.baseCurve ? parseFloat(this.data.baseCurve) : null,
      updateTime: db.serverDate()
    };

    if (this.data.profileId) {
      db.collection('users').doc(this.data.profileId).update({
        data: data
      }).then(() => {
        this.onSaveSuccess(data);
      }).catch(err => {
        this.onSaveError(err);
      });
    } else {
      data.createTime = db.serverDate();
      db.collection('users').add({
        data: data
      }).then(res => {
        data._id = res._id;
        this.onSaveSuccess(data);
      }).catch(err => {
        this.onSaveError(err);
      });
    }
  },

  onSaveSuccess: function(data) {
    app.setUserProfile({
      ...data,
      _id: this.data.profileId
    });
    this.setData({ loading: false });
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  onSaveError: function(err) {
    console.error('保存失败', err);
    this.setData({ loading: false });
    wx.showModal({
      title: '保存失败',
      content: '错误信息: ' + JSON.stringify(err),
      showCancel: false
    });
  }
});
