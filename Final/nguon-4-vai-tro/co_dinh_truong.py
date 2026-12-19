# Chuyển mọi trường Word trong phần thân tài liệu (mục lục TOC, PAGEREF, SEQ, STYLEREF...) thành chữ thường,
# giữ nguyên kết quả đang hiển thị, để Word không hỏi và không tự tính lại khi mở, in hoặc bấm F9.
# Số trang ở đầu trang (trường PAGE trong header/footer) vẫn giữ là trường.
#   python3 co_dinh_truong.py <file.docx> [...]
import sys

from docx import Document
from docx.oxml.ns import qn


def co_dinh(doc):
    body = doc.element.body
    # 1. Trường đơn giản: thay bằng các run bên trong
    so_don = 0
    for f in list(body.iter(qn('w:fldSimple'))):
        cha = f.getparent()
        i = cha.index(f)
        for con in list(f):
            cha.insert(i, con)
            i += 1
        cha.remove(f)
        so_don += 1
    # 2. Trường phức: bỏ run begin/instrText/separate/end, giữ run kết quả
    ngan = []  # trạng thái từng trường đang mở: 'lenh' hoặc 'ket_qua'
    xoa, so_phuc = [], 0
    for r in list(body.iter(qn('w:r'))):
        fc = r.find(qn('w:fldChar'))
        if fc is not None:
            loai = fc.get(qn('w:fldCharType'))
            if loai == 'begin':
                ngan.append('lenh')
                so_phuc += 1
            elif loai == 'separate' and ngan:
                ngan[-1] = 'ket_qua'
            elif loai == 'end' and ngan:
                ngan.pop()
            xoa.append(r)
        elif ngan and 'lenh' in ngan:
            xoa.append(r)
    for r in xoa:
        r.getparent().remove(r)
    # 3. Bỏ cờ cập nhật trường khi mở (nếu có)
    st = doc.settings.element
    for u in st.findall(qn('w:updateFields')):
        st.remove(u)
    return so_don, so_phuc


if __name__ == '__main__':
    for duong_dan in sys.argv[1:]:
        doc = Document(duong_dan)
        don, phuc = co_dinh(doc)
        doc.save(duong_dan)
        print(f'{duong_dan}: cố định {don} trường đơn, {phuc} trường phức')
