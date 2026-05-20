const express = require('express');
const { Pool } = require('pg'); // Thay thế mssql bằng pg
const bodyParser = require('body-parser');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Thư mục chứa giao diện HTML, CSS, JS của bạn để Render có thể hiển thị khi mở link
app.use(express.static('WebDoAn')); 

// ==========================================================
// 1. CẤU HÌNH KẾT NỐI CLOUD DATABASE NEON (POSTGRESQL)
// ==========================================================
// HÃY THAY ĐOẠN ĐỊA CHỈ DƯỚI ĐÂY THÀNH CHUỖI CONNECTION STRING BẠN COPY TRÊN NEON
const connectionString = 'postgresql://neondb_owner:npg_qpRP0Dih6Mzn@ep-small-moon-apu1nmsc-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const pool = new Pool({
    connectionString: connectionString,
    ssl: {
        rejectUnauthorized: false // Bắt buộc phải có khi kết nối database đám mây
    }
});

// Kiểm tra kết nối database ngay khi bật server
pool.connect((err, client, release) => {
    if (err) {
        return console.error('Lỗi kết nối database Neon rồi bạn ơi:', err.stack);
    }
    console.log('Kết nối database Neon (PostgreSQL) thành công rực rỡ!');
    release();
});

// ==========================================================
// 2. CẤU HÌNH GỬI MAIL NODEMAILER (Giữ nguyên)
// ==========================================================
// const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//         user: 'buikiet19932005@gmail.com', // Email nhận thông báo
//         pass: 'dcmwulfltypnhgej'           // Mật khẩu ứng dụng Gmail
//     }
// });

// const transporter = nodemailer.createTransport({
//     host: 'smtp.gmail.com',
//     port: 465,
//     secure: true, // Sử dụng SSL/TLS cổng 465 cố định
//     auth: {
//         user: 'buikiet19932005@gmail.com', // Email nhận thông báo
//         pass: 'dcmwulfltypnhgej'           // Mật khẩu ứng dụng Gmail
//     },
//     // BỔ SUNG ĐOẠN NÀY: Ép hệ thống ưu tiên kết nối bằng định dạng IPv4 (gia tăng độ ổn định trên Render)
//     connectionTimeout: 10000, // Thời gian chờ kết nối 10 giây
//     socketTimeout: 10000,
//     greetingTimeout: 10000,
//     dnsLookup: (hostname, options, callback) => {
//         require('dns').lookup(hostname, { family: 4 }, (err, address, family) => {
//             callback(err, address, family);
//         });
//     }
// });
// const transporter = nodemailer.createTransport({
//     host: 'smtp.elasticemail.com', // Lấy từ dòng Máy chủ trong hình
//     port: 2525,                    // Lấy từ dòng Cảng trong hình
//     secure: false,                 // Cổng 2525 bắt buộc để false
//     auth: {
//         user: 'Admin1993@gmail.com', // Điền đúng Tên người dùng trong hình của bạn
//         pass: 'E136D61387AD26792F1461A93465FE59CE4C' // Dán mã khóa vừa lấy sau khi bấm dấu 3 chấm
//     },
//     tls: {
//         rejectUnauthorized: false
//     }
// });
// Thay chuỗi API Key của bạn vào đây
const ELASTIC_EMAIL_API_KEY = '78B4DEA7D2293489D486A019F530142BB62C2FFB05FA1888DD6B579E55D5A0EF84463F52A9CF4CA4A4612B73CD1AA58C';

