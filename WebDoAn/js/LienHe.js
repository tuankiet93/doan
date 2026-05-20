





//1
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');
    
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Lấy giá trị và xóa khoảng trắng thừa
        const name = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();

        // --- BƯỚC KIỂM TRA (VALIDATION) ---

        // 1. Kiểm tra các trường bắt buộc (Dựa trên thuộc tính required trong image_9323f5.png)
        if (!name || !phone || !message) {
            alert('Vui lòng nhập đầy đủ các thông tin bắt buộc (*).');
            return;
        }

        // 2. Kiểm tra định dạng Số điện thoại (Bắt buộc, 10 chữ số, bắt đầu bằng số 0)
        const phoneRegex = /^0\d{9}$/;
        if (!phoneRegex.test(phone)) {
            alert('Số điện thoại không hợp lệ! Vui lòng nhập 10 chữ số bắt đầu bằng số 0.');
            return;
        }

        // 3. Kiểm tra định dạng Email (Chỉ kiểm tra nếu khách có nhập)
        if (email !== "") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Địa chỉ email không đúng định dạng.');
                return;
            }
        }

        // --- GỬI DỮ LIỆU ---
        const data = { name, phone, email, message };

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            // const result = await response.json();
            // if (result.success) {
            //     // alert('Cảm ơn bạn! ' + result.message);
            //     alert('Lỗi: ' + result.message);
            //     contactForm.reset();
            // } else {
            //     // Hiển thị thông báo lỗi trả về từ Backend (nếu có)
            //     // alert('Lỗi: ' + result.message);
            //     alert('Cảm ơn bạn! ' + result.message);
            // }
            const result = await response.json();
        
        // 👉 Sửa lại thành check response.ok cho đồng bộ với file gmail.js
        if (response.ok) {
            alert('Cảm ơn bạn! ' + result.message);
            contactForm.reset(); // Xóa sạch dữ liệu ô nhập
        } else {
            alert('Lỗi: ' + (result.message || 'Không thể gửi liên hệ.'));
        }
        } catch (error) {
            alert('Không thể kết nối đến máy chủ.');
        }
    });
});


// async function sendContact() {
//     const data = {
//         name: document.getElementById('name').value,
//         phone: document.getElementById('phone').value,
//         email: document.getElementById('email').value,
//         message: document.getElementById('message').value
//     };

//     try {
//         const response = await fetch('http://localhost:3001/api/contact', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(data)
//         });

//         const result = await response.json();
//         if (result.success) {
//             alert('Gửi thành công! Hãy kiểm tra email của bạn.');
//         }
//     } catch (error) {
//         console.error('Lỗi khi gửi:', error);
//     }
// }
// document.getElementById('contactForm').addEventListener('submit', async (e) => {
//     e.preventDefault();

//     // Lấy dữ liệu từ các input
//     const formData = {
//         name: document.getElementById('name').value,
//         phone: document.getElementById('phone').value,
//         email: document.getElementById('email').value,
//         message: document.getElementById('message').value
//     };

//     const btnSubmit = document.getElementById('btnSubmit');
//     btnSubmit.disabled = true;
//     btnSubmit.innerText = 'Đang gửi...';

//     try {
//         const response = await fetch('http://localhost:3001/api/contact', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(formData)
//         });

//         if (response.ok) {
//             alert('Cảm ơn bạn! Thông tin đã được gửi thành công.');
//             document.getElementById('contactForm').reset();
//         } else {
//             alert('Có lỗi xảy ra, vui lòng thử lại.');
//         }
//     } catch (error) {
//         console.error('Error:', error);
//         alert('Không thể kết nối đến máy chủ.');
//     } finally {
//         btnSubmit.disabled = false;
//         btnSubmit.innerText = 'Gửi liên hệ';
//     }
// });

// // Nút Xóa nội dung
// document.getElementById('btnReset').addEventListener('click', () => {
//     if(confirm('Bạn có chắc muốn xóa toàn bộ nội dung đã nhập?')) {
//         document.getElementById('contactForm').reset();
//     }
// });




