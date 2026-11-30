'use strict';
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const page = document.body.dataset.page;
  const storageKey = 'phungluang-green-orange-presentation-cart-v1';
  const products = {
    concentrate: { name: 'ฮอร์โมนพืช สูตรเข้มข้น', image: 'hero-concentrate.jpg', price: 390, unit: 'ขวด', description: 'เลือกซื้อแบบขวด หรือจัดเป็นชุดร่วมกับสูตรน้ำส้มควันไม้' },
    rubber: { name: 'ฮอร์โมนพืช สูตรยางพารา', image: 'hero-rubber.jpg', price: 450, unit: 'ขวด', description: 'ผลิตภัณฑ์สำหรับสวนยางพาราจากผึ้งหลวง เลือกจำนวนที่ต้องการได้' },
    wood: { name: 'ผลิตภัณฑ์สูตรน้ำส้มควันไม้', image: 'hero-wood-vinegar.jpg', price: 290, unit: 'ขวด', description: 'เลือกซื้อแยกขวด หรือเลือกเป็นชุดร่วมกับฮอร์โมนพืชสูตรเข้มข้น' },
    bundle: { name: 'ชุดดูแลสวน 3 ขวด', image: 'hero-concentrate.jpg', price: 990, unit: 'ชุด', description: 'สูตรเข้มข้น 2 ขวด + น้ำส้มควันไม้ 1 ขวด' }
  };
  const defaultCart = () => [{ id: 'concentrate', qty: 1 }, { id: 'wood', qty: 1 }];
  const svg = (name) => {
    const paths = { arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>', cart: '<path d="M3 3h2l2.4 11.4a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 7H6"/><circle cx="10" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>' };
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  };
  const money = value => '฿' + Number(value).toLocaleString('th-TH');
  const safeQty = value => Math.max(1, Math.min(99, Math.floor(Number(value) || 1)));
  const cleanCart = value => Array.isArray(value) ? value.filter(row => row && Object.hasOwn(products, row.id) && Number.isInteger(row.qty) && row.qty > 0 && row.qty <= 99).map(({ id, qty }) => ({ id, qty })) : defaultCart();
  let cart;
  try { const stored = localStorage.getItem(storageKey); cart = stored === null ? defaultCart() : cleanCart(JSON.parse(stored)); } catch { cart = defaultCart(); }
  let toastTimer;
  function toast(message) {
    const target = $('.toast');
    if (!target) return;
    clearTimeout(toastTimer);
    target.textContent = message;
    target.hidden = false;
    toastTimer = setTimeout(() => { target.hidden = true; }, 2800);
  }
  function totals(rows = cart) {
    const subtotal = rows.reduce((sum, row) => sum + products[row.id].price * row.qty, 0);
    const shipping = rows.length ? 50 : 0;
    return { subtotal, shipping, total: subtotal + shipping };
  }
  function saveCart() {
    try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch { /* Current-page interactions still work without browser storage. */ }
    updateBadge();
  }
  function updateBadge() {
    const count = cart.reduce((sum, row) => sum + row.qty, 0);
    $$('[data-cart-count]').forEach(el => { el.textContent = count; });
    $('.cart-link')?.setAttribute('aria-label', `ตะกร้าสินค้า ${count} ชิ้น`);
  }
  function add(id, qty = 1) {
    if (!Object.hasOwn(products, id)) return;
    const row = cart.find(item => item.id === id);
    if (row) row.qty = safeQty(row.qty + qty); else cart.push({ id, qty: safeQty(qty) });
    saveCart();
    toast(`เพิ่ม ${products[id].name} ลงตะกร้าแล้ว`);
  }
  function renderSummary(rows = cart) {
    const values = totals(rows);
    $$('[data-subtotal]').forEach(el => { el.textContent = money(values.subtotal); });
    $$('[data-shipping]').forEach(el => { el.textContent = money(values.shipping); });
    $$('[data-total]').forEach(el => { el.textContent = money(values.total); });
    $$('[data-summary-items]').forEach(el => { el.innerHTML = rows.map(row => { const p = products[row.id]; return `<div class="summary-product"><img src="assets/images/${p.image}" alt="" width="50" height="60"><div>${p.name}<small>${row.qty} ${p.unit}</small></div><b>${money(p.price * row.qty)}</b></div>`; }).join(''); });
    const checkoutLink = $('[data-checkout-link]');
    if (checkoutLink) {
      if (!rows.length) { checkoutLink.removeAttribute('href'); checkoutLink.setAttribute('aria-disabled', 'true'); checkoutLink.textContent = 'กรุณาเลือกสินค้าก่อน'; }
      else { checkoutLink.href = 'checkout.html'; checkoutLink.removeAttribute('aria-disabled'); checkoutLink.innerHTML = `ดำเนินการสั่งซื้อ ${svg('arrow')}`; }
    }
  }
  function renderCart() {
    const target = $('#cart-items');
    if (!target) return;
    target.innerHTML = cart.length ? cart.map(row => {
      const p = products[row.id];
      return `<article class="cart-row" data-cart-id="${row.id}"><div class="cart-product"><img src="assets/images/${p.image}" alt="${p.name}" width="90" height="112"><div><h2><a href="product.html?id=${row.id === 'bundle' ? 'concentrate&package=bundle' : row.id}">${p.name}</a></h2><p>${money(p.price)} / ${p.unit}</p><button class="remove-product" data-remove="${row.id}" aria-label="ลบ ${p.name}">${svg('trash')} ลบรายการ</button></div></div><div class="quantity"><button type="button" data-qty="-1" data-id="${row.id}" aria-label="ลดจำนวน ${p.name}" ${row.qty <= 1 ? 'disabled' : ''}>${svg('minus')}</button><input type="number" min="1" max="99" value="${row.qty}" data-quantity="${row.id}" aria-label="จำนวน ${p.name}"><button type="button" data-qty="1" data-id="${row.id}" aria-label="เพิ่มจำนวน ${p.name}" ${row.qty >= 99 ? 'disabled' : ''}>${svg('plus')}</button></div><strong class="line-total">${money(p.price * row.qty)}</strong></article>`;
    }).join('') : `<div class="empty-cart">${svg('cart')}<h2>ตะกร้าของคุณยังว่างอยู่</h2><p>เลือกสินค้าเพื่อสวนของคุณ แล้วเพิ่มลงตะกร้าได้เลย</p><a class="button primary" href="index.html#products">เลือกซื้อสินค้า</a><button class="button secondary" id="restore-cart">แสดงตะกร้าตัวอย่าง</button></div>`;
    renderSummary();
  }
  if (page === 'cart' && new URLSearchParams(location.search).get('empty') === '1') cart = [];
  updateBadge();
  $$('[data-add]').forEach(button => button.addEventListener('click', () => add(button.dataset.add)));
  $('.mobile-menu')?.addEventListener('click', event => {
    const button = event.currentTarget;
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    button.setAttribute('aria-label', expanded ? 'เปิดเมนู' : 'ปิดเมนู');
    $('#mobile-nav').hidden = expanded;
  });
  $$('#mobile-nav a').forEach(link => link.addEventListener('click', () => { $('#mobile-nav').hidden = true; $('.mobile-menu').setAttribute('aria-expanded', 'false'); }));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && $('#mobile-nav')) { $('#mobile-nav').hidden = true; $('.mobile-menu')?.setAttribute('aria-expanded', 'false'); } });

  if (page === 'product') {
    const params = new URLSearchParams(location.search);
    const id = ['concentrate', 'rubber', 'wood'].includes(params.get('id')) ? params.get('id') : 'concentrate';
    const p = products[id];
    $('#detail-name').textContent = p.name;
    $('#detail-image').src = 'assets/images/' + p.image;
    $('#detail-image').alt = p.name;
    $('#detail-description').textContent = p.description;
    $('#single-price').textContent = money(p.price);
    document.title = p.name + ' | ผึ้งหลวง เว็บไซต์ตัวอย่าง';
    $('#bundle-option').hidden = id !== 'concentrate';
    if (params.get('package') === 'bundle' && id === 'concentrate') $('[name=product-package][value=bundle]').checked = true;
    const selectedId = () => $('[name=product-package]:checked').value === 'bundle' && id === 'concentrate' ? 'bundle' : id;
    function updateProduct() {
      const selected = products[selectedId()];
      $('#detail-price').textContent = money(selected.price);
      $('#detail-unit').textContent = '/ ' + selected.unit;
      $('#product-quantity').value = safeQty($('#product-quantity').value);
      $('[data-detail-qty="-1"]').disabled = Number($('#product-quantity').value) <= 1;
      $('[data-detail-qty="1"]').disabled = Number($('#product-quantity').value) >= 99;
    }
    $$('[name=product-package]').forEach(input => input.addEventListener('change', updateProduct));
    $$('[data-detail-qty]').forEach(button => button.addEventListener('click', () => { $('#product-quantity').value = safeQty(Number($('#product-quantity').value) + Number(button.dataset.detailQty)); updateProduct(); }));
    $('#product-quantity').addEventListener('change', updateProduct);
    $('#add-detail').addEventListener('click', () => add(selectedId(), safeQty($('#product-quantity').value)));
    updateProduct();
  }

  if (page === 'cart') {
    renderCart();
    $('#cart-items').addEventListener('click', event => {
      const remove = event.target.closest('[data-remove]');
      const qty = event.target.closest('[data-qty]');
      if (remove) {
        const label = products[remove.dataset.remove].name;
        cart = cart.filter(row => row.id !== remove.dataset.remove);
        saveCart(); renderCart(); toast(`ลบ ${label} แล้ว`);
      } else if (qty) {
        const row = cart.find(item => item.id === qty.dataset.id);
        row.qty = safeQty(row.qty + Number(qty.dataset.qty));
        saveCart(); renderCart();
        $(`[data-qty="${qty.dataset.qty}"][data-id="${qty.dataset.id}"]`)?.focus({ preventScroll: true });
      } else if (event.target.closest('#restore-cart')) { cart = defaultCart(); saveCart(); renderCart(); }
    });
    $('#cart-items').addEventListener('change', event => {
      if (!event.target.matches('[data-quantity]')) return;
      const row = cart.find(item => item.id === event.target.dataset.quantity);
      row.qty = safeQty(event.target.value); saveCart(); renderCart();
    });
  }

  if (page === 'checkout') {
    renderSummary();
    const form = $('#checkout-form');
    const error = $('#checkout-error');
    const slip = $('#slip');
    const slipError = $('#slip-error');
    const updatePayment = () => {
      const transfer = $('[name=payment]:checked').value === 'transfer';
      $('#transfer-panel').hidden = !transfer;
      slip.required = transfer; slip.disabled = !transfer;
      if (!transfer) { slipError.hidden = true; slip.setCustomValidity(''); }
    };
    if (new URLSearchParams(location.search).get('payment') === 'transfer') $('[name=payment][value=transfer]').checked = true;
    $$('[name=payment]').forEach(input => input.addEventListener('change', updatePayment));
    updatePayment();
    $('#create-member').addEventListener('change', event => {
      $('#membership-fields').hidden = !event.target.checked;
      $$('#membership-fields input').forEach(input => { input.disabled = !event.target.checked; input.required = event.target.checked; });
    });
    slip.addEventListener('change', () => {
      const file = slip.files[0];
      slip.setCustomValidity(''); slipError.hidden = true;
      $('#file-selected').textContent = file ? file.name : 'ยังไม่ได้เลือกไฟล์';
      if (file && (!['image/jpeg','image/png','application/pdf'].includes(file.type) || file.size > 5 * 1024 * 1024)) {
        const message = 'กรุณาเลือก JPG, PNG หรือ PDF ที่มีขนาดไม่เกิน 5 MB';
        slip.setCustomValidity(message); slipError.textContent = message; slipError.hidden = false;
      }
    });
    if (!cart.length) { error.textContent = 'ยังไม่มีสินค้าในตะกร้า กรุณากลับไปเลือกสินค้าก่อนสั่งซื้อ'; error.hidden = false; $('.submit-order').disabled = true; }
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!cart.length || !form.reportValidity()) return;
      const button = $('.submit-order'); button.disabled = true; button.textContent = 'กำลังแสดงคำสั่งซื้อตัวอย่าง…';
      // Only product IDs, quantities and a payment mode are kept. No personal fields, passwords or uploaded files are stored or transmitted.
      try { sessionStorage.setItem('phungluang-green-orange-demo-order', JSON.stringify({ cart, payment: $('[name=payment]:checked').value })); } catch { /* The confirmation has illustrative fallback data. */ }
      setTimeout(() => { location.href = 'confirmation.html'; }, 350);
    });
  }

  if (page === 'confirmation') {
    const orderParam = new URLSearchParams(location.search).get('order');
    let order = { cart: defaultCart(), payment: 'cod' };
    if (!orderParam) { try { const saved = JSON.parse(sessionStorage.getItem('phungluang-green-orange-demo-order')); if (saved && ['cod','transfer'].includes(saved.payment)) order = { cart: cleanCart(saved.cart), payment: saved.payment }; } catch { /* Keep illustrative fallback. */ } }
    if (orderParam === '2') {
      order = { cart: [{ id: 'rubber', qty: 2 }], payment: 'transfer' };
      $('.order-reference strong').textContent = 'PL-DEMO-002';
      $('#confirmation-status').textContent = 'จัดส่งแล้ว';
      $('#confirmation-status').className = 'status shipped';
      $$('.order-progress li').forEach(el => el.classList.add('complete'));
      $('.confirmation-heading h1').textContent = 'ร้านค้าจัดส่งสินค้าแล้ว';
      $('.confirmation-heading p').textContent = 'ตัวอย่างคำสั่งซื้อที่ร้านค้าจัดเตรียมและส่งสินค้าเรียบร้อย';
    }
    renderSummary(order.cart);
    $('#confirmation-payment').textContent = order.payment === 'transfer' ? 'โอนเงิน • แนบหลักฐานแล้ว' : 'เก็บเงินปลายทาง';
    if (order.payment === 'transfer' && orderParam !== '2') $('#confirmation-status').textContent = 'รอตรวจสอบการชำระเงิน';
    $('[data-order-count]').textContent = order.cart.reduce((sum, row) => sum + row.qty, 0) + ' ชิ้น';
  }

  if (page === 'login') {
    const tabs = $$('.auth-tabs [role=tab]');
    function activateTab(id, focus = false) {
      tabs.forEach(tab => { const active = tab.id === id; tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; $('#' + tab.getAttribute('aria-controls')).hidden = !active; if (active && focus) tab.focus(); });
    }
    tabs.forEach(tab => { tab.addEventListener('click', () => activateTab(tab.id)); tab.addEventListener('keydown', event => { if (['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) { event.preventDefault(); activateTab(event.key === 'Home' ? 'login-tab' : event.key === 'End' ? 'register-tab' : tab.id === 'login-tab' ? 'register-tab' : 'login-tab', true); } }); });
    if (location.hash === '#register') activateTab('register-tab');
    $$('#login-form, #register-form').forEach(form => form.addEventListener('submit', event => {
      event.preventDefault(); if (!form.reportValidity()) return;
      const button = $('button[type=submit]', form); button.disabled = true; button.textContent = 'กำลังเปิดบัญชีตัวอย่าง…';
      setTimeout(() => { location.href = new URLSearchParams(location.search).get('next') === 'checkout' ? 'checkout.html' : 'account.html'; }, 300);
    }));
  }
  if (page === 'account') {
    const switchAccountTab = key => {
      $('#account-orders').hidden = key !== 'orders'; $('#account-profile').hidden = key !== 'profile';
      $$('[data-account-tab]').forEach(button => { const active = button.dataset.accountTab === key; button.classList.toggle('selected', active); if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current'); });
    };
    $$('[data-account-tab]').forEach(button => button.addEventListener('click', () => { switchAccountTab(button.dataset.accountTab); history.replaceState(null, '', button.dataset.accountTab === 'profile' ? '#profile' : location.pathname); }));
    if (location.hash === '#profile') switchAccountTab('profile');
    $('#profile-form').addEventListener('submit', event => { event.preventDefault(); if (!event.currentTarget.reportValidity()) return; $('.account-sidebar>strong').textContent = event.currentTarget.elements.name.value; $('.account-sidebar>span').textContent = event.currentTarget.elements.email.value; toast('แสดงข้อมูลที่แก้ไขแล้ว เฉพาะการเปิดหน้านี้'); });
  }
})();

/* Catalogue search and category controls for the static customer application. */
(() => {
  const input = document.querySelector('#shop-search');
  const form = document.querySelector('.shop-search');
  const cards = [...document.querySelectorAll('[data-product]')];
  if (!cards.length) return;
  const params = new URLSearchParams(location.search);
  let category = ['plant', 'wood', 'bundle'].includes(params.get('category')) ? params.get('category') : 'all';
  const labels = { all: 'สินค้าทั้งหมด', plant: 'ฮอร์โมนพืช', wood: 'น้ำส้มควันไม้', bundle: 'ชุดสินค้า' };
  input.value = params.get('q') || '';
  const buttons = [...document.querySelectorAll('[data-filter]')];
  function render() {
    const query = input.value.trim().toLocaleLowerCase('th');
    let count = 0;
    cards.forEach(card => {
      const match = (category === 'all' || card.dataset.category === category) && card.dataset.name.toLocaleLowerCase('th').includes(query);
      card.hidden = !match;
      if (match) count++;
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    document.querySelector('#catalog-title').textContent = query ? 'ผลการค้นหา' : labels[category];
    document.querySelector('#search-status').textContent = `${count} รายการ`;
    document.querySelector('.search-empty').hidden = count > 0;
  }
  input.addEventListener('input', render);
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
    document.querySelector('#products').scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  buttons.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    render();
  }));
  document.querySelector('#reset-search').addEventListener('click', () => {
    category = 'all'; input.value = ''; render(); input.focus({ preventScroll: true });
  });
  render();
})();
