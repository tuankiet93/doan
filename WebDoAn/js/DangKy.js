 /* ============================
           JAVASCRIPT - XỬ LÝ LOGIC
        ============================ */

        // Lấy danh sách user từ trình duyệt
        function getUsers() {
            const users = localStorage.getItem('userList');
            return users ? JSON.parse(users) : [];
        }

        // Lưu danh sách user vào trình duyệt
        function saveUsers(users) {
            localStorage.setItem('userList', JSON.stringify(users));
        }

        // Biểu thức chính quy kiểm tra định dạng email
        const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        // --- HÀM XỬ LÝ ĐĂNG KÝ ---
        function handleRegister(event) {
            event.preventDefault(); 
            
            const nameInput = document.getElementById('reg-name');
            const emailInput = document.getElementById('reg-email');
            const passInput = document.getElementById('reg-pass');
            const passConfirmInput = document.getElementById('reg-pass-confirm');

            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const pass = passInput.value;
            const passConfirm = passConfirmInput.value;

            // Kiểm tra email và mật khẩu
            if (!isValidEmail(email)) {
                alert('Email không đúng định dạng!');
                emailInput.focus(); return;
            }
            if (pass.length < 6) {
                alert('Mật khẩu phải có ít nhất 6 ký tự!');
                passInput.focus(); return;
            }
            if (pass !== passConfirm) {
                alert('Mật khẩu xác nhận không khớp!');
                passConfirmInput.focus(); return;
            }

            const users = getUsers();

            // Kiểm tra email trùng lặp
            const isEmailExist = users.some(user => user.email === email);
            if (isEmailExist) {
                alert('Email này đã được đăng ký! Vui lòng dùng email khác hoặc đăng nhập.');
                emailInput.focus(); return;
            }

            // Lưu tài khoản mới
            users.push({ name: name, email: email, pass: pass });
            saveUsers(users);

            alert(`Đăng ký thành công tài khoản: ${name}. Bạn có thể đăng nhập ngay!`);
            
            // Xóa sạch form đăng ký
            document.getElementById('register-form').reset();
            
            // Tự động điền email xuống form đăng nhập và trỏ chuột vào ô mật khẩu
            document.getElementById('login-email').value = email;
            document.getElementById('login-pass').focus();
        }

        // --- HÀM XỬ LÝ ĐĂNG NHẬP ---
        function handleLogin(event) {
            event.preventDefault();
            
            const emailInput = document.getElementById('login-email');
            const passInput = document.getElementById('login-pass');

            const email = emailInput.value.trim();
            const pass = passInput.value;

            if (!isValidEmail(email)) {
                alert('Email không đúng định dạng!');
                emailInput.focus(); return;
            }
            if (pass === '') {
                alert('Vui lòng nhập mật khẩu!');
                passInput.focus(); return;
            }

            const users = getUsers();

            // Tìm tài khoản trùng khớp email và pass
            const matchedUser = users.find(user => user.email === email && user.pass === pass);

            if (matchedUser) {
                alert(`Đăng nhập thành công! Xin chào ${matchedUser.name} 👋`);
                document.getElementById('login-form').reset();
            } else {
                alert('Sai email hoặc mật khẩu! Vui lòng kiểm tra lại.');
                passInput.value = ''; // Xóa trắng ô mật khẩu cho người dùng nhập lại
                passInput.focus();
            }
        }


//         const myInput = document.getElementById('my-input-id');
// if (myInput) {
//     myInput.value = "New Value";
// }

// document.getElementById('my-input-id')?.value = "New Value";

