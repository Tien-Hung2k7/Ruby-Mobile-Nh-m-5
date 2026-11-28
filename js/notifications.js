

document.addEventListener('DOMContentLoaded', () => {
  const filterTabBtns = document.querySelectorAll('.notif-tab-btn');
  const quickFilterCards = document.querySelectorAll('.summary-stat-card[data-quick-filter]');
  const notifItems = Array.from(document.querySelectorAll('.notif-item'));
  const markAllReadBtn = document.getElementById('markAllReadBtn');
  const searchInput = document.getElementById('notificationSearchInput');
  const emptyState = document.getElementById('emptyNotificationState');
  const resetFilterBtn = document.getElementById('resetFilterBtn');

  const toastEl = document.getElementById('actionToast');
  const toastMsgEl = document.getElementById('actionToastMessage');
  const actionToast =
    toastEl && typeof bootstrap !== 'undefined'
      ? bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2500 })
      : null;

  let activeFilter = 'all';
  let searchQuery = '';

  function padTwo(num) {
    return String(num).padStart(2, '0');
  }

  function showToast(message) {
    if (!actionToast || !toastMsgEl) return;
    toastMsgEl.textContent = message;
    actionToast.show();
  }

  function updateCounters() {
    const totalCount = notifItems.length;
    const unreadCount = notifItems.filter((item) => item.dataset.unread === 'true').length;
    const orderCount = notifItems.filter((item) => item.dataset.category === 'order').length;
    const promoCount = notifItems.filter((item) => item.dataset.category === 'promo').length;
    const systemCount = notifItems.filter((item) => item.dataset.category === 'system').length;

    document.querySelectorAll('.js-count-all').forEach((el) => (el.textContent = totalCount));
    document.querySelectorAll('.js-count-unread').forEach((el) => (el.textContent = unreadCount));
    document.querySelectorAll('.js-count-order').forEach((el) => (el.textContent = orderCount));
    document.querySelectorAll('.js-count-promo').forEach((el) => (el.textContent = promoCount));
    document.querySelectorAll('.js-count-system').forEach((el) => (el.textContent = systemCount));

    document.querySelectorAll('.js-stat-total').forEach((el) => (el.textContent = padTwo(totalCount)));
    document.querySelectorAll('.js-stat-unread').forEach((el) => (el.textContent = padTwo(unreadCount)));
    document.querySelectorAll('.js-stat-promo').forEach((el) => (el.textContent = padTwo(promoCount)));

    document.querySelectorAll('.js-header-unread-badge, .js-sidebar-unread-badge').forEach((badge) => {
      badge.textContent = unreadCount;
      badge.classList.toggle('d-none', unreadCount === 0);
    });

    const subtitleUnreadEl = document.getElementById('unreadSubtitleText');
    if (subtitleUnreadEl) {
      subtitleUnreadEl.textContent =
        unreadCount > 0
          ? `Bạn có ${unreadCount} thông báo chưa đọc.`
          : 'Bạn đã đọc tất cả thông báo.';
    }
  }

  function applyFilters() {
    let visibleCount = 0;

    notifItems.forEach((item) => {
      const category = item.dataset.category;
      const isUnread = item.dataset.unread === 'true';
      const searchableText = item.textContent.toLowerCase();

      const matchesTab =
        activeFilter === 'all' ||
        (activeFilter === 'unread' && isUnread) ||
        category === activeFilter;

      const matchesSearch = !searchQuery || searchableText.includes(searchQuery);
      const isVisible = matchesTab && matchesSearch;

      item.classList.toggle('d-none', !isVisible);
      if (isVisible) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.classList.toggle('d-none', visibleCount > 0);
    }

    const visibleCountEl = document.getElementById('visibleNotifCount');
    const totalCountEl = document.getElementById('totalNotifCount');
    if (visibleCountEl) visibleCountEl.textContent = visibleCount;
    if (totalCountEl) totalCountEl.textContent = notifItems.length;
  }

  function setActiveFilter(filterValue) {
    activeFilter = filterValue;

    filterTabBtns.forEach((btn) => {
      const isSelected = btn.dataset.filter === filterValue;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    quickFilterCards.forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.quickFilter === filterValue);
    });

    applyFilters();
  }

  function markItemAsRead(item) {
    if (!item || item.dataset.unread !== 'true') return;
    item.dataset.unread = 'false';
    item.classList.remove('is-unread');
    updateCounters();
    if (activeFilter === 'unread') {
      applyFilters();
    }
  }

  filterTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => setActiveFilter(btn.dataset.filter));
  });

  quickFilterCards.forEach((card) => {
    const activateCard = () => {
      setActiveFilter(card.dataset.quickFilter);
    };
    card.addEventListener('click', activateCard);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateCard();
      }
    });
  });

  notifItems.forEach((item) => {
    const markOneBtn = item.querySelector('.btn-mark-one-read');
    if (markOneBtn) {
      markOneBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        markItemAsRead(item);
        showToast('Đã đánh dấu thông báo là đã đọc.');
      });
    }

    item.addEventListener('click', (e) => {
      markItemAsRead(item);
      const link = e.target.closest('a.notif-detail-link');
      if (link && link.getAttribute('href') === '#') {
        e.preventDefault();
        showToast(`Đã mở: ${link.textContent.replace('›', '').trim()}`);
      }
    });
  });

  if (markAllReadBtn) {
    markAllReadBtn.addEventListener('click', () => {
      const unreadItems = notifItems.filter((item) => item.dataset.unread === 'true');
      if (unreadItems.length === 0) {
        showToast('Tất cả thông báo đã được đọc trước đó.');
        return;
      }

      unreadItems.forEach((item) => {
        item.dataset.unread = 'false';
        item.classList.remove('is-unread');
      });

      updateCounters();
      applyFilters();
      showToast('Đã đánh dấu tất cả thông báo là đã đọc.');
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      applyFilters();
    });
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      setActiveFilter('all');
    });
  }

  updateCounters();
  applyFilters();
});
