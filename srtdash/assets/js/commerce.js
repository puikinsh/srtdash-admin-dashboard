// The same local Chart.js build powers the market and store dashboards.
(function () {
    'use strict';

    function connectPeriod(chart, select) {
        const labels = chart.data.labels.slice();
        const values = chart.data.datasets.map(item => item.data.slice());
        function update() {
            const count = Number(select.value);
            chart.data.labels = labels.slice(-count);
            chart.data.datasets.forEach((item, index) => {
                item.data = values[index].slice(-count);
            });
            chart.update();
        }
        select.addEventListener('change', update);
        update();
    }

    document.querySelectorAll('.single-report').forEach(card => {
        const chart = Chart.getChart(card.querySelector('canvas'));
        const select = card.querySelector('select');
        if (!chart || !select) return;
        chart.data.datasets[0].label = card.querySelector('h4').textContent;
        connectPeriod(chart, select);
    });
    const visitors = new Chart(document.getElementById('store-visitors'), {
        type: 'line',
        data: {
            labels: Array.from({ length: 13 }, (_, i) => 'Day ' + (i + 1)),
            datasets: [
                {
                    label: 'New visitors',
                    data: [400, 470, 520, 500, 420, 350, 320, 400, 550, 600, 500, 420, 400],
                    borderColor: '#4336fb',
                    backgroundColor: '#4336fb26',
                    fill: true
                },
                {
                    label: 'Returning visitors',
                    data: [450, 520, 550, 400, 450, 500, 400, 450, 500, 450, 400, 500, 450],
                    borderColor: '#087e72',
                    backgroundColor: '#087e7226',
                    fill: true
                }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false, tension: 0.3,
            scales: { y: { beginAtZero: true } }
        }
    });
    connectPeriod(visitors, document.getElementById('store-period'));

    const orders = document.getElementById('store-orders');
    const filter = document.getElementById('order-status');
    const summary = document.getElementById('order-count');
    const dialog = document.getElementById('order-details');
    const next = dialog.querySelector('select');
    const stages = ['Pending', 'Confirmed', 'Shipped'];
    const statusKey = 'srtdash.orders.v1';
    const statuses = {};
    let selected;

    function display() {
        let visible = 0;
        for (const row of orders.rows) {
            const status = statuses[row.dataset.order];
            row.cells[2].textContent = status;
            row.hidden = !!filter.value && filter.value !== status;
            if (!row.hidden) visible++;
        }
        const joiner = { en: ' of ', es: ' de ', ar: ' من ' };
        summary.textContent = visible + joiner[document.documentElement.lang] + orders.rows.length;
    }

    window.SRTdash.watchState(statusKey, data => {
        for (const row of orders.rows) {
            const id = row.dataset.order;
            statuses[id] = stages.includes(data?.[id]) ? data[id] : row.dataset.initial;
        }
        display();
    });
    filter.addEventListener('change', display);
    window.addEventListener('legacychange', display);
    orders.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        const row = button.closest('tr');
        selected = row.dataset.order;
        dialog.querySelector('h2').textContent = 'Order ' + selected;
        dialog.querySelector('p').textContent = row.cells[0].textContent + ' · ' + row.cells[1].textContent;
        next.value = statuses[selected];
        dialog.showModal();
    });
    dialog.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        statuses[selected] = next.value;
        window.SRTdash.saveState(statusKey, statuses);
        dialog.close();
        display();
        if (filter.value && filter.value !== next.value) filter.focus();
    });
    dialog.querySelector('button[type="button"]').addEventListener('click', () => dialog.close());

    const search = document.querySelector('.team-search input');
    const team = document.querySelectorAll('.member-box .s-member');
    const empty = document.getElementById('empty-team');
    function filterTeam() {
        const query = search.value.toLowerCase().trim();
        team.forEach(member => {
            member.hidden = !member.textContent.toLowerCase().includes(query);
        });
        empty.hidden = [...team].some(member => !member.hidden);
    }
    search.addEventListener('input', filterTeam);
    search.form.addEventListener('submit', event => {
        event.preventDefault();
        filterTeam();
    });

    const sales = document.getElementById('sold-period');
    const items = document.querySelectorAll('#product-sales tr');
    sales.addEventListener('change', () => {
        for (const row of items) {
            const amounts = row.dataset[sales.value].split(',');
            row.cells[1].textContent = '$' + amounts[0];
            row.cells[2].textContent = amounts[1];
            row.cells[3].textContent = '$' + amounts[2];
        }
    });
})();
