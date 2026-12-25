# Kool Dad: game ôn Toán và Tiếng Anh tiểu học

Chơi thử (cần đăng nhập Claude và được chia sẻ quyền): https://claude.ai/artifact/W464kJPdMgeWRJNcNaosGB

Ứng dụng web cho học sinh ôn bài bằng trò chơi ngắn và nhắc lại cách quãng. Bản thử 4 có lớp 1, 3, 5: điều khiển bạn thú chạy nhảy trong màn 3D, nhặt sao, chạm rương mở câu hỏi; chuyến phiêu lưu 5 chặng, cứu bạn thú, trại chung, báo cáo.

- Điện thoại: cần điều khiển và nút Nhảy. Laptop: phím mũi tên hoặc WASD, phím cách để nhảy.
- Chơi đủ 10 phút thì game dừng, bé quay **vòng xoay may mắn** và có 10 phút làm việc ngoài màn hình rồi mới chơi tiếp. Vòng xoay cũng mở được từ trang nhà.
- Mỗi môn tối đa 5 phút một ngày. Câu nhớ đúng được hỏi lại sau 1, 3, 7, 16 rồi 35 ngày; câu sai quay về 1 ngày.
- **Góc phụ huynh** (trang chọn bạn chơi): sao lưu, khôi phục, xóa tiến độ và xem hết câu hỏi kèm đáp án để kiểm tra.
- Không có tài khoản, không gửi dữ liệu đi đâu. Tiến độ nằm trên máy của người chơi.
- Khi đặt trên một trang https thì thêm được ra màn hình điện thoại và chơi được khi mất mạng.

## Cấu trúc

| Tệp | Việc |
|---|---|
| `app/content.js` | Câu hỏi, từ vựng, hình |
| `app/engine.js` | Lịch nhắc lại, chọn câu cho một buổi, số liệu |
| `app/app.js`, `app/style.css` | Giao diện |
| `app/world.js`, `app/animals3d.js` | Màn chạy nhảy 3D và nhân vật (tự dựng bằng mã) |
| `app/sw.js` | Chơi khi mất mạng. Đổi `VERSION` mỗi khi sửa tệp trong `app/` |

## Rà soát chất lượng

Agent `ra-soat` (`.claude/agents/ra-soat.md`) xem lại cách làm và trải nghiệm người dùng, rồi đề xuất tối đa 3 cải tiến mỗi kỳ. Mở kho này bằng Claude Code và nói: "Dùng agent ra-soat, rà soát từ lần trước". Báo cáo để ngoài kho này.

## Chạy và kiểm tra

    npx serve app
    node --test tests/*.test.js
    node tests/play.js      # cần Playwright

Hình: [Twemoji](https://github.com/jdecked/twemoji), giấy phép CC BY 4.0. Phông chữ: Baloo 2, giấy phép OFL. Đồ họa 3D: three.js, giấy phép MIT.
