const PROJECTION_DAY_MS=86400000;
const projectionHoursFormat=new Intl.NumberFormat(undefined,{maximumFractionDigits:1});
const projectionDateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const projectionShortDateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
let projectionCollapsed=false;

function projectionDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const time=Date.parse(value+'T00:00:00Z');
 return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value?time:null;
}
function projectionDateValue(time){return new Date(time).toISOString().slice(0,10);}
function projectionSettings(){
 const now=new Date(),today=String(now.getFullYear()).padStart(4,'0')+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
 const from=state.projection?.from||today;
 return {from,until:state.projection?.until||from.slice(0,4)+'-12-31'};
}
function projectionMonthBoundary(start,months){
 const date=new Date(start),first=new Date(start);first.setUTCDate(1);first.setUTCMonth(first.getUTCMonth()+months);
 const last=new Date(first);last.setUTCMonth(last.getUTCMonth()+1);last.setUTCDate(0);
 first.setUTCDate(Math.min(date.getUTCDate(),last.getUTCDate()));return first.getTime();
}
function projectionWeekdays(start,endExclusive){
 const days=Math.max(0,Math.round((endExclusive-start)/PROJECTION_DAY_MS)),whole=Math.floor(days/7),counts=Array(5).fill(whole),first=(new Date(start).getUTCDay()+6)%7;
 for(let i=0;i<days%7;i++){const day=(first+i)%7;if(day<5)counts[day]++;}return counts;
}
function projectionPeriod(label,start,endExclusive){
 const last=endExclusive-PROJECTION_DAY_MS;
 return {label,start,endExclusive,weekdays:projectionWeekdays(start,endExclusive),range:projectionShortDateFormat.format(start)+' – '+projectionDateFormat.format(last),description:projectionDateFormat.format(start)+' to '+projectionDateFormat.format(last)+', inclusive'};
}
function projectionHours(minutes){return projectionHoursFormat.format(minutes/60)+'h';}
function renderProjections(){
 const settings=projectionSettings(),start=projectionDate(settings.from),until=projectionDate(settings.until);
 if(start===null||until===null||until<start)return;
 const pane=$('projection-pane');pane.closest('.app-layout').classList.toggle('projections-collapsed',projectionCollapsed);
 $('projection-content').hidden=projectionCollapsed;$('projection-controls').hidden=projectionCollapsed;$('projection-toggle').textContent=projectionCollapsed?'Show':'Hide';$('projection-toggle').setAttribute('aria-expanded',!projectionCollapsed);
 $('projection-from').value=settings.from;$('projection-until').value=settings.until;$('projection-until').min=settings.from;$('projection-error').hidden=true;
 const periods=[projectionPeriod('1 month',start,projectionMonthBoundary(start,1)),projectionPeriod('1 quarter',start,projectionMonthBoundary(start,3)),projectionPeriod('1 year',start,projectionMonthBoundary(start,12)),projectionPeriod('Until selected date',start,until+PROJECTION_DAY_MS)];
 const daily=Object.fromEntries(allTasks().map(t=>[t.id,Array(5).fill(0)]));model.events.forEach((list,day)=>{for(const e of list)daily[e.id][day]+=e.end-e.start;});
 const rows=allTasks().map(t=>({name:t.name,color:t.color,daily:daily[t.id]})),scheduled=Array(5).fill(0);
 for(const row of rows)row.daily.forEach((n,day)=>scheduled[day]+=n);
 if(model.unallocated)rows.push({name:'Unallocated',color:'#aaa5b5',daily:model.gaps.map(list=>list.reduce((n,e)=>n+e.end-e.start,0)),unallocated:true});
 const total=(row,period)=>row.reduce((n,minutes,day)=>n+minutes*period.weekdays[day],0);
 const cells=row=>periods.map(period=>{const minutes=total(row,period);return '<td title="'+esc(duration(minutes))+'">'+projectionHours(minutes)+'</td>';}).join('');
 $('projection-head').innerHTML='<tr><th scope="col">Work item</th>'+periods.map(period=>'<th scope="col" title="'+esc(period.description)+'"><strong>'+period.label+'</strong><span>'+esc(period.range)+'</span></th>').join('')+'</tr>';
 $('projection-rows').innerHTML=rows.map(row=>'<tr'+(row.unallocated?' class="projection-unallocated"':'')+'><th scope="row"><i class="swatch" style="--color:'+row.color+'"></i><span title="'+esc(row.name)+'">'+esc(row.name)+'</span></th>'+cells(row.daily)+'</tr>').join('');
 $('projection-total').innerHTML='<tr><th scope="row">Scheduled total</th>'+cells(scheduled)+'</tr>';
}
function bindProjections(){
 try{projectionCollapsed=localStorage.getItem('workday-projections-collapsed')==='true';}catch{}
 const update=()=>{const from=$('projection-from').value,until=$('projection-until').value,start=projectionDate(from),end=projectionDate(until);if(start===null||end===null||end<start){$('projection-error').textContent='Choose an end date on or after the start date.';$('projection-error').hidden=false;return;}commit(s=>s.projection={from,until},{schedule:false});};
 $('projection-from').addEventListener('change',update);$('projection-until').addEventListener('change',update);
 $('projection-toggle').addEventListener('click',()=>{projectionCollapsed=!projectionCollapsed;try{localStorage.setItem('workday-projections-collapsed',String(projectionCollapsed));}catch{}renderProjections();});
}
