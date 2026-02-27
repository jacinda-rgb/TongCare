const app = getApp();
const { getContacts, addContact, updateContact, deleteContact } = require('../../services/contact');
const { calcRemainingDays, getStatusInfo } = require('../../utils/date');

Page({
  data: {
    contacts: [],
    loading: true,
    isEmpty: false
  },

  onLoad: function() {
    this.loadContacts();
  },

  onShow: function() {
    this.loadContacts();
  },

  onPullDownRefresh: function() {
    this.loadContacts().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  loadContacts: function() {
    this.setData({ loading: true });
    
    return getContacts().then(res => {
      const contacts = res.data.map(item => {
        const remaining = calcRemainingDays(item.openDate, item.cycleDays);
        const statusInfo = getStatusInfo(remaining, item.openDate);
        return {
          ...item,
          remaining,
          statusInfo
        };
      });
      
      contacts.sort((a, b) => {
        if (a.statusInfo.priority !== b.statusInfo.priority) {
          return a.statusInfo.priority - b.statusInfo.priority;
        }
        return a.remaining - b.remaining;
      });

      this.setData({
        contacts,
        loading: false,
        isEmpty: contacts.length === 0
      });
    }).catch(err => {
      console.error('加载美瞳列表失败', err);
      this.setData({ 
        loading: false,
        isEmpty: true
      });
    });
  },

  onAddContact: function() {
    wx.navigateTo({
      url: '/pages/add-contact/index'
    });
  },

  onCardTap: function(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/detail/index?id=${id}`
    });
  },

  onOpenContact: function(e) {
    const { id } = e.currentTarget.dataset;
    const today = new Date();
    const openDate = today.toISOString().split('T')[0];
    
    wx.showModal({
      title: '确认开封',
      content: '确定要标记为已开封吗？',
      success: (res) => {
        if (res.confirm) {
          updateContact(id, {
            openDate: openDate,
            status: 'active'
          }).then(() => {
            this.loadContacts();
            wx.showToast({
              title: '已开封',
              icon: 'success'
            });
          });
        }
      }
    });
  },

  onDiscardContact: function(e) {
    const { id } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '确认抛弃',
      content: '确定要标记为已抛弃吗？',
      success: (res) => {
        if (res.confirm) {
          updateContact(id, {
            status: 'discarded'
          }).then(() => {
            this.loadContacts();
            wx.showToast({
              title: '已抛弃',
              icon: 'success'
            });
          });
        }
      }
    });
  }
});
