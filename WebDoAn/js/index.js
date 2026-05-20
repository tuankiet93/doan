document.addEventListener("DOMContentLoaded", function() {
    // 1. Lấy các phần tử từ HTML
    const searchInput = document.getElementById("searchInput");
    // Lấy vùng chứa toàn bộ các card sản phẩm
    const productWrapper = document.getElementById("productWrapper");

    // Kiểm tra nếu tìm thấy ô nhập liệu mới chạy code
    if (searchInput && productWrapper) {
        searchInput.addEventListener("input", function() {
            // Lấy từ khóa người dùng gõ, chuyển về chữ thường
            const query = searchInput.value.toLowerCase().trim();
            
            // Tìm tất cả các thẻ div có class là 'card' nằm bên trong productWrapper
            const products = productWrapper.getElementsByClassName("card");

            // Duyệt qua từng sản phẩm
            for (let i = 0; i < products.length; i++) {
                const currentCard = products[i];
                
                // Lấy tên sản phẩm từ thẻ div class 'card-header'
                const header = currentCard.querySelector(".card-header");
                
                if (header) {
                    const productName = header.textContent.toLowerCase();

                    // Nếu tên sản phẩm chứa từ khóa tìm kiếm
                    if (productName.includes(query)) {
                        currentCard.style.display = ""; // Hiển thị
                    } else {
                        currentCard.style.display = "none"; // Ẩn đi
                    }
                }
            }
        });
    } else {
        console.error("Không tìm thấy ID searchInput hoặc productWrapper!");
    }
});


// document.addEventListener("DOMContentLoaded", function() {
//     // 1. Lấy các phần tử từ HTML
//     const searchInput = document.getElementById("searchInput");
//     // Lấy vùng chứa toàn bộ các card sản phẩm
//     const productWrapper = document.getElementById("productWrapper");

//     // Kiểm tra nếu tìm thấy ô nhập liệu mới chạy code
//     if (searchInput && productWrapper) {
//         searchInput.addEventListener("input", function() {
//             // Lấy từ khóa người dùng gõ, chuyển về chữ thường
//             const query = searchInput.value.toLowerCase().trim();
            
//             // Tìm tất cả các thẻ div có class là 'card' nằm bên trong productWrapper
//             const products = productWrapper.getElementsByClassName("card");

//             // Duyệt qua từng sản phẩm
//             for (let i = 0; i < products.length; i++) {
//                 const currentCard = products[i];
                
//                 // Lấy tên sản phẩm từ thẻ div class 'card-header'
//                 const header = currentCard.querySelector(".card-header");
                
//                 if (header) {
//                     const productName = header.textContent.toLowerCase();

//                     // Nếu tên sản phẩm chứa từ khóa tìm kiếm
//                     if (productName.includes(query)) {
//                         currentCard.style.display = ""; // Hiển thị
//                     } else {
//                         currentCard.style.display = "none"; // Ẩn đi
//                     }
//                 }
//             }
//         });
//     } else {
//         console.error("Không tìm thấy ID searchInput hoặc productWrapper!");
//     }
// });