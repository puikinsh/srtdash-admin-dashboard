// Native demos. Files and photo previews live only in this tab.
(() => {
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const t = (en, es, ar) => ({ es, ar })[document.documentElement.lang] || en;
  const local = t(
    'Demo · This browser only',
    'Demo · Solo en este navegador',
    'تجربة · هذا المتصفح فقط',
  );
  function load(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem('srtdash.' + key)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem('srtdash.' + key, JSON.stringify(value));
      return true;
    } catch {
      window.alert(
        t(
          'Browser storage unavailable',
          'No se puede guardar en el navegador',
          'تعذر الحفظ في المتصفح',
        ),
      );
      return false;
    }
  }
  function action(el, fn) {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.onclick = (event) => {
      event.preventDefault();
      fn();
    };
    el.onkeydown = (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        el.click();
      }
    };
  }
  function show(el, text) {
    el.textContent = text;
    el.translate = false;
    el.style.overflowWrap = 'anywhere';
  }
  function download(name, file) {
    const link = document.createElement('a');
    link.download = name;
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }
  function files() {
    const folders = all('.fm-folder-tree a');
    const zone = one('.fm-upload-zone');
    const grid = one('#fm-grid-view');
    const table = one('#fm-list-view tbody');
    const first = table.firstElementChild.cloneNode(true);
    const card = grid.firstElementChild.cloneNode(true);
    const trash = load('file-trash', []);
    const items = all('tr', table).map((row, i) => {
      const name = row.cells[0].textContent.trim();
      return {
        row,
        card: grid.children[i],
        name,
        folder: [1, 2, 1, 1, 3, 1, 1, 1][i],
        deleted: trash.includes(name),
      };
    });
    let folder = 0;
    const matches = (item, i) =>
      i === 5 ? item.deleted : !item.deleted && (!i || item.folder === i);
    const empty = document.createElement('p');
    empty.className = 'text-center text-muted';
    empty.textContent = t('Folder is empty', 'Carpeta vacía', 'المجلد فارغ');
    zone.after(empty);
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.hidden = true;
    zone.append(input);
    const hint = document.createElement('small');
    hint.textContent = t(
      'Local previews until reload · Sample downloads are text summaries',
      'Vista previa hasta recargar · Las muestras son resúmenes de texto',
      'معاينات محلية حتى إعادة التحميل · التنزيلات التجريبية ملخصات نصية',
    );
    zone.append(hint);
    const remove = t('Move to trash', 'Mover a la papelera', 'نقل إلى المهملات');
    const restore = t('Restore', 'Restaurar', 'استعادة');
    function render() {
      folders.forEach((link, i) => {
        link.parentNode.classList.toggle('active', i === folder);
        one('.badge', link).textContent = items.filter((item) => matches(item, i)).length;
      });
      one('.card-header h4', grid.closest('.card')).textContent =
        folders[folder].childNodes[1].textContent.trim();
      empty.hidden = items.some((item) => matches(item, folder));
      for (const item of items) {
        const { row, card, name, file, deleted } = item;
        const hidden = !matches(item, folder);
        row.classList.toggle('d-none', hidden);
        card.classList.toggle('d-none', hidden);
        const [get, discard] = all('a', row);
        const title = deleted ? restore : remove;
        const open = () =>
          download(
            file ? name : name + '.txt',
            file ||
              new Blob([[name, row.cells[1].textContent, row.cells[2].textContent].join('\n')], {
                type: 'text/plain',
              }),
          );
        const move = () => {
          item.deleted = !item.deleted;
          if (!file)
            save(
              'file-trash',
              items.filter((f) => !f.file && f.deleted).map((f) => f.name),
            );
          render();
        };
        get.setAttribute('aria-label', t('Download', 'Descargar', 'تنزيل') + ' ' + name);
        discard.setAttribute('aria-label', title + ' ' + name);
        one('i', discard).className = deleted
          ? 'fa-solid fa-rotate-left'
          : 'fa-solid fa-trash text-danger';
        action(get, open);
        action(discard, move);
        const tile = one('.fm-file-card', card);
        tile.title = deleted ? restore : get.getAttribute('aria-label');
        action(tile, deleted ? move : open);
      }
    }
    function add(list) {
      for (const file of list) {
        const row = first.cloneNode(true);
        const tile = card.cloneNode(true);
        const folder = { image: 2, video: 3, audio: 4 }[file.type.split('/')[0]] || 1;
        const icon = ['', 'file', 'file-image', 'file-video', 'file-audio'][folder];
        one('i', tile).className = 'fa-solid fa-' + icon + ' fa-3x mb-3';
        show(row.cells[0], file.name);
        show(row.cells[1], (file.size / 1024).toFixed(1) + ' KB');
        show(row.cells[2], new Date(file.lastModified).toLocaleDateString());
        show(one('h6', tile), file.name);
        show(one('small', tile), row.cells[1].textContent + ' · ' + row.cells[2].textContent);
        table.prepend(row);
        grid.prepend(tile);
        items.unshift({
          name: file.name,
          file,
          folder,
          row,
          card: tile,
          deleted: false,
        });
      }
      input.value = '';
      folder = 0;
      render();
    }
    input.onchange = () => add(input.files);
    action(one('a', zone), () => input.click());
    one('.fm-folder-tree').closest('.card').querySelector('button').onclick = () => input.click();
    zone.ondragover = (e) => e.preventDefault();
    zone.ondrop = (e) => {
      e.preventDefault();
      add(e.dataTransfer.files);
    };
    folders.forEach((link, i) =>
      action(link, () => {
        folder = i;
        render();
      }),
    );
    render();
  }
  function chat() {
    const contacts = all('.chat-contact-item');
    const thread = one('.chat-messages');
    const card = thread.closest('.card');
    const header = one('.card-header', card);
    const form = one('form', card);
    const input = one('input', form);
    const [attach, emoji] = all('button', form);
    const [voice, video, more] = all('button', header);
    const original = [...thread.children];
    const incoming = one('.chat-message-received', thread);
    const outgoing = one('.chat-message-sent', thread);
    const messages = load('chat', {});
    const drafts = load('chat-drafts', {});
    input.value = drafts[0] || '';
    input.addEventListener('input', () => {
      drafts[current] = input.value;
      save('chat-drafts', drafts);
    });
    const names = contacts.map((c) => one('h6', c).textContent.trim());
    const previews = contacts.map((c) => one('small', c).textContent.trim());
    let current = 0;
    const search = one('input', contacts[0].closest('.card'));
    const file = document.createElement('input');
    file.type = 'file';
    file.hidden = true;
    form.append(file);
    const hint = document.createElement('small');
    hint.className = 'text-muted';
    hint.textContent = local;
    form.after(hint);
    const query = new URLSearchParams(location.search);
    const requested = query.get('chat');
    function messageActions(el, id) {
      const text = one('p', el);
      if (!text) return;
      const holder = document.createElement('div');
      holder.dataset.flowMessage = JSON.stringify({
        kind: 'chat', threadId: String(current), messageId: id, title: text.textContent.trim(),
      });
      el.append(holder);
      el.dataset.chatMessage = id;
    }
    original.filter((el) => one('.chat-bubble', el)).forEach((el, i) =>
      messageActions(el, 'sample' + i),
    );
    function bubble(model, content, time, id) {
      const el = model.cloneNode(true);
      one('[data-flow-message]', el)?.remove();
      show(one('p', el), content);
      messageActions(el, id);
      show(one('small', el), time);
      thread.append(el);
    }
    function select(i) {
      drafts[current] = input.value;
      current = i;
      input.value = drafts[i] || '';
      const contact = contacts[i];
      contacts.forEach((c, j) => c.classList.toggle('active', i === j));
      show(one('h6', header), names[i]);
      one('picture', header).replaceWith(one('picture', contact).cloneNode(true));
      one('.chat-status-dot', header).style.background = one(
        '.chat-status-dot',
        contact,
      ).style.background;
      one('small', header).textContent = local;
      thread.replaceChildren();
      if (!i) thread.append(...original);
      else bubble(incoming, previews[i], one('small.ms-2', contact)?.textContent || '', 'sample0');
      (messages[i] || []).forEach((entry, index) =>
        bubble(outgoing, entry.text, entry.time, entry.id || 'sent' + index),
      );
      thread.scrollTop = thread.scrollHeight;
    }
    contacts.forEach((contact, i) => {
      const last = messages[i]?.at(-1);
      if (last) show(one('small', contact), last.text);
      action(contact, () => {
        select(i);
        history.replaceState(history.state, '', '?contact=' + i);
        if (matchMedia('(max-width:991px)').matches) card.scrollIntoView({ block: 'center' });
      });
    });
    search.oninput = () =>
      contacts.forEach((contact, i) =>
        contact.classList.toggle(
          'd-none',
          !names[i].toLowerCase().includes(search.value.trim().toLowerCase()),
        ),
      );
    form.onsubmit = (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      (messages[current] ??= []).push({
        id: crypto.randomUUID?.() || Date.now().toString(36),
        text,
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
      save('chat', messages);
      show(one('small', contacts[current]), text);
      input.value = '';
      delete drafts[current];
      save('chat-drafts', drafts);
      select(current);
      input.focus();
    };
    attach.onclick = () => file.click();
    file.onchange = () => {
      if (file.files.length) input.value += ' 📎 ' + file.files[0].name;
      file.value = '';
      input.focus();
    };
    emoji.onclick = () => {
      input.setRangeText('🙂', input.selectionStart, input.selectionEnd, 'end');
      input.focus();
    };
    [voice, video].forEach((button) => {
      button.onclick = () => {
        const note = button.title + ' · ' + names[current];
        input.value =
          note +
          ' — ' +
          t('When are you available?', '¿Cuándo estás disponible?', 'متى تكون متاحًا؟');
        input.focus();
      };
    });
    more.title = t('Export chat', 'Exportar chat', 'تصدير المحادثة');
    more.onclick = () => {
      const copy = thread.cloneNode(true);
      all('[data-flow-message]', copy).forEach((holder) => holder.remove());
      download(
        'chat.txt',
        new Blob([names[current] + '\n' + copy.textContent.trim()], {
          type: 'text/plain',
        }),
      );
    };
    const contact = Number(query.get('contact'));
    select(Number.isInteger(contact) && contacts[contact] ? contact : 0);
    if (requested) {
      const selected = all('[data-chat-message]', thread).find((el) =>
        el.dataset.chatMessage === requested,
      );
      if (selected) {
        selected.tabIndex = -1;
        selected.classList.add('border', 'border-primary', 'rounded', 'p-2');
        selected.focus({ preventScroll: true });
        selected.scrollIntoView({ block: 'center' });
      }
    }
  }
  function profile() {
    const form = one('#general form') || one('#main-content form');
    const fields = all('input[id],select,textarea', form);
    const data = load('profile', {});
    const note = document.createElement('small');
    note.className = 'text-muted d-block my-2';
    note.setAttribute('role', 'status');
    note.textContent = local;
    form.append(note);
    function reflect() {
      fields.forEach((field) => {
        if (data[field.id] !== undefined) field.value = data[field.id];
      });
      const heading = one('#main-content h3');
      if (heading && data.fullName) show(heading, data.fullName);
      const values = [
        data.fullName,
        data.email,
        data.phone,
        [data.city, data.country].filter(Boolean).join(', '),
      ];
      all('#main-content .list-group-item strong').forEach((el, i) => {
        if (values[i]) show(el, values[i]);
      });
    }
    reflect();
    form.onsubmit = (e) => {
      e.preventDefault();
      fields.forEach((field) => {
        data[field.id] = field.value.trim();
      });
      if (one('#fullName')) {
        const [first, ...rest] = data.fullName.split(/\s+/);
        data.firstName = first;
        data.lastName = rest.join(' ');
      } else data.fullName = [data.firstName, data.lastName].filter(Boolean).join(' ');
      if (save('profile', data)) {
        reflect();
        note.textContent = '✓ ' + local;
      }
    };
    if (!one('#general')) return;
    const photo = one('#general img');
    const browse = document.createElement('input');
    browse.type = 'file';
    browse.accept = 'image/png,image/jpeg,image/webp';
    browse.hidden = true;
    photo.after(browse);
    one('#general button[type="button"]').onclick = () => browse.click();
    browse.onchange = () => {
      const file = browse.files[0];
      if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return;
      one('source', photo.parentNode)?.remove();
      const url = URL.createObjectURL(file);
      photo.onload = () => URL.revokeObjectURL(url);
      photo.src = url;
      note.textContent = t(
        'Photo preview until reload',
        'Vista previa hasta recargar',
        'معاينة الصورة حتى إعادة التحميل',
      );
    };
    all('#notifications input').forEach((field) => {
      field.checked = load(field.id, field.checked);
      field.onchange = () => save(field.id, field.checked);
    });
    const security = one('#security');
    const warning = document.createElement('p');
    warning.className = 'text-muted';
    warning.textContent = t(
      'Preview only · Use fictional data. Account security requires a connected service.',
      'Vista previa · Usa datos ficticios. La seguridad requiere un servicio conectado.',
      'معاينة فقط · استخدم بيانات وهمية. يلزم ربط خدمة لإدارة الأمان.',
    );
    security.prepend(warning);
    const demo = one('form', security);
    const fieldsPassword = all('[type=password]', demo);
    fieldsPassword.forEach((el) => {
      el.required = true;
      el.autocomplete = 'off';
    });
    demo.onsubmit = (e) => {
      e.preventDefault();
      const [, password, confirm] = fieldsPassword;
      if (password.value !== confirm.value) {
        confirm.setCustomValidity(
          t('Passwords do not match', 'Las contraseñas no coinciden', 'كلمتا المرور مختلفتان'),
        );
        confirm.reportValidity();
        confirm.oninput = () => confirm.setCustomValidity('');
        return;
      }
      demo.reset();
      window.alert(warning.textContent);
    };
    one('#switch2fa').onchange = (e) => {
      e.target.checked = false;
      window.alert(warning.textContent);
    };
    one('#security .btn-outline-danger').onclick = () => window.alert(warning.textContent);
    one('#billing button').onclick = () => location.assign('pricing.html');
    one('#billing a').href = 'index.html?tool=billing';
  }
  function tasks() {
    const items = all('.widget-todo-item');
    const list = items[0].parentNode;
    const tasks = load(
      'tasks',
      items.map((el) => ({
        title: one('p', el).textContent.trim(),
        done: one('input', el).checked,
      })),
    );
    const template = items.at(-1).cloneNode(true);
    function bind(task, i) {
      const el = items[i] || template.cloneNode(true);
      if (!items[i]) list.append(el);
      const label = one('p', el),
        box = one('input', el);
      show(label, task.title);
      box.setAttribute('aria-label', task.title);
      const reflect = () => {
        box.checked = task.done;
        label.classList.toggle('text-decoration-line-through', task.done);
        label.classList.toggle('text-muted', task.done);
        if (task.changed || !items[i])
          one('small', el).textContent = task.done
            ? t('Completed', 'Completada', 'مكتملة')
            : t('Open', 'Pendiente', 'مفتوحة');
      };
      box.onchange = () => {
        task.done = box.checked;
        task.changed = true;
        save('tasks', tasks);
        reflect();
      };
      reflect();
    }
    tasks.forEach(bind);
    one('button', list.closest('.card')).onclick = () => {
      const title = window.prompt(t('New task', 'Nueva tarea', 'مهمة جديدة'))?.trim();
      if (!title) return;
      const task = { title, done: false };
      bind(task, tasks.length);
      tasks.push(task);
      save('tasks', tasks);
    };
    one('.card-header a[href="#"]', one('#main-content')).href = 'index2.html';
  }
  if (one('#fm-grid-view')) files();
  if (one('.chat-messages')) chat();
  if (one('#general form,#firstName')) profile();
  if (one('.widget-todo-item')) tasks();
})();
