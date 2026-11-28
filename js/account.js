

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  const togglePasswordButtons = document.querySelectorAll('.toggle-password-btn');
  togglePasswordButtons.forEach(button => {
    button.addEventListener('click', function () {
      const targetInputId = this.getAttribute('data-target');
      const input = document.getElementById(targetInputId);
      const icon = this.querySelector('i');

      if (input) {
        if (input.type === 'password') {
          input.type = 'text';
          if (icon) {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
          }
        } else {
          input.type = 'password';
          if (icon) {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
          }
        }
      }
    });
  });

  const sidebarLinks = document.querySelectorAll('.sidebar-menu-item:not(.sidebar-logout-item)');
  sidebarLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      if (this.getAttribute('href') === '#' || !this.getAttribute('href')) {
        e.preventDefault();
        sidebarLinks.forEach(item => item.classList.remove('active'));
        this.classList.add('active');
      }
    });
  });

  const profileForm = document.getElementById('profileForm');
  const saveProfileBtn = document.getElementById('btnSaveProfile');
  const profileAlertError = document.getElementById('profileAlertError');
  const toastSuccess = document.getElementById('liveToast');

  const requiredFields = [
    { id: 'fullName', name: 'Họ và tên' },
    { id: 'phoneNumber', name: 'Số điện thoại' },
    { id: 'userAddress', name: 'Địa chỉ' }
  ];

  requiredFields.forEach(field => {
    const input = document.getElementById(field.id);
    const feedback = document.getElementById(`${field.id}Error`);
    if (input) {
      input.addEventListener('input', function () {
        if (this.value.trim() !== '') {
          this.classList.remove('is-invalid');
          if (feedback) feedback.classList.add('d-none');

          const anyEmpty = requiredFields.some(f => {
            const el = document.getElementById(f.id);
            return !el || el.value.trim() === '';
          });
          if (!anyEmpty && profileAlertError) {
            profileAlertError.classList.add('d-none');
          }
        }
      });
    }
  });

  if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', function (e) {
      e.preventDefault();
      
      let hasMissingField = false;

      requiredFields.forEach(field => {
        const input = document.getElementById(field.id);
        const feedback = document.getElementById(`${field.id}Error`);
        
        if (!input || input.value.trim() === '') {
          hasMissingField = true;
          if (input) input.classList.add('is-invalid');
          if (feedback) feedback.classList.remove('d-none');
        } else {
          if (input) input.classList.remove('is-invalid');
          if (feedback) feedback.classList.add('d-none');
        }
      });

      if (hasMissingField) {
        if (profileAlertError) {
          profileAlertError.classList.remove('d-none');
        }
        return;
      }

      if (profileAlertError) {
        profileAlertError.classList.add('d-none');
      }

      const originalBtnText = saveProfileBtn.innerHTML;
      saveProfileBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Đang lưu...';
      saveProfileBtn.disabled = true;

      setTimeout(() => {
        saveProfileBtn.innerHTML = originalBtnText;
        saveProfileBtn.disabled = false;
        
        if (toastSuccess) {
          const toastBootstrap = bootstrap.Toast.getOrCreateInstance(toastSuccess);
          toastBootstrap.show();
        }
      }, 500);
    });
  }

  const oldPasswordInput = document.getElementById('oldPassword');
  const newPasswordInput = document.getElementById('newPassword');
  const newPasswordFormatError = document.getElementById('newPasswordFormatError');
  const newPasswordDuplicateError = document.getElementById('newPasswordDuplicateError');
  const passwordAlert = document.getElementById('passwordAlert');
  const updatePasswordBtn = document.getElementById('btnUpdatePassword');

  function hasBothLettersAndNumbers(str) {
    const hasLetter = /[a-zA-ZÀ-ỹ]/.test(str);
    const hasNumber = /[0-9]/.test(str);
    return hasLetter && hasNumber;
  }

  if (newPasswordInput) {
    newPasswordInput.addEventListener('input', function () {
      const val = this.value;

      if (passwordAlert) passwordAlert.classList.add('d-none');

      if (val.length === 0) {
        if (newPasswordFormatError) newPasswordFormatError.classList.add('d-none');
        if (newPasswordDuplicateError) newPasswordDuplicateError.classList.add('d-none');
        this.classList.remove('is-invalid');
        return;
      }

      if (!hasBothLettersAndNumbers(val)) {
        if (newPasswordFormatError) newPasswordFormatError.classList.remove('d-none');
        this.classList.add('is-invalid');
      } else {
        if (newPasswordFormatError) newPasswordFormatError.classList.add('d-none');
        this.classList.remove('is-invalid');
      }

      if (oldPasswordInput && val === oldPasswordInput.value) {
        if (newPasswordDuplicateError) newPasswordDuplicateError.classList.remove('d-none');
        this.classList.add('is-invalid');
      } else {
        if (newPasswordDuplicateError) newPasswordDuplicateError.classList.add('d-none');
      }
    });
  }

  if (updatePasswordBtn) {
    updatePasswordBtn.addEventListener('click', function (e) {
      e.preventDefault();

      const oldPass = oldPasswordInput ? oldPasswordInput.value.trim() : '';
      const newPass = newPasswordInput ? newPasswordInput.value.trim() : '';

      if (newPasswordFormatError) newPasswordFormatError.classList.add('d-none');
      if (newPasswordDuplicateError) newPasswordDuplicateError.classList.add('d-none');
      if (passwordAlert) {
        passwordAlert.classList.add('d-none');
        passwordAlert.className = 'alert mt-3 d-none';
      }

      if (!newPass) {
        if (newPasswordInput) newPasswordInput.classList.add('is-invalid');
        if (passwordAlert) {
          passwordAlert.className = 'alert alert-danger mt-3';
          passwordAlert.innerHTML = '<i class="fa-solid fa-circle-exclamation me-2"></i> Vui lòng nhập mật khẩu mới!';
          passwordAlert.classList.remove('d-none');
        }
        return;
      }

      if (oldPass && newPass === oldPass) {
        if (newPasswordInput) newPasswordInput.classList.add('is-invalid');
        if (newPasswordDuplicateError) newPasswordDuplicateError.classList.remove('d-none');
        if (passwordAlert) {
          passwordAlert.className = 'alert alert-danger mt-3';
          passwordAlert.innerHTML = '<i class="fa-solid fa-triangle-exclamation me-2"></i> <strong>Thông báo:</strong> Mật khẩu mới trùng với mật khẩu cũ! Vui lòng nhập mật khẩu khác.';
          passwordAlert.classList.remove('d-none');
        }
        return;
      }

      if (!hasBothLettersAndNumbers(newPass)) {
        if (newPasswordInput) newPasswordInput.classList.add('is-invalid');
        if (newPasswordFormatError) newPasswordFormatError.classList.remove('d-none');
        if (passwordAlert) {
          passwordAlert.className = 'alert alert-danger mt-3';
          passwordAlert.innerHTML = '<i class="fa-solid fa-circle-exclamation me-2"></i> Mật khẩu phải có cả chữ và số!';
          passwordAlert.classList.remove('d-none');
        }
        return;
      }

      if (newPasswordInput) {
        newPasswordInput.classList.remove('is-invalid');
        newPasswordInput.classList.add('is-valid');
      }

      if (passwordAlert) {
        passwordAlert.className = 'alert alert-success mt-3';
        passwordAlert.innerHTML = '<i class="fa-solid fa-circle-check me-2"></i> <strong>Thành công!</strong> Mật khẩu của bạn đã được cập nhật thành công.';
        passwordAlert.classList.remove('d-none');
      }

      if (oldPasswordInput) {
        oldPasswordInput.value = newPass;
      }
      if (newPasswordInput) {
        newPasswordInput.value = '';
        setTimeout(() => {
          newPasswordInput.classList.remove('is-valid');
        }, 2000);
      }
    });
  }

  const connectButtons = document.querySelectorAll('.btn-link-action');
  connectButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      const platform = this.getAttribute('data-platform') || 'tài khoản';
      alert(`Đang mở cổng xác thực liên kết với ${platform}...`);
    });
  });
});
