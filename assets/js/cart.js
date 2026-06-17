/* ============================================
   MOLÀ — cart.js
   Cart state, add/remove, count badge,
   localStorage persistence
   ============================================ */

const MolaCart = (function () {

  const STORAGE_KEY = 'mola_cart';

  /* ── State ── */
  let cart = load();

  /* ── Persistence ── */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.warn('Molà: Could not save cart', e);
    }
  }

  /* ── Helpers ── */
  function findIndex(id, size, colour) {
    return cart.findIndex(function (item) {
      return item.id === id &&
             item.size === size &&
             item.colour === colour;
    });
  }

  function totalCount() {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function totalPrice() {
    return cart.reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);
  }

  /* ── Public API ── */

  function add(product) {
    /*
      product = {
        id:     'silk-dream-set',
        name:   'The Silk Dream Set',
        price:  18500,
        size:   'M',
        colour: 'Blush',
        image:  'assets/images/products/hers-1.jpg',
        tag:    "Women's Collection",
      }
    */
    const idx = findIndex(product.id, product.size, product.colour);

    if (idx > -1) {
      cart[idx].qty += 1;
    } else {
      cart.push(Object.assign({}, product, { qty: 1 }));
    }

    save();
    updateBadge();
    showToast(product.name + ' added to bag');
    return cart;
  }

  function remove(id, size, colour) {
    const idx = findIndex(id, size, colour);
    if (idx > -1) {
      cart.splice(idx, 1);
      save();
      updateBadge();
      renderCartPage();
    }
    return cart;
  }

  function updateQty(id, size, colour, qty) {
    const idx = findIndex(id, size, colour);
    if (idx > -1) {
      if (qty < 1) {
        remove(id, size, colour);
      } else {
        cart[idx].qty = qty;
        save();
        updateBadge();
        renderCartPage();
      }
    }
    return cart;
  }

  function clear() {
    cart = [];
    save();
    updateBadge();
    renderCartPage();
  }

  function getCart()  { return cart.slice(); }
  function getCount() { return totalCount(); }
  function getTotal() { return totalPrice(); }

  /* ── UI: Badge ── */
  function updateBadge() {
    const badges = document.querySelectorAll('.nav__cart-count');
    const count  = totalCount();
    badges.forEach(function (b) {
      b.textContent = count;
      b.style.display = count > 0 ? 'inline-flex' : 'none';
    });
  }

  /* ── UI: Toast ── */
  function showToast(message) {
    let toast = document.getElementById('molaToast');

    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'molaToast';
      toast.style.cssText = [
        'position:fixed',
        'bottom:2rem',
        'left:50%',
        'transform:translateX(-50%) translateY(20px)',
        'background:#1A1A1A',
        'color:#F5F5F3',
        'padding:0.85rem 2rem',
        'font-size:0.75rem',
        'letter-spacing:0.12em',
        'opacity:0',
        'transition:all 0.35s ease',
        'z-index:9999',
        'pointer-events:none',
        'white-space:nowrap',
      ].join(';');
      document.body.appendChild(toast);
    }

    toast.textContent = message;

    // Animate in
    requestAnimationFrame(function () {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    // Animate out after 2.8s
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
    }, 2800);
  }

  /* ── UI: Cart Page Render ── */
  function renderCartPage() {
    const container = document.getElementById('cartItemsContainer');
    const summaryEl = document.getElementById('cartSummary');
    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = [
        '<div class="cart-empty">',
        '  <div class="cart-empty__icon">🛍️</div>',
        '  <div class="cart-empty__title">Your bag is empty</div>',
        '  <p class="cart-empty__desc">Looks like you haven\'t added anything yet.</p>',
        '  <a href="shop.html" class="btn-outline">Shop the Collection</a>',
        '</div>',
      ].join('');
      if (summaryEl) summaryEl.style.display = 'none';
      return;
    }

    if (summaryEl) summaryEl.style.display = '';

    container.innerHTML = cart.map(function (item) {
      return [
        '<div class="cart-item">',
        '  <div class="cart-item__img">',
        '    ' + (item.image
          ? '<img src="' + item.image + '" alt="' + item.name + '">'
          : '<div style="width:100%;height:100%;background:var(--grey-mid);display:flex;align-items:center;justify-content:center;font-size:2rem;">🌙</div>'),
        '  </div>',
        '  <div class="cart-item__info">',
        '    <div class="cart-item__tag">' + (item.tag || '') + '</div>',
        '    <div class="cart-item__name">' + item.name + '</div>',
        '    <div class="cart-item__meta">Size: ' + item.size + ' · ' + item.colour + '</div>',
        '    <div class="cart-item__qty">',
        '      <button class="qty-btn" onclick="MolaCart.updateQty(\'' + item.id + '\',\'' + item.size + '\',\'' + item.colour + '\',' + (item.qty - 1) + ')">−</button>',
        '      <span class="qty-num">' + item.qty + '</span>',
        '      <button class="qty-btn" onclick="MolaCart.updateQty(\'' + item.id + '\',\'' + item.size + '\',\'' + item.colour + '\',' + (item.qty + 1) + ')">+</button>',
        '    </div>',
        '    <span class="cart-item__remove" onclick="MolaCart.remove(\'' + item.id + '\',\'' + item.size + '\',\'' + item.colour + '\')">Remove</span>',
        '  </div>',
        '  <div class="cart-item__price">₦' + (item.price * item.qty).toLocaleString() + '</div>',
        '</div>',
      ].join('');
    }).join('');

    /* Update summary totals */
    const subtotalEl  = document.getElementById('cartSubtotal');
    const shippingEl  = document.getElementById('cartShipping');
    const totalEl     = document.getElementById('cartTotal');
    const shipping    = totalPrice() >= 50000 ? 0 : 2500;

    if (subtotalEl) subtotalEl.textContent = '₦' + totalPrice().toLocaleString();
    if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Free' : '₦' + shipping.toLocaleString();
    if (totalEl)    totalEl.textContent    = '₦' + (totalPrice() + shipping).toLocaleString();
  }

  /* ── Init ── */
  document.addEventListener('DOMContentLoaded', function () {
    updateBadge();
    renderCartPage();

    /* Wire up all "Add to Cart" buttons */
    document.querySelectorAll('[data-add-cart]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const el = btn.closest('[data-product]') || document;

        add({
          id:     btn.dataset.id     || 'product',
          name:   btn.dataset.name   || 'Molà Piece',
          price:  Number(btn.dataset.price)  || 0,
          size:   (el.querySelector('.size-btn.active') || {}).dataset?.size || 'One Size',
          colour: (el.querySelector('.colour-dot.active') || {}).dataset?.colour || 'Default',
          image:  btn.dataset.image  || '',
          tag:    btn.dataset.tag    || '',
        });
      });
    });

    /* Size buttons */
    document.querySelectorAll('.size-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.closest('.size-grid')
           .querySelectorAll('.size-btn')
           .forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
      });
    });

    /* Colour dots */
    document.querySelectorAll('.colour-dot').forEach(function (dot) {
      dot.addEventListener('click', function () {
        dot.closest('.colour-grid')
           .querySelectorAll('.colour-dot')
           .forEach(function (d) { d.classList.remove('active'); });
        dot.classList.add('active');
      });
    });

    /* Accordion */
    document.querySelectorAll('.accordion__trigger').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        const item = trigger.closest('.accordion__item');
        const isOpen = item.classList.contains('open');
        document.querySelectorAll('.accordion__item').forEach(function (i) {
          i.classList.remove('open');
        });
        if (!isOpen) item.classList.add('open');
      });
    });
  });

  /* ── Expose globally ── */
  return {
    add,
    remove,
    updateQty,
    clear,
    getCart,
    getCount,
    getTotal,
  };

})();
