// Use the original event form, details modal, and sample events even when
// the optional FullCalendar bundle cannot load.
function localAgenda(host, options) {
    const events = [];
    const list = document.createElement('div');
    list.className = 'list-group mb-3';
    const heading = document.createElement('h2');
    heading.className = 'h5 mb-3';
    heading.textContent = 'Offline agenda';
    const hint = document.createElement('p');
    hint.textContent = 'Events added here last until you reload this page.';
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'btn btn-outline-primary mt-3';
    link.textContent = 'Export JSON';
    link.addEventListener('click', () => {
        const data = events.map(({ title, start, end, allDay }) => ({ title, start, end, allDay }));
        const file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const anchor = document.createElement('a');
        anchor.download = 'agenda.json';
        anchor.href = URL.createObjectURL(file);
        anchor.click();
        setTimeout(() => URL.revokeObjectURL(anchor.href), 2000);
    });
    host.replaceChildren(heading, list, hint, link);

    function render() {
        list.replaceChildren();
        events.sort((a, b) => a.start - b.start);
        for (const event of events) {
            const row = document.createElement('button');
            row.type = 'button';
            row.className = 'list-group-item list-group-item-action text-break';
            row.style.borderInlineStart = '4px solid ' + event.backgroundColor;
            const date = document.createElement('small');
            date.className = 'd-block text-muted';
            date.textContent = event.allDay ? event.start.toLocaleDateString() : event.start.toLocaleString();
            row.append(event.title, date);
            row.addEventListener('click', jsEvent => options.eventClick({ event, jsEvent }));
            list.append(row);
        }
        if (!events.length) list.textContent = 'No events scheduled';
        document.querySelectorAll('.cal-sidebar-event').forEach(item => {
            const match = events.find(event => event.title === item.dataset.eventTitle);
            item.classList.toggle('d-none', !match);
            item.classList.toggle('d-flex', !!match);
            if (match) item.querySelector('small').textContent = match.start.toLocaleString();
        });
    }

    function parse(value) {
        return new Date(value.length === 10 ? value + 'T00:00:00' : value);
    }
    function addEvent(data, update = true) {
        const event = {
            ...data, start: parse(data.start), end: data.end ? parse(data.end) : null,
            allDay: data.start.length === 10, backgroundColor: data.color,
            remove() {
                events.splice(events.indexOf(event), 1);
                render();
            }
        };
        events.push(event);
        if (update) render();
    }

    options.events.forEach(event => addEvent(event, false));
    return { render, addEvent, getEvents: () => events };
}
