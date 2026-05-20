async function subscribe() {
    // Lấy đúng ô input email trong phần newsletter
    const emailInput = document.querySelector('.newsletter input[type="email"]');
    const email = emailInput.value;

    if (!email || !email.includes('@')) {
        alert("Vui lòng nhập địa chỉ Email hợp lệ!");
        return;
    }

    try {
        const response = await fetch('/api/get-discount', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email })
        });

        const data = await response.json();

        if (response.ok) {
            // Nếu thành công (tìm thấy email trong bảng Users)
            alert(`${data.message}\nMã giảm giá của bạn là: ${data.code}`);
            emailInput.value = ''; 
        } else {
            // Nếu lỗi (chưa đăng ký, đã nhận rồi, hoặc lỗi server)
            alert(data.message);
        }
    } catch (error) {
        console.error("Lỗi:", error);
        alert("Không thể kết nối đến server cổng 3000. Hãy chắc chắn bạn đã chạy Node.js!");
    }
}