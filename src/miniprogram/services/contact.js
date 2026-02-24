const db = wx.cloud.database();
const _ = db.command;

const getContacts = function() {
  return db.collection('contacts')
    .where({
      status: _.neq('discarded')
    })
    .orderBy('createTime', 'desc')
    .get();
};

const getContactById = function(id) {
  return db.collection('contacts').doc(id).get();
};

const addContact = function(data) {
  return db.collection('contacts').add({
    data: {
      ...data,
      createTime: db.serverDate(),
      updateTime: db.serverDate()
    }
  });
};

const updateContact = function(id, data) {
  return db.collection('contacts').doc(id).update({
    data: {
      ...data,
      updateTime: db.serverDate()
    }
  });
};

const deleteContact = function(id) {
  return db.collection('contacts').doc(id).remove();
};

const getDiscardedContacts = function() {
  return db.collection('contacts')
    .where({
      status: 'discarded'
    })
    .orderBy('updateTime', 'desc')
    .get();
};

module.exports = {
  getContacts,
  getContactById,
  addContact,
  updateContact,
  deleteContact,
  getDiscardedContacts
};
