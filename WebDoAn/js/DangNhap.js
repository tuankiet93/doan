

//1
const isEmailValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// --- HÀM XỬ LÝ ĐĂNG NHẬP ---
async function handleLogin(event) {
    event.preventDefault(); // Chặn load lại trang

    const email = document.getElementById('login-email').value.trim();
    const pass = document.getElementById('login-pass').value;

    // Kiểm tra định dạng email cơ bản
    if (!isEmailValid(email)) {
        alert('Email không đúng định dạng!');
        return;
    }

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, password: pass })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Đăng nhập thành công!");
            // Lưu thông tin người dùng vào sessionStorage
            sessionStorage.setItem('user', JSON.stringify(data.user));
            // Chuyển hướng trang
            window.location.href = "index.html"; 
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error(error);
        alert("Lỗi kết nối server!");
    }
}
//1