app.post('/api/contact', async (req, res) => {
    const { name, phone, email, message } = req.body;
    try {
        // 1. Lưu vào Database (Bảng contactmessages)
        const queryText = 'INSERT INTO contactmessages (fullname, phone, email, message) VALUES ($1, $2, $3, $4)';
        await pool.query(queryText, [name, phone, email, message]);

        // 2. Trả về phản hồi cho Front-end ngay lập tức để hiện alert thông báo thành công
        res.status(200).send({ message: 'Gửi thành công!' });

        // 3. Gửi mail thông báo bằng HTTP API (Xuyên thủng mọi tường lửa của Render)
        const url = 'https://api.elasticemail.com/v4/emails';
        const emailData = {
            Recipients: [
                { Email: 'buikiet19932005@gmail.com' } // Gửi thẳng về Gmail của bạn
            ],
            Content: {
                Body: [
                    {
                        ContentType: "PlainText",
                        Content: `Thong tin lien he moi:\n- Ho ten: ${name}\n- So dien thoai: ${phone}\n- Email: ${email}\n- Noi dung: ${message}`
                    }
                ],
                Subject: "Website nhan duoc mot lien he moi",
                From: "buikiet19932005@gmail.com" // Email gửi đi
            }
        };

        // Gọi API chạy ngầm không dùng await để tránh nghẽn luồng
        fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-ElasticEmail-ApiKey': ELASTIC_EMAIL_API_KEY
            },
            body: JSON.stringify(emailData)
        })
        .then(async (response) => {
            if (!response.ok) {
                const errText = await response.text();
                console.error("Elastic API từ chối:", errText);
            } else {
                console.log("👉 Elastic API gửi thư ngầm thành công!");
            }
        })
        .catch(err => console.error("Lỗi gọi API Elastic ngầm:", err.message));

    } catch (err) {
        console.error("Lỗi hệ thống database:", err);
        if (!res.headersSent) {
            res.status(500).send({ message: 'Lỗi hệ thống!' });
        }
    }
});
// ==========================================================
// 3. CÁC API ĐĂNG KÝ / ĐĂNG NHẬP
// ==========================================================

// API Đăng ký
app.post('/register', async (req, res) => {
    const { username, password, email } = req.body;
    try {
        // PostgreSQL dùng cú pháp truyền tham số bằng dấu $1, $2, $3 và mảng dữ liệu phía sau
        const queryText = 'INSERT INTO users (username, password, email) VALUES ($1, $2, $3)';
        await pool.query(queryText, [username, password, email]);

        res.status(200).send({ message: "Đăng ký thành công!" });
    } catch (err) {
        res.status(500).send({ message: "Lỗi: " + err.message });
    }
});

// API Đăng nhập
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const queryText = 'SELECT * FROM users WHERE email = $1 AND password = $2';
        const result = await pool.query(queryText, [email, password]);

        // Thư viện pg trả kết quả về trong '.rows' thay vì '.recordset'
        if (result.rows.length > 0) {
            res.status(200).send({ message: "Đăng nhập thành công!", user: result.rows[0] });
        } else {
            res.status(401).send({ message: "Sai tài khoản hoặc mật khẩu!" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).send({ message: "Lỗi kết nối server" });
    }
});

// ==========================================================
// 4. API LIÊN HỆ & GỬI MAIL
// ==========================================================
// app.post('/api/contact', async (req, res) => {
//     const { name, phone, email, message } = req.body;
//     try {
//         // 1. Lưu vào Database (Bảng contactmessages)
//         const queryText = 'INSERT INTO contactmessages (fullname, phone, email, message) VALUES ($1, $2, $3, $4)';
//         await pool.query(queryText, [name, phone, email, message]);

//         // 2. Gửi mail thông báo cho Admin
//         const mailToAdmin = {
//             from: 'buikiet19932005@gmail.com',
//             to: 'buikiet19932005@gmail.com',
//             subject: '🔔 Có liên hệ mới từ Website',
//             text: `Khách hàng: ${name}\nSĐT: ${phone}\nEmail: ${email}\nNội dung: ${message}`
//         };
//         await transporter.sendMail(mailToAdmin);

