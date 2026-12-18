import { render as list, grid, metric, link, button, field, t, read, patch, edit } from './focus-common.js';
import { report } from './data/dashboard-report.js';
import { money } from './data/report-tools.js';

export function render(ctx) {
  const filter = field('Show','watch-filter','all',[['all','All'],['watch','Watchlist']]);
  const model = {
    title:'Market watchlist', columns:['Asset','Trend','Price','Target price','Status'],filters:[filter],
    rows() {
      const saved = read('watch',{});
      return report('').rows.map(({cells,weight})=>{
        const id=cells[0];
        const target = saved[id];
        return {id,price:weight,target,cells:[...cells,target?money(target):'—',!target?'—':t(weight>=target?'Target reached':'Watching')]};
      }).filter(r=>r.target || filter.querySelector('select').value==='all');
    },
    summary:rows=>[grid(metric('Watchlist',rows.filter(r=>r.target).length),
      metric('Target reached',rows.filter(r=>r.target && r.price>=r.target).length))],
    controls({id,target,price}) {
      return [target?edit(t('Target price')+' · '+id,target,'number',value=>model.update(()=>patch('watch',id,Number(value))),
        {min:0.01,max:100000000,step:0.01,required:true}):null,
      button(target?'Remove':'Watch',()=>model.update(()=>patch('watch',id,target?null:Math.ceil(price*1.05)))),
      link('View asset','index.html?asset='+encodeURIComponent(id))];
    },
  };
  list(ctx,model);
}
