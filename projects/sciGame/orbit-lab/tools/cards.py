"""Build the standalone cards and print sheet with Python 3 + reportlab 4.4.
Run `python3 orbit-lab/tools/cards.py` on macOS, or set ORBIT_FONT and
ORBIT_FONT_BOLD to paths of TrueType fonts covering Traditional Chinese.
All drawing dimensions use millimetres, measured from the top left.
"""
from math import cos, pi, sin
from os import environ
from pathlib import Path
from reportlab.graphics import renderPDF, renderSVG
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel
from reportlab.graphics.shapes import Circle, Drawing, Line, Path as ShapePath, Rect, String
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

OUT = Path(__file__).resolve().parents[1] / 'web' / 'cards'
INK, GRAY, RULE = '#152943', '#446079', '#C7D5DE'
AMBER, TEAL, SLATE, RED = '#F1A521', '#269D8A', '#7892AE', '#E94844'
BODY = environ.get('ORBIT_FONT', '/System/Library/Fonts/STHeiti Light.ttc')
BOLD = environ.get('ORBIT_FONT_BOLD', '/System/Library/Fonts/STHeiti Medium.ttc')
CARDS = [('SUN', '太陽', AMBER), ('EARTH', '地球', TEAL), ('MOON', '月球', SLATE)]
EDGE, PITCH = 90, 2.4


class Art(Drawing):
    def line(self, x, y, x2, y2, color=INK, width=.35):
        self.add(Line(x, self.height-y, x2, self.height-y2, strokeColor=HexColor(color),
                      strokeWidth=width, strokeLineCap=1))

    def circle(self, x, y, radius, color):
        self.add(Circle(x, self.height-y, radius, fillColor=HexColor(color), strokeColor=None))

    def text(self, x, y, value, size, color=INK, face='Traditional', anchor='start'):
        assert x + pdfmetrics.stringWidth(value, face, size) * {'start':1, 'middle':.5, 'end':0}[anchor] <= self.width
        self.add(String(x, self.height-y, value, fontName=face, fontSize=size, textAnchor=anchor,
                        fillColor=HexColor(color), strokeColor=None))

    def sun(self, x, y, r):
        self.circle(x, y, .70*r, AMBER)
        for i in range(12):
            a = i * pi / 6
            self.line(x+cos(a)*r*.94, y+sin(a)*r*.94, x+cos(a)*r*1.2, y+sin(a)*r*1.2, AMBER, .14*r)

    def moon(self, x, y, r):
        self.circle(x, y, r, SLATE)
        self.circle(x+.36*r, y-.22*r, r*.85, '#FFFFFF')


def qr(art, name):
    # Keep the code centred so rotation about the card centre leaves it still.
    symbol = QRCode(1, QRErrorCorrectLevel.H)
    symbol.addData(name)
    symbol.make()
    n = symbol.getModuleCount()
    edge = (EDGE - PITCH * n) / 2
    assert n == 21 and edge - 10 >= 4 * PITCH
    path = ShapePath(fillColor=HexColor('#000000'), strokeColor=None)
    for row in range(n):
        x0 = None
        for col in range(n+1):
            if col < n and symbol.isDark(row, col):
                if x0 is None:
                    x0 = edge + col * PITCH
            elif x0 is not None:
                x1 = edge + col * PITCH
                y = EDGE - edge - row * PITCH
                path.moveTo(x0, y)
                path.lineTo(x0, y - PITCH)
                path.lineTo(x1, y - PITCH)
                path.lineTo(x1, y)
                path.closePath()
                x0 = None
    art.add(path)


def card(index, key, label, color):
    art = Art(EDGE, EDGE)
    art.add(Rect(0, 0, EDGE, EDGE, strokeColor=None, fillColor=HexColor('#FFFFFF')))
    art.add(Rect(.15, .15, EDGE-.3, EDGE-.3, strokeColor=HexColor('#798C9D'), strokeWidth=.24,
                 strokeDashArray=[1.4, 1.1], fillColor=None))
    qr(art, key)
    # The 21 x 21 module code occupies 56% of the edge. The inner 70 mm
    # square stays free of all other ink, including the printed grip marks.
    for x in (4.7, 85.3):
        for dx in (-1.1, 0, 1.1):
            art.line(x+dx, 41, x+dx, 49, RULE, .44)
    for x, step in [(3, 1), (87, -1)]:
        art.line(x, 85, x+step*12, 85, color, .8)
    art.text(4, 6.7, f'0{index}', 3.2, GRAY, 'Helvetica-Bold')
    art.text(86, 6.7, key, 3.1, GRAY, 'Helvetica-Bold', 'end')
    art.text(45, 86.5, label, 5.6, INK, 'TraditionalBold', 'middle')
    if key == 'EARTH':
        art.line(45, 8.3, 45, 2.2, RED, 1.4)
        art.line(41.9, 5.3, 45, 2.2, RED, 1.4)
        art.line(48.1, 5.3, 45, 2.2, RED, 1.4)
    elif key == 'SUN':
        art.sun(45, 5.2, 2.7)
    else:
        art.moon(45, 5.3, 3.3)
    svg = renderSVG.drawToString(art)
    svg = svg[svg.index('<svg '):].replace('width="90" height="90"', 'width="90mm" height="90mm"', 1)
    svg = svg.replace('<title>...</title>', f'<title>{label}卡</title>').replace('<desc>...</desc>', '')
    svg = svg.replace('TraditionalBold;', 'PingFang TC, Microsoft JhengHei, sans-serif; font-weight: 600;')
    svg = svg.replace('Helvetica-Bold;', 'Helvetica, Arial, sans-serif; font-weight: 700;')
    svg = svg.replace('transform=""', 'shape-rendering="geometricPrecision"')
    svg = svg.replace('id="clip"', f'id="clip-{key}"').replace('url(#clip)', f'url(#clip-{key})')
    (OUT / (key.lower()+'.svg')).write_text(svg, encoding='utf-8')
    return art


