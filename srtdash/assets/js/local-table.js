// Search, paginate and sort the supplied rows without a network connection.
function initLocalTable(table) {
    const rows = Array.from(table.tBodies[0].rows);
    const head = Array.from(table.tHead.rows[0].cells);
    const controls = document.createElement('div');
    controls.className = 'd-flex flex-wrap gap-2 align-items-center mb-3';
    const input = document.createElement('input');
    input.type = 'search';
    input.className = 'form-control w-auto mw-100';
    input.placeholder = 'Search this table';
    input.setAttribute('aria-label', input.placeholder);
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    function button(title, action) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'btn btn-sm btn-outline-primary';
        el.textContent = title;
        el.addEventListener('click', action);
        return el;
    }
    let start = 0;
    const previous = button('Previous', () => { start -= 10; refresh(); });
    const next = button('Next', () => { start += 10; refresh(); });
    controls.append(input, previous, next, status);
    table.parentElement.before(controls);
    table.parentElement.classList.add('table-responsive');
    table.classList.add('table', 'table-hover');
    function refresh() {
        const filter = input.value.toLowerCase().trim();
        const matches = rows.filter(row => row.textContent.toLowerCase().includes(filter));
        table.tBodies[0].replaceChildren(...matches.slice(start, start + 10));
        previous.disabled = start === 0;
        next.disabled = start + 10 >= matches.length;
        status.textContent = matches.length ?
            (start + 1) + '–' + Math.min(start + 10, matches.length) + ' of ' + matches.length : 'No matches';
    }
    head.forEach((cell, index) => {
        cell.replaceChildren(button(cell.textContent, () => {
            const direction = cell.getAttribute('aria-sort') === 'ascending' ? -1 : 1;
            head.forEach(th => th.removeAttribute('aria-sort'));
            cell.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending');
            const value = row => row.cells[index].textContent.trim().replace(/[$,]/g, '');
            rows.sort((a, b) => direction * value(a).localeCompare(value(b), 'en', {numeric: true}));
            start = 0;
            refresh();
        }));
    });
    input.addEventListener('input', () => { start = 0; refresh(); });
    refresh();
}
