// const express = require('express');
// const sql = require('mssql');
// const cors = require('cors'); // Rất quan trọng để không bị lỗi kết nối từ trình duyệt
// const app = express();

// app.use(express.json());
// app.use(cors()); 

// // Cấu hình kết nối SQL Server (Giữ nguyên thông tin của bạn)
// const config = {
//     user: 'sa',
//     password: 'Kiet@123',
//     server: 'KIET\\TUANKIET93', 
//     database: 'UserDB',
//     options: {
//         encrypt: false,
//         trustServerCertificate: true
//     }
// };





// // API Nhận ưu đãi ngẫu nhiên từ database
// app.post('/api/get-discount', async (req, res) => {
//     const { email } = req.body;

//     try {
//         let pool = await sql.connect(config); // config của bạn đã trỏ vào UserDB rồi

//         // Bước 1: Check xem Gmail này đã có trong bảng Users chưa
//         let userCheck = await pool.request()
//             .input('email', sql.NVarChar, email)
//             .query('SELECT Username FROM Users WHERE Email = @email');

//         if (userCheck.recordset.length === 0) {
//             return res.status(404).json({ 
//                 message: "Gmail này chưa đăng ký tài khoản. Vui lòng đăng ký thành viên trước!" 
//             });
//         }

//         // Bước 2: Check xem Gmail này đã nhận quà lần nào chưa (trong bảng NewsletterSubscribers)
//         let discountCheck = await pool.request()
//             .input('email', sql.NVarChar, email)
//             .query('SELECT Email FROM NewsletterSubscribers WHERE Email = @email');

//         if (discountCheck.recordset.length > 0) {
//             return res.status(400).json({ message: "Mỗi tài khoản chỉ được nhận ưu đãi 1 lần thôi bạn nhé!" });
//         }

//         // Bước 3: Lấy NGẪU NHIÊN 1 mã từ bảng DiscountPool vừa tạo ở trên
//         let randomOffer = await pool.request()
//             .query('SELECT TOP 1 OfferName, DiscountCode FROM DiscountPool ORDER BY NEWID()');
        
//         if (randomOffer.recordset.length === 0) {
//             return res.status(500).json({ message: "Kho mã ưu đãi hiện đang trống." });
//         }

//         const offer = randomOffer.recordset[0];

//         // Bước 4: Lưu thông tin vào bảng NewsletterSubscribers để làm bằng chứng đã nhận
//         await pool.request()
//             .input('email', sql.NVarChar, email)
//             .input('code', sql.NVarChar, offer.DiscountCode)
//             .query('INSERT INTO NewsletterSubscribers (Email, DiscountCode) VALUES (@email, @code)');

//         // Trả về cho giao diện web
//         res.json({
//             message: `Chúc mừng thành viên! Bạn nhận được: ${offer.OfferName}`,
//             code: offer.DiscountCode
//         });

//     } catch (err) {
//         console.error("Lỗi Server:", err);
//         res.status(500).json({ message: "Lỗi kết nối server: " + err.message });
//     }
   
// });
// app.listen(3002, () => console.log('Server chạy tại http://localhost:3002'));
