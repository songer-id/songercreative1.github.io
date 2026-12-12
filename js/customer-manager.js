/**
 * Songer Creative - Centralized Customer Relationship Management (CRM) Engine
 * Multi-Tenant Customer Directory, Order History Aggregator, & WhatsApp Direct Sapa Cepat
 */

const CustomerManager = (() => {
  let activeSegment = 'all'; // 'all' | 'retail' | 'member' | 'vip' | 'grosir'
  let searchQuery = '';
  let editingCustomerId = null;

  function formatIDR(num) {
    if (typeof Utils !== 'undefined' && typeof Utils.formatIDR === 'function') {
      return Utils.formatIDR(num);
    }
    if (isNaN(num) || num === null || num === undefined) return 'Rp0';
    return 'Rp' + Math.round(num).toLocaleString('id-ID');
  }

  function escapeHtml(str) {
    if (typeof Utils !== 'undefined' && typeof Utils.escapeHtml === 'function') {
      return Utils.escapeHtml(str);
    }
    if (!str) return '';
    return str.toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function normalizePhone(raw) {
    if (!raw) return '';
    const digits = String(raw).replace(/\D/g, '');
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    return digits;
  }

  function getTenantId() {
    return (typeof DB !== 'undefined' && DB.getCurrentTenant)
      ? DB.getCurrentTenant().id || DB.getCurrentTenant().tenant_id || 'songer-creative-01'
      : 'songer-creative-01';
  }

  // ----------------------------------------------------------------------------
  // 1. DATA AGGREGATOR & ENRICHMENT
  // ----------------------------------------------------------------------------
  function getEnrichedCustomers() {
    const tid = getTenantId();
    const storedCustomers = (typeof DB !== 'undefined' && DB.getCustomers) ? DB.getCustomers(tid) : [];
    const allOrders = (typeof DB !== 'undefined' && DB.getOrders) ? DB.getOrders(tid) : [];

    // Map pelanggan berdasarkan phone dan email untuk agregasi transaksi riil
    const customerMap = new Map();

    storedCustomers.forEach(c => {
      const normP = normalizePhone(c.phone);
      const key = normP || (c.email ? c.email.toLowerCase() : c.id);
      customerMap.set(key, {
        id: c.id,
        name: c.name || 'Pelanggan',
        phone: c.phone || '',
        email: c.email || '',
        address: c.address || '',
        avatar_url: c.avatar_url || '',
        auth_provider: c.auth_provider || 'manual',
        segment: c.segment || 'retail',
        notes: c.notes || '',
        created_at: c.created_at || new Date().toISOString(),
        total_orders: 0,
        total_spent: 0,
        last_order_date: null,
        orders: []
      });
    });

    // Agregasi dari data pesanan aktif di database
    allOrders.forEach(o => {
      const custPhone = o.customer_phone && o.customer_phone !== '-' ? o.customer_phone : '';
      const custName = o.customer_name && o.customer_name !== '-' ? o.customer_name : '';
      const normP = normalizePhone(custPhone);
      const key = normP || (custName ? custName.toLowerCase() : null);

      if (!key) return;

      if (!customerMap.has(key)) {
        // Otomatis masukkan pembeli dari pesanan kasir / Web WA yang belum tercatat
        customerMap.set(key, {
          id: 'cust-auto-' + (normP || DB.generateUUID()),
          name: custName || 'Pelanggan Toko',
          phone: custPhone,
          email: '',
          address: '',
          avatar_url: '',
          auth_provider: 'pos_auto',
          segment: 'retail',
          notes: 'Tercatat otomatis dari pesanan kasir / WhatsApp',
          created_at: o.created_at || new Date().toISOString(),
          total_orders: 0,
          total_spent: 0,
          last_order_date: null,
          orders: []
        });
      }

      const cust = customerMap.get(key);
      cust.total_orders += 1;
      cust.total_spent += Number(o.total || 0);
      cust.orders.push(o);

      const orderTime = new Date(o.created_at || o.date || Date.now()).getTime();
      if (!cust.last_order_date || orderTime > new Date(cust.last_order_date).getTime()) {
        cust.last_order_date = o.created_at || o.date;
      }
    });

    return Array.from(customerMap.values()).sort((a, b) => {
      // Sort by last order date or created_at descending
      const timeA = new Date(a.last_order_date || a.created_at || 0).getTime();
      const timeB = new Date(b.last_order_date || b.created_at || 0).getTime();
      return timeB - timeA;
    });
  }

  // ----------------------------------------------------------------------------
  // 2. MAIN CRM INTERFACE RENDERER (PLACEHOLDER PENYESUAIAN)
  // ----------------------------------------------------------------------------
  function render(container) {
    if (!container) container = document.getElementById('customer-manager-container');
    if (!container) return;

    if (window.AdminApp && typeof window.AdminApp.renderModulePlaceholder === 'function') {
      window.AdminApp.renderModulePlaceholder(container, {
        title: 'Pelanggan',
        description: 'Modul Pelanggan sedang dalam tahap penyesuaian agar selaras dengan struktur data produk baru. Seluruh data pelanggan dan riwayat transaksi lokal Anda tetap aman tersimpan.',
        iconClass: 'bi-people-fill'
      });
      return;
    }

    container.innerHTML = `
      <div class="max-w-2xl mx-auto py-8 sm:py-12">
        <div class="bg-white rounded-lg border border-slate-200 shadow-xs p-6 sm:p-8 text-center space-y-5">
          <div class="w-12 h-12 mx-auto rounded-lg bg-[var(--color-primary-subtle,#ecfdf5)] text-[var(--color-primary,#33b589)] border border-slate-200/80 flex items-center justify-center">
            <i class="bi bi-people-fill text-xl"></i>
          </div>
          <div class="space-y-2">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
              Sedang Disesuaikan
            </span>
            <h2 class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">Pelanggan</h2>
            <p class="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-lg mx-auto">Modul Pelanggan sedang dalam tahap penyesuaian agar selaras dengan struktur data produk baru. Seluruh data pelanggan lokal Anda tetap aman tersimpan.</p>
          </div>
          <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button type="button" data-placeholder-nav="create-product" class="btn-placeholder-nav btn-primary-brand w-full sm:w-auto px-4 py-2.5 rounded-md text-xs font-semibold text-white shadow-xs flex items-center justify-center gap-2 cursor-pointer transition">
              <i class="bi bi-plus-lg"></i>
              <span>Tambah Produk Baru</span>
            </button>
            <button type="button" data-placeholder-nav="products" class="btn-placeholder-nav w-full sm:w-auto px-4 py-2.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition">
              <i class="bi bi-box-seam"></i>
              <span>Daftar Produk</span>
            </button>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.btn-placeholder-nav').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-placeholder-nav');
        if (target && window.AdminApp && typeof window.AdminApp.navigate === 'function') {
          window.AdminApp.navigate(target);
        }
      });
    });
  }

  function renderCustomerRow(cust) {
    const normP = normalizePhone(cust.phone);
    const avatarUrl = cust.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(cust.name)}&background=059669&color=fff`;

    // Segment badge styling
    let segClass = 'bg-slate-100 text-slate-700 border-slate-200';
    let segLabel = 'Umum / Retail';
    if (cust.segment === 'member') {
      segClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      segLabel = 'Member Aktif';
    } else if (cust.segment === 'vip') {
      segClass = 'bg-amber-50 text-amber-700 border-amber-200 font-black';
      segLabel = 'VIP Prioritas';
    } else if (cust.segment === 'grosir') {
      segClass = 'bg-indigo-50 text-indigo-700 border-indigo-200 font-black';
      segLabel = 'Grosir / B2B';
    }

    const lastDate = cust.last_order_date
      ? new Date(cust.last_order_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
      : '-';

    return `
      <tr class="hover:bg-slate-50/80 transition group" data-id="${cust.id}">
        <!-- Pelanggan -->
        <td class="p-3.5 pl-4">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-full overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
              <img src="${avatarUrl}" alt="${escapeHtml(cust.name)}" class="w-full h-full object-cover" onerror="this.src='https://ui-avatars.com/api/?name=User&background=059669&color=fff';" />
            </div>
            <div class="min-w-0">
              <div class="font-bold text-xs text-slate-900 group-hover:text-emerald-700 transition truncate">${escapeHtml(cust.name)}</div>
              <div class="text-[10px] text-slate-400 mt-0.5 truncate">${cust.address ? escapeHtml(cust.address) : 'Belum ada alamat'}</div>
            </div>
          </div>
        </td>

        <!-- Segmen -->
        <td class="p-3.5 whitespace-nowrap">
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${segClass}">
            ${segLabel}
          </span>
        </td>

        <!-- Kontak WhatsApp & Email -->
        <td class="p-3.5 whitespace-nowrap font-mono text-xs">
          ${cust.phone ? `
            <a href="https://wa.me/${normP}" target="_blank" class="inline-flex items-center gap-1.5 font-bold text-emerald-700 hover:text-emerald-800 hover:underline">
              <i class="bi bi-whatsapp text-emerald-600"></i>
              <span>${escapeHtml(cust.phone)}</span>
            </a>
          ` : '<span class="text-slate-400 italic text-[11px]">-</span>'}
          ${cust.email ? `<div class="text-[10px] text-slate-400 font-sans mt-0.5 truncate max-w-[150px]">${escapeHtml(cust.email)}</div>` : ''}
        </td>

        <!-- Total Pesanan -->
        <td class="p-3.5 text-center whitespace-nowrap">
          <span class="inline-block px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">
            ${cust.total_orders} x
          </span>
        </td>

        <!-- Total Belanja -->
        <td class="p-3.5 text-right whitespace-nowrap font-mono font-bold text-slate-900">
          ${formatIDR(cust.total_spent)}
        </td>

        <!-- Terakhir Belanja -->
        <td class="p-3.5 whitespace-nowrap text-slate-500 text-[11px]">
          ${lastDate}
        </td>

        <!-- Aksi Cepat -->
        <td class="p-3.5 pr-4 text-center whitespace-nowrap">
          <div class="flex items-center justify-center gap-1.5">
            ${cust.phone ? `
              <button type="button" class="btn-quick-wa-greeting p-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition cursor-pointer" title="Sapa Cepat Pelanggan via WhatsApp" data-id="${cust.id}">
                <i class="bi bi-whatsapp text-xs"></i>
              </button>
            ` : ''}
            <button type="button" class="btn-view-cust-orders p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer" title="Lihat Riwayat Faktur Pesanan" data-id="${cust.id}">
              <i class="bi bi-receipt text-xs"></i>
            </button>
            <button type="button" class="btn-edit-cust p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer" title="Edit Profil &amp; Segmen Pelanggan" data-id="${cust.id}">
              <i class="bi bi-pencil-square text-xs"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  // ----------------------------------------------------------------------------
  // 3. EVENT BINDING & ACTIONS
  // ----------------------------------------------------------------------------
  function bindEvents(container, allCustomers) {
    // Segment filter buttons
    container.querySelectorAll('.btn-crm-segment').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSegment = btn.getAttribute('data-segment') || 'all';
        render(container);
      });
    });

    // Search input
    const searchInput = container.querySelector('#crm-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', e => {
        searchQuery = e.target.value.trim();
        render(container);
        const newInp = container.querySelector('#crm-search-input');
        if (newInp) {
          newInp.focus();
          newInp.setSelectionRange(newInp.value.length, newInp.value.length);
        }
      });
    }

    // WhatsApp Greeting Quick Action
    container.querySelectorAll('.btn-quick-wa-greeting').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const cust = allCustomers.find(c => c.id === id);
        if (!cust) return;
        sendWhatsAppGreeting(cust);
      });
    });

    // View Orders History Action
    container.querySelectorAll('.btn-view-cust-orders').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const cust = allCustomers.find(c => c.id === id);
        if (!cust) return;
        openCustomerOrdersModal(cust);
      });
    });

    // Edit Customer Action
    container.querySelectorAll('.btn-edit-cust').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const cust = allCustomers.find(c => c.id === id);
        if (!cust) return;
        openEditCustomerModal(cust);
      });
    });

    // Add Customer Modal
    const btnAdd = container.querySelector('#btn-add-customer-modal');
    if (btnAdd) {
      btnAdd.addEventListener('click', () => {
        openAddCustomerModal();
      });
    }

    // Modal Close Triggers
    const modalForm = container.querySelector('#modal-crm-customer-form');
    const btnCloseForm = container.querySelector('#btn-close-crm-modal');
    const btnCancelForm = container.querySelector('#btn-cancel-crm-modal');
    if (btnCloseForm) btnCloseForm.addEventListener('click', () => modalForm?.classList.add('hidden'));
    if (btnCancelForm) btnCancelForm.addEventListener('click', () => modalForm?.classList.add('hidden'));

    const modalOrders = container.querySelector('#modal-crm-customer-orders');
    const btnCloseOrders = container.querySelector('#btn-close-crm-orders');
    if (btnCloseOrders) btnCloseOrders.addEventListener('click', () => modalOrders?.classList.add('hidden'));

    // Form Submission
    const formEl = container.querySelector('#form-crm-customer');
    if (formEl) {
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        saveCustomerFromForm(container);
      });
    }
  }

  function sendWhatsAppGreeting(customer) {
    const normP = normalizePhone(customer.phone);
    if (!normP) {
      if (window.AdminApp && typeof window.AdminApp.showToast === 'function') {
        window.AdminApp.showToast('Nomor WhatsApp pelanggan belum terisi.', 'error');
      }
      return;
    }

    const settings = (typeof DB !== 'undefined' && DB.getSettings) ? DB.getSettings() : {};
    const storeName = settings.store_name || 'Toko Kami';

    let segmentGreeting = 'Kak';
    if (customer.segment === 'vip') segmentGreeting = 'Bapak/Ibu Mitra VIP';
    else if (customer.segment === 'grosir') segmentGreeting = 'Bapak/Ibu Mitra Reseller';

    const msg = `Halo ${segmentGreeting} *${customer.name}*, terima kasih banyak telah menjadi pelanggan setia di *${storeName}*! 😊\n\nApakah ada pesanan atau kebutuhan produk baru yang dapat kami bantu hari ini? Kami siap melayani Anda dengan senang hati. 🙏`;

    window.open(`https://wa.me/${normP}?text=${encodeURIComponent(msg)}`, '_blank');
  }

  function openAddCustomerModal() {
    editingCustomerId = null;
    const modal = document.getElementById('modal-crm-customer-form');
    const titleEl = document.getElementById('modal-crm-title');
    const idInput = document.getElementById('crm-form-id');
    const nameInput = document.getElementById('crm-form-name');
    const phoneInput = document.getElementById('crm-form-phone');
    const segSelect = document.getElementById('crm-form-segment');
    const emailInput = document.getElementById('crm-form-email');
    const addrInput = document.getElementById('crm-form-address');
    const notesInput = document.getElementById('crm-form-notes');

    if (!modal) return;
    if (titleEl) titleEl.textContent = 'Tambah Pelanggan Baru';
    if (idInput) idInput.value = '';
    if (nameInput) nameInput.value = '';
    if (phoneInput) phoneInput.value = '';
    if (segSelect) segSelect.value = 'retail';
    if (emailInput) emailInput.value = '';
    if (addrInput) addrInput.value = '';
    if (notesInput) notesInput.value = '';

    modal.classList.remove('hidden');
    nameInput?.focus();
  }

  function openEditCustomerModal(cust) {
    editingCustomerId = cust.id;
    const modal = document.getElementById('modal-crm-customer-form');
    const titleEl = document.getElementById('modal-crm-title');
    const idInput = document.getElementById('crm-form-id');
    const nameInput = document.getElementById('crm-form-name');
    const phoneInput = document.getElementById('crm-form-phone');
    const segSelect = document.getElementById('crm-form-segment');
    const emailInput = document.getElementById('crm-form-email');
    const addrInput = document.getElementById('crm-form-address');
    const notesInput = document.getElementById('crm-form-notes');

    if (!modal) return;
    if (titleEl) titleEl.textContent = `Edit Profil: ${cust.name}`;
    if (idInput) idInput.value = cust.id;
    if (nameInput) nameInput.value = cust.name || '';
    if (phoneInput) phoneInput.value = cust.phone || '';
    if (segSelect) segSelect.value = cust.segment || 'retail';
    if (emailInput) emailInput.value = cust.email || '';
    if (addrInput) addrInput.value = cust.address || '';
    if (notesInput) notesInput.value = cust.notes || '';

    modal.classList.remove('hidden');
  }

  function saveCustomerFromForm(container) {
    const id = document.getElementById('crm-form-id')?.value;
    const name = (document.getElementById('crm-form-name')?.value || '').trim();
    const phone = (document.getElementById('crm-form-phone')?.value || '').trim();
    const segment = document.getElementById('crm-form-segment')?.value || 'retail';
    const email = (document.getElementById('crm-form-email')?.value || '').trim();
    const address = (document.getElementById('crm-form-address')?.value || '').trim();
    const notes = (document.getElementById('crm-form-notes')?.value || '').trim();

    if (!name || !phone) {
      if (window.AdminApp) AdminApp.showToast('Nama dan nomor telepon wajib diisi!', 'error');
      return;
    }

    const tid = getTenantId();
    const customerPayload = {
      id: id || (typeof DB !== 'undefined' && typeof DB.generateUUID === 'function' ? DB.generateUUID() : 'cust-' + Date.now()),
      name,
      phone,
      segment,
      email,
      address,
      notes,
      updated_at: new Date().toISOString()
    };

    if (typeof DB !== 'undefined' && DB.saveCustomer) {
      DB.saveCustomer(tid, customerPayload);
    }

    const modal = document.getElementById('modal-crm-customer-form');
    if (modal) modal.classList.add('hidden');

    if (window.AdminApp && typeof AdminApp.showToast === 'function') {
      AdminApp.showToast(`Profil pelanggan "${name}" berhasil disimpan!`, 'success');
    }

    render(container);
  }

  function openCustomerOrdersModal(cust) {
    const modal = document.getElementById('modal-crm-customer-orders');
    const titleName = document.getElementById('modal-orders-cust-name');
    const titlePhone = document.getElementById('modal-orders-cust-phone');
    const bodyEl = document.getElementById('modal-orders-list-body');

    if (!modal || !bodyEl) return;

    if (titleName) titleName.textContent = `Riwayat Faktur: ${cust.name}`;
    if (titlePhone) titlePhone.textContent = `WhatsApp: ${cust.phone || '-'} • Total ${cust.orders.length} Transaksi (${formatIDR(cust.total_spent)})`;

    if (!cust.orders || cust.orders.length === 0) {
      bodyEl.innerHTML = `
        <div class="py-8 text-center text-slate-400 space-y-1">
          <i class="bi bi-inbox text-3xl opacity-50 block mb-1"></i>
          <p class="font-bold text-xs text-slate-600">Belum ada riwayat transaksi.</p>
          <p class="text-[11px] text-slate-400">Pesanan dari kasir atau web toko akan otomatis tampil di sini.</p>
        </div>
      `;
    } else {
      bodyEl.innerHTML = cust.orders.map((ord, idx) => {
        const invNum = ord.invoice_number || `INV-${String(ord.id).slice(-6)}`;
        const dateStr = new Date(ord.created_at || ord.date || Date.now()).toLocaleDateString('id-ID', {
          day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        const items = Array.isArray(ord.items) ? ord.items : [];
        const isPaid = (ord.status || '').toUpperCase() === 'PAID' || (ord.status || '').toUpperCase() === 'COMPLETED' || ord.payment_status === 'PAID';

        return `
          <div class="p-3.5 bg-slate-50 border border-slate-200/90 rounded-2xl space-y-2.5 text-xs">
            <div class="flex items-center justify-between gap-2">
              <div>
                <span class="font-mono font-black text-slate-900">${escapeHtml(invNum)}</span>
                <span class="text-slate-400 text-[10px] ml-2">${dateStr}</span>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                ${ord.status || 'PAID'}
              </span>
            </div>

            <!-- Items Brief -->
            <div class="space-y-1 pl-1 border-l-2 border-emerald-400">
              ${items.slice(0, 3).map(it => `
                <div class="flex items-center justify-between text-[11px] text-slate-600">
                  <span class="truncate max-w-[280px]">• ${escapeHtml(it.productName || it.name || 'Produk')} (${it.qty}x)</span>
                  <span class="font-mono font-semibold">${formatIDR(it.subtotal || it.price * it.qty)}</span>
                </div>
              `).join('')}
              ${items.length > 3 ? `<div class="text-[10px] text-slate-400 italic">+ ${items.length - 3} item lainnya...</div>` : ''}
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-slate-200/60 font-bold">
              <span class="text-[11px] text-slate-500">Kanal: ${ord.channel || 'POS Kasir'} • ${ord.payment_method || 'Tunai'}</span>
              <span class="text-xs text-slate-900 font-mono">Total: ${formatIDR(ord.total || 0)}</span>
            </div>
          </div>
        `;
      }).join('');
    }

    modal.classList.remove('hidden');
    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  // ----------------------------------------------------------------------------
  // 4. AUTOMATIC RECORDING HOOK (DARI POS KASIR & WEB WHATSAPP)
  // ----------------------------------------------------------------------------
  function recordCustomerOrder(order) {
    if (!order) return;
    const custName = (order.customer_name || '').trim();
    const custPhone = (order.customer_phone || '').trim();
    if (!custName && !custPhone) return;

    try {
      const tid = getTenantId();
      DB.saveCustomer(tid, {
        name: custName || 'Pelanggan Kasir',
        phone: custPhone,
        auth_provider: 'pos_auto'
      });
    } catch (e) {
      console.warn('[CustomerManager] Gagal merekam pelanggan otomatis:', e);
    }
  }

  return {
    init: () => render(),
    render,
    getEnrichedCustomers,
    recordCustomerOrder,
    sendWhatsAppGreeting,
    openAddCustomerModal,
    openEditCustomerModal,
    openCustomerOrdersModal
  };
})();

window.CustomerManager = CustomerManager;
