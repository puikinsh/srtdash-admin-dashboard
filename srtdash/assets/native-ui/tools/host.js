export default {
  slug: 'srtdash', name: 'SRTdash', color: '#6444CA',
  mount: '#main-content',
  hide: ':scope > .market-home',
  widgets: ':scope > .market-home > :is(.sales-report-area, .row)',
  card: 'card',
  body: 'card-body',
  heading: 'header-title',
  primary: 'btn btn-primary',
  secondary: 'btn btn-outline-secondary',
  input: 'form-control',
  table: 'table align-middle',
  title: 'header-title',
  destinations: {
    components: 'button.html',
    theme: 'index.html?tool=theme',
    calendar: 'calendar.html',
    email: 'email.html',
    compose: 'email.html?compose=1',
    chat: 'chat.html',
    profile: 'profile.html',
    settings: 'settings.html',
    signin: 'login.html',
    signup: 'register.html',
    invoice: 'invoice.html',
    analytics: 'index3.html',
    maps: 'maps.html'
  }
};
