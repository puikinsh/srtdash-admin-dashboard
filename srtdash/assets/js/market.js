// Local examples only. No live quotes or transactions.
(function () {
    'use strict';

    const trend = document.getElementById('market-filter');
    const market = document.querySelectorAll('.market-status-table [data-trend]');
    const count = document.getElementById('market-count');
    function filterMarket() {
        let visible = 0;
        market.forEach(cell => {
            const row = cell.closest('tr');
            row.hidden = Boolean(trend.value && cell.dataset.trend !== trend.value);
            if (!row.hidden) visible++;
        });
        const joiner = { en: ' of ', es: ' de ', ar: ' من ' };
        count.textContent = visible + joiner[document.documentElement.lang] + market.length;
    }
    trend.addEventListener('change', filterMarket);
    window.addEventListener('legacychange', filterMarket);

    const history = document.getElementById('history-filter');
    function filterOrders() {
        document.querySelectorAll('.trad-history tr:not(.heading-td)').forEach(row => {
            row.hidden = Boolean(history.value && row.cells[2].dataset.status !== history.value);
        });
    }
    history.addEventListener('change', filterOrders);

    const chart = window.Chart?.getChart('overview-chart');
    const period = document.getElementById('overview-period');
    let filterChart = () => {};
    if (chart) {
        const series = chart.data.datasets.map(item => [...item.data]);
        const days = chart.data.labels.map((_, i) => 'Day ' + (i + 1));
        filterChart = () => {
            const size = Number(period.value);
            chart.data.labels = days.slice(-size);
            chart.data.datasets.forEach((item, i) => { item.data = series[i].slice(-size); });
            chart.update();
        };
        period.addEventListener('change', filterChart);
    } else {
        period.disabled = true;
    }

    const asset = document.getElementById('market-asset');
    const amount = document.getElementById('market-input');
    const unit = document.getElementById('market-unit');
    const result = document.getElementById('market-result');
    const rate = document.getElementById('market-rate');
    const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
    const coin = new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 });
    let fromDollars = false;

    function convert() {
        const price = Number(asset.selectedOptions[0].dataset.rate);
        const value = amount.valueAsNumber;
        unit.textContent = fromDollars ? 'USD' : asset.value;
        amount.setAttribute('aria-label', 'Amount in ' + unit.textContent);
        rate.textContent = '1 ' + asset.value + ' = ' + usd.format(price);
        if (!amount.validity.valid || !Number.isFinite(value)) {
            result.value = 'Enter an amount between 0 and 1 billion.';
            return;
        }
        result.value = fromDollars ? coin.format(value / price) + ' ' + asset.value : usd.format(value * price);
    }

    amount.addEventListener('input', convert);
    asset.addEventListener('change', convert);
    document.getElementById('swap-units').addEventListener('click', () => {
        fromDollars = !fromDollars;
        convert();
        amount.focus();
    });
    const key = 'srtdash.market.v1';
    const controls = { period, trend, status: history, asset };
    const persist = () => window.SRTdash.saveState(key, {
        period: Number(period.value),
        trend: trend.value,
        status: history.value,
        asset: asset.value
    });
    Object.values(controls).forEach(control => control.addEventListener('change', persist));
    window.SRTdash.watchState(key, saved => {
        for (const [name, control] of Object.entries(controls)) {
            const value = saved?.[name];
            control.selectedIndex = Math.max(0, [...control.options].findIndex(option =>
                option.value === value || (name === 'period' && Number(option.value) === value)
            ));
        }
        const requested = new URLSearchParams(location.search).get('asset');
        const selected = [...market].find(cell =>
            cell.closest('tr').querySelector('.coin-name').textContent.trim() === requested
        );
        if (selected && trend.value && trend.value !== selected.dataset.trend) trend.value = '';
        filterMarket();
        if (selected) {
            const row = selected.closest('tr');
            row.tabIndex = -1;
            row.classList.add('table-active');
            row.focus({ preventScroll: true });
            row.scrollIntoView({ block: 'center' });
        }
        filterOrders();
        filterChart();
        convert();
    });

    document.getElementById('export-market').addEventListener('click', () => {
        const rows = ['Coin,Trend,Price (USD)'];
        market.forEach(cell => {
            const row = cell.closest('tr');
            if (row.hidden) return;
            const price = Number(row.cells[5].textContent.replace(/[$,]/g, ''));
            rows.push([row.cells[1].textContent.trim(), cell.dataset.trend, price.toFixed(2)].join(','));
        });
        const link = document.createElement('a');
        link.download = 'market-trends.csv';
        link.href = URL.createObjectURL(new Blob([rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
})();