def build():
    pdfmetrics.registerFont(TTFont('Traditional', BODY))
    pdfmetrics.registerFont(TTFont('TraditionalBold', BOLD))
    OUT.mkdir(parents=True, exist_ok=True)
    cards = [card(i, *data) for i, data in enumerate(CARDS, 1)]
    sheet = print_sheet()
    pdf = Canvas(str(OUT / 'orbit-cards.pdf'), pagesize=A4, invariant=1, pageCompression=1)
    pdf.setTitle('日地月實驗室｜桌上觀測卡')
    pdf.setAuthor('日地月實驗室')
    pdf.scale(mm, mm)
    renderPDF.draw(sheet, pdf, 0, 0)
    for art, (x, y) in zip(cards, [(11, 39), (109, 39), (11, 137)]):
        renderPDF.draw(art, pdf, x, 297 - y - EDGE)
    pdf.showPage()
    pdf.save()


def print_sheet():
    d = Art(210, 297)
    d.text(11, 20, '日地月實驗室', 8.7, INK, 'TraditionalBold')
    d.text(11, 29.2, '用 A4 紙以 100% 原尺寸列印，沿虛線剪下三張卡片。', 3.6, GRAY)
    d.text(199, 19, '列印後量一量，這條線長 5 公分。', 3.2, GRAY, anchor='end')
    d.line(149, 26, 199, 26, INK, .5)
    for i in range(11):
        d.line(149+i*5, 26, 149+i*5, 26-(1.4 if i % 2 else 2.5), INK, .38)
    d.line(109, 137, 199, 137, INK, .7)
    d.text(109, 148, '準備拍攝', 5.3, INK, 'TraditionalBold')
    steps = [
        ('固定鏡頭', '將手機或平板固定在桌面上方，', '開啟後鏡頭，讓三張卡同時入鏡。'),
        ('平移卡片', '按住兩側的灰色短線推動卡片，', '讓圖碼保持完整，避開反光與陰影。'),
        ('轉動地球', '讓地球卡原地旋轉，紅箭頭會帶動', '觀測點，讓你看到白天和黑夜。'),
    ]
    for i, (title, line1, line2) in enumerate(steps):
        y = 160 + i*24
        d.circle(113.1, y-1.7, 3.7, INK)
        d.text(113.1, y-.54, str(i+1), 3.3, '#FFFFFF', 'Helvetica-Bold', 'middle')
        d.text(121, y, title, 4.2, INK, 'TraditionalBold')
        d.text(121, y+6.6, line1, 3.6, GRAY)
        d.text(121, y+12.4, line2, 3.6, GRAY)
    d.line(11, 236, 199, 236, INK, .6)
    d.text(11, 246, '月相觀察', 5.1, INK, 'TraditionalBold')
    d.text(109, 246, '日月食實驗', 5.1, INK, 'TraditionalBold')
    d.text(11, 255, '固定太陽和地球，將月球卡繞地球卡移動。', 3.45, GRAY)
    d.text(11, 261, '比較小窗裡的天空和角落的月相圖示。', 3.45, GRAY)
    d.text(109, 255, '把三張卡排成一直線，觀察影子落在哪裡。', 3.45, GRAY)
    d.text(109, 261, '改變中間的卡片，就能比較日食和月食。', 3.45, GRAY)
    d.text(11, 273, '新月', 3.8, INK, 'TraditionalBold')
    d.text(11, 283, '滿月', 3.8, INK, 'TraditionalBold')
    d.text(109, 273, '日食', 3.8, INK, 'TraditionalBold')
    d.text(109, 283, '月食', 3.8, INK, 'TraditionalBold')
    for x in [27, 125]:
        for i, order in enumerate([(0, 2, 1), (0, 1, 2)]):
            y = 271.7 + i*10
            for j, index in enumerate(order):
                _, label, color = CARDS[index]
                cx = x + j*26
                d.circle(cx, y, [2.55, 2.1, 1.7][index], color)
                d.text(cx+4.5, y+1.3, label, 3.5, GRAY)
                if j < 2:
                    d.line(cx+14, y, cx+20, y, RULE, .45)
    return d


if __name__ == '__main__':
    build()
