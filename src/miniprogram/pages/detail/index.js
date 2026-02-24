const { getContactById, updateContact, deleteContact } = require('../../services/contact');
const { calcRemainingDays, getStatusInfo, formatDate } = require('../../utils/date');

const CYCLE_MAP = {
  daily: '日抛',
  weekly: '双周抛',
  monthly: '月抛',
  quarterly: '季抛',
  yearly: '年抛'
};

Page({
  data: {
    contact: null,
    loading: true,
    cycleText: ''
  },

  onLoad: function(options) {
    if (options.id) {
      this.loadContact(options.id);
    }
  },

  loadContact: function(id) {
    getContactById(id).then(res => {
      const contact = res.data;
      if (contact) {
        const remaining = calcRemainingDays(contact.openDate, contact.cycleDays);
        const statusInfo = getStatusInfo(remaining, contact.openDate);
        
        this.setData({
          contact: {
            ...contact,
            remaining,
            statusInfo,
            openDateText: contact.openDate ? formatDate(contact.openDate) : '未开封',
            expiryDateText: contact.expiryDate ? formatDate(contact.expiryDate) : '-'
          },
          cycleText: CYCLE_MAP[contact.cycle] || contact.cycle,
          loading: false
        });
      }
    }).catch(err => {
      console.error('加载详情失败', err);
      this.setData({ loading: false });
    });
  },

  onOpenContact: function() {
    const { contact } = this.data;
    const today = new Date();
    const openDate = today.toISOString().split('T')[0];
    
    wx.showModal({
      title: '确认开封',
      content: '确定要标记为已开封吗？',
      success: (res) => {
        if (res.confirm) {
          updateContact(contact._id, {
            openDate: openDate,
            status: 'active'
          }).then(() => {
            this.loadContact(contact._id);
            wx.showToast({
              title: '已开封',
              icon: 'success'
            });
          });
        }
      }
    });
  },

  onDiscardContact: function() {
    const { contact } = this.data;
    
    wx.showModal({
      title: '确认抛弃',
      content: '确定要标记为已抛弃吗？',
      success: (res) => {
        if (res.confirm) {
          updateContact(contact._id, {
            status: 'discarded'
          }).then(() => {
            wx.showToast({
              title: '已抛弃',
              icon: 'success'
            });
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          });
        }
      }
    });
  },

  onDeleteContact: function() {
    const { contact } = this.data;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？删除后无法恢复。',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          deleteContact(contact._id).then(() => {
            wx.showToast({
              title: '已删除',
              icon: 'success'
            });
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          });
        }
      }
    });
  }
});
