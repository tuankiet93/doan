// Đảm bảo Script chạy sau khi HTML đã load xong
        document.addEventListener("DOMContentLoaded", function() {
            const content = document.getElementById("productContent");
            const btn = document.getElementById("btnToggle");

            btn.onclick = function() {
                // Kiểm tra xem đã có class 'is-expanded' chưa
                const isExpanded = content.classList.toggle("is-expanded");

                // Cập nhật chữ trên nút bấm
                if (isExpanded) {
                    btn.innerText = "Thu gọn";
                } else {
                    btn.innerText = "Xem thêm";
                }
            };
        });