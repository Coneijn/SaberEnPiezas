#!/usr/bin/env python3
"""Plantilla imprimible Somap del Cubo Soma (PDF real, 2 páginas A4).

5 registros en blanco; cada registro trae las tres cuadrículas Somap
vacías (inferior, media, superior), un campo para anotar el número de
solución en el catálogo una vez encontrada y una línea de notas.

Uso (desde la raíz del repo):

    pip install reportlab
    python3 scripts/generar-plantilla-somap.py

Genera public/materiales/cubo-soma/plantilla-somap.pdf, que es el
archivo que enlaza la página /materiales/cubo-soma. Este script es la
fuente de verdad de la plantilla: si la plantilla cambia, se edita
aquí y se regenera el PDF. El PDF generado se guarda en el repo para
que el despliegue no necesite ningún paso extra.
Dependencia: ReportLab (pip install reportlab).
"""
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "materiales" / "cubo-soma" / "plantilla-somap.pdf"

W, H = A4
MARGIN = 15 * mm
CONTENT_W = W - 2 * MARGIN

INDIGO = HexColor("#1E1B4B")
SALVIA = HexColor("#0D9488")
AMBAR = HexColor("#D97706")
CARBON = HexColor("#334155")
GREY = HexColor("#64748B")
LIGHT = HexColor("#F1F5F9")
GRID_LINE = HexColor("#94A3B8")

# Colores del producto físico: V roja, L naranja, T amarilla, Z verde, A azul, B morada, P rosa pastel.
PIECES = [
    ("V", HexColor("#DC2626"), HexColor("#FFFFFF"), "3 cubitos"),
    ("L", HexColor("#EA580C"), HexColor("#FFFFFF"), "4 cubitos"),
    ("T", HexColor("#EAB308"), HexColor("#334155"), "4 cubitos"),
    ("Z", HexColor("#16A34A"), HexColor("#FFFFFF"), "4 cubitos"),
    ("A", HexColor("#0284C7"), HexColor("#FFFFFF"), "4 cubitos"),
    ("B", HexColor("#7C3AED"), HexColor("#FFFFFF"), "4 cubitos"),
    ("P", HexColor("#F2A7BB"), HexColor("#334155"), "4 cubitos · rosa pastel"),
]

CELL = 11 * mm
GRID = CELL * 3
LAYER_NAMES = ["Capa inferior", "Capa media", "Capa superior"]


def header(c, page_no):
    c.setFillColor(INDIGO)
    c.setFont("Helvetica-Bold", 20)
    c.drawString(MARGIN, H - 22 * mm, "Cubo Soma · Mi registro Somap")
    c.setFillColor(SALVIA)
    c.setFont("Helvetica", 10)
    c.drawString(MARGIN, H - 28 * mm, "Saber En Piezas · Tarímbaro, Michoacán")
    c.setFillColor(GREY)
    c.setFont("Helvetica", 9)
    c.drawRightString(W - MARGIN, H - 22 * mm, f"Página {page_no} de 2")
    c.setStrokeColor(SALVIA)
    c.setLineWidth(1.2)
    c.line(MARGIN, H - 31 * mm, W - MARGIN, H - 31 * mm)


def field(c, x, y, label, width):
    c.setFillColor(GREY)
    c.setFont("Helvetica-Bold", 9)
    c.drawString(x, y, label)
    c.setStrokeColor(GRID_LINE)
    c.setLineWidth(0.6)
    c.line(x + c.stringWidth(label, "Helvetica-Bold", 9) + 3 * mm, y - 1 * mm,
           x + width, y - 1 * mm)


def draw_grid(c, x, y_top, label):
    """Cuadrícula 3x3 vacía; y_top es la parte superior."""
    c.setFillColor(CARBON)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(x, y_top + 2 * mm, label)
    c.setStrokeColor(GRID_LINE)
    c.setLineWidth(0.7)
    for i in range(4):
        c.line(x + i * CELL, y_top - GRID, x + i * CELL, y_top)
        c.line(x, y_top - i * CELL, x + GRID, y_top - i * CELL)


