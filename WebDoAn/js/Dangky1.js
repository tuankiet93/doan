// Biểu thức chính quy kiểm tra định dạng email
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Xử lý Đăng ký
function handleRegister(event) {
    event.preventDefault(); // Ngăn form tự động reload trang
    
    const name = document.getElementById('reg-name');
    const email = document.getElementById('reg-email');
    const pass = document.getElementById('reg-pass');
    const passConfirm = document.getElementById('reg-pass-confirm');

    // Kiểm tra định dạng Email bằng JS (dù HTML5 đã check)
    if (!isValidEmail(email.value.trim())) {
        alert('Email không đúng định dạng!');
        email.focus();
        return;
    }

    // Kiểm tra độ dài mật khẩu
    if (pass.value.length < 6) {
        alert('Mật khẩu phải có ít nhất 6 ký tự!');
        pass.focus();
        return;
    }

    // Kiểm tra khớp mật khẩu
    if (pass.value !== passConfirm.value) {
        alert('Mật khẩu xác nhận không khớp!');
        passConfirm.focus();
        return;
    }

    // Nếu qua hết các bước kiểm tra
    alert(`Đăng ký thành công tài khoản cho: ${name.value.trim()}`);
    // Thực hiện fetch/axios gọi API gửi data lên server ở đây
}