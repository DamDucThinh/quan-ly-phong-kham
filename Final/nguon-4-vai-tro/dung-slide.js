// Dựng slide thuyết trình bản 4 vai trò, bám theo 4 chương của báo cáo (không có phần kiểm thử, lập trình).
// Chạy trong nguon-4-vai-tro/:
//   NODE_PATH=<thư mục có node_modules: pptxgenjs, react, react-dom, react-icons, sharp> node dung-slide.js
// Ghi ra ../Slide-thuyet-trinh-NichegHopital.pptx (đặt RA_SLIDE để ghi ra file khác).
const path = require('path');
const pptxgen = require('pptxgenjs');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const sharp = require('sharp');
const fa = require('react-icons/fa');

const RA = process.env.RA_SLIDE || '../Slide-thuyet-trinh-NichegHopital.pptx';
const SO_DO = '../ban-nang-cao-4-vai-tro/';
const ANH = 'anh-giao-dien/';

// Màu, phông giữ như slide bản trước
const XANH = '0E7C70', XANH_DAM = '0B4F48', VANG = 'F2B154';
const CHU = '1F2A2E', MO = '5B6B70', NHAT = 'E3F1EE', NEN = 'F7FAF9', VIEN = 'D5E3E0';
const PHONG = 'Arial';
const CHAN = 'NichegHopital · Tiểu luận Phân tích thiết kế hệ thống';

async function bieuTuong(Icon, mau) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Icon, { color: '#' + mau, size: '256' }));
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return 'image/png;base64,' + png.toString('base64');
}

const bong = () => ({ type: 'outer', color: '000000', blur: 6, offset: 1.5, angle: 90, opacity: 0.10 });

