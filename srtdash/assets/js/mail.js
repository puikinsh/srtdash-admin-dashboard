// Use the original list rows as fixtures. Keep changes and outgoing text in
// this browser.
(() => {
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const t = (en, es, ar) => ({ es, ar })[document.documentElement.lang] || en;
  const params = new URLSearchParams(location.search);
  const folder = params.get('folder') || 'inbox';
  const notice = t(
    'Demo · Saved on this device only.',
    'Demo · Guardado solo aquí.',
    'تجريبي · يُحفظ على هذا الجهاز فقط.',
  );
  const storageKey = 'srtdash.mail.v1';
  const folders = ['inbox', 'sent', 'drafts', 'stars', 'spam', 'trash'];
  const inbox = 'email.html';
  const folderUrl = (name) => inbox + '?folder=' + encodeURIComponent(name);
  const links = all('.email-folder-list a,.email-folder-list ~ ul a');
  const labelLinks = links.slice(folders.length);
  const labelNames = labelLinks.map((link) => link.textContent.trim());
  const rows = all('.email-item');
  let messages = [];
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(data)) messages = data;
  } catch {
    /* Continue with sample data. */
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
      return true;
    } catch {
      window.alert(
        t(
          'Browser storage unavailable. Changes were not saved.',
          'No se pudo guardar en el navegador.',
          'تعذر حفظ التغييرات في المتصفح.',
        ),
      );
      return false;
    }
  }
  function matches(message, name) {
    if (message.folder === name) return true;
    if (['trash', 'spam'].includes(message.folder)) return false;
    if (name === 'stars') return message.star;
    return message.labels.includes(name);
  }
  const names = [...folders, ...labelNames.map((_, i) => 'label' + i)];
  links.forEach((link, index) => {
    link.href = folderUrl(names[index]);
    link.parentElement.classList.toggle('active', folder === names[index]);
    link.classList.toggle('active', folder === names[index]);
    if (folder === names[index]) link.setAttribute('aria-current', 'page');
  });
  const archive = document.createElement('a');
  archive.className = links.at(-1).className.replace('active', '');
  archive.href = folderUrl('archive');
  archive.textContent = t('Archive', 'Archivo', 'الأرشيف');
  const archiveItem = document.createElement('li');
  archiveItem.append(archive);
  links[folders.length - 1].parentElement.after(archiveItem);
  function counts() {
    links.slice(0, folders.length).forEach((link, index) => {
      const badge = one('.badge', link);
      if (badge && messages.length)
        badge.textContent = messages.filter((message) => matches(message, names[index])).length;
    });
  }
  function change(action, items) {
    if (action === 'refresh') {
      location.reload();
      return false;
    }
    if (!items.length) return false;
    let label;
    if (action === 'label') {
      const index = Number(
        window.prompt(labelNames.map((name, i) => i + 1 + '. ' + name).join('\n')),
      );
      if (!Number.isInteger(index) || !labelNames[index - 1]) return false;
      label = 'label' + (index - 1);
    }
    for (const item of items) {
      switch (action) {
        case 'read':
          item.read = true;
          break;
        case 'unread':
          item.read = false;
          break;
        case 'star':
          item.star = !item.star;
          break;
        case 'addStar':
          item.star = true;
          break;
        case 'label':
          item.labels = [label];
          break;
        case 'block':
          messages
            .filter((m) => m.address === item.address)
            .forEach((m) => {
              m.folder = 'spam';
            });
          break;
        default:
          if (item.folder === action) item.folder = item.previous || 'inbox';
          else {
            item.previous = item.folder;
            item.folder = action;
          }
      }
    }
    return save();
  }
  const currentId = params.get('message');
  const display = (target, value) => {
    target.translate = false;
    target.textContent = value || '—';
    target.style.overflowWrap = 'anywhere';
  };
  if (rows.length) {
    const container = rows[0].parentNode;
    const master = one('#selectAll');
    const toolbar = master.closest('.card-header');
    const actions = ['refresh', 'archive', 'trash'];
    const tools = all('button:not(.dropdown-toggle), .dropdown-item', toolbar);
    const count = one('.col-lg-9 .card-header small');
    const chosen = new Set();
    const filters = document.createElement('div');
    filters.className = 'd-flex align-items-center gap-2 px-3 py-2';
    const unread = document.createElement('input');
    unread.type = 'checkbox';
    const label = document.createElement('label');
    label.className = 'mb-0';
    label.append(unread, ' ' + t('Unread only', 'Solo sin leer', 'غير المقروءة فقط'));
    unread.onchange = () => render();
    const undo = document.createElement('button');
    undo.type = 'button';
    undo.className = 'btn btn-sm btn-outline-primary';
    undo.textContent = t('Undo', 'Deshacer', 'تراجع');
    undo.hidden = true;
    filters.append(label, undo);
    toolbar.after(filters);
    function parts(row) {
      return {
        sender: one('.min-width-0 > .me-3', row),
        subject: one('.text-truncate > :first-child', row),
        body: one('.text-truncate > :last-child', row),
        star: one('.email-star', row),
        date: one('small', row),
        checkbox: one('input', row),
      };
    }
    rows.forEach((row, i) => {
      const id = 'sample' + i;
      if (messages.some((item) => item.id === id)) return;
      messages.push(window.SRTdash.sampleMail(row, i));
    });
    save();
    const updateSelection = () => {
      master.checked =
        chosen.size > 0 && chosen.size === all('input[type="checkbox"]', container).length;
      master.indeterminate = chosen.size > 0 && !master.checked;
      tools.forEach((tool, i) => {
        if (!actions[i] || actions[i] === 'refresh') return;
        tool.classList.toggle('disabled', !chosen.size);
        tool.setAttribute('aria-disabled', String(!chosen.size));
      });
    };
    function render() {
      counts();
      chosen.clear();
      const filtered = messages.filter((item) => (!unread.checked || !item.read) && matches(item, folder));
      const total = filtered.length;
      count.textContent = String(total);
      container.replaceChildren();
      if (!total) {
        const empty = document.createElement('p');
        empty.className = 'text-muted p-3';
        empty.textContent = t('No messages', 'Sin mensajes', 'لا توجد رسائل');
        container.append(empty);
      }
      filtered.forEach((item) => {
        const row = (rows[item.sample] || rows[0]).cloneNode(true);
        const { sender, subject, body, star, date, checkbox } = parts(row);
        const draft = item.folder === 'drafts';
        row.classList.toggle('unread', !item.read);
        for (const el of [sender, subject]) el.classList.toggle('fw-bold', !item.read);
        if (item.sample === undefined) {
          display(sender, item.name);
          display(subject, item.subject);
          display(body, item.body.slice(0, 100));
          display(date, item.date);
          one('img,.email-attachment', row)?.remove();
        }
        checkbox.checked = false;
        checkbox.setAttribute('aria-label', item.subject || '—');
        checkbox.onchange = () => {
          if (checkbox.checked) chosen.add(item);
          else chosen.delete(item);
          updateSelection();
        };
        star.tabIndex = 0;
        star.setAttribute('role', 'button');
        star.setAttribute('aria-label', t('Star', 'Destacar', 'تمييز'));
        star.setAttribute('aria-pressed', String(item.star));
        star.style.cursor = 'pointer';
        star.classList.toggle('text-warning', item.star);
        star.classList.toggle('starred', item.star);
        star.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (change('star', [item])) render();
        };
        star.onkeydown = (e) => {
          if (['Enter', ' '].includes(e.key)) {
            e.preventDefault();
            star.click();
          }
        };

        star.classList.toggle('fa-solid', !!item.star);
        star.classList.toggle('fa-regular', !item.star);
        const link = document.createElement('a');
        link.href =
          'email.html?message=' + encodeURIComponent(item.id) + (draft ? '' : '&reply=reply');
        link.className = 'text-reset';
        subject.replaceWith(link);
        link.append(subject);
        row.style.cursor = 'pointer';
        row.onclick = (e) => {
          if (!e.target.closest('input,a,.email-star')) link.click();
        };

        container.append(row);
      });
      updateSelection();
    }
    master.setAttribute('aria-label', t('Select all', 'Seleccionar todo', 'تحديد الكل'));
    master.onchange = () => {
      const checked = master.checked;
      all('input[type="checkbox"]', container).forEach((box) => {
        box.checked = checked;
        box.onchange();
      });
    };
    tools.forEach((tool, i) => {
      if (!actions[i]) return;
      tool.addEventListener('click', (event) => {
        event.preventDefault();
        const items = [...chosen];
        if (!change(actions[i], items)) return;
        if (actions[i] === 'archive' && folder !== 'archive') {
          undo.hidden = false;
          undo.onclick = () => {
            const archived = items.filter(item => item.folder === 'archive');
            if (archived.length) change('archive', archived);
            undo.hidden = true;
            render();
          };
        }
        render();
      });
    });

    render();
  }
  counts();
  const selected = messages.find((item) => item.id === currentId);
  let savedDraft = selected?.folder === 'drafts' ? selected : null;
  function write(draft, values, automatic = false) {
    const item = {
      ...values,
      id: savedDraft?.id || crypto.randomUUID?.() || Date.now().toString(36),
      read: true,
      star: false,
      date: new Date().toLocaleDateString(document.documentElement.lang),
      folder: draft ? 'drafts' : 'sent',
      draft,
      name: values.address,
    };
    // Merge the edited draft into the latest mailbox so other tabs keep their messages.
    try {
      const current = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(current)) messages = current;
    } catch { /* save() reports if the browser blocks storage. */ }
    if (savedDraft) messages = messages.filter((m) => m.id !== savedDraft.id);
    messages.unshift(item);
    if (!save()) return;
    if (automatic) {
      if (!savedDraft) history.replaceState(history.state, '', '?message=' + encodeURIComponent(item.id));
      savedDraft = item;
    } else location.assign(folderUrl(item.folder));
  }
  const form = one('#composeModal form');
  if (form) {
    const to = one('#emailTo'),
      subject = one('#emailSubject');
    const body = one('textarea', form);
    const info = document.createElement('small');
    info.className = 'text-muted d-block mb-2';
    info.textContent = notice;
    form.prepend(info);
    const draft = selected?.folder === 'drafts';
    if (selected) {
      selected.read = true;
      save();
      to.value = selected.address;
      subject.value = (draft ? '' : 'Re: ') + selected.subject;
      if (draft) body.value = selected.body;
    }
    form.addEventListener('input', event => {
      if (event.target.type !== 'file') submit(true, true);
    });
    function submit(asDraft, automatic = false) {
      if (!asDraft) {
        to.required = true;
        if (!to.reportValidity()) return;
        if (!body.value.trim()) {
          body.focus();
          return;
        }
      }
      write(asDraft, {
        address: to.value.trim(),
        subject: asDraft ? subject.value : subject.value.trim(),
        body: asDraft ? body.value : body.value.trim(),
        labels: [],
      }, automatic);
    }
    one('#composeModal .modal-footer [data-bs-dismiss]').onclick = () => {
      if (savedDraft) change('trash', [savedDraft]);
      savedDraft = null;
      history.replaceState(history.state, '', inbox);
      form.reset();
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      submit(false);
    };
    one('#saveDraft').onclick = () => submit(true);
    one('#composeModal .modal-footer .btn-primary').onclick = () => submit(false);
    if (selected || params.has('compose')) {
      if (selected && !draft) {
        const quoted = document.createElement('div');
        quoted.setAttribute('role', 'blockquote');
        quoted.className = 'border-start ps-3 mb-3';
        quoted.dir = 'auto';
        display(quoted, selected.name + ' — ' + selected.subject + '\n' + selected.body);
        quoted.style.whiteSpace = 'pre-wrap';
        info.after(quoted);
        if (!selected.draft && selected.previous !== 'drafts') {
          const actions = document.createElement('div');
          actions.dataset.flowMessage = JSON.stringify({
            kind: 'mail', threadId: selected.id, messageId: selected.id,
            title: selected.subject || selected.name,
          });
          quoted.before(actions);
        }
      }
      const modal = one('#composeModal');
      modal.addEventListener('hidden.bs.modal', () => location.assign(inbox));
      window.bootstrap.Modal.getOrCreateInstance(modal).show();
    }
  }
})();
