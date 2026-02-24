const calcRemainingDays = function(openDate, cycleDays) {
  if (!openDate) {
    return cycleDays;
  }
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const open = new Date(openDate);
  open.setHours(0, 0, 0, 0);
  
  const expiryDate = new Date(open);
  expiryDate.setDate(expiryDate.getDate() + cycleDays);
  
  const diffTime = expiryDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

const getStatusInfo = function(remaining, openDate) {
  if (!openDate) {
    return {
      status: 'unopened',
      text: '未开封',
      badgeClass: 'unopened',
      cardClass: '',
      progressClass: 'unopened',
      progress: 0,
      priority: 4
    };
  }
  
  if (remaining <= 0) {
    return {
      status: 'expired',
      text: '已过期',
      badgeClass: 'expired',
      cardClass: 'expired',
      progressClass: 'expired',
      progress: 100,
      priority: 1
    };
  }
  
  if (remaining <= 7) {
    return {
      status: 'expiring',
      text: '快过期',
      badgeClass: 'expiring',
      cardClass: 'expiring',
      progressClass: 'expiring',
      progress: 85,
      priority: 2
    };
  }
  
  return {
    status: 'active',
    text: '使用中',
    badgeClass: 'active',
    cardClass: '',
    progressClass: 'active',
    progress: 50,
    priority: 3
  };
};

const calcExpiryDate = function(openDate, cycleDays) {
  if (!openDate || !cycleDays) return null;
  
  const open = new Date(openDate);
  open.setDate(open.getDate() + cycleDays);
  
  const year = open.getFullYear();
  const month = String(open.getMonth() + 1).padStart(2, '0');
  const day = String(open.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};

const formatDate = function(dateStr) {
  if (!dateStr) return '-';
  
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};

const getDaysBetween = function(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

module.exports = {
  calcRemainingDays,
  getStatusInfo,
  calcExpiryDate,
  formatDate,
  getDaysBetween
};
