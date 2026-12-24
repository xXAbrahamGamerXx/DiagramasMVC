/**
 * pdf-mini.js — Generador de PDF mínimo, sin internet ni librerías externas.
 *
 * Imita la parte de jsPDF que usa el editor:
 *   const pdf = new MiniPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' | [ancho, alto] });
 *   pdf.addImage(dataUrlJPEG, 'JPEG', x, y, ancho, alto);   // medidas en mm, origen arriba-izquierda
 *   pdf.save('nombre.pdf');                                  // descarga el archivo
 *
 * Solo acepta imágenes JPEG (se incrustan tal cual con el filtro DCTDecode).
 * Si alguna vez se agrega jsPDF al proyecto, el editor lo usará en su lugar.
 */
(function (global) {
    'use strict';

    const MM_A_PT = 72 / 25.4;
    const HOJAS = { a3: [297, 420], a4: [210, 297], a5: [148, 210], letter: [215.9, 279.4], legal: [215.9, 355.6] };

    function base64ABytes(b64) {
        const bin = atob(b64);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
    }

    /** Lee ancho y alto de un JPEG buscando su marcador SOF. */
    function medidasJPEG(bytes) {
        let i = 2;
        while (i < bytes.length) {
            if (bytes[i] !== 0xFF) { i++; continue; }
            const m = bytes[i + 1];
            const largo = (bytes[i + 2] << 8) | bytes[i + 3];
            if ((m >= 0xC0 && m <= 0xC3) || (m >= 0xC5 && m <= 0xC7) || (m >= 0xC9 && m <= 0xCB) || (m >= 0xCD && m <= 0xCF)) {
                return { alto: (bytes[i + 5] << 8) | bytes[i + 6], ancho: (bytes[i + 7] << 8) | bytes[i + 8], componentes: bytes[i + 9] };
            }
            i += 2 + largo;
        }
        throw new Error('JPEG no válido');
    }

    class MiniPDF {
        constructor(op = {}) {
            const unidad = op.unit || 'mm';
            if (unidad !== 'mm') throw new Error('MiniPDF solo maneja milímetros');
            let [w, h] = Array.isArray(op.format) ? op.format.slice(0, 2) : (HOJAS[String(op.format || 'a4').toLowerCase()] || HOJAS.a4);
            const horizontal = String(op.orientation || '').toLowerCase().startsWith('l');
            if (horizontal && w < h) [w, h] = [h, w];
            if (!horizontal && op.orientation && w > h) [w, h] = [h, w];
            this.anchoMm = w;
            this.altoMm = h;
            this.imagenes = [];
        }

        addImage(dataUrl, formato, x, y, w, h) {
            const fmt = String(formato || '').toUpperCase();
            const coma = String(dataUrl).indexOf(',');
            if ((fmt !== 'JPEG' && fmt !== 'JPG') || coma < 0) throw new Error('MiniPDF solo acepta JPEG en data URL');
            const bytes = base64ABytes(dataUrl.slice(coma + 1));
            this.imagenes.push({ bytes, medidas: medidasJPEG(bytes), x, y, w, h });
            return this;
        }

        output() {
            const enc = new TextEncoder();
            const partes = [];
            const posiciones = [];
            let largo = 0;
            const agregar = (p) => { const b = typeof p === 'string' ? enc.encode(p) : p; partes.push(b); largo += b.length; };
            const objeto = (n, cuerpo) => { posiciones[n] = largo; agregar(`${n} 0 obj\n`); cuerpo(); agregar('\nendobj\n'); };

            const pw = (this.anchoMm * MM_A_PT).toFixed(2);
            const ph = (this.altoMm * MM_A_PT).toFixed(2);
            const nImg = this.imagenes.length;
            // 1 Catálogo · 2 Páginas · 3 Página · 4 Contenido · 5.. Imágenes
            let contenido = '';
            const recursos = [];
            this.imagenes.forEach((im, k) => {
                const ancho = im.w * MM_A_PT, alto = im.h * MM_A_PT;
                const x = im.x * MM_A_PT, y = (this.altoMm - im.y - im.h) * MM_A_PT;
                contenido += `q ${ancho.toFixed(2)} 0 0 ${alto.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im${k} Do Q\n`;
                recursos.push(`/Im${k} ${5 + k} 0 R`);
            });

            agregar('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
            objeto(1, () => agregar('<< /Type /Catalog /Pages 2 0 R >>'));
            objeto(2, () => agregar('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
            objeto(3, () => agregar(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << ${recursos.join(' ')} >> >> /Contents 4 0 R >>`));
            const cont = enc.encode(contenido);
            objeto(4, () => { agregar(`<< /Length ${cont.length} >>\nstream\n`); agregar(cont); agregar('\nendstream'); });
            this.imagenes.forEach((im, k) => {
                const cs = im.medidas.componentes === 1 ? '/DeviceGray' : (im.medidas.componentes === 4 ? '/DeviceCMYK' : '/DeviceRGB');
                objeto(5 + k, () => {
                    agregar(`<< /Type /XObject /Subtype /Image /Width ${im.medidas.ancho} /Height ${im.medidas.alto} /ColorSpace ${cs} /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`);
                    agregar(im.bytes);
                    agregar('\nendstream');
                });
            });
            const total = 5 + nImg;
            const inicioXref = largo;
            let xref = `xref\n0 ${total}\n0000000000 65535 f \n`;
            for (let n = 1; n < total; n++) xref += String(posiciones[n]).padStart(10, '0') + ' 00000 n \n';
            agregar(xref);
            agregar(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`);
            return new Blob(partes, { type: 'application/pdf' });
        }

        save(nombre) {
            const url = URL.createObjectURL(this.output());
            const a = document.createElement('a');
            a.href = url;
            a.download = nombre || 'diagrama.pdf';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1500);
        }
    }

    global.MiniPDF = MiniPDF;
})(window);
