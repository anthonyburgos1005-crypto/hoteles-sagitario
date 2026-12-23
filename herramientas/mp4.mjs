// Arma un MP4 (H.264, sin cuadros B, velocidad constante) con los cuadros que entrega WebCodecs. Índice al inicio: empieza a verse antes.
const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; }, u32 = (...ns) => Buffer.concat(ns.map((n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; }));
const caja = (t, ...p) => { const d = Buffer.concat(p); return Buffer.concat([u32(d.length + 8), Buffer.from(t, 'latin1'), d]); };
const plena = (t, v, f, ...p) => caja(t, u32(((v << 24) | f) >>> 0), ...p);
const matriz = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
export function armarMp4({ avcC, cuadros, ancho, alto, fps }) {
  const n = cuadros.length, escala = fps * 512, dur = n * 512, durMs = Math.round(n * 1000 / fps), claves = cuadros.flatMap((c, i) => (c.clave ? [i + 1] : []));
  const ftyp = caja('ftyp', Buffer.from('isom'), u32(512), Buffer.from('isomiso2avc1mp41'));
  const moov = (pos) => caja('moov',
    plena('mvhd', 0, 0, u32(0, 0, 1000, durMs, 0x10000), u16(0x100), Buffer.alloc(10), matriz, Buffer.alloc(24), u32(2)),
    caja('trak', plena('tkhd', 0, 3, u32(0, 0, 1, 0, durMs, 0, 0), Buffer.alloc(8), matriz, u32(ancho * 65536, alto * 65536)),
      caja('mdia', plena('mdhd', 0, 0, u32(0, 0, escala, dur), u16(0x55c4), u16(0)), plena('hdlr', 0, 0, u32(0), Buffer.from('vide'), Buffer.alloc(12), Buffer.from('Video\0')),
        caja('minf', plena('vmhd', 0, 1, Buffer.alloc(8)), caja('dinf', plena('dref', 0, 0, u32(1), plena('url ', 0, 1))),
          caja('stbl',
            plena('stsd', 0, 0, u32(1), caja('avc1', Buffer.alloc(6), u16(1), Buffer.alloc(16), u16(ancho), u16(alto), u32(0x480000, 0x480000, 0), u16(1), Buffer.alloc(32), u16(24), u16(0xffff), caja('avcC', avcC))),
            plena('stts', 0, 0, u32(1, n, 512)), plena('stss', 0, 0, u32(claves.length, ...claves)), plena('stsc', 0, 0, u32(1, 1, n, 1)),
            plena('stsz', 0, 0, u32(0, n, ...cuadros.map((c) => c.datos.length))), plena('stco', 0, 0, u32(1, pos)))))));
  const cabeza = ftyp.length + moov(0).length + 8;
  return Buffer.concat([ftyp, moov(cabeza), caja('mdat', ...cuadros.map((c) => c.datos))]);
}
