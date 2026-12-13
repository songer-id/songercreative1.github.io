/**
 * ==============================================================================
 * POS BY SONGER CREATIVE - CENTRAL UTILITY SUITE (UTILS.JS)
 * Centralized Helpers: formatIDR, escapeHtml, hexToRgba, generateSlug, formatDateID
 * Location: D:\pos-songer-creative\js\utils.js
 * ==============================================================================
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    // Node.js CommonJS
    module.exports = factory();
  } else if (typeof define === 'function' && define.amd) {
    // AMD
    define([], factory);
  } else {
    // Browser Global
    const utils = factory();
    root.Utils = utils;

    // Global Safe Fallbacks: Hanya ekspos jika belum terdefinisi secara global
    if (typeof root.formatIDR === 'undefined') {
      root.formatIDR = utils.formatIDR;
    }
    if (typeof root.formatCurrency === 'undefined') {
      root.formatCurrency = utils.formatCurrency;
    }
    if (typeof root.escapeHtml === 'undefined') {
      root.escapeHtml = utils.escapeHtml;
    }
    if (typeof root.hexToRgba === 'undefined') {
      root.hexToRgba = utils.hexToRgba;
    }
    if (typeof root.generateSlug === 'undefined') {
      root.generateSlug = utils.generateSlug;
    }
    if (typeof root.formatDateID === 'undefined') {
      root.formatDateID = utils.formatDateID;
    }
    if (typeof root.adjustColorBrightness === 'undefined') {
      root.adjustColorBrightness = utils.adjustColorBrightness;
    }
    if (typeof root.formatPriceHtmlWithSmallRp === 'undefined') {
      root.formatPriceHtmlWithSmallRp = utils.formatPriceHtmlWithSmallRp;
    }
    if (typeof root.formatPriceRangeHtmlWithSmallRp === 'undefined') {
      root.formatPriceRangeHtmlWithSmallRp = utils.formatPriceRangeHtmlWithSmallRp;
    }
    if (typeof root.sanitizeProductDescriptionHtml === 'undefined') {
      root.sanitizeProductDescriptionHtml = utils.sanitizeProductDescriptionHtml;
    }
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /**
   * Format angka ke format Rupiah standar Indonesia
   * Tahan terhadap null, undefined, string non-numerik, NaN, dan angka negatif.
   * 
   * @param {number|string} number - Nilai angka atau string numerik
   * @returns {string} Contoh: "Rp25.000" atau "Rp0"
   */
  function formatIDR(number) {
    if (number === null || number === undefined || number === '') return 'Rp0';
    const num = Number(number);
    if (isNaN(num)) return 'Rp0';
    return 'Rp' + Math.round(num).toLocaleString('id-ID');
  }

  const formatCurrency = formatIDR;

  /**
   * Format nominal harga dengan teks "Rp" berukuran lebih kecil dari angka nominalnya
   * Menggunakan ketebalan font-semibold untuk angka nominal dan font-medium untuk teks "Rp".
   * 
   * @param {number|string} number - Nilai angka harga
   * @returns {string} Contoh: '<span class="text-[0.72em] font-medium mr-[1px]">Rp</span><span class="font-semibold">25.000</span>'
   */
  function formatPriceHtmlWithSmallRp(number) {
    if (number === null || number === undefined || number === '') {
      return '<span class="text-[0.72em] font-medium mr-[1px]">Rp</span><span class="font-semibold">0</span>';
    }
    const num = Number(number);
    const val = isNaN(num) ? 0 : Math.round(num);
    return `<span class="text-[0.72em] font-medium mr-[1px]">Rp</span><span class="font-semibold">${val.toLocaleString('id-ID')}</span>`;
  }

  /**
   * Format rentang harga dengan teks "Rp" berukuran lebih kecil pada kedua sisi
   * 
   * @param {number|string} minNum - Nilai harga minimum
   * @param {number|string} maxNum - Nilai harga maksimum
   * @returns {string} Contoh: '<span class="text-[0.72em] font-medium mr-[1px]">Rp</span><span class="font-semibold">10.000</span><span class="font-normal mx-1">-</span><span class="text-[0.72em] font-medium mr-[1px]">Rp</span><span class="font-semibold">25.000</span>'
   */
  function formatPriceRangeHtmlWithSmallRp(minNum, maxNum) {
    const minN = Number(minNum || 0);
    const maxN = Number(maxNum || 0);
    const minVal = isNaN(minN) ? 0 : Math.round(minN);
    const maxVal = isNaN(maxN) ? 0 : Math.round(maxN);
    if (minVal === maxVal) {
      return formatPriceHtmlWithSmallRp(minVal);
    }
    return `<span class="text-[0.72em] font-medium mr-[1px]">Rp</span><span class="font-semibold">${minVal.toLocaleString('id-ID')}</span><span class="font-normal mx-1">-</span><span class="text-[0.72em] font-medium mr-[1px]">Rp</span><span class="font-semibold">${maxVal.toLocaleString('id-ID')}</span>`;
  }

  /**
   * Sanitasi string HTML untuk mencegah serangan Cross-Site Scripting (XSS)
   * 
   * @param {string} str - String mentah dari input pengguna / database
   * @returns {string} String yang aman di-render ke innerHTML
   */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    const text = String(str);
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  /**
   * Konversi kode warna HEX (#RRGGBB atau #RGB) ke format CSS rgba(r, g, b, alpha)
   * 
   * @param {string} hex - Kode warna hex (misal: "#33b589" atau "33b589")
   * @param {number} [alpha=1] - Derajat transparansi antara 0 dan 1
   * @returns {string} Contoh: "rgba(51, 181, 137, 0.12)"
   */
  function hexToRgba(hex, alpha = 1) {
    if (!hex || typeof hex !== 'string') return `rgba(0, 0, 0, ${alpha})`;
    let cleanHex = hex.replace('#', '').trim();
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map(c => c + c).join('');
    }
    if (cleanHex.length !== 6) {
      return `rgba(0, 0, 0, ${alpha})`;
    }
    const num = parseInt(cleanHex, 16);
    if (isNaN(num)) return `rgba(0, 0, 0, ${alpha})`;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    const a = Math.max(0, Math.min(1, parseFloat(alpha) || 0));
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  /**
   * Pembuat URL slug bersih dari teks judul atau nama produk/kategori
   * Menghapus karakter spesial dan mengganti spasi berlebih dengan tanda hubung tunggal.
   * 
   * @param {string} text - Teks judul (misal: "Spanduk & Banner Outdoor 280gsm")
   * @returns {string} Contoh: "spanduk-banner-outdoor-280gsm"
   */
  function generateSlug(text) {
    if (!text || typeof text !== 'string') return '';
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')     // Hapus karakter non-alfanumerik
      .replace(/[\s_-]+/g, '-')     // Ganti spasi/underscore dengan strip
      .replace(/^-+|-+$/g, '');     // Bersihkan strip di awal dan akhir
  }

  /**
   * Format tanggal ke Bahasa Indonesia baku yang ramah pengguna awam
   * 
   * @param {string|number|Date} dateInput - Input tanggal
   * @param {boolean} [includeTime=false] - Sertakan jam dan menit WIB
   * @returns {string} Contoh: "25 Oktober 2026" atau "25 Oktober 2026, 14:30 WIB"
   */
  function formatDateID(dateInput, includeTime = false) {
    if (!dateInput) return '-';
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);

    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    const day = String(d.getDate()).padStart(2, '0');
    const month = months[d.getMonth()];
    const year = d.getFullYear();

    if (!includeTime) {
      return `${day} ${month} ${year}`;
    }

    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes} WIB`;
  }

  /**
   * Mengatur kecerahan warna HEX (menghasilkan warna lebih gelap untuk hover atau lebih terang)
   * 
   * @param {string} hex - Kode warna hex (misal: "#33b589" atau "33b589")
   * @param {number} percent - Persentase penyesuaian (misal: -15 untuk 15% lebih gelap)
   * @returns {string} Contoh: "#28916d"
   */
  function adjustColorBrightness(hex, percent = -15) {
    if (!hex || typeof hex !== 'string') return '#28916d';
    let cleanHex = hex.replace('#', '').trim();
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map(c => c + c).join('');
    }
    if (cleanHex.length !== 6) {
      return '#28916d';
    }
    const num = parseInt(cleanHex, 16);
    if (isNaN(num)) return '#28916d';
    const factor = Number(percent) || -15;
    let r = (num >> 16) + Math.round(255 * (factor / 100));
    let g = ((num >> 8) & 255) + Math.round(255 * (factor / 100));
    let b = (num & 255) + Math.round(255 * (factor / 100));
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  function cleanVillagePrefix(val) {
    return String(val || '').trim().replace(/^(desa|kelurahan|kel\.?)\s+/i, '').trim();
  }

  function cleanDistrictPrefix(val) {
    return String(val || '').trim().replace(/^(kecamatan|kec\.?)\s+/i, '').trim();
  }

  function normLocationToken(val) {
    return String(val || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function isSameCityName(cityA, cityB) {
    const aRaw = normLocationToken(cityA).replace(/^kabupaten\s+/i, 'kab. ').replace(/^kab\s+/i, 'kab. ');
    const bRaw = normLocationToken(cityB).replace(/^kabupaten\s+/i, 'kab. ').replace(/^kab\s+/i, 'kab. ');
    if (!aRaw || !bRaw) return false;
    if (aRaw === bRaw) return true;
    const prefixRe = /^(kab\.|kota)\s+/i;
    const aHasPrefix = prefixRe.test(aRaw);
    const bHasPrefix = prefixRe.test(bRaw);
    if (aHasPrefix && bHasPrefix) return false;
    return aRaw.replace(prefixRe, '').trim() === bRaw.replace(prefixRe, '').trim();
  }

  /**
   * Menentukan label ("Dikirim Dari" / "Dikirim Ke") dan nilai wilayah pengiriman
   * berdasarkan lokasi toko dan status login/lokasi pembeli (6 kondisi hierarki).
   * @param {Object} sellerLocation - Data lokasi toko seller
   * @param {Object|null} buyerLocation - Data lokasi pembeli (null jika belum login / kosong)
   * @returns {{ label: string, value: string, condition: string }}
   */
  function getShippingLocationRow(sellerLocation, buyerLocation) {
    const getVal = (obj, ...keys) => {
      if (!obj || typeof obj !== 'object') return '';
      for (const k of keys) {
        if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
          return String(obj[k]).trim();
        }
      }
      return '';
    };

    const sCountry = getVal(sellerLocation, 'store_country', 'country') || 'Indonesia';
    const sProvince = getVal(sellerLocation, 'store_province', 'province');
    const sCity = getVal(sellerLocation, 'store_city', 'city', 'address_city');
    const sDistrict = getVal(sellerLocation, 'store_district', 'district', 'subdistrict');
    const sVillage = getVal(sellerLocation, 'store_village', 'village', 'kelurahan', 'desa');

    const bCountryRaw = getVal(buyerLocation, 'country', 'buyer_country', 'negara');
    const bProvince = getVal(buyerLocation, 'province', 'provinsi', 'state');
    const bCity = getVal(buyerLocation, 'city', 'regency', 'kota', 'kabupaten', 'region', 'territory');
    const bDistrict = getVal(buyerLocation, 'district', 'subdistrict', 'kecamatan');
    const bVillage = getVal(buyerLocation, 'village', 'kelurahan', 'desa');

    const hasBuyerLocation = Boolean(
      buyerLocation &&
      typeof buyerLocation === 'object' &&
      (bVillage || bDistrict || bCity || bProvince || bCountryRaw)
    );

    if (!hasBuyerLocation) {
      return {
        label: 'Dikirim Dari',
        value: sCity || 'Lokasi Belum Diatur',
        condition: 'not_logged_in'
      };
    }

    const bCountry = bCountryRaw || 'Indonesia';
    const bVillageClean = cleanVillagePrefix(bVillage);
    const sVillageClean = cleanVillagePrefix(sVillage);
    const bDistrictClean = cleanDistrictPrefix(bDistrict);
    const sDistrictClean = cleanDistrictPrefix(sDistrict);

    // 6. Beda Negara
    if (bCountry && sCountry && normLocationToken(bCountry) !== normLocationToken(sCountry)) {
      return {
        label: 'Dikirim Ke',
        value: bCity || bProvince || bCountry,
        condition: 'different_country'
      };
    }

    // 5. Beda Provinsi (Negara sama)
    if (bProvince && (!sProvince || normLocationToken(bProvince) !== normLocationToken(sProvince))) {
      return {
        label: 'Dikirim Ke',
        value: bCity || bProvince,
        condition: 'different_province'
      };
    }

    // 4. Beda Kabupaten / Kota (Provinsi & Negara sama)
    if (bCity && (!sCity || !isSameCityName(sCity, bCity))) {
      return {
        label: 'Dikirim Ke',
        value: bCity,
        condition: 'different_city'
      };
    }

    // 3. Beda Kecamatan (Kab/Kota, Provinsi, Negara sama)
    if (bDistrictClean && (!sDistrictClean || normLocationToken(sDistrictClean) !== normLocationToken(bDistrictClean))) {
      return {
        label: 'Dikirim Ke',
        value: bDistrictClean,
        condition: 'different_district'
      };
    }

    // 2. Beda Desa / Kelurahan (Kecamatan, Kab/Kota, Provinsi, Negara sama)
    if (bVillageClean && normLocationToken(sVillageClean) !== normLocationToken(bVillageClean)) {
      return {
        label: 'Dikirim Ke',
        value: bVillageClean,
        condition: 'different_village'
      };
    }

    // 1. Sama persis hingga Desa / Kelurahan (atau fallback kecamatan/kota pembeli bila desa kosong)
    return {
      label: 'Dikirim Ke',
      value: bVillageClean || bDistrictClean || bCity || bProvince || bCountry,
      condition: 'same_village'
    };
  }

  /**
   * Format hirarki lokasi otomatis Seller vs Buyer untuk spesifikasi produk & pratinjau PDP
   * @param {Object} sellerLocation - Data lokasi toko seller
   * @param {Object|null} buyerLocation - Data lokasi pembeli (jika tersedia / terdeteksi)
   * @returns {string} String representasi lokasi terformat
   */
  function formatDynamicSellerLocation(sellerLocation, buyerLocation) {
    return getShippingLocationRow(sellerLocation, buyerLocation).value;
  }

  /**
   * Sanitasi HTML deskripsi produk untuk Rich Text Editor dan tampilan PDP / Pratinjau.
   * Hanya mengizinkan tag pemformatan teks yang aman, menyaring atribut berbahaya,
   * memblokir script, iframe, on* event handlers, dan URL berbahaya (javascript:).
   *
   * @param {string} raw - Konten mentah HTML atau plain text
   * @returns {string} Konten HTML yang aman (XSS safe)
   */
  function sanitizeProductDescriptionHtml(raw) {
    if (raw === null || raw === undefined) return '';
    const str = String(raw).trim();
    if (!str) return '';

    // Jika berupa teks murni tanpa tag HTML, konversi baris baru menjadi format paragraf & break
    const hasTags = /<[a-z][\s\S]*>/i.test(str);
    if (!hasTags) {
      const escaped = escapeHtml(str);
      return escaped
        .split(/\r?\n\r?\n/)
        .map(p => `<p>${p.replace(/\r?\n/g, '<br>')}</p>`)
        .join('');
    }

    // Jika berjalan di lingkungan browser / DOM yang mendukung DOMParser
    if (typeof DOMParser !== 'undefined') {
      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(`<div>${str}</div>`, 'text/html');
        const root = doc.body.firstElementChild || doc.body;

        const allowedTags = new Set([
          'h1', 'h2', 'h3', 'p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'del',
          'ul', 'ol', 'li', 'a', 'span', 'div', 'blockquote', 'hr'
        ]);

        const allowedAligns = new Set(['left', 'center', 'right', 'justify']);
        const allowedClasses = new Set(['text-h1', 'text-h2', 'text-h3', 'rte-h1', 'rte-h2', 'rte-h3', 'product-description-content']);

        function sanitizeNode(node) {
          const children = Array.from(node.childNodes);
          children.forEach(child => {
            if (child.nodeType === 1) { // Element node
              const tag = child.tagName.toLowerCase();
              if (!allowedTags.has(tag)) {
                if (['script', 'style', 'iframe', 'object', 'embed', 'form', 'svg', 'math', 'input', 'button', 'link', 'meta'].includes(tag)) {
                  child.remove();
                  return;
                }
                // Tag tidak dikenal tapi bukan script, ekstrak teks/anaknya
                sanitizeNode(child);
                const frag = doc.createDocumentFragment();
                while (child.firstChild) {
                  frag.appendChild(child.firstChild);
                }
                child.parentNode.replaceChild(frag, child);
                return;
              }

              // Filter atribut
              const attrs = Array.from(child.attributes);
              attrs.forEach(attr => {
                const name = attr.name.toLowerCase();
                const val = attr.value;

                if (name.startsWith('on')) {
                  child.removeAttribute(attr.name);
                  return;
                }

                if (tag === 'a') {
                  if (name === 'href') {
                    const cleanHref = val.trim();
                    if (/^(https?:\/\/|mailto:|\/)/i.test(cleanHref) && !/^\s*javascript:/i.test(cleanHref)) {
                      child.setAttribute('href', cleanHref);
                    } else {
                      child.removeAttribute('href');
                    }
                  } else if (name === 'target') {
                    child.setAttribute('target', '_blank');
                  } else if (name === 'rel') {
                    child.setAttribute('rel', 'noopener noreferrer');
                  } else if (name !== 'title') {
                    child.removeAttribute(attr.name);
                  }
                } else if (name === 'class') {
                  const cleanList = val.split(/\s+/).filter(c => allowedClasses.has(c));
                  if (cleanList.length > 0) {
                    child.setAttribute('class', cleanList.join(' '));
                  } else {
                    child.removeAttribute('class');
                  }
                } else if (name === 'style') {
                  const alignMatch = val.match(/text-align\s*:\s*(left|center|right|justify)/i);
                  if (alignMatch && allowedAligns.has(alignMatch[1].toLowerCase())) {
                    child.setAttribute('style', `text-align: ${alignMatch[1].toLowerCase()};`);
                  } else {
                    child.removeAttribute('style');
                  }
                } else {
                  child.removeAttribute(attr.name);
                }
              });

              if (tag === 'a' && child.hasAttribute('href')) {
                child.setAttribute('target', '_blank');
                child.setAttribute('rel', 'noopener noreferrer');
              }

              sanitizeNode(child);
            } else if (child.nodeType === 8) { // Comment
              child.remove();
            }
          });
        }

        sanitizeNode(root);
        return root.innerHTML.trim();
      } catch (_) {}
    }

    // Fallback regex sanitizer
    let safe = str
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
      .replace(/<object[\s\S]*?<\/object>/gi, '')
      .replace(/<embed[\s\S]*?<\/embed>/gi, '')
      .replace(/<form[\s\S]*?<\/form>/gi, '')
      .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
      .replace(/\son\w+\s*=\s*[^>\s]+/gi, '')
      .replace(/href\s*=\s*(['"])\s*javascript:[^'"]*\1/gi, 'href=""')
      .replace(/href\s*=\s*javascript:[^>\s]+/gi, 'href=""');

    return safe;
  }

  function normalizeIndonesianCityName(rawCity, sourceHint = '', countryName = 'Indonesia') {
    const text = String(rawCity || '').trim().replace(/\s+/g, ' ');
    if (!text) return '';
    const isIndonesia = !countryName || /indonesia/i.test(String(countryName));
    if (!isIndonesia) return text;

    if (/^kabupaten\s+/i.test(text)) {
      return 'Kab. ' + text.replace(/^kabupaten\s+/i, '').trim();
    }
    if (/^kab\.?\s+/i.test(text)) {
      return 'Kab. ' + text.replace(/^kab\.?\s+/i, '').trim();
    }
    if (/^kota\s+/i.test(text)) {
      return 'Kota ' + text.replace(/^kota\s+/i, '').trim();
    }
    if (/^city of\s+/i.test(text)) {
      return 'Kota ' + text.replace(/^city of\s+/i, '').trim();
    }
    if (/\s+regency$/i.test(text)) {
      return 'Kab. ' + text.replace(/\s+regency$/i, '').trim();
    }
    if (/\s+city$/i.test(text)) {
      return 'Kota ' + text.replace(/\s+city$/i, '').trim();
    }
    if (sourceHint === 'county' || sourceHint === 'regency') {
      return 'Kab. ' + text;
    }
    if (sourceHint === 'city' || sourceHint === 'municipality') {
      return 'Kota ' + text;
    }
    return text;
  }

  function cleanAdminRegionName(rawVal, type) {
    let val = String(rawVal || '').trim().replace(/\s+/g, ' ');
    if (!val) return '';
    if (type === 'district') {
      while (/^(kecamatan|kec\.?)\s+/i.test(val)) {
        val = val.replace(/^(kecamatan|kec\.?)\s+/i, '').trim();
      }
      return val;
    }
    if (type === 'village') {
      while (/^(desa|kelurahan|kel\.?)\s+/i.test(val)) {
        val = val.replace(/^(desa|kelurahan|kel\.?)\s+/i, '').trim();
      }
      return val;
    }
    return val;
  }

  function mapNominatimResponse(data, lat, lon) {
    if (!data || typeof data !== 'object' || !data.address) return null;
    const addr = data.address;
    const country = String(addr.country || 'Indonesia').trim();
    const province = String(addr.state || addr.region || '').trim();

    let rawCity = '';
    let cityHint = '';
    if (addr.city) {
      rawCity = addr.city;
      cityHint = 'city';
    } else if (addr.county) {
      rawCity = addr.county;
      cityHint = 'county';
    } else if (addr.regency) {
      rawCity = addr.regency;
      cityHint = 'regency';
    } else if (addr.municipality) {
      rawCity = addr.municipality;
      cityHint = 'municipality';
    } else if (addr.town) {
      rawCity = addr.town;
    }
    const city = normalizeIndonesianCityName(rawCity, cityHint, country);

    const rawDistrict = addr.city_district || addr.district || addr.subdistrict || addr.suburb || '';
    const district = cleanAdminRegionName(rawDistrict, 'district');

    let village = cleanAdminRegionName(addr.village || '', 'village');
    if (!village) {
      const fallbackVillage = cleanAdminRegionName(addr.neighbourhood || addr.quarter || addr.hamlet || '', 'village');
      if (fallbackVillage && (!district || fallbackVillage.toLowerCase() !== district.toLowerCase())) {
        village = fallbackVillage;
      }
    }

    const postalCode = String(addr.postcode || '').trim();
    const roadParts = [addr.road, addr.house_number].filter(Boolean).map(s => String(s).trim());
    let streetAddress = roadParts.join(' No. ').trim();
    if (!streetAddress && data.display_name) {
      streetAddress = String(data.display_name).split(',').slice(0, 3).map(s => s.trim()).filter(Boolean).join(', ');
    }

    return {
      country,
      province,
      city,
      district,
      village,
      postal_code: postalCode,
      street_address: streetAddress,
      latitude: lat,
      longitude: lon
    };
  }

  function mapBigDataCloudResponse(data, lat, lon) {
    if (!data || typeof data !== 'object') return null;
    const country = String(data.countryName || 'Indonesia').trim();
    const province = String(data.principalSubdivision || '').trim();
    const adminList = (data.localityInfo && Array.isArray(data.localityInfo.administrative)) ? data.localityInfo.administrative : [];

    let rawCity = data.city || '';
    let cityHint = 'city';
    const regencyNode = adminList.find(a => /kabupaten|regency|kota/i.test(String(a?.description || a?.name || '')) && a?.adminLevel >= 5 && a?.adminLevel <= 6);
    if (!rawCity && regencyNode && regencyNode.name) {
      rawCity = regencyNode.name;
      cityHint = /kota/i.test(rawCity) ? 'city' : 'county';
    } else if (rawCity && regencyNode && regencyNode.name && /kabupaten/i.test(regencyNode.name)) {
      rawCity = regencyNode.name;
      cityHint = 'county';
    }
    const city = normalizeIndonesianCityName(rawCity, cityHint, country);

    const districtNode = adminList.find(a => /kecamatan|district/i.test(String(a?.description || '')) || a?.adminLevel === 7);
    const villageNode = adminList.find(a => /desa|kelurahan|village/i.test(String(a?.description || '')) || a?.adminLevel === 8);

    const district = cleanAdminRegionName(districtNode?.name || '', 'district');
    const village = cleanAdminRegionName(villageNode?.name || data.locality || '', 'village');
    const postalCode = String(data.postcode || '').trim();
    const streetAddress = [village ? `Desa/Kel. ${village}` : '', district ? `Kec. ${district}` : '', city, province].filter(Boolean).join(', ');

    if (!province && !city && !district && !village) return null;

    return {
      country,
      province,
      city,
      district,
      village,
      postal_code: postalCode,
      street_address: streetAddress,
      latitude: lat,
      longitude: lon
    };
  }

  /**
   * Mendeteksi lokasi perangkat saat ini menggunakan Browser Geolocation API
   * lalu melakukan reverse geocoding ke struktur wilayah standar.
   * @param {Object} options - Opsi geolocation { enableHighAccuracy, timeout, maximumAge }
   * @returns {Promise<{country:string, province:string, city:string, district:string, village:string, postal_code:string, street_address:string, latitude:number, longitude:number}>}
   */
  async function detectCurrentLocationFields(options = {}) {
    if (typeof navigator === 'undefined' || !navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== 'function') {
      throw new Error('Browser Anda tidak mendukung fitur deteksi lokasi otomatis (Geolocation).');
    }

    const pos = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        resolve,
        (err) => {
          if (err && err.code === 1) {
            reject(new Error('Izin akses lokasi ditolak oleh browser. Aktifkan izin lokasi di pengaturan browser atau isi alamat secara manual.'));
          } else if (err && err.code === 2) {
            reject(new Error('Posisi lokasi tidak tersedia saat ini. Pastikan GPS atau koneksi lokasi perangkat aktif.'));
          } else if (err && err.code === 3) {
            reject(new Error('Waktu deteksi lokasi habis (timeout). Silakan coba lagi atau isi alamat secara manual.'));
          } else {
            reject(new Error('Gagal mendapatkan koordinat lokasi dari perangkat.'));
          }
        },
        {
          enableHighAccuracy: options.enableHighAccuracy !== false,
          timeout: typeof options.timeout === 'number' ? options.timeout : 12000,
          maximumAge: typeof options.maximumAge === 'number' ? options.maximumAge : 60000
        }
      );
    });

    const lat = Number(pos.coords.latitude.toFixed(6));
    const lon = Number(pos.coords.longitude.toFixed(6));

    // Endpoint utama: OpenStreetMap Nominatim
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&accept-language=id`;
      const resp = await fetch(nomUrl, { headers: { Accept: 'application/json' } });
      if (resp && resp.ok) {
        const nomData = await resp.json();
        const mapped = mapNominatimResponse(nomData, lat, lon);
        if (mapped && (mapped.city || mapped.province || mapped.district || mapped.village)) {
          return mapped;
        }
      }
    } catch (_) { }

    // Endpoint cadangan: BigDataCloud Reverse Geocode Client
    try {
      const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=id`;
      const resp2 = await fetch(bdcUrl, { headers: { Accept: 'application/json' } });
      if (resp2 && resp2.ok) {
        const bdcData = await resp2.json();
        const mapped2 = mapBigDataCloudResponse(bdcData, lat, lon);
        if (mapped2) {
          return mapped2;
        }
      }
    } catch (_) { }

    throw new Error('Koordinat ditemukan, tetapi gagal menerjemahkan nama wilayah. Periksa koneksi internet atau isi wilayah secara manual.');
  }

  function buildRajaOngkirRequestUrl(baseUrl, proxyUrl, pathAndQuery) {
    const cleanBase = (baseUrl || 'https://rajaongkir.komerce.id/api/v1').trim().replace(/\/+$/, '');
    const cleanPath = String(pathAndQuery || '').replace(/^\/+/, '');
    const targetUrl = `${cleanBase}/${cleanPath}`;
    const proxy = String(proxyUrl || '').trim();
    if (!proxy) return targetUrl;
    if (proxy.includes('{url}')) {
      return proxy.replace('{url}', encodeURIComponent(targetUrl));
    }
    if (proxy.endsWith('=') || proxy.endsWith('?url') || proxy.includes('?url=')) {
      return `${proxy}${encodeURIComponent(targetUrl)}`;
    }
    if (proxy.endsWith('/')) {
      return `${proxy}${targetUrl}`;
    }
    return `${proxy}/${targetUrl}`;
  }

  function getCourierDisplayName(code) {
    const map = {
      jne: 'JNE',
      jnt: 'J&T Express',
      sicepat: 'SiCepat',
      pos: 'POS Indonesia',
      tiki: 'TIKI',
      anteraja: 'AnterAja',
      wahana: 'Wahana',
      ninja: 'Ninja Xpress'
    };
    const key = String(code || '').trim().toLowerCase();
    return map[key] || String(code || '').toUpperCase();
  }

  /**
   * Menghitung berat total keranjang (memperhitungkan variasi & volumetrik),
   * mengevaluasi opsi Ambil di Toko & Kurir Toko Lokal (Satu Desa / Satu Kecamatan),
   * serta mengambil tarif ekspedisi RajaOngkir jika di luar area lokal.
   *
   * @param {Object} options - { items, buyerLocation, settings, destinationId }
   * @returns {Promise<{ totalWeightGrams: number, isLocalArea: boolean, localAreaType: string, destinationId: string, options: Array, rajaongkirStatus: Object }>}
   */
  async function calculateCartShipping(options = {}) {
    const items = Array.isArray(options.items) ? options.items : [];
    const buyerLocation = (options.buyerLocation && typeof options.buyerLocation === 'object') ? options.buyerLocation : {};
    const settings = (options.settings && typeof options.settings === 'object')
      ? options.settings
      : ((typeof DB !== 'undefined' && typeof DB.getSettings === 'function') ? (DB.getSettings() || {}) : {});
    let destinationId = String(options.destinationId || '').trim();

    let totalWeightGrams = 0;
    let hasPhysicalItem = false;
    let pickupAllowed = true;
    let localStoreAllowed = true;
    let expeditionAllowed = true;

    const defLocal = (settings.default_local_shipping && typeof settings.default_local_shipping === 'object')
      ? settings.default_local_shipping
      : { local_village_free: true, local_village_fee: 0, local_district_free: false, local_district_fee: 0 };

    let resolvedVillageFree = defLocal.local_village_free !== false;
    let resolvedVillageFee = Math.max(0, parseInt(defLocal.local_village_fee, 10) || 0);
    let resolvedDistrictFree = Boolean(defLocal.local_district_free);
    let resolvedDistrictFee = Math.max(0, parseInt(defLocal.local_district_fee, 10) || 0);
    let hasItemLocalRule = false;

    items.forEach(item => {
      if (!item || typeof item !== 'object') return;
      const qty = Math.max(1, parseInt(item.qty, 10) || 1);
      const prod = (item.product && typeof item.product === 'object')
        ? item.product
        : ((typeof DB !== 'undefined' && typeof DB.getProductById === 'function' && item.productId) ? DB.getProductById(item.productId) : null);

      const pType = item.product_type || prod?.product_type || 'physical';
      const sc = (item.shipping_config && typeof item.shipping_config === 'object')
        ? item.shipping_config
        : (prod?.shipping_config && typeof prod.shipping_config === 'object' ? prod.shipping_config : {});
      const hasShipping = item.has_shipping !== undefined
        ? Boolean(item.has_shipping)
        : (prod?.has_shipping !== undefined ? Boolean(prod.has_shipping) : (pType !== 'non_physical'));

      if (pType === 'non_physical' || !hasShipping) {
        return;
      }

      hasPhysicalItem = true;

      if (Array.isArray(sc.couriers) && sc.couriers.length > 0) {
        if (!sc.couriers.includes('pickup')) pickupAllowed = false;
        if (!sc.couriers.includes('local_store') && !sc.couriers.includes('instant')) localStoreAllowed = false;
        if (!sc.couriers.includes('reguler') && !sc.couriers.includes('cargo')) expeditionAllowed = false;
      }

      if (sc.local_village_free !== undefined || sc.local_district_free !== undefined) {
        const vFree = sc.local_village_free !== false;
        const vFee = vFree ? 0 : Math.max(0, parseInt(sc.local_village_fee, 10) || 0);
        const dFree = Boolean(sc.local_district_free);
        const dFee = dFree ? 0 : Math.max(0, parseInt(sc.local_district_fee, 10) || 0);

        if (!hasItemLocalRule) {
          hasItemLocalRule = true;
          resolvedVillageFree = vFree;
          resolvedVillageFee = vFee;
          resolvedDistrictFree = dFree;
          resolvedDistrictFee = dFee;
        } else {
          if (!vFree) {
            resolvedVillageFree = false;
            resolvedVillageFee = Math.max(resolvedVillageFee, vFee);
          }
          if (!dFree) {
            resolvedDistrictFree = false;
            resolvedDistrictFee = Math.max(resolvedDistrictFee, dFee);
          }
        }
      }

      const hasVarDims = Boolean(item.has_variant_dimensions || prod?.has_variant_dimensions || sc.has_variant_dimensions);
      let mat = null;
      if (hasVarDims && prod && Array.isArray(prod.materials) && prod.materials.length > 0) {
        if (item.selectedMaterialId) {
          mat = prod.materials.find(m => String(m.id) === String(item.selectedMaterialId)) || null;
        }
        if (!mat && typeof item.selectedMaterialIndex === 'number' && prod.materials[item.selectedMaterialIndex]) {
          mat = prod.materials[item.selectedMaterialIndex];
        }
        if (!mat && item.materialName) {
          mat = prod.materials.find(m => String(m.name || '').trim() === String(item.materialName).trim()) || null;
        }
      }

      const rawWeight = parseFloat(
        (hasVarDims && mat && mat.weight !== undefined && mat.weight !== '')
          ? mat.weight
          : (item.weight !== undefined && item.weight !== '' ? item.weight : sc.weight)
      );
      const actualWeight = (!isNaN(rawWeight) && rawWeight > 0) ? rawWeight : 100;

      const dimsObj = (item.dimensions && typeof item.dimensions === 'object') ? item.dimensions : {};
      const rawL = parseFloat((hasVarDims && mat && mat.length) ? mat.length : (dimsObj.length || item.length || sc.length || sc.length_cm || ''));
      const rawW = parseFloat((hasVarDims && mat && mat.width) ? mat.width : (dimsObj.width || item.width || sc.width || sc.width_cm || ''));
      const rawH = parseFloat((hasVarDims && mat && mat.height) ? mat.height : (dimsObj.height || item.height || sc.height || sc.height_cm || ''));

      let volumetricGrams = 0;
      if (!isNaN(rawL) && rawL > 0 && !isNaN(rawW) && rawW > 0 && !isNaN(rawH) && rawH > 0) {
        volumetricGrams = Math.round(((rawL * rawW * rawH) / 6000) * 1000);
      }

      const billableItemGrams = Math.max(actualWeight, volumetricGrams);
      totalWeightGrams += Math.round(billableItemGrams * qty);
    });

    if (!hasPhysicalItem) {
      return {
        totalWeightGrams: 0,
        isLocalArea: false,
        localAreaType: 'non_physical',
        destinationId: '',
        options: [
          {
            code: 'digital',
            courier: 'digital',
            service: 'Tanpa Pengiriman',
            label: 'Tanpa Ongkos Kirim (Produk Non-Fisik / Digital - Rp 0)',
            cost: 0,
            etd: '-',
            type: 'non_physical'
          }
        ],
        rajaongkirStatus: { status: 'not_applicable', message: 'Produk tidak memerlukan pengiriman fisik.' }
      };
    }

    const shipOptions = [];
    if (pickupAllowed) {
      shipOptions.push({
        code: 'pickup',
        courier: 'pickup',
        service: 'Ambil di Toko',
        label: 'Ambil Sendiri di Toko / Workshop (Gratis - Rp 0)',
        cost: 0,
        etd: 'Langsung',
        type: 'pickup'
      });
    }

    // Evaluasi kesesuaian area lokal (Desa / Kecamatan)
    const sCountry = String(settings.store_country || 'Indonesia').trim();
    const sProvince = String(settings.store_province || '').trim();
    const sCity = String(settings.store_city || settings.city || settings.address_city || '').trim();
    const sDistrict = cleanDistrictPrefix(settings.store_district || settings.district || settings.subdistrict || '');
    const sVillage = cleanVillagePrefix(settings.store_village || settings.village || settings.kelurahan || settings.desa || '');

    const bCountry = String(buyerLocation.country || 'Indonesia').trim();
    const bProvince = String(buyerLocation.province || '').trim();
    const bCity = String(buyerLocation.city || '').trim();
    const bDistrict = cleanDistrictPrefix(buyerLocation.district || buyerLocation.subdistrict || '');
    const bVillage = cleanVillagePrefix(buyerLocation.village || buyerLocation.kelurahan || buyerLocation.desa || '');

    const sameCountry = normLocationToken(sCountry) === normLocationToken(bCountry);
    const sameProvince = Boolean(sameCountry && sProvince && bProvince && normLocationToken(sProvince) === normLocationToken(bProvince));
    const sameCity = Boolean(sameProvince && sCity && bCity && isSameCityName(sCity, bCity));
    const sameDistrict = Boolean(sameCity && sDistrict && bDistrict && normLocationToken(sDistrict) === normLocationToken(bDistrict));
    const sameVillage = Boolean(sameDistrict && sVillage && bVillage && normLocationToken(sVillage) === normLocationToken(bVillage));

    let localAreaType = 'outside';
    if (sameVillage) {
      localAreaType = 'village';
      if (localStoreAllowed) {
        const fee = resolvedVillageFree ? 0 : resolvedVillageFee;
        shipOptions.push({
          code: 'local_village',
          courier: 'local_store',
          service: 'Kurir Toko (Area Satu Desa)',
          label: fee === 0
            ? 'Kurir Toko (Area Satu Desa - Gratis Rp 0)'
            : `Kurir Toko (Area Satu Desa - ${formatIDR(fee)})`,
          cost: fee,
          etd: 'Same Day',
          type: 'local'
        });
      }
    } else if (sameDistrict) {
      localAreaType = 'district';
      if (localStoreAllowed) {
        const fee = resolvedDistrictFree ? 0 : resolvedDistrictFee;
        shipOptions.push({
          code: 'local_district',
          courier: 'local_store',
          service: 'Kurir Toko (Area Satu Kecamatan)',
          label: fee === 0
            ? 'Kurir Toko (Area Satu Kecamatan - Gratis Rp 0)'
            : `Kurir Toko (Area Satu Kecamatan - ${formatIDR(fee)})`,
          cost: fee,
          etd: 'Same Day',
          type: 'local'
        });
      }
    }

    const isLocalArea = sameVillage || sameDistrict;
    let rajaongkirStatus = { status: 'skipped', message: '' };

    const roApiKey = String(settings.rajaongkir_api_key || '').trim();
    const roOriginId = String(settings.rajaongkir_origin_id || '').trim();
    const roBaseUrl = String(settings.rajaongkir_base_url || 'https://rajaongkir.komerce.id/api/v1').trim();
    const roProxyUrl = String(settings.rajaongkir_proxy_url || '').trim();
    const roCouriers = Array.isArray(settings.rajaongkir_couriers) && settings.rajaongkir_couriers.length > 0
      ? settings.rajaongkir_couriers
      : ['jne', 'jnt', 'sicepat', 'pos'];

    const hasBuyerSearchSeed = Boolean(
      String(buyerLocation.postal_code || '').trim() || bDistrict || bCity
    );

    if (expeditionAllowed && !isLocalArea) {
      if (!roApiKey || !roOriginId) {
        rajaongkirStatus = {
          status: 'missing_config',
          message: 'Tarif ekspedisi otomatis belum aktif (API Key atau Origin RajaOngkir belum disinkronkan di Pengaturan Admin).'
        };
      } else if (!destinationId && !hasBuyerSearchSeed) {
        rajaongkirStatus = {
          status: 'need_destination',
          message: 'Lengkapi Kabupaten/Kota, Kecamatan, atau Kode Pos tujuan untuk menghitung ongkir ekspedisi.'
        };
      } else {
        try {
          // 1. Cari ID destinasi jika belum diberikan
          if (!destinationId) {
            const qPostal = String(buyerLocation.postal_code || '').trim();
            const qDistrictCity = [bDistrict, bCity.replace(/^(kab\.?|kabupaten|kota)\s+/i, '').trim()].filter(Boolean).join(' ');
            const qCityOnly = bCity.replace(/^(kab\.?|kabupaten|kota)\s+/i, '').trim();
            const searchQuery = qPostal || qDistrictCity || qCityOnly;

            const destUrl = buildRajaOngkirRequestUrl(
              roBaseUrl,
              roProxyUrl,
              `destination/domestic-destination?search=${encodeURIComponent(searchQuery)}&limit=5`
            );
            const destRes = await fetch(destUrl, { method: 'GET', headers: { key: roApiKey } });
            if (!destRes.ok) {
              throw new Error(`HTTP ${destRes.status} saat mencari wilayah tujuan`);
            }
            const destJson = await destRes.json().catch(() => ({}));
            const destList = Array.isArray(destJson?.data) ? destJson.data : (Array.isArray(destJson) ? destJson : []);
            if (destList.length > 0) {
              const vLower = bVillage.toLowerCase();
              const dLower = bDistrict.toLowerCase();
              const matched = destList.find(d => {
                const lbl = String(d?.label || '').toLowerCase();
                const sub = String(d?.subdistrict_name || '').toLowerCase();
                const dist = String(d?.district_name || '').toLowerCase();
                return (vLower && (sub.includes(vLower) || lbl.includes(vLower))) || (dLower && (dist.includes(dLower) || lbl.includes(dLower)));
              }) || destList[0];
              destinationId = String(matched.id || matched.subdistrict_id || matched.city_id || '').trim();
            }
          }

          if (!destinationId) {
            rajaongkirStatus = {
              status: 'no_destination',
              message: 'Wilayah tujuan belum ditemukan di RajaOngkir. Periksa ejaan Kota/Kecamatan/Kode Pos atau konfirmasi via WhatsApp.'
            };
          } else {
            // 2. Hitung tarif domestic-cost
            const costUrl = buildRajaOngkirRequestUrl(roBaseUrl, roProxyUrl, 'calculate/domestic-cost');
            const params = new URLSearchParams({
              origin: roOriginId,
              destination: destinationId,
              weight: String(Math.max(100, totalWeightGrams)),
              courier: roCouriers.join(':')
            });
            const costRes = await fetch(costUrl, {
              method: 'POST',
              headers: {
                key: roApiKey,
                'Content-Type': 'application/x-www-form-urlencoded'
              },
              body: params.toString()
            });
            const costJson = await costRes.json().catch(() => ({}));
            if (!costRes.ok) {
              const errMsg = costJson?.meta?.message || costJson?.message || `HTTP ${costRes.status}`;
              throw new Error(errMsg);
            }

            let parsedCosts = [];
            if (Array.isArray(costJson?.data)) {
              parsedCosts = costJson.data.map(item => ({
                courierCode: String(item.code || item.courier || '').trim().toLowerCase(),
                courierName: String(item.name || '').trim() || getCourierDisplayName(item.code),
                service: String(item.service || '').trim(),
                description: String(item.description || '').trim(),
                cost: Math.max(0, parseInt(item.cost, 10) || 0),
                etd: String(item.etd || '').trim()
              }));
            } else if (costJson?.rajaongkir && Array.isArray(costJson.rajaongkir.results)) {
              costJson.rajaongkir.results.forEach(cour => {
                const cCode = String(cour.code || '').toLowerCase();
                const cName = String(cour.name || '').trim() || getCourierDisplayName(cCode);
                (cour.costs || []).forEach(cItem => {
                  const firstCost = Array.isArray(cItem.cost) ? cItem.cost[0] : cItem.cost;
                  parsedCosts.push({
                    courierCode: cCode,
                    courierName: cName,
                    service: String(cItem.service || '').trim(),
                    description: String(cItem.description || '').trim(),
                    cost: Math.max(0, parseInt(firstCost?.value ?? firstCost, 10) || 0),
                    etd: String(firstCost?.etd || '').trim()
                  });
                });
              });
            }

            parsedCosts
              .filter(c => c.service)
              .sort((a, b) => a.cost - b.cost)
              .forEach(c => {
                const displayCourier = getCourierDisplayName(c.courierCode || c.courierName);
                const etdText = c.etd ? (c.etd.toLowerCase().includes('hari') ? c.etd : `${c.etd} hari`) : '';
                shipOptions.push({
                  code: `ro_${c.courierCode}_${c.service}`,
                  courier: c.courierCode,
                  service: `${displayCourier} ${c.service}`.trim(),
                  label: `${displayCourier} ${c.service}${etdText ? ` (${etdText})` : ''} - ${formatIDR(c.cost)}`,
                  cost: c.cost,
                  etd: etdText || '-',
                  type: 'rajaongkir'
                });
              });

            if (parsedCosts.length > 0) {
              rajaongkirStatus = {
                status: 'ok',
                message: `Menampilkan ${parsedCosts.length} layanan ekspedisi RajaOngkir.`
              };
            } else {
              rajaongkirStatus = {
                status: 'empty',
                message: 'Tidak ada layanan ekspedisi tersedia untuk rute ini.'
              };
            }
          }
        } catch (err) {
          rajaongkirStatus = {
            status: 'error',
            message: `Gagal memuat ongkir otomatis (${err?.message || 'CORS / Koneksi Offline'}). Anda tetap dapat mengirim pesanan untuk konfirmasi ongkir via WhatsApp.`
          };
        }
      }
    }

    return {
      totalWeightGrams,
      isLocalArea,
      localAreaType,
      destinationId,
      options: shipOptions,
      rajaongkirStatus
    };
  }

  return {
    formatIDR,
    formatCurrency,
    formatPriceHtmlWithSmallRp,
    formatPriceRangeHtmlWithSmallRp,
    escapeHtml,
    hexToRgba,
    generateSlug,
    formatDateID,
    adjustColorBrightness,
    getShippingLocationRow,
    formatDynamicSellerLocation,
    sanitizeProductDescriptionHtml,
    detectCurrentLocationFields,
    buildRajaOngkirRequestUrl,
    calculateCartShipping
  };
}));

if (typeof window !== 'undefined') {
  window.getShippingLocationRow = (typeof Utils !== 'undefined' && Utils.getShippingLocationRow) ? Utils.getShippingLocationRow : null;
  window.formatDynamicSellerLocation = (typeof Utils !== 'undefined' && Utils.formatDynamicSellerLocation) ? Utils.formatDynamicSellerLocation : null;
  window.sanitizeProductDescriptionHtml = (typeof Utils !== 'undefined' && Utils.sanitizeProductDescriptionHtml) ? Utils.sanitizeProductDescriptionHtml : null;
  window.calculateCartShipping = (typeof Utils !== 'undefined' && Utils.calculateCartShipping) ? Utils.calculateCartShipping : null;
}
