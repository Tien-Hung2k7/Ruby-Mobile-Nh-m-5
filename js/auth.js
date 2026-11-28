
document.addEventListener('DOMContentLoaded', () => {
  
  const authTabsWrapper = document.getElementById('authTabsWrapper');
  const loginView = document.getElementById('loginView');
  const registerView = document.getElementById('registerView');
  const otpView = document.getElementById('otpView');
  const tabButtons = document.querySelectorAll('.auth-tab-btn');
  const breadcrumbCurrent = document.getElementById('authBreadcrumbCurrent');

  const loginForm = document.getElementById('loginForm');
  const loginPhoneInput = document.getElementById('loginPhone');
  const registerForm = document.getElementById('registerForm');
  const registerNameInput = document.getElementById('registerName');
  const registerPhoneInput = document.getElementById('registerPhone');
  const registerAgreeInput = document.getElementById('registerAgree');
  const registerAgreeError = document.getElementById('registerAgreeError');

  const goToRegisterBtn = document.getElementById('goToRegisterBtn');
  const goToLoginBtn = document.getElementById('goToLoginBtn');

  const otpForm = document.getElementById('otpForm');
  const otpBackBtn = document.getElementById('otpBackBtn');
  const otpBackText = document.getElementById('otpBackText');
  const otpChangePhoneBtn = document.getElementById('otpChangePhoneBtn');
  const otpMaskedPhone = document.getElementById('otpMaskedPhone');
  const otpDigitInputs = Array.from(document.querySelectorAll('.otp-digit-input'));
  const otpSubmitBtn = document.getElementById('otpSubmitBtn');
  const otpResendArea = document.getElementById('otpResendArea');

  const socialButtons = document.querySelectorAll('.btn-social-auth');
  const authSuccessModalEl = document.getElementById('authSuccessModal');
  const authSuccessModal = authSuccessModalEl ? new bootstrap.Modal(authSuccessModalEl) : null;
  const authSuccessTitle = document.getElementById('authSuccessTitle');
  const authSuccessMessage = document.getElementById('authSuccessMessage');

  let lastAuthTab = 'login';
  let currentPhone = '';
  let currentFullName = '';
  let countdownInterval = null;
  let remainingSeconds = 30;

  function normalizePhone(raw) {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('84') && digits.length === 11) {
      return '0' + digits.slice(2);
    }
    return digits;
  }

  function isValidVietnamesePhone(phone) {
    return /^0(3|5|7|8|9)\d{8}$/.test(phone);
  }

  function maskPhoneNumber(phone) {
    if (phone.length < 7) return phone;
    const prefix = phone.slice(0, 2);
    const suffix = phone.slice(-3);
    return `${prefix}•• ••• ${suffix}`;
  }

  function showTab(tabName) {
    stopOtpCountdown();
    lastAuthTab = tabName;

    authTabsWrapper.classList.remove('d-none');
    otpView.classList.add('d-none');

    tabButtons.forEach((btn) => {
      const isTarget = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    if (tabName === 'login') {
      loginView.classList.remove('d-none');
      registerView.classList.add('d-none');
      breadcrumbCurrent.textContent = 'Đăng nhập';
    } else {
      registerView.classList.remove('d-none');
      loginView.classList.add('d-none');
      breadcrumbCurrent.textContent = 'Đăng ký';
    }
  }

  function showOtpView(phone, sourceTab, fullName = '') {
    currentPhone = phone;
    currentFullName = fullName;
    lastAuthTab = sourceTab;

    authTabsWrapper.classList.add('d-none');
    loginView.classList.add('d-none');
    registerView.classList.add('d-none');
    otpView.classList.remove('d-none');

    breadcrumbCurrent.textContent = 'Xác thực OTP';
    otpBackText.textContent = sourceTab === 'register' ? 'Quay lại đăng ký' : 'Quay lại đăng nhập';
    otpMaskedPhone.textContent = maskPhoneNumber(phone);

    resetOtpInputs();
    startOtpCountdown(30);
    otpDigitInputs[0].focus();
  }

  function resetOtpInputs() {
    otpDigitInputs.forEach((input) => {
      input.value = '';
      input.classList.remove('is-filled');
    });
    updateOtpSubmitState();
  }

  function getOtpValue() {
    return otpDigitInputs.map((input) => input.value.trim()).join('');
  }

  function updateOtpSubmitState() {
    const code = getOtpValue();
    otpSubmitBtn.disabled = code.length !== 6;
  }

  otpDigitInputs.forEach((input, idx) => {
    input.addEventListener('input', (e) => {
      const cleaned = e.target.value.replace(/\D/g, '');
      e.target.value = cleaned.slice(-1);
      e.target.classList.toggle('is-filled', e.target.value !== '');

      if (e.target.value && idx < otpDigitInputs.length - 1) {
        otpDigitInputs[idx + 1].focus();
      }
      updateOtpSubmitState();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && idx > 0) {
        otpDigitInputs[idx - 1].focus();
        otpDigitInputs[idx - 1].value = '';
        otpDigitInputs[idx - 1].classList.remove('is-filled');
        updateOtpSubmitState();
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        e.preventDefault();
        otpDigitInputs[idx - 1].focus();
      } else if (e.key === 'ArrowRight' && idx < otpDigitInputs.length - 1) {
        e.preventDefault();
        otpDigitInputs[idx + 1].focus();
      }
    });

    input.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
      if (!pasted) return;

      pasted.slice(0, 6).split('').forEach((char, offset) => {
        if (otpDigitInputs[offset]) {
          otpDigitInputs[offset].value = char;
          otpDigitInputs[offset].classList.add('is-filled');
        }
      });

      const nextFocusIndex = Math.min(pasted.length, 5);
      otpDigitInputs[nextFocusIndex].focus();
      updateOtpSubmitState();
    });
  });

  function stopOtpCountdown() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  }

  function renderCountdown() {
    const formatted = `00:${String(remainingSeconds).padStart(2, '0')}`;
    otpResendArea.innerHTML = `Chưa nhận được mã? <span class="auth-otp-countdown ms-1">Gửi lại sau ${formatted}</span>`;
  }

  function startOtpCountdown(seconds) {
    stopOtpCountdown();
    remainingSeconds = seconds;
    renderCountdown();

    countdownInterval = setInterval(() => {
      remainingSeconds -= 1;
      if (remainingSeconds <= 0) {
        stopOtpCountdown();
        otpResendArea.innerHTML = `Chưa nhận được mã? <button type="button" id="resendOtpBtn" class="auth-switch-link ms-1">Gửi lại mã OTP</button>`;
        const resendBtn = document.getElementById('resendOtpBtn');
        resendBtn.addEventListener('click', () => {
          resetOtpInputs();
          startOtpCountdown(30);
          otpDigitInputs[0].focus();
        });
      } else {
        renderCountdown();
      }
    }, 1000);
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      showTab(btn.dataset.tab);
    });
  });

  goToRegisterBtn.addEventListener('click', () => showTab('register'));
  goToLoginBtn.addEventListener('click', () => showTab('login'));

  otpBackBtn.addEventListener('click', () => showTab(lastAuthTab));
  otpChangePhoneBtn.addEventListener('click', () => {
    showTab(lastAuthTab);
    const targetInput = lastAuthTab === 'register' ? registerPhoneInput : loginPhoneInput;
    setTimeout(() => targetInput.focus(), 50);
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const normalized = normalizePhone(loginPhoneInput.value.trim());

    if (!isValidVietnamesePhone(normalized)) {
      loginPhoneInput.classList.add('is-invalid');
      loginPhoneInput.focus();
      return;
    }

    loginPhoneInput.classList.remove('is-invalid');
    showOtpView(normalized, 'login');
  });

  loginPhoneInput.addEventListener('input', () => {
    loginPhoneInput.classList.remove('is-invalid');
  });

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let hasError = false;

    const fullName = registerNameInput.value.trim();
    const normalizedPhone = normalizePhone(registerPhoneInput.value.trim());

    if (fullName.length < 2) {
      registerNameInput.classList.add('is-invalid');
      hasError = true;
    } else {
      registerNameInput.classList.remove('is-invalid');
    }

    if (!isValidVietnamesePhone(normalizedPhone)) {
      registerPhoneInput.classList.add('is-invalid');
      hasError = true;
    } else {
      registerPhoneInput.classList.remove('is-invalid');
    }

    if (!registerAgreeInput.checked) {
      registerAgreeError.classList.remove('d-none');
      hasError = true;
    } else {
      registerAgreeError.classList.add('d-none');
    }

    if (hasError) return;

    showOtpView(normalizedPhone, 'register', fullName);
  });

  registerNameInput.addEventListener('input', () => registerNameInput.classList.remove('is-invalid'));
  registerPhoneInput.addEventListener('input', () => registerPhoneInput.classList.remove('is-invalid'));
  registerAgreeInput.addEventListener('change', () => {
    if (registerAgreeInput.checked) {
      registerAgreeError.classList.add('d-none');
    }
  });

  otpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let code = getOtpValue();
    if (code.length !== 6) {
      
      const demoOtp = '686868';
      demoOtp.split('').forEach((char, idx) => {
        if (otpDigitInputs[idx]) {
          otpDigitInputs[idx].value = char;
          otpDigitInputs[idx].classList.add('is-filled');
        }
      });
      updateOtpSubmitState();
      code = demoOtp;
    }

    stopOtpCountdown();
    if (authSuccessModal) {
      if (lastAuthTab === 'register' && currentFullName) {
        authSuccessTitle.textContent = 'Đăng ký thành công!';
        authSuccessMessage.textContent = `Chào mừng ${currentFullName} (${currentPhone}) đã trở thành Ruby Member. Đang chuyển về trang tài khoản...`;
      } else {
        authSuccessTitle.textContent = 'Đăng nhập thành công!';
        authSuccessMessage.textContent = `Tài khoản ${currentPhone} đã được xác thực thành công. Đang chuyển về trang tài khoản...`;
      }
      authSuccessModal.show();
      setTimeout(() => {
        window.location.href = 'account.html';
      }, 1200);
    } else {
      window.location.href = 'account.html';
    }
  });

  if (authSuccessModalEl) {
    authSuccessModalEl.addEventListener('hidden.bs.modal', () => {
      window.location.href = 'account.html';
    });
  }

  socialButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const provider = btn.dataset.provider || 'Tài khoản';
      if (authSuccessModal) {
        authSuccessTitle.textContent = `Tiếp tục với ${provider}`;
        authSuccessMessage.textContent = `Đã kết nối phiên đăng nhập bằng ${provider}. Đang chuyển về trang tài khoản...`;
        authSuccessModal.show();
        setTimeout(() => {
          window.location.href = 'account.html';
        }, 1200);
      } else {
        window.location.href = 'account.html';
      }
    });
  });

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('tab') === 'register' || window.location.hash === '#register') {
    showTab('register');
  } else {
    showTab('login');
  }
});