//         // 3. Gửi mail phản hồi tự động cho khách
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
app.post('/api/contact', async (req, res) => {
    const { name, phone, email, message } = req.body;
    try {
        // 1. Lưu vào Database (Bảng contactmessages)
        const queryText = 'INSERT INTO contactmessages (fullname, phone, email, message) VALUES ($1, $2, $3, $4)';
        await pool.query(queryText, [name, phone, email, message]);

        // 👉 ĐƯA DÒNG NÀY LÊN ĐÂY: Trả về 200 cho Front-end ngay lập tức để hiện alert và reset form!
        res.status(200).send({ message: 'Gửi thành công!' });

        // 2. Gửi mail thông báo cho Admin (BỎ chữ await để chạy ngầm không chặn luồng)
        const mailToAdmin = {
            from: 'buikiet19932005@gmail.com',
            to: 'buikiet19932005@gmail.com',
            subject: '🔔 Có liên hệ mới từ Website',
            text: `Khách hàng: ${name}\nSĐT: ${phone}\nEmail: ${email}\nNội dung: ${message}`
        };
        transporter.sendMail(mailToAdmin).catch(err => 
            console.error("Lỗi gửi mail admin chạy ngầm:", err.message)
        );

        // 3. Gửi mail phản hồi tự động cho khách (BỎ chữ await để chạy ngầm)
        if (email) {
            const mailToCustomer = {
                from: 'buikiet19932005@gmail.com',
                to: email,
                subject: 'Cảm ơn bạn đã liên hệ',
                html: `<h3>Xin chào ${name},</h3><p>Chúng tôi đã nhận được thông tin và sẽ phản hồi sớm nhất có thể.</p>`
            };
            transporter.sendMail(mailToCustomer).catch(err => 
                console.error("Lỗi gửi mail khách hàng chạy ngầm:", err.message)
            );
        }

    } catch (err) {
        console.error("Lỗi hệ thống:", err);
        if (!res.headersSent) {
            res.status(500).send({ message: 'Lỗi hệ thống!' });
        }
    }
});

// ==========================================================
// 5. API NHẬN ƯU ĐÃI NGẪU NHIÊN
// ==========================================================
app.post('/api/get-discount', async (req, res) => {
    const { email } = req.body;
    try {
        // Bước 1: Check xem Gmail này đã có trong bảng users chưa
        const userCheck = await pool.query('SELECT username FROM users WHERE email = $1', [email]);

        if (userCheck.rows.length === 0) {
            return res.status(404).json({
                message: "Gmail này chưa đăng ký tài khoản. Vui lòng đăng ký thành viên trước!"
            });
        }

        // Bước 2: Check xem Gmail này đã nhận quà lần nào chưa (trong bảng newslettersubscribers)
        const discountCheck = await pool.query('SELECT email FROM newslettersubscribers WHERE email = $1', [email]);

        if (discountCheck.rows.length > 0) {
            return res.status(400).json({
                message: "Mỗi tài khoản chỉ được nhận ưu đãi 1 lần thôi bạn nhé!"
            });
        }

        // Bước 3: Lấy NGẪU NHIÊN 1 mã từ bảng discountpool bằng cú pháp ORDER BY RANDOM() LIMIT 1
        const randomOffer = await pool.query('SELECT offername, discountcode FROM discountpool ORDER BY RANDOM() LIMIT 1');

        if (randomOffer.rows.length === 0) {
            return res.status(500).json({
                message: "Kho mã ưu đãi hiện đang trống."
            });
        }

        // Lưu ý: PostgreSQL trả về tên cột tự động viết thường
        const offer = randomOffer.rows[0];

        // Bước 4: Lưu thông tin vào bảng newslettersubscribers để làm bằng chứng đã nhận
        await pool.query(
            'INSERT INTO newslettersubscribers (email, discountcode) VALUES ($1, $2)', 
            [email, offer.discountcode]
        );

        // Trả về kết quả cho giao diện web hiển thị công bố trúng thưởng
        res.json({
            message: `Chúc mừng thành viên! Bạn nhận được: ${offer.offername}`,
            code: offer.discountcode
        });

    } catch (err) {
        console.error("Lỗi Server:", err);
        res.status(500).json({ message: "Lỗi kết nối server: " + err.message });
    }
});

