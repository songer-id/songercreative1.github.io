const https = require('https');
https.get('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const biClassRegex = /\.bi-([a-z0-9-]+)::before/g;
    const icons = new Set();
    let match;
    while ((match = biClassRegex.exec(data)) !== null) {
      icons.add(match[1]);
    }
    
    const candidates = [
      { idOutline: 'star', biOutline: 'star', idSolid: 'star-fill', biSolid: 'star-fill', label: 'Bintang / Unggulan' },
      { idOutline: 'shield-check', biOutline: 'shield-check', idSolid: 'shield-fill-check', biSolid: 'shield-fill-check', label: 'Garansi / Keamanan' },
      { idOutline: 'shield', biOutline: 'shield', idSolid: 'shield-fill', biSolid: 'shield-fill', label: 'Perisai Perlindungan' },
      { idOutline: 'heart', biOutline: 'heart', idSolid: 'heart-fill', biSolid: 'heart-fill', label: 'Favorit / Disukai' },
      { idOutline: 'truck', biOutline: 'truck', idSolid: 'truck-front-fill', biSolid: 'truck-front-fill', label: 'Pengiriman Cepat' },
      { idOutline: 'clock', biOutline: 'clock', idSolid: 'clock-fill', biSolid: 'clock-fill', label: 'Jam / Waktu' },
      { idOutline: 'lightning-charge', biOutline: 'lightning-charge', idSolid: 'lightning-charge-fill', biSolid: 'lightning-charge-fill', label: 'Kilat / Express' },
      { idOutline: 'check-circle', biOutline: 'check-circle', idSolid: 'check-circle-fill', biSolid: 'check-circle-fill', label: 'Centang / Terverifikasi' },
      { idOutline: 'box-seam', biOutline: 'box-seam', idSolid: 'box-seam-fill', biSolid: 'box-seam-fill', label: 'Paket / Kemasan' },
      { idOutline: 'calendar', biOutline: 'calendar', idSolid: 'calendar-fill', biSolid: 'calendar-fill', label: 'Kalender / Jadwal' },
      { idOutline: 'gift', biOutline: 'gift', idSolid: 'gift-fill', biSolid: 'gift-fill', label: 'Hadiah / Bonus' },
      { idOutline: 'tag', biOutline: 'tag', idSolid: 'tag-fill', biSolid: 'tag-fill', label: 'Label / Promo' },
      { idOutline: 'geo-alt', biOutline: 'geo-alt', idSolid: 'geo-alt-fill', biSolid: 'geo-alt-fill', label: 'Lokasi / Toko' },
      { idOutline: 'award', biOutline: 'award', idSolid: 'award-fill', biSolid: 'award-fill', label: 'Penghargaan / Terbaik' },
      { idOutline: 'patch-check', biOutline: 'patch-check', idSolid: 'patch-check-fill', biSolid: 'patch-check-fill', label: 'Sertifikasi / Resmi' },
      { idOutline: 'chat-dots', biOutline: 'chat-dots', idSolid: 'chat-dots-fill', biSolid: 'chat-dots-fill', label: 'Chat / Konsultasi' },
      { idOutline: 'bag-check', biOutline: 'bag-check', idSolid: 'bag-check-fill', biSolid: 'bag-check-fill', label: 'Belanja Praktis' },
      { idOutline: 'gear', biOutline: 'gear', idSolid: 'gear-fill', biSolid: 'gear-fill', label: 'Kustom / Pengaturan' }
    ];
    
    console.log('--- VERIFYING PAIRS IN BOOTSTRAP ICONS ---');
    candidates.forEach(c => {
      const outOk = icons.has(c.biOutline);
      const solOk = icons.has(c.biSolid);
      console.log(`${c.label} -> Outline [${c.biOutline}]: ${outOk ? 'OK' : 'MISSING'} | Solid [${c.biSolid}]: ${solOk ? 'OK' : 'MISSING'}`);
    });
  });
});
