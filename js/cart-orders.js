

document.addEventListener('DOMContentLoaded', function () {
  
  let basePrice = 10990000;
  let quantity = 1;
  let discount = 0;
  let selectedStore = null;

  let selectedAccessories = [];

  const qtyInput = document.getElementById('cartQuantityInput');
  const btnDecrease = document.getElementById('btnQtyMinus');
  const btnIncrease = document.getElementById('btnQtyPlus');
  const productPriceDisplay = document.getElementById('productPriceDisplay');
  const summarySubtotal = document.getElementById('summarySubtotal');
  const summaryDiscount = document.getElementById('summaryDiscount');
  const summaryTotal = document.getElementById('summaryTotal');
  const btnCheckout = document.getElementById('btnCheckoutOrder');
  const checkoutHint = document.getElementById('checkoutHintMsg');
  const cartBadgeCount = document.getElementById('cartBadgeCount');
  const itemCountBadge = document.getElementById('itemCountBadge');

  function formatVND(amount) {
    return amount.toLocaleString('vi-VN') + 'đ';
  }

  function updateCartSummary() {
    let accessoriesTotal = selectedAccessories.reduce((sum, item) => sum + item.price, 0);
    let subtotal = (basePrice * quantity) + accessoriesTotal;
    let finalTotal = Math.max(0, subtotal - discount);

    if (productPriceDisplay) {
      productPriceDisplay.textContent = formatVND(basePrice * quantity);
    }
    if (summarySubtotal) {
      let totalItems = quantity + selectedAccessories.length;
      summarySubtotal.textContent = formatVND(subtotal);
      document.getElementById('summaryItemCountLabel').textContent = `Tổng tiền (${totalItems} sản phẩm)`;
    }
    if (summaryDiscount) {
      summaryDiscount.textContent = discount > 0 ? `-${formatVND(discount)}` : '-0đ';
    }
    if (summaryTotal) {
      summaryTotal.textContent = formatVND(finalTotal);
    }
    if (cartBadgeCount) {
      cartBadgeCount.textContent = (quantity + selectedAccessories.length).toString().padStart(2, '0');
    }
    if (itemCountBadge) {
      itemCountBadge.textContent = quantity + selectedAccessories.length;
    }

    checkCheckoutButtonStatus();
  }

  function checkCheckoutButtonStatus() {
    const isStoreTab = document.getElementById('tabPickupStore').classList.contains('active');
    const termsAgreed = document.getElementById('termsAgreementCheck')?.checked;

    if (isStoreTab) {
      if (selectedStore && termsAgreed) {
        btnCheckout.classList.remove('disabled-state');
        btnCheckout.removeAttribute('disabled');
        checkoutHint.textContent = `Đã chọn nhận hàng tại: ${selectedStore.name}`;
        checkoutHint.style.color = 'var(--dark-wine)';
      } else if (!selectedStore) {
        btnCheckout.classList.add('disabled-state');
        btnCheckout.setAttribute('disabled', 'true');
        checkoutHint.textContent = 'Vui lòng chọn cửa hàng nhận hàng';
        checkoutHint.style.color = 'var(--brown-red)';
      } else {
        btnCheckout.classList.add('disabled-state');
        btnCheckout.setAttribute('disabled', 'true');
        checkoutHint.textContent = 'Vui lòng đồng ý với điều khoản dịch vụ';
        checkoutHint.style.color = 'var(--brown-red)';
      }
    } else {
      
      if (termsAgreed) {
        btnCheckout.classList.remove('disabled-state');
        btnCheckout.removeAttribute('disabled');
        checkoutHint.textContent = 'Giao hàng tận nơi miễn phí';
        checkoutHint.style.color = 'var(--dark-wine)';
      } else {
        btnCheckout.classList.add('disabled-state');
        btnCheckout.setAttribute('disabled', 'true');
        checkoutHint.textContent = 'Vui lòng đồng ý với điều khoản dịch vụ';
        checkoutHint.style.color = 'var(--brown-red)';
      }
    }
  }

  if (btnDecrease && btnIncrease && qtyInput) {
    btnDecrease.addEventListener('click', function () {
      if (quantity > 1) {
        quantity--;
        qtyInput.value = quantity;
        updateCartSummary();
      }
    });

    btnIncrease.addEventListener('click', function () {
      if (quantity < 10) {
        quantity++;
        qtyInput.value = quantity;
        updateCartSummary();
      }
    });
  }

  const storeItems = document.querySelectorAll('.store-radio-item');
  storeItems.forEach(item => {
    item.addEventListener('click', function () {
      storeItems.forEach(s => s.classList.remove('selected'));
      this.classList.add('selected');

      const storeName = this.querySelector('.store-name-text').textContent.trim();
      const storePhone = this.querySelector('.store-item-phone').textContent.trim();
      selectedStore = { name: storeName, phone: storePhone };

      updateCartSummary();
    });
  });

  const storeSearchInput = document.getElementById('storeSearchInput');
  const storeRegionSelect = document.getElementById('storeRegionSelect');

  function filterStoreList() {
    const keyword = storeSearchInput ? storeSearchInput.value.toLowerCase().trim() : '';
    const region = storeRegionSelect ? storeRegionSelect.value.toLowerCase().trim() : '';

    storeItems.forEach(item => {
      const text = item.textContent.toLowerCase();
      const matchKeyword = !keyword || text.includes(keyword);
      const matchRegion = !region || region === 'all' || text.includes(region);

      if (matchKeyword && matchRegion) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  }

  if (storeSearchInput) {
    storeSearchInput.addEventListener('input', filterStoreList);
  }
  if (storeRegionSelect) {
    storeRegionSelect.addEventListener('change', filterStoreList);
  }

  const tabPickupStore = document.getElementById('tabPickupStore');
  const tabHomeDelivery = document.getElementById('tabHomeDelivery');
  const pickupStoreContent = document.getElementById('pickupStoreContent');
  const homeDeliveryContent = document.getElementById('homeDeliveryContent');

  if (tabPickupStore && tabHomeDelivery) {
    tabPickupStore.addEventListener('click', function () {
      tabPickupStore.classList.add('active');
      tabHomeDelivery.classList.remove('active');
      if (pickupStoreContent) pickupStoreContent.style.display = 'block';
      if (homeDeliveryContent) homeDeliveryContent.style.display = 'none';
      updateCartSummary();
    });

    tabHomeDelivery.addEventListener('click', function () {
      tabHomeDelivery.classList.add('active');
      tabPickupStore.classList.remove('active');
      if (pickupStoreContent) pickupStoreContent.style.display = 'none';
      if (homeDeliveryContent) homeDeliveryContent.style.display = 'block';
      updateCartSummary();
    });
  }

  const paymentOptions = document.querySelectorAll('.payment-method-option');
  paymentOptions.forEach(opt => {
    opt.addEventListener('click', function () {
      paymentOptions.forEach(p => p.classList.remove('selected'));
      this.classList.add('selected');
    });
  });

  const vatInvoiceCheck = document.getElementById('vatInvoiceCheck');
  const vatInvoiceFields = document.getElementById('vatInvoiceFields');
  if (vatInvoiceCheck && vatInvoiceFields) {
    vatInvoiceCheck.addEventListener('change', function () {
      vatInvoiceFields.style.display = this.checked ? 'block' : 'none';
    });
  }

  const termsAgreementCheck = document.getElementById('termsAgreementCheck');
  if (termsAgreementCheck) {
    termsAgreementCheck.addEventListener('change', function () {
      checkCheckoutButtonStatus();
    });
  }

  const filterPills = document.querySelectorAll('.filter-pill-btn');
  const accessoryCards = document.querySelectorAll('.accessory-single-card');

  filterPills.forEach(pill => {
    pill.addEventListener('click', function () {
      filterPills.forEach(p => p.classList.remove('active'));
      this.classList.add('active');

      const filterType = this.getAttribute('data-filter');
      accessoryCards.forEach(card => {
        if (filterType === 'all' || card.getAttribute('data-category') === filterType) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  const btnSelectAccessories = document.querySelectorAll('.btn-select-accessory');
  btnSelectAccessories.forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const card = this.closest('.accessory-single-card');
      const name = card.querySelector('.accessory-title').textContent.trim();
      const priceText = card.querySelector('.acc-current-price').textContent.replace(/[.đ]/g, '');
      const price = parseInt(priceText, 10);

      const isAdded = this.classList.contains('added');
      if (!isAdded) {
        this.classList.add('added');
        this.innerHTML = 'Đã chọn <i class="fas fa-check ms-1"></i>';
        this.style.color = '#198754';
        selectedAccessories.push({ name, price });
      } else {
        this.classList.remove('added');
        this.innerHTML = 'Chọn mua +';
        this.style.color = 'var(--dark-wine)';
        selectedAccessories = selectedAccessories.filter(item => item.name !== name);
      }
      updateCartSummary();
    });
  });

  const btnToggleCrossSell = document.getElementById('btnToggleCrossSell');
  const crossSellBody = document.getElementById('crossSellBody');
  if (btnToggleCrossSell && crossSellBody) {
    btnToggleCrossSell.addEventListener('click', function (e) {
      e.preventDefault();
      if (crossSellBody.style.display === 'none') {
        crossSellBody.style.display = 'block';
        this.textContent = 'Thu gọn';
      } else {
        crossSellBody.style.display = 'none';
        this.textContent = 'Mở rộng';
      }
    });
  }

  const btnApplyCoupon = document.getElementById('btnApplyCoupon');
  const couponInput = document.getElementById('couponCodeInput');
  const couponFeedback = document.getElementById('couponFeedbackMsg');

  if (btnApplyCoupon && couponInput) {
    btnApplyCoupon.addEventListener('click', function () {
      const code = couponInput.value.trim().toUpperCase();
      if (code === 'RUBYMOBILE' || code === 'RUBY10' || code === 'SALE50') {
        discount = 200000;
        couponFeedback.innerHTML = '<span class="text-success"><i class="fas fa-check-circle me-1"></i> Áp dụng thành công mã giảm 200.000đ!</span>';
        document.getElementById('couponDisplayTag').textContent = `Mã: ${code} (-200k)`;
        updateCartSummary();
        
        const modalEl = document.getElementById('couponModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        setTimeout(() => { if (modal) modal.hide(); }, 600);
      } else if (!code) {
        couponFeedback.innerHTML = '<span class="text-danger">Vui lòng nhập mã ưu đãi.</span>';
      } else {
        couponFeedback.innerHTML = '<span class="text-danger">Mã giảm giá không hợp lệ hoặc đã hết hạn.</span>';
      }
    });
  }

  if (btnCheckout) {
    btnCheckout.addEventListener('click', function () {
      if (this.hasAttribute('disabled')) return;

      const orderNumber = 'RB' + Math.floor(100000 + Math.random() * 900000);
      document.getElementById('orderSuccessModalNumber').textContent = orderNumber;
      const orderSuccessModal = new bootstrap.Modal(document.getElementById('orderSuccessModal'));
      orderSuccessModal.show();
    });
  }

  updateCartSummary();
});

document.addEventListener('DOMContentLoaded', function () {
  const viewOrderHistory = document.getElementById('viewOrderHistory');
  const viewOrderDetail = document.getElementById('viewOrderDetail');
  const orderTabs = document.querySelectorAll('.order-tab-btn');
  const btnBackToOrders = document.getElementById('btnBackToOrders');
  const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');
  const breadcrumbSub = document.getElementById('breadcrumbSub');

  function showOrderDetailView() {
    if (viewOrderHistory && viewOrderDetail) {
      viewOrderHistory.style.display = 'none';
      viewOrderDetail.style.display = 'block';

      if (breadcrumbSub) breadcrumbSub.style.display = 'inline';
      if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Chi tiết đơn hàng';

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function showOrderHistoryView() {
    if (viewOrderHistory && viewOrderDetail) {
      viewOrderDetail.style.display = 'none';
      viewOrderHistory.style.display = 'block';

      if (breadcrumbSub) breadcrumbSub.style.display = 'none';
      if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Đơn mua';

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  orderTabs.forEach(tab => {
    tab.addEventListener('click', function () {
      const tabType = this.getAttribute('data-tab');

      if (tabType === 'dang-giao') {
        
        showOrderDetailView();
      } else {

        orderTabs.forEach(t => t.classList.remove('active'));
        this.classList.add('active');

        if (viewOrderHistory) {
          viewOrderHistory.style.display = 'block';
        }
        if (viewOrderDetail) {
          viewOrderDetail.style.display = 'none';
        }
      }
    });
  });

  if (btnBackToOrders) {
    btnBackToOrders.addEventListener('click', function (e) {
      e.preventDefault();
      showOrderHistoryView();

      orderTabs.forEach(t => t.classList.remove('active'));
      const defaultTab = document.querySelector('.order-tab-btn[data-tab="tat-ca"]');
      if (defaultTab) defaultTab.classList.add('active');
    });
  }

  const detailButtons = document.querySelectorAll('.btn-view-order-detail');
  detailButtons.forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      showOrderDetailView();
    });
  });

  const copyBtn = document.getElementById('btnCopyTracking');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const trackingCode = 'GHN1126082475';
      navigator.clipboard.writeText(trackingCode).then(() => {
        const originalHtml = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fa-solid fa-check text-success"></i>';
        setTimeout(() => {
          copyBtn.innerHTML = originalHtml;
        }, 1500);
      });
    });
  }

  const btnSupport = document.getElementById('btnSupportDetail');
  if (btnSupport) {
    btnSupport.addEventListener('click', function () {
      alert('Tổng đài hỗ trợ Ruby Mobile: 1900 6868 (Miễn phí từ 8:00 - 22:00)');
    });
  }
});