(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9'; // 10 x 5.625 in
  pres.title = 'Hệ thống quản lý phòng khám NichegHopital';
  pres.author = 'Nhóm sinh viên lớp K4758-CNTT1';

  const ic = {};
  const can = {
    so: [fa.FaBookOpen, XANH], trung: [fa.FaCalendarTimes, XANH], hoi: [fa.FaUserMd, XANH],
    su: [fa.FaHistory, XANH], dem: [fa.FaCalculator, XANH],
    pv: [fa.FaComments, XANH], qs: [fa.FaEye, XANH], phieu: [fa.FaClipboardList, XANH],
    bn: [fa.FaUser, 'FFFFFF'], nv: [fa.FaHeadset, 'FFFFFF'], bs: [fa.FaUserMd, 'FFFFFF'], qt: [fa.FaUserShield, 'FFFFFF'],
    git: [fa.FaGithub, 'FFFFFF'], may: [fa.FaLaptop, 'FFFFFF'], thuoc: [fa.FaPrescriptionBottleAlt, XANH],
    khoa: [fa.FaLock, XANH],
  };
  for (const k in can) ic[k] = await bieuTuong(...can[k]);

  let so = 0;
  // Khung chung cho slide nội dung: nhãn mục, tiêu đề, chân trang
  function slideNoiDung(nhan, tieuDe, ghiChu) {
    const s = pres.addSlide();
    so++;
    s.background = { color: NEN };
    s.addText(nhan.toUpperCase(), {
      x: 0.5, y: 0.3, w: nhan.length * 0.085 + 0.35, h: 0.24, fontFace: PHONG, fontSize: 8, bold: true,
      color: XANH, fill: { color: NHAT }, align: 'center', valign: 'middle', charSpacing: 1.5, margin: 0,
    });
    s.addText(tieuDe, { x: 0.5, y: 0.6, w: 9, h: 0.5, fontFace: PHONG, fontSize: 22, bold: true, color: CHU, margin: 0, valign: 'middle' });
    s.addText(CHAN, { x: 0.5, y: 5.3, w: 6, h: 0.2, fontFace: PHONG, fontSize: 7.5, color: '8A9A9E', margin: 0 });
    s.addText(String(so), { x: 9.0, y: 5.3, w: 0.5, h: 0.2, fontFace: PHONG, fontSize: 7.5, color: '8A9A9E', align: 'right', margin: 0 });
    if (ghiChu) s.addNotes(ghiChu);
    return s;
  }
  // Ảnh giữ tỉ lệ, căn giữa trong khung (x, y, w, h)
  function anhVua(s, file, rongGoc, caoGoc, x, y, w, h, khung = true, canTren = false) {
    const tl = rongGoc / caoGoc;
    let ww = w, hh = w / tl;
    if (hh > h) { hh = h; ww = h * tl; }
    const xx = x + (w - ww) / 2, yy = canTren ? y : y + (h - hh) / 2;
    if (khung) s.addShape(pres.shapes.RECTANGLE, { x: xx - 0.06, y: yy - 0.06, w: ww + 0.12, h: hh + 0.12, fill: { color: 'FFFFFF' }, line: { color: VIEN, width: 0.75 } });
    s.addImage({ path: file, x: xx, y: yy, w: ww, h: hh });
    return { x: xx, y: yy, w: ww, h: hh };
  }
  function soTron(s, n, x, y, d = 0.32, nen = XANH) {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: nen } });
    s.addText(String(n), { x, y, w: d, h: d, fontFace: PHONG, fontSize: 11, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0 });
  }
  // Đoạn chữ nhiều dòng có đề mục đậm
  function dong(arr) {
    const out = [];
    arr.forEach((d, i) => {
      const cuoi = i === arr.length - 1;
      if (Array.isArray(d)) {
        out.push({ text: d[0], options: { bold: true, color: CHU, breakLine: true } });
        out.push({ text: d[1], options: { color: MO, fontSize: 10, breakLine: !cuoi, paraSpaceAfter: 6 } });
      } else out.push({ text: d, options: { bullet: { indent: 12 }, breakLine: !cuoi, paraSpaceAfter: 4 } });
    });
    return out;
  }

  // ---------- 1. Bìa ----------
  {
    const s = pres.addSlide(); so++;
    s.background = { color: XANH_DAM };
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 0.45, w: 0.42, h: 0.42, fill: { color: XANH } });
    s.addText('N', { x: 0.5, y: 0.45, w: 0.42, h: 0.42, fontFace: PHONG, fontSize: 18, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0 });
    s.addText('TRƯỜNG ĐẠI HỌC CÔNG NGHIỆP VIỆT – HUNG · KHOA CÔNG NGHỆ THÔNG TIN', { x: 1.05, y: 0.45, w: 4.8, h: 0.42, fontFace: PHONG, fontSize: 7.5, bold: true, color: 'A9D4CD', charSpacing: 0.5, valign: 'middle', margin: 0 });
    s.addText('HỌC PHẦN PHÂN TÍCH THIẾT KẾ HỆ THỐNG · ĐỀ TÀI 4', { x: 0.5, y: 1.2, w: 5.2, h: 0.25, fontFace: PHONG, fontSize: 9, bold: true, color: VANG, charSpacing: 1, margin: 0 });
    s.addText([
      { text: 'Xây dựng hệ thống quản lý phòng khám', options: { breakLine: true } },
      { text: 'NichegHopital', options: { color: VANG } },
    ], { x: 0.5, y: 1.5, w: 5.2, h: 1.25, fontFace: PHONG, fontSize: 26, bold: true, color: 'FFFFFF', margin: 0, valign: 'top' });
    s.addText('Phân tích, thiết kế hệ thống cho phòng khám nhỏ với bốn vai trò: Bệnh nhân, Nhân viên, Bác sĩ, Quản trị', { x: 0.5, y: 2.95, w: 5.0, h: 0.5, fontFace: PHONG, fontSize: 11, color: 'D3E8E4', margin: 0, valign: 'top' });
    s.addText('NHÓM SINH VIÊN', { x: 0.5, y: 3.75, w: 3, h: 0.22, fontFace: PHONG, fontSize: 8, bold: true, color: 'A9D4CD', charSpacing: 1, margin: 0 });
    s.addText([
      { text: 'Đàm Đức Thịnh · 2300247', options: { breakLine: true } },
      { text: 'Lê Đại Dương · 2300042', options: { breakLine: true } },
      { text: 'Nguyễn Minh Triết · 2300451', options: { breakLine: true } },
      { text: 'Nguyễn Ngọc Anh · 2300614' },
    ], { x: 0.5, y: 4.0, w: 2.7, h: 1.0, fontFace: PHONG, fontSize: 10, color: 'FFFFFF', margin: 0, valign: 'top', paraSpaceAfter: 2 });
    s.addText([
      { text: 'LỚP', options: { bold: true, fontSize: 8, color: 'A9D4CD', charSpacing: 1, breakLine: true } },
      { text: 'K4758-CNTT1', options: { breakLine: true } },
      { text: ' ', options: { fontSize: 6, breakLine: true } },
      { text: 'GIẢNG VIÊN HƯỚNG DẪN', options: { bold: true, fontSize: 8, color: 'A9D4CD', charSpacing: 1, breakLine: true } },
      { text: 'Phạm Hồng Long' },
    ], { x: 3.3, y: 3.75, w: 2.4, h: 1.25, fontFace: PHONG, fontSize: 10, color: 'FFFFFF', margin: 0, valign: 'top' });
    // Hai ảnh giao diện xếp chồng
    s.addShape(pres.shapes.RECTANGLE, { x: 5.95, y: 0.75, w: 3.6, h: 2.03, fill: { color: 'FFFFFF' }, shadow: bong() });
    s.addImage({ path: ANH + 'n40-qt-trang-chu.jpg', x: 5.97, y: 0.77, w: 3.56, h: 2.0 });
    s.addShape(pres.shapes.RECTANGLE, { x: 5.55, y: 2.55, w: 3.6, h: 2.03, fill: { color: 'FFFFFF' }, shadow: bong() });
    s.addImage({ path: ANH + 'n23-bs-ke-don.jpg', x: 5.57, y: 2.57, w: 3.56, h: 2.0 });
    s.addText('Hà Nội, 2026', { x: 5.55, y: 4.85, w: 3.6, h: 0.25, fontFace: PHONG, fontSize: 9, color: 'A9D4CD', align: 'right', margin: 0 });
    s.addNotes('Kính chào thầy cô. Nhóm chúng em trình bày tiểu luận học phần Phân tích thiết kế hệ thống, Đề tài 4: Xây dựng hệ thống quản lý phòng khám NichegHopital. Bài trình bày đi theo bốn chương của báo cáo: mô tả hệ thống và BFD, DFD, ERD, thiết kế cơ sở dữ liệu và giao diện.');
  }

  // ---------- 2. Bài toán ----------
  {
    const s = slideNoiDung('Bài toán', 'Phòng khám nhỏ vẫn quản lý bằng sổ sách',
      'Khảo sát cho thấy phần lớn công việc ở phòng khám làm bằng sổ và bảng tính. Bốn vấn đề chính: hẹn lịch ghi tay nên có lúc trùng khung giờ; bác sĩ phải hỏi quầy mới biết ai đang chờ; kết quả khám, đơn thuốc trên giấy khó tra lại và dễ sai; cuối tháng đếm tay để báo cáo. Từ đó đặt ra mục tiêu ở khung bên phải.');
    const the = [
      ['trung', 'Dễ trùng lịch hẹn', 'Ghi tay vào sổ, có lúc hai người cùng hẹn một khung giờ của một bác sĩ.'],
      ['hoi', 'Bác sĩ phải hỏi quầy', 'Phải hỏi quầy tiếp đón hoặc xem sổ mới biết ai đang chờ mình.'],
      ['su', 'Khó tra lịch sử, đơn dễ sai', 'Bệnh án trên giấy khó tra khi tái khám; đơn viết tay dễ sai tên, trùng thuốc.'],
      ['dem', 'Báo cáo bằng tay', 'Cuối tháng đếm tay số lượt khám và lượng thuốc đã kê.'],
    ];
    the.forEach(([k, t, m], i) => {
      const x = 0.5 + (i % 2) * 2.95, y = 1.35 + Math.floor(i / 2) * 1.9;
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: 2.75, h: 1.7, fill: { color: 'FFFFFF' }, line: { color: VIEN, width: 0.75 } });
      s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.2, w: 0.46, h: 0.46, fill: { color: NHAT } });
      s.addImage({ data: ic[k], x: x + 0.31, y: y + 0.31, w: 0.24, h: 0.24 });
      s.addText(t, { x: x + 0.2, y: y + 0.76, w: 2.4, h: 0.3, fontFace: PHONG, fontSize: 12, bold: true, color: CHU, margin: 0 });
      s.addText(m, { x: x + 0.2, y: y + 1.06, w: 2.4, h: 0.55, fontFace: PHONG, fontSize: 9.5, color: MO, margin: 0, valign: 'top' });
    });
    s.addShape(pres.shapes.RECTANGLE, { x: 6.45, y: 1.35, w: 3.05, h: 3.6, fill: { color: XANH } });
    s.addText('MỤC TIÊU', { x: 6.7, y: 1.55, w: 2.6, h: 0.25, fontFace: PHONG, fontSize: 9, bold: true, color: VANG, charSpacing: 1.5, margin: 0 });
    s.addText([
      { text: 'Bệnh nhân tự đặt, đổi, hủy lịch trên web', options: { bullet: { indent: 11 }, breakLine: true } },
      { text: 'Nhân viên đặt lịch hộ, tiếp nhận bệnh nhân', options: { bullet: { indent: 11 }, breakLine: true } },
      { text: 'Bác sĩ xem hàng chờ, ghi bệnh án, kê đơn từ danh mục thuốc', options: { bullet: { indent: 11 }, breakLine: true } },
      { text: 'Không trùng khung giờ, lưu trọn lịch sử khám', options: { bullet: { indent: 11 }, breakLine: true } },
      { text: 'Quản trị xem báo cáo lượt khám, thuốc đã kê', options: { bullet: { indent: 11 } } },
    ], { x: 6.7, y: 1.9, w: 2.65, h: 2.9, fontFace: PHONG, fontSize: 10.5, color: 'FFFFFF', margin: 0, valign: 'top', paraSpaceAfter: 7 });
  }

  // ---------- 3. Khảo sát ----------
  {
    const s = slideNoiDung('Khảo sát', 'Khảo sát nghiệp vụ tại phòng khám',
      'NichegHopital là phòng khám đa khoa nhỏ: 5 bác sĩ thuộc 5 chuyên khoa, mỗi bác sĩ một phòng, làm theo ca sáng và ca chiều, Chủ nhật nghỉ. Nhóm khảo sát bằng phỏng vấn, quan sát và phiếu khảo sát bệnh nhân, kế hoạch và bộ câu hỏi ở Phụ lục A đến D. Quy trình nghiệp vụ gồm bốn bước như hàng dưới.');
    const soLieu = [['5', 'bác sĩ, mỗi người một phòng khám'], ['5', 'chuyên khoa: Nội, Nhi, Tai Mũi Họng, Da liễu, Răng Hàm Mặt'], ['30\'', 'mỗi khung khám, cắt từ ca sáng 07:30–11:30 và ca chiều 13:30–17:00']];
    soLieu.forEach(([n, m], i) => {
      const x = 0.5 + i * 1.9;
      s.addText(n, { x, y: 1.3, w: 1.7, h: 0.6, fontFace: PHONG, fontSize: 34, bold: true, color: XANH, margin: 0 });
      s.addText(m, { x, y: 1.9, w: 1.7, h: 0.6, fontFace: PHONG, fontSize: 9, color: MO, margin: 0, valign: 'top' });
    });
    s.addShape(pres.shapes.RECTANGLE, { x: 6.3, y: 1.3, w: 3.2, h: 1.3, fill: { color: 'FFFFFF' }, line: { color: VIEN, width: 0.75 } });
    s.addText('PHƯƠNG PHÁP KHẢO SÁT', { x: 6.45, y: 1.38, w: 2.9, h: 0.22, fontFace: PHONG, fontSize: 8, bold: true, color: XANH, charSpacing: 1, margin: 0 });
    [['pv', 'Phỏng vấn quản trị, nhân viên, bác sĩ'], ['qs', 'Quan sát tại quầy và phòng khám'], ['phieu', 'Phiếu khảo sát bệnh nhân']].forEach(([k, t], i) => {
      const y = 1.68 + i * 0.29;
      s.addImage({ data: ic[k], x: 6.47, y: y + 0.03, w: 0.17, h: 0.17 });
      s.addText(t, { x: 6.75, y, w: 2.7, h: 0.24, fontFace: PHONG, fontSize: 9.5, color: CHU, margin: 0, valign: 'middle' });
    });
    s.addText('QUY TRÌNH NGHIỆP VỤ', { x: 0.5, y: 2.85, w: 4, h: 0.22, fontFace: PHONG, fontSize: 8, bold: true, color: XANH, charSpacing: 1, margin: 0 });
    const buoc = [
      ['Đặt lịch', 'Bệnh nhân tự đặt trên web hoặc gọi điện, đến quầy để nhân viên đặt hộ: chọn bác sĩ, ngày trong 7 ngày tới, khung giờ trống.'],
      ['Tiếp nhận', 'Đến ngày hẹn, nhân viên tra lịch hẹn, bổ sung hồ sơ, lập phiếu tiếp nhận, đưa vào hàng chờ của bác sĩ.'],
      ['Khám, kê đơn', 'Bác sĩ gọi vào khám, xem các lần khám trước, ghi kết quả, chẩn đoán, kê đơn; in phiếu cho bệnh nhân.'],
      ['Quản trị, báo cáo', 'Quản trị cập nhật bác sĩ, lịch làm việc, thuốc, tài khoản; xem báo cáo lượt khám, thuốc đã kê.'],
    ];
    buoc.forEach(([t, m], i) => {
      const x = 0.5 + i * 2.3;
      s.addShape(pres.shapes.RECTANGLE, { x, y: 3.15, w: 2.1, h: 1.65, fill: { color: 'FFFFFF' }, line: { color: VIEN, width: 0.75 } });
      s.addShape(pres.shapes.RECTANGLE, { x, y: 3.15, w: 2.1, h: 0.06, fill: { color: XANH } });
      soTron(s, i + 1, x + 0.15, 3.35, 0.3);
      s.addText(t, { x: x + 0.55, y: 3.35, w: 1.5, h: 0.3, fontFace: PHONG, fontSize: 11, bold: true, color: CHU, margin: 0, valign: 'middle' });
      s.addText(m, { x: x + 0.15, y: 3.78, w: 1.82, h: 0.95, fontFace: PHONG, fontSize: 9.5, color: MO, margin: 0, valign: 'top' });
      if (i < 3) s.addText('›', { x: x + 2.1, y: 3.9, w: 0.2, h: 0.4, fontFace: PHONG, fontSize: 20, bold: true, color: XANH, align: 'center', margin: 0 });
    });
  }

  // ---------- 4. Bốn vai trò ----------
  {
    const s = slideNoiDung('Phạm vi', 'Bốn vai trò người dùng',
      'Hệ thống có bốn vai trò, mỗi người chỉ thấy chức năng của vai trò mình. Bệnh nhân tự đăng ký bằng số điện thoại; tài khoản nhân viên, bác sĩ, quản trị do quản trị cấp. Phòng khám không có quầy thuốc: bác sĩ kê đơn, bệnh nhân mua thuốc ở nhà thuốc bên ngoài, nên hệ thống không quản lý kho thuốc.');
    const vt = [
      ['bn', 'Bệnh nhân', ['Tự đăng ký bằng số điện thoại', 'Đặt, đổi, hủy lịch hẹn', 'Xem thông báo, lịch khám', 'Xem kết quả khám, đơn thuốc, tải PDF']],
      ['nv', 'Nhân viên', ['Đặt lịch hộ người gọi điện, đến quầy', 'Thêm hồ sơ bệnh nhân mới', 'Tiếp nhận bệnh nhân, kể cả không hẹn trước', 'Xem danh sách lịch hẹn, in phiếu']],
      ['bs', 'Bác sĩ', ['Xem hàng chờ khám của mình', 'Gọi bệnh nhân vào khám', 'Xem bệnh án các lần trước', 'Ghi kết quả, kê đơn từ danh mục']],
      ['qt', 'Quản trị', ['Quản lý bác sĩ, lịch làm việc', 'Quản lý danh mục thuốc', 'Tạo, sửa, khóa tài khoản', 'Theo dõi trong ngày, xem báo cáo']],
    ];
    vt.forEach(([k, t, ds], i) => {
      const x = 0.5 + i * 2.3;
      s.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 2.1, h: 2.95, fill: { color: 'FFFFFF' }, line: { color: VIEN, width: 0.75 } });
      s.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 2.1, h: 0.55, fill: { color: i === 3 ? XANH_DAM : XANH } });
      s.addImage({ data: ic[k], x: x + 0.17, y: 1.46, w: 0.24, h: 0.24 });
      s.addText(t, { x: x + 0.5, y: 1.3, w: 1.5, h: 0.55, fontFace: PHONG, fontSize: 12.5, bold: true, color: 'FFFFFF', margin: 0, valign: 'middle' });
      s.addText(ds.map((d, j) => ({ text: d, options: { bullet: { indent: 10 }, breakLine: j < ds.length - 1 } })),
        { x: x + 0.12, y: 2.0, w: 1.88, h: 2.15, fontFace: PHONG, fontSize: 11, color: CHU, margin: 0, valign: 'top', paraSpaceAfter: 9 });
    });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 4.45, w: 9.0, h: 0.6, fill: { color: NHAT } });
    s.addImage({ data: ic.thuoc, x: 0.65, y: 4.62, w: 0.24, h: 0.26 });
    s.addText([
      { text: 'Phòng khám không có quầy thuốc: ', options: { bold: true, color: XANH_DAM } },
      { text: 'bác sĩ kê đơn, bệnh nhân mua thuốc theo đơn ở nhà thuốc bên ngoài. 5 bác sĩ · 5 chuyên khoa · khung khám 30 phút.' },
    ], { x: 1.0, y: 4.45, w: 8.4, h: 0.6, fontFace: PHONG, fontSize: 10, color: CHU, margin: 0, valign: 'middle' });
  }

  // ---------- 5. Quy tắc nghiệp vụ ----------
  {
    const s = slideNoiDung('Quy tắc nghiệp vụ', 'Quy tắc đặt lịch, kê đơn và trạng thái lịch hẹn',
      'Các quy tắc chính: khung 30 phút, mỗi khung một bệnh nhân, đặt trong 7 ngày và không đặt giờ đã qua. Khung giờ đã có người giữ thì người khác không chọn được, khi xác nhận hệ thống kiểm tra lại; hủy lịch thì khung giờ được trả lại. Lịch hẹn đi qua bốn trạng thái: Chưa đến, Chờ khám, Đang khám, Đã khám; hoặc Đã hủy nếu hủy trước giờ khám.');
    s.addText(dong([
      ['Khung giờ khám', 'Khung 30 phút cắt từ ca làm việc, mỗi khung một bệnh nhân; đặt trong 7 ngày, không đặt giờ đã qua.'],
      ['Không đặt trùng', 'Khung đã có người giữ thì không chọn được; khi xác nhận kiểm tra lại; hủy lịch thì trả lại khung giờ.'],
      ['Đổi, hủy lịch', 'Chỉ với lịch chưa tiếp nhận và chưa tới giờ khám; khi hủy chọn lý do.'],
      ['Khám bệnh', 'Bác sĩ chỉ xem và khám bệnh nhân trong hàng chờ của mình.'],
      ['Kê đơn', 'Thuốc có trong danh mục, không trùng trong đơn, số lượng nguyên > 0; mỗi lần khám tối đa một đơn.'],
    ]), { x: 0.5, y: 1.3, w: 4.8, h: 3.8, fontFace: PHONG, fontSize: 11, margin: 0, valign: 'top' });
    // Sơ đồ trạng thái
    s.addShape(pres.shapes.RECTANGLE, { x: 5.6, y: 1.3, w: 3.9, h: 3.8, fill: { color: 'FFFFFF' }, line: { color: VIEN, width: 0.75 } });
    s.addText('TRẠNG THÁI LỊCH HẸN', { x: 5.8, y: 1.42, w: 3.5, h: 0.22, fontFace: PHONG, fontSize: 8, bold: true, color: XANH, charSpacing: 1, margin: 0 });
    const tt = [['Chưa đến', 'đặt lịch thành công'], ['Chờ khám', 'nhân viên tiếp nhận'], ['Đang khám', 'bác sĩ gọi vào khám'], ['Đã khám', 'bác sĩ lưu bệnh án']];
    tt.forEach(([t, m], i) => {
      const y = 1.8 + i * 0.8;
      s.addShape(pres.shapes.RECTANGLE, { x: 5.85, y, w: 1.55, h: 0.48, fill: { color: i === 3 ? XANH_DAM : XANH } });
      s.addText(t, { x: 5.85, y, w: 1.55, h: 0.48, fontFace: PHONG, fontSize: 10.5, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0 });
      if (i > 0) {
        s.addShape(pres.shapes.LINE, { x: 6.625, y: y - 0.32, w: 0, h: 0.3, line: { color: XANH, width: 1.25, endArrowType: 'triangle' } });
        s.addText(m, { x: 6.72, y: y - 0.33, w: 1.6, h: 0.3, fontFace: PHONG, fontSize: 8, italic: true, color: MO, margin: 0, valign: 'middle' });
      }
    });
    s.addText('đặt lịch thành công', { x: 5.85, y: 1.62, w: 1.55, h: 0.18, fontFace: PHONG, fontSize: 8, italic: true, color: MO, margin: 0, align: 'center' });
    s.addShape(pres.shapes.RECTANGLE, { x: 7.95, y: 1.8, w: 1.35, h: 0.48, fill: { color: 'FBEDEA' }, line: { color: 'D9796B', width: 0.75 } });
    s.addText('Đã hủy', { x: 7.95, y: 1.8, w: 1.35, h: 0.48, fontFace: PHONG, fontSize: 10.5, bold: true, color: 'B5483A', align: 'center', valign: 'middle', margin: 0 });
    s.addShape(pres.shapes.LINE, { x: 7.4, y: 2.04, w: 0.55, h: 0, line: { color: 'D9796B', width: 1.25, endArrowType: 'triangle' } });
    s.addText('Hủy trước giờ khám: khung giờ được trả lại cho người khác đặt.', { x: 7.75, y: 2.4, w: 1.65, h: 0.75, fontFace: PHONG, fontSize: 8.5, color: MO, margin: 0, valign: 'top' });
  }

  // ---------- 6. BFD ----------
  {
    const s = slideNoiDung('Chương 1 · BFD', 'Sơ đồ phân rã chức năng (BFD)',
      'BFD có nút gốc là hệ thống quản lý phòng khám, chia thành 5 chức năng chính: Quản trị hệ thống, Quản lý lịch hẹn, Quản lý hồ sơ bệnh án, Kê đơn thuốc, Báo cáo thống kê, với tổng cộng 16 chức năng con. Mỗi chức năng con gắn với một hoặc vài màn hình trong userflow.');
    anhVua(s, SO_DO + '01-BFD-so-do-phan-ra-chuc-nang.png', 2860, 1060, 0.5, 1.3, 9.0, 3.35);
    s.addText([
      { text: '5', options: { bold: true, color: XANH, fontSize: 14 } }, { text: ' chức năng chính   ·   ' },
      { text: '16', options: { bold: true, color: XANH, fontSize: 14 } }, { text: ' chức năng con   ·   đơn thuốc nằm trong kết quả khám, không có cấp phát, tồn kho' },
    ], { x: 0.5, y: 4.8, w: 9, h: 0.35, fontFace: PHONG, fontSize: 10, color: MO, align: 'center', margin: 0, valign: 'middle' });
  }

  // ---------- 7. DFD ngữ cảnh ----------
  {
    const s = slideNoiDung('Chương 2 · DFD', 'Sơ đồ luồng dữ liệu mức ngữ cảnh',
      'Ở mức ngữ cảnh, cả hệ thống là tiến trình 0, bốn tác nhân ở bốn góc. Bệnh nhân gửi yêu cầu đăng ký, đăng nhập, đăng ký khám và nhận lịch khám, kết quả khám. Nhân viên sắp xếp lịch, tiếp nhận. Bác sĩ tra cứu lịch khám và gửi kết quả khám. Quản trị cập nhật thông tin bác sĩ, lịch làm việc, thuốc, tài khoản và yêu cầu báo cáo.');
    anhVua(s, SO_DO + '02-DFD-muc-0-khung-canh.png', 2755, 1972, 0.5, 1.3, 5.4, 3.85);
    s.addText('4 TÁC NHÂN NGOÀI', { x: 6.3, y: 1.35, w: 3.2, h: 0.22, fontFace: PHONG, fontSize: 8, bold: true, color: XANH, charSpacing: 1, margin: 0 });
    s.addText(dong([
      ['Bệnh nhân', 'Đăng ký, đăng nhập, đăng ký khám; nhận lịch khám và kết quả khám (phiếu, đơn thuốc).'],
      ['Nhân viên', 'Sắp xếp lịch hộ, tiếp nhận bệnh nhân; nhận danh sách lịch hẹn.'],
      ['Bác sĩ', 'Tra cứu lịch khám, gửi kết quả khám chữa bệnh.'],
      ['Quản trị', 'Cập nhật bác sĩ, lịch làm việc, thuốc, tài khoản; yêu cầu và nhận báo cáo.'],
    ]), { x: 6.3, y: 1.65, w: 3.2, h: 3.45, fontFace: PHONG, fontSize: 11, margin: 0, valign: 'top' });
  }

  // ---------- 8. DFD mức 1 ----------
  {
    const s = slideNoiDung('Chương 2 · DFD', 'Sơ đồ luồng dữ liệu mức 1',
      'DFD mức 1 tách tiến trình 0 thành 5 tiến trình ứng với 5 chức năng chính của BFD, cùng bảy kho dữ liệu D1 đến D7. Luồng với tác nhân giữ đúng tên ở mức ngữ cảnh. Mức 1 không vẽ luồng thuốc ra ngoài vì phòng khám không bán thuốc.');
    anhVua(s, SO_DO + '03-DFD-muc-1-dinh.png', 4000, 2496, 0.5, 1.3, 6.3, 3.85);
    s.addText('7 KHO DỮ LIỆU', { x: 7.15, y: 1.35, w: 2.35, h: 0.22, fontFace: PHONG, fontSize: 8, bold: true, color: XANH, charSpacing: 1, margin: 0 });
    const kho = ['D1 Hồ sơ bác sĩ', 'D2 Hồ sơ bệnh nhân', 'D3 Danh mục thuốc', 'D4 Lịch hẹn', 'D5 Hồ sơ bệnh án', 'D6 Đơn thuốc', 'D7 Tài khoản người dùng'];
    kho.forEach((k, i) => {
      const y = 1.68 + i * 0.4;
      s.addShape(pres.shapes.RECTANGLE, { x: 7.15, y, w: 2.35, h: 0.32, fill: { color: 'FFFFFF' }, line: { color: VIEN, width: 0.75 } });
      s.addShape(pres.shapes.RECTANGLE, { x: 7.15, y, w: 0.05, h: 0.32, fill: { color: XANH } });
      s.addText(k, { x: 7.3, y, w: 2.15, h: 0.32, fontFace: PHONG, fontSize: 9.5, color: CHU, margin: 0, valign: 'middle' });
    });
    s.addText('5 tiến trình ứng với 5 chức năng của BFD', { x: 7.15, y: 4.55, w: 2.35, h: 0.5, fontFace: PHONG, fontSize: 9, italic: true, color: MO, margin: 0, valign: 'top' });
  }

  // ---------- 9. DFD mức 2 ----------
  {
    const s = slideNoiDung('Chương 2 · DFD', 'DFD mức 2: quản lý lịch hẹn và kê đơn thuốc',
      'Báo cáo vẽ DFD mức 2 cho cả 5 chức năng; ở đây trình bày hai chức năng tiêu biểu. Lịch hẹn: 2.1 tiếp nhận yêu cầu của bệnh nhân hoặc nhân viên đặt hộ, 2.2 kiểm tra lịch trống từ D1 và D4, 2.3 xác nhận và ghi D4, 2.4 đổi, hủy. Kê đơn: 4.1 lập đơn, 4.2 đối chiếu với danh mục thuốc D3, thuốc trùng hoặc số lượng sai quay lại 4.1, 4.3 lưu D6 và in đơn.');
    const hai = [
      ['05-DFD-muc-2-chuc-nang-2-quan-ly-lich-hen.png', 3200, 2176, 'Chức năng 2 – Quản lý lịch hẹn', '2.1 tiếp nhận yêu cầu (bệnh nhân hoặc nhân viên đặt hộ) → 2.2 kiểm tra lịch trống từ D1, D4 → 2.3 xác nhận, ghi D4; đổi, hủy ở 2.4'],
      ['07-DFD-muc-2-chuc-nang-4-ke-don-thuoc.png', 3440, 1840, 'Chức năng 4 – Kê đơn thuốc', '4.1 lập đơn → 4.2 đối chiếu với D3, thuốc trùng, số lượng sai quay lại 4.1 → 4.3 lưu D6, in đơn cho bệnh nhân'],
    ];
    hai.forEach(([f, w, h, t, m], i) => {
      const x = 0.5 + i * 4.6;
      s.addText(t, { x, y: 1.3, w: 4.4, h: 0.28, fontFace: PHONG, fontSize: 11.5, bold: true, color: XANH, margin: 0 });
      s.addText(m, { x, y: 1.6, w: 4.4, h: 0.55, fontFace: PHONG, fontSize: 9, color: MO, margin: 0, valign: 'top' });
      anhVua(s, SO_DO + f, w, h, x, 2.3, 4.4, 2.85, true, true);
    });
  }

  // ---------- 10. ERD ----------
  {
    const s = slideNoiDung('Chương 3 · ERD', 'Lược đồ thực thể kết hợp (ERD)',
      'Từ các kho dữ liệu và luồng dữ liệu, xác định được 9 thực thể và 9 mối quan hệ. Quan hệ Gồm giữa Đơn thuốc và Thuốc là nhiều – nhiều, mang hai thuộc tính Số lượng và Cách dùng. Thực thể Tài khoản dùng chung cho bốn vai trò, gắn với bệnh nhân hoặc bác sĩ. Báo cáo có thêm ma trận CRUD giữa chức năng và thực thể.');
    anhVua(s, SO_DO + '09-ERD-luoc-do-thuc-the-ket-hop.png', 3151, 2204, 0.5, 1.3, 5.6, 3.85);
    s.addText([
      { text: '9', options: { fontSize: 30, bold: true, color: XANH } }, { text: '  thực thể', options: { fontSize: 11, color: MO, breakLine: true } },
      { text: '9', options: { fontSize: 30, bold: true, color: XANH } }, { text: '  mối quan hệ', options: { fontSize: 11, color: MO } },
    ], { x: 6.5, y: 1.3, w: 3.0, h: 1.2, fontFace: PHONG, margin: 0, valign: 'top' });
    s.addText('Bác sĩ · Ca làm việc · Bệnh nhân · Tài khoản · Thuốc · Lịch hẹn · Bệnh án · Đơn thuốc · Thông báo', { x: 6.5, y: 2.55, w: 3.0, h: 0.75, fontFace: PHONG, fontSize: 9.5, color: CHU, margin: 0, valign: 'top' });
    s.addShape(pres.shapes.RECTANGLE, { x: 6.5, y: 3.45, w: 3.0, h: 1.3, fill: { color: NHAT } });
    s.addText([
      { text: 'Quan hệ nhiều – nhiều', options: { bold: true, color: XANH_DAM, breakLine: true } },
      { text: 'Đơn thuốc – Gồm – Thuốc, mang Số lượng và Cách dùng; thành bảng chi_tiet_don_thuoc, một thuốc không xuất hiện hai lần trong một đơn.' },
    ], { x: 6.65, y: 3.55, w: 2.75, h: 1.1, fontFace: PHONG, fontSize: 9.5, color: CHU, margin: 0, valign: 'top' });
  }

  // ---------- 11. CSDL ----------
  {
    const s = slideNoiDung('Chương 4 · Thiết kế CSDL', 'Lược đồ cơ sở dữ liệu quan hệ: 10 bảng',
      'ERD được chuyển thành 10 bảng MySQL: mỗi thực thể một bảng, quan hệ 1 – n đặt khóa ngoại ở phía n, quan hệ 1 – 0..1 đặt khóa ngoại có ràng buộc duy nhất, quan hệ n – n thành bảng chi_tiet_don_thuoc. Mỗi kho dữ liệu của DFD ứng với một hoặc hai bảng. Bảng lich_hen có ràng buộc duy nhất theo bác sĩ, ngày, giờ để không có hai lịch giữ cùng một khung giờ.');
    anhVua(s, SO_DO + '10-luoc-do-csdl-quan-he.png', 3351, 3250, 0.5, 1.3, 4.0, 3.85);
    const hang = [['D1 Hồ sơ bác sĩ', 'bac_si, ca_lam_viec'], ['D2 Hồ sơ bệnh nhân', 'benh_nhan'], ['D3 Danh mục thuốc', 'thuoc'], ['D4 Lịch hẹn', 'lich_hen'],
      ['D5 Hồ sơ bệnh án', 'benh_an'], ['D6 Đơn thuốc', 'don_thuoc, chi_tiet_don_thuoc'], ['D7 Tài khoản', 'tai_khoan'], ['(bổ sung)', 'thong_bao']];
    const bang = [[
      { text: 'Kho dữ liệu', options: { bold: true, color: 'FFFFFF', fill: { color: XANH } } },
      { text: 'Bảng', options: { bold: true, color: 'FFFFFF', fill: { color: XANH } } },
    ]].concat(hang.map(([a, b], i) => [
      { text: a, options: { fill: { color: i % 2 ? 'FFFFFF' : 'F0F6F5' } } },
      { text: b, options: { fontFace: 'Courier New', fill: { color: i % 2 ? 'FFFFFF' : 'F0F6F5' } } },
    ]));
    s.addTable(bang, { x: 4.85, y: 1.3, w: 4.65, colW: [1.85, 2.8], rowH: 0.3, fontFace: PHONG, fontSize: 9.5, color: CHU, border: { type: 'solid', pt: 0.5, color: VIEN }, valign: 'middle', margin: [0.03, 0.08, 0.03, 0.08] });
    s.addShape(pres.shapes.RECTANGLE, { x: 4.85, y: 4.35, w: 4.65, h: 0.75, fill: { color: NHAT } });
    s.addImage({ data: ic.khoa, x: 5.0, y: 4.52, w: 0.22, h: 0.22 });
    s.addText([
      { text: 'Chống đặt trùng ngay trong CSDL: ', options: { bold: true, color: XANH_DAM } },
      { text: 'lich_hen là duy nhất theo (bác sĩ, ngày, giờ); lịch đã hủy không giữ chỗ nên khung giờ được trả lại.' },
    ], { x: 5.35, y: 4.35, w: 4.05, h: 0.75, fontFace: PHONG, fontSize: 9.5, color: CHU, margin: 0, valign: 'top' });
  }

  // ---------- 12. Phân quyền ----------
  {
    const s = slideNoiDung('Chương 4 · Phân quyền', 'Phân quyền theo bốn vai trò',
      'Vai trò lưu trong bảng tài khoản: QT, NV, BS, BN. Người chưa đăng nhập chỉ được đăng ký và đăng nhập. Mỗi trang kiểm tra vai trò, sai vai trò thì chuyển về trang chủ của mình. Ngoài giới hạn theo chức năng còn giới hạn theo người: bệnh nhân chỉ thấy lịch và kết quả của mình, bác sĩ chỉ thấy bệnh nhân hẹn khám với mình.');
    const C = '✓', K = '';
    const rows = [
      ['Đặt, đổi, hủy lịch hẹn của mình', C, K, K, K],
      ['Xem thông báo, kết quả khám, đơn thuốc của mình', C, K, K, K],
      ['Đặt lịch hộ, thêm bệnh nhân mới', K, C, K, K],
      ['Tiếp nhận bệnh nhân, khám không hẹn trước', K, C, K, K],
      ['Xem danh sách lịch hẹn', K, C, K, K],
      ['Xem hàng chờ, gọi vào khám, xem bệnh án cũ', K, K, C, K],
      ['Ghi kết quả khám, kê đơn; xem lịch làm việc', K, K, C, K],
      ['In phiếu kết quả khám, đơn thuốc', C, C, C, C],
      ['Quản lý bác sĩ, lịch làm việc, thuốc, tài khoản', K, K, K, C],
      ['Xem tình hình trong ngày, báo cáo thống kê', K, K, K, C],
    ];
    const dau = ['Chức năng', 'Bệnh nhân', 'Nhân viên', 'Bác sĩ', 'Quản trị'].map((t, i) => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: XANH }, align: i ? 'center' : 'left' } }));
    const than = rows.map((r, i) => r.map((c, j) => ({ text: c, options: { align: j ? 'center' : 'left', bold: j > 0, color: j ? XANH : CHU, fontSize: j ? 12 : 9.5, fill: { color: i % 2 ? 'FFFFFF' : 'F0F6F5' } } })));
    s.addTable([dau].concat(than), { x: 0.5, y: 1.3, w: 6.6, colW: [3.2, 0.85, 0.85, 0.85, 0.85], rowH: 0.32, fontFace: PHONG, fontSize: 9.5, color: CHU, border: { type: 'solid', pt: 0.5, color: VIEN }, valign: 'middle', margin: [0.03, 0.08, 0.03, 0.08] });
    s.addShape(pres.shapes.RECTANGLE, { x: 7.4, y: 1.3, w: 2.1, h: 3.58, fill: { color: XANH } });
    s.addText([
      { text: 'Giới hạn theo người', options: { bold: true, color: VANG, breakLine: true } },
      { text: 'Bệnh nhân chỉ xem, đổi, hủy lịch và kết quả của chính mình.', options: { breakLine: true } },
      { text: ' ', options: { fontSize: 5, breakLine: true } },
      { text: 'Bác sĩ chỉ thấy hàng chờ và ghi bệnh án cho bệnh nhân hẹn với mình.', options: { breakLine: true } },
      { text: ' ', options: { fontSize: 5, breakLine: true } },
      { text: 'Chưa đăng nhập chỉ được đăng ký, đăng nhập; tài khoản bị khóa không đăng nhập được.' },
    ], { x: 7.55, y: 1.45, w: 1.85, h: 3.25, fontFace: PHONG, fontSize: 9.5, color: 'FFFFFF', margin: 0, valign: 'top' });
  }

  // ---------- 13. Userflow ----------
  {
    const s = slideNoiDung('Chương 4 · Thiết kế giao diện', 'Userflow: 4 luồng, 27 màn hình',
      'Mọi người dùng bắt đầu ở màn đăng nhập [1], hệ thống chuyển về trang chủ theo vai trò: bệnh nhân [3], nhân viên [4], bác sĩ vào thẳng hàng chờ khám [5], quản trị [6]. Từ đó đi vào bốn luồng. Các màn đặt lịch [15] đến [17] và hủy lịch [19] dùng chung cho bệnh nhân và nhân viên đặt hộ.');
    anhVua(s, SO_DO + '11-userflow-tong-quan.png', 3241, 2696, 0.5, 1.3, 4.6, 3.85);
    const luong = [
      ['Quản trị hệ thống', 'Màn [7]–[13] · Quản trị', 'Bác sĩ, lịch làm việc, thuốc, tài khoản'],
      ['Đặt, đổi, hủy lịch hẹn', 'Màn [14]–[19] · Bệnh nhân, Nhân viên', 'Nhân viên đặt hộ bắt đầu ở [14]'],
      ['Tiếp nhận, khám, kê đơn', 'Màn [21]–[24], [5] · Nhân viên, Bác sĩ', 'Tiếp nhận → hàng chờ → khám, kê đơn'],
      ['Báo cáo thống kê', 'Màn [26]–[27] · Quản trị', 'Lượt khám, thuốc đã kê'],
    ];
    luong.forEach(([t, m, g], i) => {
      const y = 1.35 + i * 0.95;
      soTron(s, i + 1, 5.5, y + 0.02, 0.36);
      s.addText(t, { x: 6.0, y, w: 3.5, h: 0.28, fontFace: PHONG, fontSize: 11.5, bold: true, color: CHU, margin: 0 });
      s.addText(m, { x: 6.0, y: y + 0.28, w: 3.5, h: 0.22, fontFace: PHONG, fontSize: 9, color: XANH, margin: 0 });
      s.addText(g, { x: 6.0, y: y + 0.5, w: 3.5, h: 0.22, fontFace: PHONG, fontSize: 9, color: MO, margin: 0 });
    });
  }

  // ---------- 14–17. Giao diện từng phân hệ ----------
  function giaoDien(nhan, tieuDe, anh, ghiChu) {
    const s = slideNoiDung(nhan, tieuDe, ghiChu);
    anh.forEach(([f, t, w, h], i) => {
      const cot = i % 2, hang = Math.floor(i / 2);
      const xNhan = 0.5 + cot * 4.6, xAnh = xNhan + 1.05, y = 1.3 + hang * 2.0;
      soTron(s, i + 1, xNhan, y, 0.32);
      s.addText(t, { x: xNhan, y: y + 0.4, w: 0.98, h: 1.2, fontFace: PHONG, fontSize: 9.5, bold: true, color: CHU, margin: 0, valign: 'top' });
      const W = 3.35, H = 1.86;
      s.addShape(pres.shapes.RECTANGLE, { x: xAnh - 0.04, y: y - 0.04, w: W + 0.08, h: H + 0.08, fill: { color: 'FFFFFF' }, line: { color: VIEN, width: 0.75 }, shadow: bong() });
      const op = { path: ANH + f, x: xAnh, y, w: W, h: H };
      if (w / h < 1.7) op.sizing = { type: 'cover', w: W, h: H }; // ảnh dọc: lấy phần trên
      s.addImage(op);
    });
  }
  giaoDien('Chương 4 · Giao diện', 'Phân hệ Bệnh nhân: đặt lịch và xem kết quả', [
    ['n04-bn-chon-bac-si.jpg', '[15] Chọn bác sĩ, ngày khám', 1920, 1080],
    ['n05-bn-chon-gio.jpg', '[16] Chọn khung giờ trống', 1920, 1080],
    ['n06-bn-xac-nhan.jpg', '[17] Xác nhận, nhập lý do khám', 1920, 1080],
    ['n50-bn-ket-qua.jpg', '[20] Kết quả khám, đơn thuốc', 1920, 1080],
  ], 'Bệnh nhân chọn bác sĩ và một ngày trong 7 ngày tới ở màn 15, mỗi ngày ghi số khung còn trống, ngày bác sĩ nghỉ bị làm mờ. Màn 16 chỉ hiện các khung còn chọn được. Màn 17 tóm tắt lịch hẹn và cho nhập lý do. Sau khi khám, bệnh nhân xem kết quả và đơn thuốc ở màn 20, kèm lời nhắc mua thuốc ở nhà thuốc.');
  giaoDien('Chương 4 · Giao diện', 'Phân hệ Nhân viên: đặt lịch hộ và tiếp nhận', [
    ['n10-nv-trang-chu.jpg', '[4] Trang chủ nhân viên', 1920, 1080],
    ['n11-nv-dat-lich.jpg', '[14] Đặt lịch hộ, chọn bệnh nhân', 1920, 1080],
    ['n16-nv-tiep-nhan.jpg', '[21] Tiếp nhận bệnh nhân', 1920, 1080],
    ['n17-nv-lich-hen.jpg', '[22] Danh sách lịch hẹn', 1920, 1080],
  ], 'Trang chủ nhân viên cho biết số lịch hẹn hôm nay theo trạng thái và người sắp đến giờ. Khi bệnh nhân gọi điện hoặc đến quầy, nhân viên tìm theo số điện thoại ở màn 14, chưa có hồ sơ thì thêm mới, rồi đi tiếp màn 15 đến 17 như bệnh nhân. Đến ngày hẹn, nhân viên tiếp nhận ở màn 21; danh sách lịch hẹn ở màn 22 lọc theo bác sĩ, nút thao tác đổi theo trạng thái.');
  giaoDien('Chương 4 · Giao diện', 'Phân hệ Bác sĩ: khám bệnh và kê đơn', [
    ['n20-bs-hang-cho.jpg', '[5] Hàng chờ khám của bác sĩ', 1920, 1080],
    ['n21-bs-lich-su.jpg', '[23] Bệnh án các lần trước', 1920, 1080],
    ['n23-bs-ke-don.jpg', '[24] Ghi kết quả, kê đơn', 1920, 1080],
    ['n25-bs-lich-lam-viec.jpg', '[25] Lịch làm việc của tôi', 1920, 1080],
  ], 'Bác sĩ đăng nhập vào thẳng hàng chờ khám của mình, bấm Gọi vào khám. Màn 23 cho xem các lần khám trước. Màn 24 gồm phần kết quả khám, chẩn đoán và phần kê đơn: thuốc chọn từ danh mục, thuốc trùng bị báo lỗi ngay; bệnh án và đơn thuốc lưu cùng lúc, phiếu in ra để bệnh nhân mang ra nhà thuốc. Màn 25 cho bác sĩ xem ca làm việc và lịch hẹn 7 ngày tới.');
  giaoDien('Chương 4 · Giao diện', 'Phân hệ Quản trị: danh mục, tài khoản, báo cáo', [
    ['n40-qt-trang-chu.jpg', '[6] Trang chủ quản trị', 1920, 1080],
    ['n46-qt-bac-si.jpg', '[7] Danh sách bác sĩ', 1920, 1080],
    ['n41-qt-tai-khoan.jpg', '[12] Tài khoản người dùng', 1920, 1080],
    ['n45-qt-bao-cao-luot-kham.jpg', '[27] Báo cáo lượt khám', 1920, 1080],
  ], 'Trang chủ quản trị cho biết tình hình trong ngày của cả phòng khám: số lịch hẹn, đã khám, đang chờ, đơn thuốc, thuốc kê nhiều nhất. Quản trị quản lý bác sĩ, lịch làm việc, danh mục thuốc; ở màn 12 xem tài khoản theo vai trò, khóa hoặc mở khóa. Màn 26 chọn loại báo cáo và khoảng thời gian, màn 27 hiện thống kê và in được.');

  // ---------- 18. Kết luận ----------
  {
    const s = slideNoiDung('Kết luận', 'Kết quả và hướng phát triển',
      'Nhóm đã hoàn thành khảo sát và phân tích thiết kế đủ bốn chương: BFD, DFD ba mức, ERD, thiết kế cơ sở dữ liệu, phân quyền và giao diện cho bốn vai trò. Hướng phát triển: nhắc lịch qua SMS, email; đặt lại mật khẩu bằng OTP; thu viện phí; đưa hệ thống lên hosting để đặt lịch qua mạng.');
    const cot = [
      ['Đã làm được', XANH, [
        'Khảo sát nghiệp vụ; BFD 5 chức năng, 16 chức năng con',
        'DFD mức ngữ cảnh, mức 1, mức 2 với 4 tác nhân, 7 kho dữ liệu',
        'ERD 9 thực thể; CSDL quan hệ 10 bảng, chống đặt trùng khung giờ',
        'Phân quyền 4 vai trò; userflow 4 luồng, 27 màn hình giao diện',
      ]],
      ['Hướng phát triển', XANH_DAM, [
        'Nhắc lịch khám qua SMS, email',
        'Đặt lại mật khẩu bằng mã OTP',
        'Thu viện phí, in hóa đơn',
        'Đưa lên hosting để đặt lịch qua mạng',
      ]],
    ];
    cot.forEach(([t, mau, ds], i) => {
      const x = 0.5 + i * 4.6;
      s.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 4.4, h: 3.8, fill: { color: 'FFFFFF' }, line: { color: VIEN, width: 0.75 } });
      s.addShape(pres.shapes.RECTANGLE, { x, y: 1.3, w: 0.07, h: 3.8, fill: { color: mau } });
      s.addText(t, { x: x + 0.3, y: 1.45, w: 3.9, h: 0.4, fontFace: PHONG, fontSize: 14, bold: true, color: mau, margin: 0, valign: 'middle' });
      s.addText(ds.map((d, j) => ({ text: d, options: { bullet: { indent: 12 }, breakLine: j < ds.length - 1 } })),
        { x: x + 0.3, y: 2.05, w: 3.9, h: 2.9, fontFace: PHONG, fontSize: 13, color: CHU, margin: 0, valign: 'top', paraSpaceAfter: 16 });
    });
  }

  // ---------- 19. Cảm ơn ----------
  {
    const s = pres.addSlide(); so++;
    s.background = { color: XANH_DAM };
    s.addShape(pres.shapes.OVAL, { x: 8.75, y: 0.6, w: 0.32, h: 0.32, fill: { color: VANG } });
    s.addText('Cảm ơn thầy cô đã lắng nghe', { x: 0.7, y: 1.6, w: 8, h: 0.7, fontFace: PHONG, fontSize: 30, bold: true, color: 'FFFFFF', margin: 0 });
    s.addText('Nhóm chúng em sẵn sàng trả lời câu hỏi và chạy thử phần mềm trực tiếp.', { x: 0.7, y: 2.35, w: 8, h: 0.4, fontFace: PHONG, fontSize: 13, color: 'D3E8E4', margin: 0 });
    s.addImage({ data: ic.git, x: 0.7, y: 3.35, w: 0.24, h: 0.24 });
    s.addText('github.com/DamDucThinh/quan-ly-phong-kham', { x: 1.05, y: 3.3, w: 7, h: 0.34, fontFace: PHONG, fontSize: 11, color: 'FFFFFF', margin: 0, valign: 'middle' });
    s.addImage({ data: ic.may, x: 0.7, y: 3.85, w: 0.24, h: 0.24 });
    s.addText('Chạy thử: http://localhost:8000 · quantri01, nhanvien01, bacsi01, 0905447812 · mật khẩu matkhau', { x: 1.05, y: 3.8, w: 8.2, h: 0.34, fontFace: PHONG, fontSize: 11, color: 'FFFFFF', margin: 0, valign: 'middle' });
    s.addText(CHAN, { x: 0.7, y: 5.3, w: 6, h: 0.2, fontFace: PHONG, fontSize: 7.5, color: 'A9D4CD', margin: 0 });
    s.addNotes('Kết thúc phần trình bày. Nếu thầy cô muốn xem trực tiếp, nhóm chạy phần mềm trên máy với bốn tài khoản mẫu: quản trị, nhân viên, bác sĩ và bệnh nhân.');
  }

  await pres.writeFile({ fileName: path.resolve(RA) });
  console.log('Đã ghi', path.resolve(RA), '·', so, 'slide');
})();
