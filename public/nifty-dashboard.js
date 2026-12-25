(() => {
  const $ = id => document.getElementById(id);
  const fmt = (v, d=2) => v == null || v === '' || !Number.isFinite(Number(v)) ? '--' : Number(v).toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d});
  const fmtOi = v => v == null || v === '' || !Number.isFinite(Number(v)) ? '--' : (Number(v)/100000).toFixed(2)+' LAC';
  const set = (id, value, cls) => { const e=$(id); if(!e)return; e.textContent=value??'--'; if(cls!==undefined)e.className=cls; };
  const api = async (url, options={}) => {
    const key=localStorage.getItem('ajs_api_key')||'';
    const headers={...(options.headers||{})}; if(key)headers['X-AJS-API-Key']=key;
    const r=await fetch(url,{...options,headers,cache:'no-store'}); const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||j.message||`HTTP ${r.status}`); return j;
  };
  const ema=(values,period)=>{if(values.length<period)return null;const k=2/(period+1);let v=values.slice(0,period).reduce((a,b)=>a+b,0)/period;for(const x of values.slice(period))v=x*k+v*(1-k);return v;};
  const rsi=values=>{if(values.length<15)return null;let gain=0,loss=0;for(let i=values.length-14;i<values.length;i++){const d=values[i]-values[i-1];if(d>0)gain+=d;else loss-=d;}if(loss===0)return 100;return 100-(100/(1+gain/14/(loss/14)));};
  const vwap=rows=>{let pv=0,vol=0;for(const r of rows){const v=Number(r[5]),typ=(Number(r[2])+Number(r[3])+Number(r[4]))/3;if(v>0&&Number.isFinite(typ)){pv+=typ*v;vol+=v;}}return vol?pv/vol:null;};
  const pct=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b!==0?(a-b)/b*100:null;
  const range=(lo,hi)=>{if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo)return null;const w=hi-lo;return [lo,lo+w/3,lo+2*w/3,hi];};
  const pivot=(h,l,c)=>{if(![h,l,c].every(Number.isFinite))return null;const p=(h+l+c)/3, r=h-l;return {S3:l-2*(h-p),S2:p-r,S1:2*p-h,PIVOT:p,R1:2*p-l,R2:p+r,R3:h+2*(p-l)};};
  function technical(c5,c15,spot){
    const rows5=c5?.candles||[],rows15=c15?.candles||[],closes=rows15.map(x=>Number(x[4])).filter(Number.isFinite);
    const e9=ema(closes,9),e21=ema(closes,21),e50=ema(closes,50),r=rsi(closes);
    const day=rows5.filter(x=>{const d=new Date(x[0]);return d.toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'})===new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});});
    const vw=vwap(day),last=rows15.at(-1),prev=rows15.at(-2),mom=last&&prev?Number(last[4])-Number(prev[4]):null;
    const vols=rows5.slice(-21).map(x=>Number(x[5])).filter(x=>x>0),lastVol=vols.at(-1),avgVol=vols.length>1?vols.slice(0,-1).reduce((a,b)=>a+b,0)/(vols.length-1):null,volRatio=lastVol&&avgVol?lastVol/avgVol:null;
    const checks=[];
    if(e9!==null&&e21!==null&&e50!==null)checks.push(e9>e21&&e21>e50?1:e9<e21&&e21<e50?-1:0);
    if(vw!==null&&Number.isFinite(spot))checks.push(spot>vw?1:spot<vw?-1:0);
    if(r!==null)checks.push(r>55?1:r<45?-1:0);
    if(mom!==null)checks.push(mom>0?1:mom<0?-1:0);
    if(volRatio!==null&&mom!==null)checks.push(volRatio>=1.5?(mom>0?1:mom<0?-1:0):0);
    const ready=checks.length>=3;
    const call=ready?Math.round(checks.reduce((a,d)=>a+(d>0?20:d===0?10:0),0)*5/checks.length):null;
    const put=ready?100-call:null;
    const trend=call===null?'WAIT':call>=60?'BULLISH':put>=60?'BEARISH':'NEUTRAL';
    return {e9,e21,e50,rsi:r,vwap:vw,momentum:mom,volumeRatio:volRatio,call,put,trend,day};
  }
  function renderRange(id, vals){set(id,vals?`${fmt(vals[0])}  /  ${fmt(vals[1])}  /  ${fmt(vals[2])}`:'--');}
  function renderIndicators(t){
    const rows=[['VWAP',fmt(t.vwap),t.vwap==null?'WAITING':(window.currentSpot<t.vwap?'Below':'Above')],['EMA 9',fmt(t.e9),t.e9==null||t.e21==null?'WAITING':(t.e9>t.e21?'Bullish':t.e9<t.e21?'Bearish':'Neutral')],['EMA 21',fmt(t.e21),t.e9==null||t.e21==null?'WAITING':(t.e9>t.e21?'Bullish':t.e9<t.e21?'Bearish':'Neutral')],['EMA 50',fmt(t.e50),t.e21==null||t.e50==null?'WAITING':(t.e21>t.e50?'Bullish':t.e21<t.e50?'Bearish':'Neutral')],['RSI (14)',fmt(t.rsi),t.rsi==null?'WAITING':t.rsi>55?'Bullish':t.rsi<45?'Bearish':'Neutral'],['15M Momentum',fmt(t.momentum),t.momentum==null?'WAITING':t.momentum>0?'Positive':'Negative'],['Volume / Avg',t.volumeRatio==null?'--':t.volumeRatio.toFixed(2)+'x',t.volumeRatio==null?'WAITING':t.volumeRatio>=1.5?'High':'Normal']];
    $('indicatorRows').innerHTML=rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td class="${/Bullish|Above|Positive|High/.test(r[2])?'positive':/Bearish|Below|Negative/.test(r[2])?'negative':'neutral'}">${r[2]}</td></tr>`).join('');
  }
  function renderPivots(prev){const p=prev?pivot(prev.high,prev.low,prev.close):null;const labels=['S3','S2','S1','PIVOT','R1','R2','R3'];$('pivotGrid').innerHTML=labels.map(k=>`<div class="${k==='PIVOT'?'pivot':''}"><label>${k}</label><b>${p?fmt(p[k]):'--'}</b></div>`).join('');}
  function renderOptionRows(o){const rows=o?.strikeOiRows||[];$('strikeRows').innerHTML=rows.length?rows.map(r=>`<tr><td>${fmt(r.strike,0)}</td><td>${fmtOi(r.callOi)}</td><td class="${Number(r.callOiChange)>0?'positive':Number(r.callOiChange)<0?'negative':''}">${r.callOiChange==null?'--':fmtOi(r.callOiChange)}</td><td class="${Number(r.putOiChange)>0?'positive':Number(r.putOiChange)<0?'negative':''}">${r.putOiChange==null?'--':fmtOi(r.putOiChange)}</td><td>${fmtOi(r.putOi)}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">Option chain data unavailable.</td></tr>';}
  function renderOptions(o){if(!o)return;set('expiry',o.expiry);set('atmStrike',fmt(o.strike,0));set('callPremium',o.call?.ltp==null?'--':'₹'+fmt(o.call.ltp));set('putPremium',o.put?.ltp==null?'--':'₹'+fmt(o.put.ltp));set('callPremiumChange',o.call?.dayChangePercent==null?'Change unavailable':`${o.call.dayChangePercent>=0?'+':''}${fmt(o.call.dayChangePercent)}% today`,o.call?.dayChangePercent==null?'neutral':o.call.dayChangePercent>=0?'positive':'negative');set('putPremiumChange',o.put?.dayChangePercent==null?'Change unavailable':`${o.put.dayChangePercent>=0?'+':''}${fmt(o.put.dayChangePercent)}% today`,o.put?.dayChangePercent==null?'neutral':o.put.dayChangePercent>=0?'positive':'negative');set('callOi',fmtOi(o.aggregateOi?.call));set('putOi',fmtOi(o.aggregateOi?.put));set('pcr',o.aggregateOi?.pcr==null?'--':fmt(o.aggregateOi.pcr));set('callOiChange',o.aggregateOiChange?.call==null?'WAITING FOR SNAPSHOT':`${o.aggregateOiChange.call>=0?'+':''}${fmtOi(o.aggregateOiChange.call)}`,o.aggregateOiChange?.call==null?'neutral':o.aggregateOiChange.call>=0?'positive':'negative');set('putOiChange',o.aggregateOiChange?.put==null?'WAITING FOR SNAPSHOT':`${o.aggregateOiChange.put>=0?'+':''}${fmtOi(o.aggregateOiChange.put)}`,o.aggregateOiChange?.put==null?'neutral':o.aggregateOiChange.put>=0?'positive':'negative');renderOptionRows(o);}
  let lastSummary=null,last5=null,last15=null,lastOption=null,currentSpot=null,refreshing=false;
  async function refreshAll(){if(refreshing)return;refreshing=true;try{
    const status=await api('/api/status');
    const feed=status.liveFeed||{};set('feedStatus',feed.connected?'LIVE':status.tokenConfigured?'TOKEN READY':'TOKEN REQUIRED','status-pill '+(feed.connected?'live':status.tokenConfigured?'warn':'error'));
    const [summary,c5,c15,opt,vixData]=await Promise.allSettled([api('/api/market-summary/NIFTY'),api('/api/candles/NIFTY/5m'),api('/api/candles/NIFTY/15m'),api('/api/option-chain/NIFTY'),api('/api/vix')]);
    if(summary.status==='fulfilled')lastSummary=summary.value;
    if(c5.status==='fulfilled')last5=c5.value;
    if(c15.status==='fulfilled')last15=c15.value;
    if(opt.status==='fulfilled')lastOption=opt.value;
    if(vixData.status==='fulfilled')set('vix',`${fmt(vixData.value.value)}${vixData.value.changePercent==null?'':` (${vixData.value.changePercent>=0?'+':''}${fmt(vixData.value.changePercent)}%)`}`);else set('vix','Unavailable');
    if(lastSummary){currentSpot=Number(lastSummary.ltp);window.currentSpot=currentSpot;set('niftyLtp',fmt(currentSpot));set('niftyChange',`${Number(lastSummary.dailyChange)>=0?'+':''}${fmt(lastSummary.dailyChange)} (${Number(lastSummary.dailyPercent)>=0?'+':''}${fmt(lastSummary.dailyPercent)}%)`, 'change '+(lastSummary.dailyChange>0?'positive':lastSummary.dailyChange<0?'negative':'neutral'));}
    if(lastOption)renderOptions(lastOption);
    const t=technical(last5,last15,currentSpot);
    if(t.call!==null){set('callScore',`${t.call}/100`);set('putScore',`${t.put}/100`);set('niftyTrend',t.trend,'trend '+t.trend.toLowerCase());}else set('niftyTrend','WAITING FOR 15M DATA','trend neutral');
    set('rsi',t.rsi==null?'--':fmt(t.rsi,1));set('vwap',fmt(t.vwap));set('emaGroup',`${fmt(t.e9,0)} / ${fmt(t.e21,0)} / ${fmt(t.e50,0)}`);renderIndicators(t);
    const dayRows=t.day||[],dayHigh=dayRows.length?Math.max(...dayRows.map(x=>Number(x[2]))):null,dayLow=dayRows.length?Math.min(...dayRows.map(x=>Number(x[3]))):null;
    const prev=lastSummary?.previousDay;renderRange('prevRange',prev?range(prev.low,prev.high):null);renderRange('todayRange',range(dayLow,dayHigh));renderPivots(prev);
    set('rangeNote',lastSummary?.first30m?.ready?`Opening range 09:15–09:45: High ${fmt(lastSummary.first30m.high)} · Low ${fmt(lastSummary.first30m.low)}`:'Opening range waits for six completed 5-minute candles.');
    set('lastUpdated',`Last updated: ${new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})}`);set('dataSource','Source: Upstox API · NIFTY only');
  }catch(e){set('feedStatus',e.message,'status-pill error');}finally{refreshing=false;}}
  async function checkToken(){try{const s=await api('/api/settings/upstox');$('settingsMessage').textContent=s.configured?`Upstox token configured (${s.masked}).`:'No Upstox token configured.';}catch(e){$('settingsMessage').textContent=e.message;}}
  $('settingsBtn').addEventListener('click',()=>{$('settingsModal').classList.remove('hidden');$('apiKeyInput').value=localStorage.getItem('ajs_api_key')||'';checkToken();});$('closeSettings').addEventListener('click',()=>$('settingsModal').classList.add('hidden'));$('refreshBtn').addEventListener('click',refreshAll);
  $('apiKeyInput').addEventListener('change',()=>{const v=$('apiKeyInput').value.trim();if(v)localStorage.setItem('ajs_api_key',v);else localStorage.removeItem('ajs_api_key');});
  $('saveToken').addEventListener('click',async()=>{const token=$('upstoxToken').value.trim();if(!token){$('settingsMessage').textContent='Paste your Upstox access token.';return;}try{const r=await api('/api/settings/upstox',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accessToken:token})});$('upstoxToken').value='';$('settingsMessage').textContent=r.message||'Token saved.';await refreshAll();}catch(e){$('settingsMessage').textContent=e.message;}});
  $('removeToken').addEventListener('click',async()=>{try{const r=await api('/api/settings/upstox',{method:'DELETE'});$('settingsMessage').textContent=r.message||'Token removed.';await refreshAll();}catch(e){$('settingsMessage').textContent=e.message;}});
  function clock(){set('marketClock',new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'medium'}));}
  clock();setInterval(clock,1000);refreshAll();setInterval(refreshAll,30000);
  try{const ev=new EventSource('/api/live/events');ev.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.type==='tick'&&m.quote?.id==='NIFTY'){currentSpot=Number(m.quote.ltp);window.currentSpot=currentSpot;set('niftyLtp',fmt(currentSpot));if(lastSummary?.previousClose){const d=currentSpot-Number(lastSummary.previousClose);set('niftyChange',`${d>=0?'+':''}${fmt(d)} (${d>=0?'+':''}${fmt(d/Number(lastSummary.previousClose)*100)}%)`,'change '+(d>0?'positive':d<0?'negative':'neutral'));}}if(m.type==='status'&&m.status?.connected)set('feedStatus','LIVE','status-pill live');}catch{}};ev.onerror=()=>set('feedStatus','RECONNECTING','status-pill warn');}catch{}
})();