// ==========================================================
// 6. KHỞI CHẠY SERVER TỰ ĐỘNG PHÙ HỢP VỚI MÔI TRƯỜNG CLOUD
// ==========================================================
// Sử dụng cổng do Render cung cấp (process.env.PORT) hoặc cổng 3000 ở localhost
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server đang chạy ổn định tại cổng ${PORT}`);
});





// const express = require('express');
// const sql = require('mssql');
// const bodyParser = require('body-parser');
// const cors = require('cors');



// const nodemailer = require('nodemailer');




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
// const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//         user: 'buikiet19932005@gmail.com', // Email của bạn để nhận thông báo
//         pass: 'dcmwulfltypnhgej'     // Mật khẩu ứng dụng Gmail
//     }
// });



// // API Đăng ký 1
// app.post('/register', async (req, res) => {


//     const { username, password, email } = req.body; // Đổi username thành name cho khớp frontend
//     try {
//         let pool = await sql.connect(config);
//         await pool.request()
//             .input('user', sql.NVarChar, username)
//             .input('pass', sql.NVarChar, password)
//             .input('email', sql.NVarChar, email)
//             .query('INSERT INTO Users (Username, Password, Email) VALUES (@user, @pass, @email)');
        
//         res.status(200).send({ message: "Đăng ký thành công!" });
//     } catch (err) {
//         res.status(500).send({ message: "Lỗi: " + err.message });
//     }
// });

// // API Đăng nhập 1
// app.post('/login', async (req, res) => {
//     const { email, password } = req.body; // Sử dụng email để đăng nhập
//     try {
//         let pool = await sql.connect(config);
//         let result = await pool.request()
//             .input('email', sql.NVarChar, email)
//             .input('pass', sql.NVarChar, password)
//             .query('SELECT * FROM Users WHERE Email = @email AND Password = @pass');

//         if (result.recordset.length > 0) {
//             res.status(200).send({ message: "Đăng nhập thành công!", user: result.recordset[0] });
//         } else {
//             res.status(401).send({ message: "Sai tài khoản hoặc mật khẩu!" });
//         }
//     } catch (err) {
//         res.status(500).send({ message: "Lỗi kết nối server" });
//     }
// });
// app.listen(3000, () => console.log('Server chạy tại http://localhost:3000'));







// // Cấu hình gửi Mail (Sử dụng App Password của Gmail)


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




// const express = require('express');
// const sql = require('mssql');
// const bodyParser = require('body-parser');
// const cors = require('cors');
// const nodemailer = require('nodemailer');
// const PORT = process.env.PORT || 3000;//chay post cho 3000

// const app = express();
// app.use(cors());
// app.use(bodyParser.json());
// // Thêm dòng này vào file server.js chính của bạn
// app.use(express.static('WebDoAn'));


// const path = require('path');

// app.get('/', (req, res) => {
//     res.sendFile(path.join(__dirname, 'WebDoAn', 'index.html'));
// });

// // ==========================================================
// // 1. CẤU HÌNH KẾT NỐI SQL SERVER (Dùng chung cho toàn bộ các API)
// // ==========================================================
// // const config = {
// //     user: 'sa',
// //     password: 'Kiet@123',
// //     server: 'KIET\\TUANKIET93',
// //     database: 'UserDB',
// //     options: {
// //         encrypt: false,
// //         trustServerCertificate: true
// //     }
// // };
// const { Pool } = require('pg');

// // Dán nguyên chuỗi connection string mà bạn copy từ Neon vào đây
// const connectionString = 'postgresql://neondb_owner:npg_qpRP0Dih6Mzn@ep-small-moon-apu1nmsc-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// const pool = new Pool({
//   connectionString: connectionString,
//   ssl: {
//     rejectUnauthorized: false // Bắt buộc phải có dòng này để bảo mật SSL khi kết nối lên Cloud Neon
//   }
// });

// // Kiểm tra kết nối xem có thành công không
// pool.connect((err, client, release) => {
//   if (err) {
//     return console.error('Lỗi kết nối database rồi bạn ơi:', err.stack);
//   }
//   console.log('Kết nối database Neon (PostgreSQL) thành công rực rỡ!');
//   release();
// });

// // Xuất pool ra để sử dụng ở các file khác nếu cần
// module.exports = pool;

// // ==========================================================
// // 2. CẤU HÌNH GỬI MAIL NODEMAILER (Dùng cho API Liên hệ)
// // ==========================================================
// const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//         user: 'buikiet19932005@gmail.com', // Email nhận thông báo
//         pass: 'dcmwulfltypnhgej'           // Mật khẩu ứng dụng Gmail
//     }
// });

// // ==========================================================
// // 3. CÁC API TỪ SERVER 3000 gốc (Đăng ký / Đăng nhập)
// // ==========================================================

// // API Đăng ký
// app.post('/register', async (req, res) => {
//     const { username, password, email } = req.body;
//     try {
//         let pool = await sql.connect(config);
//         await pool.request()
//             .input('user', sql.NVarChar, username)
//             .input('pass', sql.NVarChar, password)
//             .input('email', sql.NVarChar, email)
//             .query('INSERT INTO Users (Username, Password, Email) VALUES (@user, @pass, @email)');

//         res.status(200).send({ message: "Đăng ký thành công!" });
//     } catch (err) {
//         res.status(500).send({ message: "Lỗi: " + err.message });
//     }
// });

// // API Đăng nhập
// app.post('/login', async (req, res) => {
//     const { email, password } = req.body;
//     try {
//         let pool = await sql.connect(config);
//         let result = await pool.request()
//             .input('email', sql.NVarChar, email)
//             .input('pass', sql.NVarChar, password)
//             .query('SELECT * FROM Users WHERE Email = @email AND Password = @pass');

//         if (result.recordset.length > 0) {
//             res.status(200).send({ message: "Đăng nhập thành công!", user: result.recordset[0] });
//         } else {
//             res.status(401).send({ message: "Sai tài khoản hoặc mật khẩu!" });
//         }
//     } catch (err) {
//         res.status(500).send({ message: "Lỗi kết nối server" });
//     }
// });

// // ==========================================================
// // 4. API GỘP TỪ SERVER 3001 (Liên hệ & Gửi Mail)
// // ==========================================================
// app.post('/api/contact', async (req, res) => {
//     const { name, phone, email, message } = req.body;
//     try {
//         // 1. Lưu vào Database (Bảng ContactMessages)
//         let pool = await sql.connect(config);
//         await pool.request()
//             .input('name', sql.NVarChar, name)
//             .input('phone', sql.NVarChar, phone)
//             .input('email', sql.NVarChar, email)
//             .input('message', sql.NVarChar, message)
//             .query('INSERT INTO ContactMessages (FullName, Phone, Email, Message) VALUES (@name, @phone, @email, @message)');

//         // 2. Gửi mail thông báo cho Admin
//         const mailToAdmin = {
//             from: 'buikiet19932005@gmail.com',
//             to: 'buikiet19932005@gmail.com',
//             subject: '🔔 Có liên hệ mới từ Website',
//             text: `Khách hàng: ${name}\nSĐT: ${phone}\nEmail: ${email}\nNội dung: ${message}`
//         };
//         await transporter.sendMail(mailToAdmin);

//         // 3. Gửi mail phản hồi tự động cho khách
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

// // ==========================================================
// // 5. API GỘP TỪ SERVER 3002 (Nhận ưu đãi ngẫu nhiên)
// // ==========================================================
// app.post('/api/get-discount', async (req, res) => {
//     const { email } = req.body;
//     try {
//         let pool = await sql.connect(config);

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
//             return res.status(400).json({
//                 message: "Mỗi tài khoản chỉ được nhận ưu đãi 1 lần thôi bạn nhé!"
//             });
//         }

//         // Bước 3: Lấy NGẪU NHIÊN 1 mã từ bảng DiscountPool vừa tạo ở trên
//         let randomOffer = await pool.request()
//             .query('SELECT TOP 1 OfferName, DiscountCode FROM DiscountPool ORDER BY NEWID()');

//         if (randomOffer.recordset.length === 0) {
//             return res.status(500).json({
//                 message: "Kho mã ưu đãi hiện đang trống."
//             });
//         }

//         const offer = randomOffer.recordset[0];

//         // Bước 4: Lưu thông tin vào bảng NewsletterSubscribers để làm bằng chứng đã nhận
//         await pool.request()
//             .input('email', sql.NVarChar, email)
//             .input('code', sql.NVarChar, offer.DiscountCode)
//             .query('INSERT INTO NewsletterSubscribers (Email, DiscountCode) VALUES (@email, @code)');

//         // Trả về kết quả cho giao diện web hiển thị công bố trúng thưởng
//         res.json({
//             message: `Chúc mừng thành viên! Bạn nhận được: ${offer.OfferName}`,
//             code: offer.DiscountCode
//         });

//     } catch (err) {
//         console.error("Lỗi Server:", err);
//         res.status(500).json({ message: "Lỗi kết nối server: " + err.message });
//     }
// });

// // ==========================================================
// // 6. KHỞI CHẠY SERVER TRÊN MỘT CỔNG DUY NHẤT (PORT 3000)
// // ==========================================================
// // app.listen(3000, () => {
// //     console.log('Server chạy tại http://localhost:3000');
// // });

// app.listen(PORT, () => {
//     console.log(`Server is running on port ${PORT}`);
// });