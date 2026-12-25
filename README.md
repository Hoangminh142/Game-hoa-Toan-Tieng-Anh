# Đảo Nhớ: game ôn Toán và Tiếng Anh tiểu học

Ứng dụng web cho học sinh ôn bài bằng trò chơi ngắn và nhắc lại cách quãng. Bản thử 2 có lớp 1, 3, 5: chuyến phiêu lưu 5 chặng, cứu bạn thú, trại chung, báo cáo.

- Mỗi môn tối đa 5 phút một ngày. Câu nhớ đúng được hỏi lại sau 1, 3, 7, 16 rồi 35 ngày; câu sai quay về 1 ngày.
- Không có tài khoản, không gửi dữ liệu đi đâu. Tiến độ nằm trên máy của người chơi.
- Khi đặt trên một trang https thì thêm được ra màn hình điện thoại và chơi được khi mất mạng.

## Cấu trúc

| Tệp | Việc |
|---|---|
| `app/content.js` | Câu hỏi, từ vựng, hình |
| `app/engine.js` | Lịch nhắc lại, chọn câu cho một buổi, số liệu |
| `app/app.js`, `app/style.css` | Giao diện |
| `app/sw.js` | Chơi khi mất mạng. Đổi `VERSION` mỗi khi sửa tệp trong `app/` |

## Chạy và kiểm tra

    npx serve app
    node --test tests/*.test.js
    node tests/play.js      # cần Playwright

Hình: [Twemoji](https://github.com/jdecked/twemoji), giấy phép CC BY 4.0. Phông chữ: Baloo 2, giấy phép OFL.
