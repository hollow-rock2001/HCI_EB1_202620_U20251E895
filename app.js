// =========================================================
    // NAVEGACIÓN ENTRE LAS TRES INTERFACES
    // =========================================================
    const tabButtons = document.querySelectorAll('.tab-btn');
    const screens = document.querySelectorAll('.screen');

    function switchScreen(targetId) {
      screens.forEach(s => s.classList.toggle('active', s.id === targetId));
      tabButtons.forEach(b => {
        const isActive = b.dataset.target === targetId;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => switchScreen(btn.dataset.target));
    });

    // =========================================================
    // PANTALLA 1: PROFESIONALES CON POCO TIEMPO
    // =========================================================
    const p1ProductsData = [
      { id: 1, name: 'Audífonos Bluetooth Pro', price: 199, shipping: 16, tomorrow: true, verified: true, warrantyMonths: 12, returnPolicy: 'Devolución gratis' },
      { id: 2, name: 'Mouse Ergonómico Inalámbrico', price: 119, shipping: 10, tomorrow: true, verified: true, warrantyMonths: 12, returnPolicy: 'Devolución gratis' },
      { id: 3, name: 'Cargador Rápido USB-C 65W', price: 89, shipping: 0, tomorrow: true, verified: true, warrantyMonths: 6, returnPolicy: 'Devolución 15 días' }
    ];

    const p1State = {
      query: '',
      filters: { tomorrow: true, verified: true, freeShip: false, warranty: false },
      comparedIds: [1, 2],
      criteria: 'total',
      cartTotal: 215,
      addressIndex: 0,
      addresses: ['Oficina - San Isidro (Lima)', 'Domicilio - Miraflores (Lima)'],
      paymentInProgress: false
    };

    const p1ProductsEl = document.getElementById('p1-products');
    const p1SearchInput = document.getElementById('p1-search-input');
    const p1SearchFeedback = document.getElementById('p1-search-feedback');
    const p1PaymentStatus = document.getElementById('p1-payment-status');
    const p1PaymentFeedback = document.getElementById('p1-payment-feedback');
    const p1CartBtn = document.getElementById('p1-cart-btn');
    const p1AddrBtn = document.getElementById('p1-addr-btn');
    const p1SavedAddress = document.getElementById('p1-saved-address');
    const p1CompareTbody = document.getElementById('p1-compare-tbody');
    const p1AiReason = document.getElementById('p1-ai-reason');

    function showBanner(el, msg, typeClass) {
      el.textContent = msg;
      el.className = 'feedback-banner show ' + typeClass;
    }

    function renderP1Products() {
      const q = p1State.query.trim().toLowerCase();
      const list = p1ProductsData.filter(p => {
        if (q && !p.name.toLowerCase().includes(q)) return false;
        if (p1State.filters.tomorrow && !p.tomorrow) return false;
        if (p1State.filters.verified && !p.verified) return false;
        if (p1State.filters.freeShip && p.shipping > 0) return false;
        if (p1State.filters.warranty && p.warrantyMonths < 12) return false;
        return true;
      });

      if (list.length === 0) {
        p1ProductsEl.innerHTML = '<p class="section-sub">No hay productos con esos filtros. Usa "Ver catálogo completo" para restablecer.</p>';
        return;
      }

      p1ProductsEl.innerHTML = list.map(p => {
        const total = p.price + p.shipping;
        const isComp = p1State.comparedIds.includes(p.id);
        return `
          <article class="product-card ${isComp ? 'selected-compare' : ''}">
            <div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
                <span class="badge badge-verified">Vendedor verificado</span>
                <span class="badge badge-fast">Llega mañana</span>
              </div>
              <h3 style="font-size:1rem; color:var(--secondary); margin-bottom:8px;">${p.name}</h3>
              <div class="price-breakdown">
                <div>Producto: S/ ${p.price} + Envío: ${p.shipping === 0 ? 'Gratis (S/ 0)' : 'S/ ' + p.shipping}</div>
                <div class="price-total">Total final: S/ ${total}</div>
              </div>
              <p class="section-sub" style="margin-top:8px; font-size:0.82rem;">Garantía: ${p.warrantyMonths} meses | ${p.returnPolicy}</p>
            </div>
            <div class="btn-row">
              <button class="btn btn-cta p1-buy-btn" type="button" data-id="${p.id}" style="flex:1;">Compra rápida (1 clic)</button>
              <button class="btn p1-comp-btn" type="button" data-id="${p.id}">${isComp ? 'En comparativa ✓' : 'Comparar'}</button>
            </div>
          </article>
        `;
      }).join('');

      p1ProductsEl.querySelectorAll('.p1-buy-btn').forEach(btn => {
        btn.addEventListener('click', () => handleP1QuickBuy(Number(btn.dataset.id), btn));
      });
      p1ProductsEl.querySelectorAll('.p1-comp-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = Number(btn.dataset.id);
          if (p1State.comparedIds.includes(id)) {
            p1State.comparedIds = p1State.comparedIds.filter(x => x !== id);
          } else {
            p1State.comparedIds.push(id);
          }
          renderP1Products();
          renderP1CompareTable();
        });
      });
    }

    function handleP1QuickBuy(productId, btnEl) {
      if (p1State.paymentInProgress) return;
      const prod = p1ProductsData.find(p => p.id === productId);
      if (!prod) return;
      const total = prod.price + prod.shipping;
      p1State.paymentInProgress = true;
      btnEl.disabled = true;
      btnEl.textContent = 'Procesando pago...';
      p1PaymentStatus.textContent = 'Procesando pago seguro de ' + prod.name + '... Botón bloqueado para evitar cobros duplicados.';

      setTimeout(() => {
        p1State.paymentInProgress = false;
        p1State.cartTotal = total;
        p1CartBtn.textContent = 'Carrito: S/ ' + total;
        btnEl.disabled = false;
        btnEl.textContent = 'Compra rápida (1 clic)';
        p1PaymentStatus.textContent = 'Último pedido confirmado: ' + prod.name + ' (Total S/ ' + total + ') — Llega mañana.';
        showBanner(
          p1PaymentFeedback,
          'Pago confirmado (#MC-8841) por S/ ' + total + ' sin cobro duplicado. Entrega mañana en ' + p1State.addresses[p1State.addressIndex] + '.',
          'feedback-success'
        );
      }, 900);
    }

    function renderP1CompareTable() {
      const sorted = [...p1ProductsData].sort((a, b) => {
        if (p1State.criteria === 'total') return (a.price + a.shipping) - (b.price + b.shipping);
        if (p1State.criteria === 'warranty') return b.warrantyMonths - a.warrantyMonths;
        return a.shipping - b.shipping;
      });
      const top = sorted[0];
      const reasonMap = {
        total: 'menor costo total (S/ ' + (top.price + top.shipping) + ' con envío incluido)',
        delivery: 'entrega garantizada mañana y envío inmediato',
        warranty: 'mayor garantía oficial (' + top.warrantyMonths + ' meses)'
      };
      p1AiReason.innerHTML = 'Sugerido: <strong>' + top.name + '</strong> por ' + reasonMap[p1State.criteria] + '.';

      p1CompareTbody.innerHTML = sorted.map((p, idx) => `
        <tr class="${idx === 0 ? 'best-row' : ''}">
          <td><strong>${p.name}</strong> ${idx === 0 ? '<span class="badge badge-urgent">Sugerido IA</span>' : ''}</td>
          <td>S/ ${p.price} + S/ ${p.shipping}</td>
          <td><strong>S/ ${p.price + p.shipping}</strong></td>
          <td>Llega mañana</td>
          <td>${p.warrantyMonths} meses</td>
        </tr>
      `).join('');
    }

    document.getElementById('p1-search-btn').addEventListener('click', () => {
      p1State.query = p1SearchInput.value;
      renderP1Products();
      showBanner(p1SearchFeedback, 'Resultados actualizados para "' + (p1State.query || 'todos los productos') + '".', 'feedback-info');
    });

    p1SearchInput.addEventListener('input', () => {
      p1State.query = p1SearchInput.value;
      renderP1Products();
    });

    document.getElementById('p1-photo-btn').addEventListener('click', () => {
      p1SearchInput.value = 'Audífonos';
      p1State.query = 'Audífonos';
      renderP1Products();
      showBanner(p1SearchFeedback, 'Búsqueda multimodal (IA): foto identificada como "Audífonos Bluetooth". Puedes editar el texto si deseas.', 'feedback-info');
    });

    document.querySelectorAll('#screen-p1 .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const key = chip.dataset.filter;
        p1State.filters[key] = !p1State.filters[key];
        chip.classList.toggle('active', p1State.filters[key]);
        renderP1Products();
      });
    });

    document.getElementById('p1-toggle-table-btn').addEventListener('click', () => {
      document.getElementById('p1-compare-table-wrap').classList.toggle('hidden');
      renderP1CompareTable();
    });

    document.getElementById('p1-edit-criteria-btn').addEventListener('click', () => {
      document.getElementById('p1-criteria-panel').classList.toggle('hidden');
    });

    document.getElementById('p1-criteria-select').addEventListener('change', (e) => {
      p1State.criteria = e.target.value;
      renderP1CompareTable();
      document.getElementById('p1-compare-table-wrap').classList.remove('hidden');
    });

    document.getElementById('p1-reset-catalog-btn').addEventListener('click', () => {
      p1State.query = '';
      p1SearchInput.value = '';
      p1State.filters = { tomorrow: false, verified: false, freeShip: false, warranty: false };
      document.querySelectorAll('#screen-p1 .chip').forEach(c => c.classList.remove('active'));
      renderP1Products();
      showBanner(p1SearchFeedback, 'Mostrando el catálogo completo sin filtros activos.', 'feedback-info');
    });

    document.getElementById('p1-disable-ai-btn').addEventListener('click', () => {
      document.getElementById('p1-ai-active-content').classList.add('hidden');
      document.getElementById('p1-ai-disabled-content').classList.remove('hidden');
    });
    document.getElementById('p1-enable-ai-btn').addEventListener('click', () => {
      document.getElementById('p1-ai-disabled-content').classList.add('hidden');
      document.getElementById('p1-ai-active-content').classList.remove('hidden');
    });

    p1AddrBtn.addEventListener('click', () => {
      p1State.addressIndex = (p1State.addressIndex + 1) % p1State.addresses.length;
      const addr = p1State.addresses[p1State.addressIndex];
      p1AddrBtn.textContent = 'Entrega: ' + addr.split(' (')[0];
      p1SavedAddress.textContent = 'Dirección guardada: ' + addr;
    });

    p1CartBtn.addEventListener('click', () => {
      document.getElementById('p1-status-box').scrollIntoView({ behavior: 'smooth' });
    });

    document.querySelectorAll('[data-p1-scroll]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#screen-p1 .nav-pill').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.p1Scroll).scrollIntoView({ behavior: 'smooth' });
      });
    });

    // =========================================================
    // PANTALLA 2: ADULTOS MAYORES Y POCA EXPERIENCIA
    // =========================================================
    let p2FontScale = 100;
    let p2Step = 2;
    const p2Scalable = document.getElementById('p2-scalable-area');
    const p2AddressInput = document.getElementById('p2-address-input');
    const p2TranscriptText = document.getElementById('p2-transcript-text');
    const p2Step2Feedback = document.getElementById('p2-step2-feedback');
    const p2SummaryAddr = document.getElementById('p2-summary-address');

    function setP2Step(step) {
      p2Step = step;
      const labels = {
        1: 'Paso 1 de 3: Revisa tu producto',
        2: 'Paso 2 de 3: Dirección de entrega',
        3: 'Paso 3 de 3: Confirmar y pagar'
      };
      document.getElementById('p2-step-label').textContent = labels[step];
      [1, 2, 3].forEach(n => {
        document.getElementById('p2-step-' + n + '-card').style.display = (n === step) ? 'block' : 'none';
        const pill = document.getElementById('p2-pill-' + n);
        pill.classList.remove('active', 'done');
        if (n < step) pill.classList.add('done');
        if (n === step) pill.classList.add('active');
      });
      p2SummaryAddr.textContent = p2AddressInput.value.trim() || 'Sin dirección ingresada';
    }

    document.querySelectorAll('[data-p2-step]').forEach(el => {
      el.addEventListener('click', () => setP2Step(Number(el.dataset.p2Step)));
    });

    document.getElementById('p2-go-step3-btn').addEventListener('click', () => {
      if (!p2AddressInput.value.trim()) {
        showBanner(p2Step2Feedback, 'Por favor escribe o dicta tu dirección antes de continuar.', 'feedback-warn');
        p2AddressInput.focus();
        return;
      }
      setP2Step(3);
    });

    document.getElementById('p2-font-inc').addEventListener('click', () => {
      p2FontScale = Math.min(130, p2FontScale + 10);
      p2Scalable.style.fontSize = p2FontScale + '%';
    });
    document.getElementById('p2-font-dec').addEventListener('click', () => {
      p2FontScale = Math.max(95, p2FontScale - 10);
      p2Scalable.style.fontSize = p2FontScale + '%';
    });

    document.getElementById('p2-help-btn').addEventListener('click', () => {
      document.getElementById('p2-help-banner').classList.toggle('show');
    });

    document.getElementById('p2-voice-btn').addEventListener('click', () => {
      const btn = document.getElementById('p2-voice-btn');
      btn.disabled = true;
      btn.textContent = 'Escuchando tu voz...';
      p2TranscriptText.textContent = 'Escuchando...';
      setTimeout(() => {
        p2TranscriptText.textContent = '"Av. Javier Prado 1234, San Isidro"';
        btn.disabled = false;
        btn.textContent = 'Hablar ahora (Voz)';
      }, 700);
    });

    document.getElementById('p2-confirm-voice-btn').addEventListener('click', () => {
      p2AddressInput.value = 'Av. Javier Prado 1234, San Isidro';
      setP2Step(2);
      showBanner(p2Step2Feedback, 'Tu dirección se guardó correctamente. Revísala con calma antes de continuar.', 'feedback-success');
    });

    document.getElementById('p2-fix-voice-btn').addEventListener('click', () => {
      setP2Step(2);
      p2AddressInput.focus();
      p2AddressInput.select();
    });

    document.getElementById('p2-keyboard-btn').addEventListener('click', () => {
      setP2Step(2);
      p2AddressInput.focus();
    });

    document.getElementById('p2-disable-ai-btn').addEventListener('click', () => {
      document.getElementById('p2-ai-active').classList.add('hidden');
      document.getElementById('p2-ai-disabled').classList.remove('hidden');
    });
    document.getElementById('p2-enable-ai-btn').addEventListener('click', () => {
      document.getElementById('p2-ai-disabled').classList.add('hidden');
      document.getElementById('p2-ai-active').classList.remove('hidden');
    });

    document.getElementById('p2-final-pay-btn').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Confirmando compra...';
      setTimeout(() => {
        btn.textContent = 'Compra confirmada ✓';
        showBanner(
          document.getElementById('p2-pay-feedback'),
          'Tu compra (#MC-9021) fue confirmada con éxito. Llegará mañana a: ' + p2AddressInput.value.trim(),
          'feedback-success'
        );
      }, 700);
    });

    document.getElementById('p2-goto-return').addEventListener('click', () => {
      document.getElementById('p2-return-box').scrollIntoView({ behavior: 'smooth' });
      document.getElementById('p2-return-flow').classList.remove('hidden');
    });
    document.getElementById('p2-open-return-btn').addEventListener('click', () => {
      document.getElementById('p2-return-flow').classList.toggle('hidden');
    });
    document.getElementById('p2-confirm-return-btn').addEventListener('click', () => {
      const reason = document.getElementById('p2-return-reason').value;
      showBanner(
        document.getElementById('p2-return-feedback'),
        'Devolución registrada ("' + reason + '"). Recojo gratis programado mañana y reembolso automático garantizado.',
        'feedback-success'
      );
    });

    // =========================================================
    // PANTALLA 3: EMPRENDEDORES Y PEQUEÑOS COMERCIANTES
    // =========================================================
    const p3State = {
      orders: [
        { id: 1042, product: 'Audífonos Pro', stock: 2, status: 'Por empacar', delivery: 'Hoy' },
        { id: 1043, product: 'Mouse Ergonómico', stock: 5, status: 'Por empacar', delivery: 'Hoy' },
        { id: 1044, product: 'Cargador USB-C 65W', stock: 1, status: 'Por empacar', delivery: 'Hoy' }
      ],
      pendingMessages: 1,
      onboardingDone: 2
    };

    const p3OrdersList = document.getElementById('p3-orders-list');
    const p3OrdersFeedback = document.getElementById('p3-orders-feedback');

    function updateP3Kpis() {
      const toDispatch = p3State.orders.filter(o => o.status !== 'Enviado').length;
      const lowStock = p3State.orders.filter(o => o.stock <= 2).length;
      document.getElementById('p3-kpi-dispatch').textContent = toDispatch + ' hoy';
      document.getElementById('p3-kpi-stock').textContent = lowStock + ' prod.';
      document.getElementById('p3-kpi-msg').textContent = p3State.pendingMessages + ' pend.';
    }

    function renderP3Orders() {
      p3OrdersList.innerHTML = p3State.orders.map(o => `
        <div class="order-item">
          <div>
            <strong>Pedido #${o.id} — ${o.product}</strong>
            <span class="badge ${o.stock <= 2 ? 'badge-urgent' : 'badge-verified'}" style="margin-left:6px;">Stock: ${o.stock}</span>
            <div class="section-sub" style="margin-top:4px;">Estado: <strong>${o.status}</strong> | Entrega estimada: ${o.delivery}</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-cta p3-ship-btn" type="button" data-id="${o.id}" ${o.status === 'Enviado' || o.stock === 0 ? 'disabled' : ''}>
              ${o.status === 'Enviado' ? 'Enviado ✓' : 'Confirmar envío'}
            </button>
            <button class="btn p3-restock-btn" type="button" data-id="${o.id}">+5 stock</button>
          </div>
        </div>
      `).join('');

      p3OrdersList.querySelectorAll('.p3-ship-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const order = p3State.orders.find(x => x.id === Number(btn.dataset.id));
          if (!order || order.stock <= 0) return;
          order.status = 'Enviado';
          renderP3Orders();
          updateP3Kpis();
          showBanner(p3OrdersFeedback, 'Envío confirmado para Pedido #' + order.id + '. El comprador fue notificado.', 'feedback-success');
        });
      });

      p3OrdersList.querySelectorAll('.p3-restock-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const order = p3State.orders.find(x => x.id === Number(btn.dataset.id));
          if (!order) return;
          order.stock += 5;
          renderP3Orders();
          updateP3Kpis();
          showBanner(p3OrdersFeedback, 'Stock actualizado: ' + order.product + ' ahora tiene ' + order.stock + ' unidades.', 'feedback-info');
        });
      });
    }

    document.getElementById('p3-toggle-guide-btn').addEventListener('click', () => {
      document.getElementById('p3-guide-details').classList.toggle('hidden');
    });

    const p3DraftView = document.getElementById('p3-draft-view');
    const p3DraftEdit = document.getElementById('p3-draft-edit');
    const p3AiFeedback = document.getElementById('p3-ai-feedback');

    document.getElementById('p3-edit-btn').addEventListener('click', () => {
      p3DraftView.classList.toggle('hidden');
      p3DraftEdit.classList.toggle('hidden');
      if (!p3DraftEdit.classList.contains('hidden')) p3DraftEdit.focus();
    });

    document.getElementById('p3-approve-btn').addEventListener('click', () => {
      const msg = p3DraftEdit.value.trim();
      p3DraftView.textContent = '"' + msg + '"';
      p3DraftView.classList.remove('hidden');
      p3DraftEdit.classList.add('hidden');
      p3State.pendingMessages = 0;
      updateP3Kpis();
      showBanner(p3AiFeedback, 'Respuesta aprobada y enviada al cliente #1042 con tu autorización.', 'feedback-success');
    });

    document.getElementById('p3-reject-btn').addEventListener('click', () => {
      showBanner(p3AiFeedback, 'Borrador descartado. Puedes responder manualmente cuando gustes.', 'feedback-info');
    });

    document.getElementById('p3-disable-ai-btn').addEventListener('click', () => {
      document.getElementById('p3-ai-active').classList.add('hidden');
      document.getElementById('p3-ai-disabled').classList.remove('hidden');
    });
    document.getElementById('p3-enable-ai-btn').addEventListener('click', () => {
      document.getElementById('p3-ai-disabled').classList.add('hidden');
      document.getElementById('p3-ai-active').classList.remove('hidden');
    });

    document.getElementById('p3-open-publish-btn').addEventListener('click', () => {
      document.getElementById('p3-publish-form').classList.toggle('hidden');
    });
    document.getElementById('p3-cancel-publish-btn').addEventListener('click', () => {
      document.getElementById('p3-publish-form').classList.add('hidden');
    });
    document.getElementById('p3-open-terms-btn').addEventListener('click', () => {
      document.getElementById('p3-terms-box').classList.toggle('hidden');
    });

    document.getElementById('p3-publish-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('p3-prod-name').value.trim();
      const price = Number(document.getElementById('p3-prod-price').value);
      const stock = Number(document.getElementById('p3-prod-stock').value);
      const fb = document.getElementById('p3-publish-feedback');

      if (!name || price <= 0 || stock < 1) {
        showBanner(fb, 'Completa nombre, precio válido y stock mínimo de 1 unidad.', 'feedback-warn');
        return;
      }

      const newId = 1045 + p3State.orders.length;
      p3State.orders.unshift({ id: newId, product: name + ' (S/ ' + price + ')', stock, status: 'Publicado', delivery: 'Disponible' });
      p3State.onboardingDone = 3;
      document.getElementById('p3-guide-status').textContent = 'Guía inicial: Requisitos y comisiones claras (3/3 completados ✓)';
      document.getElementById('p3-step3-status').textContent = 'Completado ✓';
      renderP3Orders();
      updateP3Kpis();
      e.target.reset();
      document.getElementById('p3-publish-form').classList.add('hidden');
      showBanner(p3OrdersFeedback, 'Producto "' + name + '" publicado con ' + stock + ' unidades en stock.', 'feedback-success');
    });

    document.querySelectorAll('[data-p3-scroll]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#screen-p3 .nav-pill').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.p3Scroll).scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Inicialización
    renderP1Products();
    renderP1CompareTable();
    renderP3Orders();
    updateP3Kpis();
