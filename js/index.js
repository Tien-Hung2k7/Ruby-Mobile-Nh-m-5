

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  function initRubyDealTimer() {
    let hours = 8;
    let minutes = 24;
    let seconds = 36;

    const hourEl = document.getElementById('dealHours');
    const minEl = document.getElementById('dealMinutes');
    const secEl = document.getElementById('dealSeconds');

    if (!hourEl || !minEl || !secEl) return;

    setInterval(function () {
      if (seconds > 0) {
        seconds--;
      } else {
        seconds = 59;
        if (minutes > 0) {
          minutes--;
        } else {
          minutes = 59;
          if (hours > 0) {
            hours--;
          } else {
            hours = 24;
          }
        }
      }

      hourEl.textContent = hours < 10 ? '0' + hours : hours;
      minEl.textContent = minutes < 10 ? '0' + minutes : minutes;
      secEl.textContent = seconds < 10 ? '0' + seconds : seconds;
    }, 1000);
  }

  function initHeroBannerTabs() {
    const tabs = document.querySelectorAll('.hero-tab-item');
    const heroBannerLink = document.getElementById('heroBannerLink');
    const heroImg = document.getElementById('heroImg');

    if (!tabs.length || !heroImg) return;

    const slidesData = [
      {
        title: 'iPhone 18 Pro Max',
        img: 'images/banner-iphone-18-pro-max.jpg',
        link: 'javascript:void(0)'
      },
      {
        title: 'Samsung Galaxy S26 Ultra',
        img: 'images/banner-samsung-galaxy-s26-ultra.jpg',
        link: 'javascript:void(0)'
      },
      {
        title: 'Xiaomi 17 Ultra',
        img: 'images/banner-xiaomi-17-ultra.jpg',
        link: 'javascript:void(0)'
      },
      {
        title: 'vivo X300 Ultra',
        img: 'images/banner-vivo-x300-ultra.jpg',
        link: 'javascript:void(0)'
      },
      {
        title: 'iQOO 15',
        img: 'images/banner-iqoo-15.jpg',
        link: 'javascript:void(0)'
      }
    ];

    let currentIndex = 0;
    let slideTimer = null;

    function applySlide(index) {
      
      tabs.forEach(t => t.classList.remove('active'));
      if (tabs[index]) {
        tabs[index].classList.add('active');
      }

      heroImg.style.opacity = '0.35';

      setTimeout(() => {
        const item = slidesData[index];
        heroImg.src = item.img;
        heroImg.alt = item.title;
        if (heroBannerLink) {
          heroBannerLink.href = item.link;
        }
        heroImg.style.opacity = '1';
      }, 150);

      currentIndex = index;
    }

    function startAutoSlide() {
      stopAutoSlide();
      slideTimer = setInterval(() => {
        let nextIndex = (currentIndex + 1) % slidesData.length;
        applySlide(nextIndex);
      }, 3500); 
    }

    function stopAutoSlide() {
      if (slideTimer) {
        clearInterval(slideTimer);
        slideTimer = null;
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', function () {
        applySlide(index);
        startAutoSlide(); 
      });
    });

    const bannerWrapper = document.querySelector('.hero-banner-wrapper');
    if (bannerWrapper) {
      bannerWrapper.addEventListener('mouseenter', stopAutoSlide);
      bannerWrapper.addEventListener('mouseleave', startAutoSlide);
    }

    startAutoSlide();
  }

  function initProductFilterTabs() {
    
    const phoneFilterBtns = document.querySelectorAll('.phone-filter-btn');
    const phoneCards = document.querySelectorAll('.phone-product-col');

    phoneFilterBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        phoneFilterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        const filterVal = this.getAttribute('data-brand');

        phoneCards.forEach(card => {
          const brand = card.getAttribute('data-brand');
          if (filterVal === 'all' || brand === filterVal) {
            card.style.display = 'block';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });

    const subFilterChips = document.querySelectorAll('.sub-filter-chip');
    subFilterChips.forEach(chip => {
      chip.addEventListener('click', function () {
        this.classList.toggle('active');
      });
    });

    const accFilterBtns = document.querySelectorAll('.acc-filter-btn');
    const accCards = document.querySelectorAll('.acc-product-col');

    accFilterBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        accFilterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        const filterType = this.getAttribute('data-type');

        accCards.forEach(card => {
          const type = card.getAttribute('data-type');
          if (filterType === 'all' || type === filterType) {
            card.style.display = 'block';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  function initCartInteractions() {
    const cartCountBadge = document.getElementById('cartBadgeCount');
    let cartCount = 0;

    const addCartBtns = document.querySelectorAll('.btn-card-cart, .btn-card-buy');
    addCartBtns.forEach(btn => {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        cartCount++;
        if (cartCountBadge) {
          cartCountBadge.textContent = cartCount;
          cartCountBadge.classList.add('animate__animated', 'animate__pulse');
        }

        showToast('Đã thêm sản phẩm vào giỏ hàng thành công!');
      });
    });
  }

  function showToast(message) {
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      toastContainer.style.zIndex = '9999';
      document.body.appendChild(toastContainer);
    }

    const toastEl = document.createElement('div');
    toastEl.className = 'toast align-items-center text-white bg-dark border-0 show';
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body d-flex align-items-center gap-2">
          <i class="fa-solid fa-circle-check text-success"></i>
          <span>${message}</span>
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;

    toastContainer.appendChild(toastEl);
    setTimeout(() => {
      toastEl.classList.remove('show');
      setTimeout(() => toastEl.remove(), 400);
    }, 2800);
  }

  function initLiveSearch() {
    const searchInput = document.querySelector('.header-search-input');
    if (!searchInput) return;

    const quickResults = [
      { name: 'iPhone 16 Pro Max 256GB', price: '28.990.000đ', img: 'images/iphone-16-pro-max.png' },
      { name: 'Samsung Galaxy S26 Ultra', price: '29.990.000đ', img: 'images/anh-samsung-galaxy-s26-ultra.png' },
      { name: 'Tai nghe Sony WH-1000XM5', price: '6.490.000đ', img: 'images/tai-nghe-sony.png' },
      { name: 'Sạc Anker GaN 65W', price: '449.000đ', img: 'images/sac-anker.png' }
    ];

    const wrapper = searchInput.closest('.search-form-wrapper');
    const dropdown = document.createElement('div');
    dropdown.className = 'search-dropdown-menu position-absolute w-100 bg-white rounded-3 shadow-lg p-2 d-none';
    dropdown.style.top = '105%';
    dropdown.style.left = '0';
    dropdown.style.zIndex = '1050';
    dropdown.style.border = '1px solid #f0e4e5';
    wrapper.appendChild(dropdown);

    searchInput.addEventListener('input', function () {
      const query = this.value.trim().toLowerCase();
      if (query.length > 1) {
        const matches = quickResults.filter(item => item.name.toLowerCase().includes(query));
        if (matches.length > 0) {
          let html = '<div class="px-2 py-1 text-muted small fw-bold">GỢI Ý TÌM KIẾM NHANH</div>';
          matches.forEach(item => {
            html += `
              <a href="product-detail.html" class="d-flex align-items-center gap-3 p-2 rounded hover-bg text-decoration-none text-dark">
                <img src="${item.img}" style="width: 40px; height: 40px; object-fit: contain;">
                <div>
                  <div class="fw-semibold small">${item.name}</div>
                  <div class="text-danger small fw-bold">${item.price}</div>
                </div>
              </a>
            `;
          });
          dropdown.innerHTML = html;
          dropdown.classList.remove('d-none');
        } else {
          dropdown.classList.add('d-none');
        }
      } else {
        dropdown.classList.add('d-none');
      }
    });

    document.addEventListener('click', function (e) {
      if (!wrapper.contains(e.target)) {
        dropdown.classList.add('d-none');
      }
    });
  }

  initRubyDealTimer();
  initHeroBannerTabs();
  initProductFilterTabs();
  initCartInteractions();
  initLiveSearch();
});
