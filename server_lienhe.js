// const express = require('express');
// const sql = require('mssql');
// const nodemailer = require('nodemailer');
// const cors = require('cors');

// const app = express();
// app.use(express.json());
// app.use(cors());

// // --- 1. Cấu hình kết nối SQL Server ---
// const dbConfig = {
//     user: 'sa', 
//     password: 'Kiet@123', // Thay bằng mật khẩu của bạn
//     server: 'KIET\\TUANKIET93', // Thay bằng server của bạn
//     database: 'LienHe', // Thay bằng tên database của bạn
//     options: {
//         encrypt: false,
//         trustServerCertificate: true
//     }
// };

// // --- 2. Cấu hình Nodemailer (Dùng Gmail) ---
// const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//         user: 'buikiet19932005@gmail.com', // Email của bạn
//         pass: 'dcmwulfltypnhgej' // Mã 'Mật khẩu ứng dụng' (App Password)
//     }
// });

// // --- 3. Route tiếp nhận thông tin ---
// app.post('/api/contact', async (req, res) => {
//     const { name, phone, email, message } = req.body;

//     try {
//         // Bước A: Lưu vào Database
//         let pool = await sql.connect(dbConfig);
//         await pool.request()
//             .input('name', sql.NVarChar, name)
//             .input('phone', sql.VarChar, phone)
//             .input('email', sql.VarChar, email)
//             .input('message', sql.NVarChar, message)
//             .query('INSERT INTO Contacts (FullName, Phone, Email, Message) VALUES (@name, @phone, @email, @message)');

//         // Bước B: Gửi email thông báo cho ADMIN (Bạn)
//         const adminMailOptions = {
//             from: '"Hệ thống Web" <buikiet19932005@gmail.com>',
//             to: 'buikiet19932005@gmail.com', // Nhận thông báo
//             subject: '🔔 Có khách hàng liên hệ mới',
//             html: `<h3>Chi tiết liên hệ:</h3>
//                    <p><b>Họ tên:</b> ${name}</p>
//                    <p><b>Email:</b> ${email}</p>
//                    <p><b>Nội dung:</b> ${message}</p>`
//         };
//         await transporter.sendMail(adminMailOptions);

//         // Bước C: Gửi email phản hồi cho KHÁCH HÀNG
//         if (email) {
//             const customerMailOptions = {
//                 from: '"Hỗ trợ kỹ thuật" <buikiet19932005@gmail.com>',
//                 to: email, // Email khách vừa nhập ở form
//                 subject: 'Xác nhận: Chúng tôi đã nhận được tin nhắn của bạn',
//                 html: `
//                     <div style="font-family: Arial, sans-serif; border: 1px solid #eee; padding: 20px;">
//                         <h2 style="color: #2d89ef;">Xin chào ${name}!</h2>
//                         <p>Cảm ơn bạn đã liên hệ với chúng tôi. Hệ thống đã ghi nhận nội dung của bạn:</p>
//                         <p style="background: #f9f9f9; padding: 10px; border-left: 4px solid #2d89ef;">
//                             <i>"${message}"</i>
//                         </p>
//                         <p>Chúng tôi sẽ phản hồi sớm nhất qua email này hoặc số điện thoại <b>${phone}</b>.</p>
//                         <br>
//                         <p>Trân trọng,<br>Đội ngũ hỗ trợ</p>
//                     </div>`
//             };
//             await transporter.sendMail(customerMailOptions);
//         }
//         // Bước C: Gửi email phản hồi cho KHÁCH HÀNG


//         res.status(200).json({ success: true, message: 'Đã lưu và gửi phản hồi!' });

//     } catch (err) {
//         console.error('Lỗi:', err);
//         res.status(500).json({ success: false, message: 'Lỗi server.' });
//     }
// });
// app.listen(3001, () => console.log('Server running on port 3001'));


// const express = require('express');
// const sql = require('mssql');
// const nodemailer = require('nodemailer');
// const cors = require('cors');
// const bodyParser = require('body-parser');

// const app = express();
// app.use(cors());
// app.use(bodyParser.json());

// // Cấu hình kết nối SQL Server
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
// // Cấu hình gửi Mail (Sử dụng App Password của Gmail)
// const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//         user: 'buikiet19932005@gmail.com', // Email của bạn để nhận thông báo
//         pass: 'dcmwulfltypnhgej'     // Mật khẩu ứng dụng Gmail
//     }
// });

// app.post('/api/contact', async (req, res) => {
//     const { name, phone, email, message } = req.body;

//     try {
//         // 1. Lưu vào Database
//         let pool = await sql.connect(config);
//         await pool.request()
//             .input('name', sql.NVarChar, name)
//             .input('phone', sql.VarChar, phone)
//             .input('email', sql.VarChar, email)
//             .input('message', sql.NVarChar, message)
//             .query('INSERT INTO ContactMessages (FullName, Phone, Email, Message) VALUES (@name, @phone, @email, @message)');

//         // 2. Gửi mail thông báo cho bạn
//         const mailToAdmin = {
//             from: 'buikiet19932005@gmail.com',
//             to: 'buikiet19932005@gmail.com',
//             subject: '🔔 Có liên hệ mới từ Website',
//             text: `Khách hàng: ${name}\nSĐT: ${phone}\nEmail: ${email}\nNội dung: ${message}`
//         };
//         await transporter.sendMail(mailToAdmin);

//         // 3. Gửi mail phản hồi tự động cho khách (nếu họ có nhập email)
//         if (email) {
//             const mailToCustomer = {
//                 from: 'buikiet19932005@gmail.com',
//                 to: email,
//                 subject: 'Cảm ơn bạn đã liên hệ',
//                 html: `<h3>Xin chào ${name},</h3><p>Chúng tôi đã nhận được thông tin và sẽ phản hồi sớm nhất có thể.</p>`
//             };
//             await transporter.sendMail(mailToCustomer);
//         }

//         res.status(200).send({ message: 'Gửi thành công!' });
//     } catch (err) {
//         console.error(err);
//         res.status(500).send({ message: 'Lỗi hệ thống!' });
//     }
// });

// app.listen(3001, () => console.log('Server running on port 3001'));
