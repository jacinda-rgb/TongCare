const app = getApp();
const { addContact } = require('../../services/contact');
const { calcExpiryDate } = require('../../utils/date');

const CYCLE_OPTIONS = [
  { label: '日抛', value: 'daily', days: 1 },
  { label: '双周抛', value: 'weekly', days: 14 },
  { label: '月抛', value: 'monthly', days: 30 },
  { label: '季抛', value: 'quarterly', days: 90 },
  { label: '年抛', value: 'yearly', days: 365 }
];

Page({
  data: {
    name: '',
    cycle: 'monthly',
    cycleDays: 30,
    cycleIndex: 2,
    cycleOptions: CYCLE_OPTIONS.map(item => item.label),
    leftEyeDegree: '',
    rightEyeDegree: '',
    baseCurve: '',
    diameter: '',
    openDate: '',
    isOpenNow: true,
    showGuide: false,
    guideStep: 1,
    hasProfile: false
  },

  onLoad: function() {
    this.checkUserProfile();
    this.setDefaultDate();
  },

  checkUserProfile: function() {
    const profile = app.getUserProfile();
    if (profile && profile.leftEyeDegree !== undefined) {
      this.setData({
        hasProfile: true,
        leftEyeDegree: profile.leftEyeDegree || '',
        rightEyeDegree: profile.rightEyeDegree || '',
        baseCurve: profile.baseCurve || ''
      });
    } else {
      this.setData({
        showGuide: true,
        hasProfile: false
      });
    }
  },

  setDefaultDate: function() {
    const today = new Date();
    const dateStr = this.formatDate(today);
    this.setData({
      openDate: dateStr
    });
  },

  formatDate: function(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  onInputChange: function(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({
      [field]: e.detail.value
    });
  },

  onCycleChange: function(e) {
    const index = e.detail.value;
    const option = CYCLE_OPTIONS[index];
    this.setData({
      cycleIndex: index,
      cycle: option.value,
      cycleDays: option.days
    });
  },

  onOpenDateChange: function(e) {
    this.setData({
      openDate: e.detail.value
    });
  },

  onOpenNowChange: function(e) {
    this.setData({
      isOpenNow: e.detail.value
    });
  },

  onGuideInput: function(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({
      [field]: e.detail.value
    });
  },

  onGuideNext: function() {
    if (this.data.guideStep === 1) {
      if (!this.data.leftEyeDegree || !this.data.rightEyeDegree) {
        wx.showToast({
          title: '请填写左右眼度数',
          icon: 'none'
        });
        return;
      }
      this.setData({ guideStep: 2 });
    } else {
      this.saveProfile();
    }
  },

  onGuideSkip: function() {
    this.setData({ showGuide: false });
  },

  saveProfile: function() {
    const db = wx.cloud.database();
    const profile = {
      leftEyeDegree: parseFloat(this.data.leftEyeDegree),
      rightEyeDegree: parseFloat(this.data.rightEyeDegree),
      baseCurve: this.data.baseCurve ? parseFloat(this.data.baseCurve) : null,
      createTime: db.serverDate(),
      updateTime: db.serverDate()
    };

    db.collection('users').add({
      data: profile
    }).then(res => {
      profile._id = res._id;
      app.setUserProfile(profile);
      this.setData({
        showGuide: false,
        hasProfile: true
      });
      wx.showToast({
        title: '档案已保存',
        icon: 'success'
      });
    }).catch(err => {
      console.error('保存档案失败', err);
      wx.showModal({
        title: '保存失败',
        content: '错误信息: ' + JSON.stringify(err),
        showCancel: false
      });
    });
  },

  onSubmit: function() {
    if (!this.data.name.trim()) {
      wx.showToast({
        title: '请输入美瞳名称',
        icon: 'none'
      });
      return;
    }

    const data = {
      name: this.data.name.trim(),
      cycle: this.data.cycle,
      cycleDays: this.data.cycleDays,
      leftEyeDegree: this.data.leftEyeDegree ? parseFloat(this.data.leftEyeDegree) : null,
      rightEyeDegree: this.data.rightEyeDegree ? parseFloat(this.data.rightEyeDegree) : null,
      baseCurve: this.data.baseCurve ? parseFloat(this.data.baseCurve) : null,
      diameter: this.data.diameter ? parseFloat(this.data.diameter) : null,
      status: this.data.isOpenNow ? 'active' : 'unopened',
      openDate: this.data.isOpenNow ? this.data.openDate : null
    };

    if (this.data.isOpenNow && this.data.openDate) {
      data.expiryDate = calcExpiryDate(this.data.openDate, this.data.cycleDays);
    }

    console.log('准备添加美瞳数据:', data);

    addContact(data).then(res => {
      console.log('添加成功:', res);
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }).catch(err => {
      console.error('添加失败:', err);
      wx.showModal({
        title: '添加失败',
        content: '错误信息: ' + JSON.stringify(err),
        showCancel: false
      });
    });
  }
});
