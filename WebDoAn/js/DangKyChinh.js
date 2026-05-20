//1



let isLogin = false;

    // function toggleForm() {
    //     isLogin = !isLogin;
    //     document.getElementById('form-title').innerText = isLogin ? "Đăng Nhập" : "Đăng Ký";
    //     document.getElementById('main-btn').innerText = isLogin ? "Đăng Nhập" : "Đăng Ký";
    //     document.getElementById('email').style.display = isLogin ? "none" : "block";
    //     document.getElementById('toggle-text').innerText = isLogin ? "Chưa có tài khoản? Đăng ký" : "Đã có tài khoản? Đăng nhập";
    // }

    async function handleAction() {



        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const email = document.getElementById('email').value;
        
        const endpoint = isLogin ? '/login' : '/register';
        const payload = isLogin ? { username, password } : { username, password, email };



        try {
            const response = await fetch/*gửi http đến server*/(`${endpoint}`/*/login hoặc /register tùy thuộc vào việc bạn đang đăng nhập hay đăng ký*/, {
                method: 'POST',
                /*method: 'POST': Chỉ định phương thức gửi là POST. Đây là phương thức bảo mật và phổ biến nhất để gửi dữ liệu nhạy cảm (như mật khẩu) lên Server. */
                headers: { 'Content-Type': 'application/json' },
                /*headers: Khai báo cho Server biết rằng dữ liệu bạn đang gửi lên có định dạng là JSON (application/json). */
                body: JSON.stringify(payload)
                /*body: JSON.stringify(payload): Đây là phần dữ liệu thực tế (username, password...). Vì Server thường không đọc được trực tiếp đối tượng JavaScript, ta phải dùng JSON.stringify để biến nó thành một chuỗi văn bản dạng JSON. */
            });
            /*await: Vì việc gửi dữ liệu qua Internet tốn thời gian, await ra lệnh cho trình duyệt: "Hãy đợi cho đến khi có phản hồi từ Server rồi mới chạy tiếp dòng dưới". */
            /*const data = await response.json();: Khi Server phản hồi, nó thường trả về một gói dữ liệu thô. Lệnh này chuyển đổi gói dữ liệu đó ngược lại thành một đối tượng JavaScript để chúng ta dễ dàng sử dụng. */
            const data = await response.json();
            alert(data.message);
        } catch (error) {
            alert("Không thể kết nối đến Server!");
        }

        // createUserWithEmailAndPassword(auth, email, password)
        //         .then(async (userCredential) => 
        //             {
        //                 const user = userCredential.user;
        //                 const time = new Date();
        //                 const formattedTime = time.toLocaleString('vi-VN');
        //                 // Lưu tên vào Firestore
        //                 await setDoc(doc(db, "TaiKhoan", user.uid), 
        //                 {
        //                     tenNguoiDung: username,
        //                     email: email,
        //                     ngayTao: formattedTime,
        //                     matKhau: password
        //                 });

        //                 hienThongBao("🎉 Đăng ký thành công!", "success");
        //                 setTimeout(() => {
        //                     window.location.href = "index.html"
        //                 }, 3500);
                        
        //             })

    }
    //1