def record(c, y_top, n):
    """Un registro: título, 3 cuadrículas, número de catálogo y notas."""
    c.setFillColor(INDIGO)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(MARGIN, y_top, f"Solución {n}")
    c.setFillColor(GREY)
    c.setFont("Helvetica", 9)
    c.drawString(MARGIN + 30 * mm, y_top,
                 "Escribe en cada celda la letra de la pieza que la ocupa.")
    grid_top = y_top - 8 * mm
    gap = (CONTENT_W - 3 * GRID) / 2
    for i, name in enumerate(LAYER_NAMES):
        draw_grid(c, MARGIN + i * (GRID + gap), grid_top, name)
    y = grid_top - GRID - 7 * mm
    field(c, MARGIN, y, "Número en el catálogo:", 62 * mm)
    field(c, MARGIN + 78 * mm, y, "Fecha en que la encontré:", 92 * mm)
    y -= 8 * mm
    field(c, MARGIN, y, "Notas:", CONTENT_W)
    return y - 6 * mm


def legend(c, y_top):
    c.setFillColor(CARBON)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(MARGIN, y_top, "Las 7 piezas")
    # Las fichas miden 9 mm de alto y se dibujan hacia arriba desde y:
    # con y = y_top - 12 mm el borde superior queda 3 mm por debajo de la
    # línea base del encabezado, sin solaparlo (antes era y_top - 8 mm,
    # con lo que el borde superior quedaba 1 mm POR ENCIMA de la línea base).
    x = MARGIN
    y = y_top - 12 * mm
    for letter, color, text_color, note in PIECES:
        c.setFillColor(color)
        c.roundRect(x, y, 9 * mm, 9 * mm, 1.5 * mm, stroke=0, fill=1)
        c.setFillColor(text_color)
        c.setFont("Helvetica-Bold", 11)
        c.drawCentredString(x + 4.5 * mm, y + 3 * mm, letter)
        c.setFillColor(CARBON)
        c.setFont("Helvetica", 8.5)
        c.drawString(x + 11 * mm, y + 3 * mm, f"{letter} · {note}")
        x += 62 * mm
        if x > W - MARGIN - 55 * mm:
            x = MARGIN
            y -= 11 * mm
    return y - 4 * mm


def instructions(c, y_top):
    c.setFillColor(CARBON)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(MARGIN, y_top, "Cómo usar esta plantilla")
    c.setFont("Helvetica", 9.5)
    steps = [
        "1. Arma el cubo con las piezas en la mano, sin mirar el catálogo.",
        "2. Escribe tu solución en las cuadrículas: una letra por celda (V, L, T, Z, A, B, P),",
        "    capa inferior, media y superior, de izquierda a derecha y de atrás hacia adelante.",
        "3. Busca tu solución en la página del Cubo Soma y anota su número en el catálogo.",
    ]
    y = y_top - 6 * mm
    for s in steps:
        c.drawString(MARGIN, y, s)
        y -= 5 * mm
    return y - 3 * mm


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    out = str(OUT)
    c = canvas.Canvas(out, pagesize=A4)
    c.setTitle("Cubo Soma · Mi registro Somap — Saber En Piezas")

    # ---------- Página 1 ----------
    header(c, 1)
    y = H - 40 * mm
    field(c, MARGIN, y, "Nombre:", 62 * mm)
    field(c, MARGIN + 78 * mm, y, "Fecha:", 42 * mm)
    field(c, MARGIN + 128 * mm, y, "Grupo:", 42 * mm)
    y -= 10 * mm
    y = instructions(c, y)
    y = legend(c, y)
    y = record(c, y, 1)
    y = record(c, y, 2)
    c.setFillColor(GREY)
    c.setFont("Helvetica", 8.5)
    c.drawCentredString(W / 2, 12 * mm,
                        "saberenpiezas.com/materiales/cubo-soma")
    c.showPage()

    # ---------- Página 2 ----------
    header(c, 2)
    y = H - 40 * mm
    y = record(c, y, 3)
    y = record(c, y, 4)
    y = record(c, y, 5)
    c.setFillColor(INDIGO)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(MARGIN, y, "Mis soluciones encontradas")
    y -= 8 * mm
    c.setStrokeColor(GRID_LINE)
    c.setLineWidth(0.6)
    for i in range(5):
        c.line(MARGIN, y, W - MARGIN, y)
        c.setFillColor(GREY)
        c.setFont("Helvetica", 9)
        c.drawString(MARGIN + 2 * mm, y + 2 * mm, f"{i + 1}.  Número en el catálogo:")
        y -= 8 * mm
    c.setFillColor(GREY)
    c.setFont("Helvetica", 8.5)
    c.drawCentredString(W / 2, 12 * mm,
                        "saberenpiezas.com/materiales/cubo-soma")
    c.showPage()
    c.save()
    print(f"OK: {out} (2 páginas A4, 5 registros)")


if __name__ == "__main__":
    main()
