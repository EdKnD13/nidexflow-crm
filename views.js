'use strict';
/* ============ Navegação ============ */
const ICON = {
  painel: 'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z',
  pipeline: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v6h-4z',
  cadastros: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8',
  clientes: 'M3 7h18v13H3zM8 7V4h8v3M3 12h18',
  tarefas: 'M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11',
  relatorios: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  definicoes: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4',
  mais: 'M5 12h.01M12 12h.01M19 12h.01'
};
const ROUTES = [['painel', 'Painel'], ['pipeline', 'Pipeline'], ['cadastros', 'Leads e clientes'], ['clientes', 'Operação'], ['tarefas', 'Tarefas'], ['relatorios', 'Relatórios'], ['definicoes', 'Definições']];
const MOBILE = [['painel', 'Painel'], ['pipeline', 'Pipeline'], ['cadastros', 'Cadastros'], ['clientes', 'Operação'], ['tarefas', 'Tarefas'], ['mais', 'Mais']];
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const route = () => { const h = location.hash.slice(1); return [...ROUTES.map(r => r[0]), 'mais'].includes(h) ? h : 'painel'; };

const UI = Object.assign({
  dash: { period: '30', owner: '', stage: '' },
  pipe: { q: '', owner: '' },
  cad: { tab: 'todos', q: '', seg: '', origin: '', owner: '', sort: 'createdAt', dir: -1 },
  cli: { q: '', status: '', owner: '' },
  tasks: { mode: 'lista', status: 'pend', owner: '', type: '', month: today().slice(0, 7), sel: today() },
  rep: { from: addDays(today(), -90), to: today(), owner: '' },
  aud: { q: '' }
}, (() => { try { return JSON.parse(localStorage.getItem('alcance-ui') || '{}'); } catch (e) { return {}; } })());
UI.tasks.sel = UI.tasks.sel || today();
const saveUI = () => { try { localStorage.setItem('alcance-ui', JSON.stringify(UI)); } catch (e) { } };

function render(fromSnap) {
  const r = route();
  $('#nav').innerHTML = ROUTES.map(([k, l]) => `<a href="#${k}" class="${r === k ? 'on' : ''}">${svg(k)}${esc(l)}</a>`).join('');
  $('#bottom').innerHTML = MOBILE.map(([k, l]) => `<a href="#${k}" class="${r === k || (k === 'mais' && ['relatorios', 'definicoes'].includes(r)) ? 'on' : ''}">${svg(k)}${esc(l)}</a>`).join('');
  const m = myMember();
  $('#sidefoot').innerHTML = `<b>${esc(m?.name || (MODE === 'local' ? 'Modo local' : ME.owner ? 'Proprietário' : 'Utilizador'))}</b><span class="muted">${esc(ROLES[role()])}${ME.preview ? ' (pré-visualização)' : ''}</span>`;
  $('#title').textContent = r === 'mais' ? 'Mais' : ROUTES.find(x => x[0] === r)[1];
  $('#quick').hidden = !can('edit') || !S.stages.length;
  const ready = MODE === 'local' || COLS.every(k => loaded[k]);
  // preservar foco ao re-desenhar
  const ae = document.activeElement, keep = ae && ae.id && $('#view').contains(ae) ? { id: ae.id, s: ae.selectionStart, e: ae.selectionEnd } : null;
  let html;
  if (!ready) html = `<p class="muted pad">A carregar dados…</p>`;
  else if (!S.stages.length && r !== 'definicoes') html = vWelcome();
  else html = ({ painel: vPainel, pipeline: vPipeline, cadastros: vCadastros, clientes: vClientes, tarefas: vTarefas, relatorios: vRelatorios, definicoes: vDefinicoes, mais: vMais })[r]();
  $('#view').innerHTML = html;
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.focus(); try { el.setSelectionRange(keep.s, keep.e); } catch (e) { } } }
  if (fromSnap && !$('#drawer').hidden && !$('#drawer').contains(document.activeElement)) renderDrawer();
  checkReminders();
  const ids = []; S.audit.forEach(a => a.by?.startsWith('u:') && ids.push(a.by.slice(2))); S.members.forEach(x => x.userId && ids.push(x.userId)); loadProfiles(ids);
}
addEventListener('hashchange', () => { closeDrawer(); render(); scrollTo(0, 0); });

function vWelcome() {
  const ok = can('demo'), canStart = can('stages');
  return `<div class="welcome"><h2>Bem-vindo ao NidexFlow</h2>
  <p>O CRM da sua agência de tráfego pago: do primeiro contacto à renovação do contrato. Escolha como quer começar.</p>
  <div class="opts">
   <div class="opt"><b>Explorar com dados de demonstração</b><span class="muted">12 empresas, negócios em todas as etapas, 4 clientes com plataformas, tarefas e resultados de campanhas. Todos marcados como <span class="bd demo">Demo</span> e removíveis num clique em Definições.</span>${ok ? `<button class="btn pri" data-a="loadDemo">Carregar demonstração</button>` : `<span class="muted">Só um administrador pode carregar a demonstração.</span>`}</div>
   <div class="opt"><b>Começar com o CRM vazio</b><span class="muted">Cria apenas as 7 etapas iniciais do funil (pode alterá-las depois).</span>${canStart ? `<button class="btn" data-a="startEmpty">Começar vazio</button>` : `<span class="muted">Peça a um administrador ou gestor para configurar o funil.</span>`}</div>
  </div></div>`;
}
function vMais() { return `<div class="list" style="max-width:520px">${[['relatorios', 'Relatórios', 'Funil, origens, receita e resultados'], ['definicoes', 'Definições', 'Equipa e perfis, etapas, integrações, histórico']].map(([k, l, d]) => `<a class="panel" href="#${k}" style="display:flex;gap:12px;align-items:center;text-decoration:none;margin-bottom:10px">${svg(k)}<span><b>${l}</b><br><small class="muted">${d}</small></span></a>`).join('')}</div>`; }

/* ============ Helpers de período ============ */
function periodFrom(p) {
  const t = today();
  return p === '7' ? addDays(t, -7) : p === '30' ? addDays(t, -30) : p === '90' ? addDays(t, -90) : p === 'mes' ? t.slice(0, 8) + '01' : p === 'ano' ? t.slice(0, 5) + '01-01' : '';
}
const PERIODOS = { '7': 'Últimos 7 dias', '30': 'Últimos 30 dias', '90': 'Últimos 90 dias', mes: 'Este mês', ano: 'Este ano', tudo: 'Todo o período' };
function lastContact(cl) {
  const acts = S.activities.filter(a => a.clientId === cl.id || a.companyId === cl.companyId);
  const res = S.results.filter(r => r.clientId === cl.id);
  const days = [...acts.map(a => tsDay(a.at)), ...res.map(r => tsDay(r.createdAt))].filter(Boolean).sort();
  return days[days.length - 1] || '';
}
function bars(rows, opt = {}) {
  const max = Math.max(1, ...rows.map(r => r.v));
  if (!rows.length) return `<div class="empty">Sem dados para este filtro.</div>`;
  return `<div class="bars">${rows.map(r => `<div class="brow"><span>${esc(r.l)}</span><div class="tr"><div class="fl ${r.c || opt.c || ''}" style="width:${(r.v / max * 100).toFixed(1)}%"></div></div><b>${esc(r.t ?? r.v)}</b></div>`).join('')}</div>`;
}
function relLabel(t) {
  if (!t.relId) return '';
  if (t.relKind === 'deal') { const d = byId('deals', t.relId); return d ? 'Negócio: ' + d.title : ''; }
  if (t.relKind === 'client') { const c = byId('clients', t.relId); return c ? 'Cliente: ' + companyName(c.companyId) : ''; }
  const c = byId('companies', t.relId); return c ? (c.type === 'cliente' ? 'Empresa: ' : 'Lead: ') + c.name : '';
}

/* ============ Painel ============ */
function vPainel() {
  const f = UI.dash, t = today(), from = periodFrom(f.period);
  const own = o => !f.owner || o.owner === f.owner;
  const inP = d => !from || (d && d >= from);
  const deals = S.deals.filter(own);
  const openD = deals.filter(d => d.status === 'aberto' && (!f.stage || d.stageId === f.stage));
  const newLeads = S.companies.filter(c => own(c) && inP(tsDay(c.createdAt)) && (c.type === 'lead' || S.deals.some(d => d.companyId === c.id && d.type === 'novo')));
  const clients = S.clients.filter(c => !f.owner || c.manager === f.owner);
  const active = clients.filter(c => c.status === 'ativo' || c.status === 'onboarding');
  const mrr = sum(active, c => c.monthly);
  const weighted = sum(openD, d => d.value * (d.prob || 0) / 100), total = sum(openD, d => d.value);
  const wonP = deals.filter(d => d.status === 'ganho' && inP(d.wonAt));
  const tasks = S.tasks.filter(x => !x.done && own(x));
  const late = tasks.filter(x => x.due && x.due < t).sort(by(x => x.due));
  const next = [...tasks.filter(x => x.due >= t && x.due <= addDays(t, 7)).map(x => ({ d: x.due, time: x.time, l: x.title, s: TIPOS_TAREFA[x.type] + ' · ' + (relLabel(x) || 'sem ligação'), a: 'editTask', id: x.id, o: x.owner })),
  ...openD.filter(d => d.nextActivityDate && d.nextActivityDate >= t && d.nextActivityDate <= addDays(t, 7) && d.nextActivity).map(d => ({ d: d.nextActivityDate, time: '', l: d.nextActivity, s: 'Próxima atividade · ' + d.title, a: 'openDeal', id: d.id, o: d.owner }))].sort(by(x => x.d + (x.time || '')));
  const ren = clients.filter(c => c.status !== 'encerrado' && c.renewal && c.renewal <= addDays(t, 45)).sort(by(c => c.renewal));
  const quiet = active.map(c => ({ c, last: lastContact(c) })).filter(x => !x.last || daysBetween(x.last, t) > 21).sort(by(x => x.last || '0'));
  const funnel = openStages().map(s => { const ds = deals.filter(d => d.status === 'aberto' && d.stageId === s.id); return { l: s.name, v: ds.length, t: ds.length + ' · ' + money0(sum(ds, d => d.value)) }; });
  const li = (items, empty, fn) => items.length ? `<ul class="list">${items.slice(0, 8).map(fn).join('')}</ul>${items.length > 8 ? `<p class="muted" style="margin:8px 0 0;font-size:13px">+${items.length - 8} mais</p>` : ''}` : `<div class="empty">${empty}</div>`;
  return `<div class="bar">
    <select id="dp" data-c="dash.period" aria-label="Período">${opts(PERIODOS, f.period)}</select>
    <select id="do" data-c="dash.owner" aria-label="Responsável">${memberOpts(f.owner, 'Todos os responsáveis')}</select>
    <select id="ds" data-c="dash.stage" aria-label="Etapa">${opts(openStages().map(s => [s.id, s.name]), f.stage, 'Todas as etapas')}</select>
  </div>
  <div class="kpis">
    <div class="kpi"><span>Leads novos</span><b>${newLeads.length}</b><small>${esc(PERIODOS[f.period])}</small></div>
    <div class="kpi"><span>Negócios em andamento</span><b>${openD.length}</b><small>${money0(total)} em aberto</small></div>
    <div class="kpi"><span>Valor previsto (ponderado)</span><b>${money0(weighted)}</b><small>por probabilidade de fecho</small></div>
    <div class="kpi"><span>Clientes ativos</span><b>${active.length}</b><small>${clients.filter(c => c.status === 'onboarding').length} em onboarding</small></div>
    <div class="kpi hi"><span>Receita recorrente mensal</span><b>${money0(mrr)}</b><small>${wonP.length} negócio(s) ganho(s) no período</small></div>
  </div>
  <div class="grid2">
    <div class="panel"><h2>Tarefas atrasadas ${late.length ? `<span class="bd bad">${late.length}</span>` : ''}</h2>${li(late, '<b>Nada em atraso</b>Todas as tarefas estão em dia.', x => `<li><span class="t"><button class="lnk" data-a="editTask" data-id="${esc(x.id)}">${esc(x.title)}</button><small>${esc(TIPOS_TAREFA[x.type] || '')} · venceu ${fmtD(x.due)} · ${esc(relLabel(x) || 'sem ligação')}</small></span>${av(x.owner)}</li>`)}</div>
    <div class="panel"><h2>Próximas atividades <span class="muted" style="font-weight:500;font-size:13px">7 dias</span></h2>${li(next, '<b>Agenda livre</b>Sem atividades nos próximos 7 dias.', x => `<li><span class="t"><button class="lnk" data-a="${x.a}" data-id="${esc(x.id)}">${esc(x.l)}</button><small>${x.d === t ? 'Hoje' : fmtD(x.d)}${x.time ? ' ' + esc(x.time) : ''} · ${esc(x.s)}</small></span>${av(x.o)}</li>`)}</div>
    <div class="panel"><h2>Contratos a vencer <span class="muted" style="font-weight:500;font-size:13px">45 dias</span></h2>${li(ren, '<b>Sem renovações próximas</b>Nenhum contrato vence nos próximos 45 dias.', c => { const d = daysBetween(t, c.renewal); return `<li><span class="t"><button class="lnk" data-a="openClient" data-id="${esc(c.id)}">${esc(companyName(c.companyId))}</button><small>${esc(c.service)} · ${money(c.monthly)}/mês · renova ${fmtD(c.renewal)}</small></span><span class="bd ${d < 0 ? 'bad' : d <= 15 ? 'warn' : ''}">${d < 0 ? 'vencido' : d === 0 ? 'hoje' : d + ' dias'}</span></li>`; })}</div>
    <div class="panel"><h2>Clientes sem contacto recente <span class="muted" style="font-weight:500;font-size:13px">+21 dias</span></h2>${li(quiet, '<b>Todos acompanhados</b>Houve contacto com todos os clientes ativos nas últimas 3 semanas.', x => `<li><span class="t"><button class="lnk" data-a="openClient" data-id="${esc(x.c.id)}">${esc(companyName(x.c.companyId))}</button><small>${x.last ? 'Último registo: ' + fmtD(x.last) + ' (' + daysBetween(x.last, t) + ' dias)' : 'Nenhum contacto registado'}</small></span>${av(x.c.manager)}</li>`)}</div>
    <div class="panel" style="grid-column:1/-1"><h2>Negócios abertos por etapa</h2>${bars(funnel)}</div>
  </div>`;
}

/* ============ Pipeline ============ */
function dealCard(d) {
  const t = today(), late = d.status === 'aberto' && d.nextActivityDate && d.nextActivityDate < t, no = d.status === 'aberto' && !d.nextActivity;
  return `<div class="dc" draggable="${can('edit')}" data-a="openDeal" data-id="${esc(d.id)}" tabindex="0" role="button">
    <b>${esc(d.title)}</b><span class="co">${esc(companyName(d.companyId))}${demoBadge(d)}</span>
    <div class="ft"><span class="val">${money0(d.value)}${d.recurrence === 'mensal' ? '/mês' : d.recurrence === 'unico' ? '' : ' ' + esc((RECORR[d.recurrence] || '').toLowerCase())}</span>${d.status === 'aberto' ? `<span class="bd">${+d.prob || 0}%</span>` : ''}${d.type && d.type !== 'novo' ? `<span class="bd warn">${esc(TIPO_NEG[d.type])}</span>` : ''}${av(d.owner)}</div>
    ${d.status === 'perdido' ? `<div class="na">Motivo: ${esc(d.lostReason || '—')}</div>` : d.status === 'ganho' ? `<div class="na">Ganho em ${fmtD(d.wonAt)}${d.clientId ? ' · cliente' : ''}</div>` : no ? `<div class="na late">Sem próxima atividade</div>` : `<div class="na ${late ? 'late' : ''}">${late ? 'Atrasada: ' : ''}${esc(d.nextActivity)}${d.nextActivityDate ? ' · ' + fmtD(d.nextActivityDate) : ''}</div>`}
  </div>`;
}
function vPipeline() {
  const f = UI.pipe, q = f.q.trim().toLowerCase();
  const match = d => (!f.owner || d.owner === f.owner) && (!q || (d.title + ' ' + companyName(d.companyId) + ' ' + (d.service || '')).toLowerCase().includes(q));
  const deals = S.deals.filter(match), openD = deals.filter(d => d.status === 'aberto');
  const cols = stagesSorted().map(s => {
    let ds = deals.filter(d => d.stageId === s.id);
    ds = s.kind === 'open' ? ds.sort(by(d => d.expectedClose || '9')) : ds.sort(by(d => d.wonAt || d.lostAt || '', -1));
    const shown = s.kind === 'open' ? ds : ds.slice(0, 25);
    return `<div class="col ${s.kind === 'won' ? 'won' : s.kind === 'lost' ? 'lost' : ''}" data-stage="${esc(s.id)}">
      <div class="colh"><b>${esc(s.name)}</b><small>${ds.length} · ${money0(sum(ds, d => d.value))}${s.kind === 'open' ? ' · ' + (+s.prob || 0) + '%' : ''}</small></div>
      ${shown.map(dealCard).join('') || `<p class="muted" style="font-size:13px;padding:0 4px">${s.kind === 'open' ? 'Arraste negócios para aqui.' : s.kind === 'won' ? 'Negócios ganhos aparecem aqui.' : 'Negócios perdidos aparecem aqui.'}</p>`}
      ${ds.length > shown.length ? `<p class="muted" style="font-size:13px">+${ds.length - shown.length} mais antigos (ver Relatórios)</p>` : ''}
      ${s.kind === 'open' && can('edit') ? `<button class="addc" data-a="newDeal" data-stage="${esc(s.id)}">+ Negócio</button>` : ''}
    </div>`;
  }).join('');
  return `<div class="bar">
    <input type="search" id="pq" data-c="pipe.q" placeholder="Pesquisar negócio ou empresa" value="${esc(f.q)}" aria-label="Pesquisar">
    <select id="po" data-c="pipe.owner" aria-label="Responsável">${memberOpts(f.owner, 'Todos os responsáveis')}</select>
    <span class="sp"></span>
    <span class="muted" style="font-size:14px">${openD.length} abertos · ${money0(sum(openD, d => d.value))} · ponderado ${money0(sum(openD, d => d.value * (d.prob || 0) / 100))}</span>
    ${can('stages') ? `<button class="btn" data-a="editStages">Etapas</button>` : ''}
    ${can('edit') ? `<button class="btn pri" data-a="newDeal">+ Negócio</button>` : ''}
  </div>
  <div class="board" id="board">${cols}</div>
  <p class="muted" style="font-size:13px">Arraste os cartões entre colunas (no telemóvel, abra o negócio e toque na etapa). Ao largar em <b>ganho</b> ou <b>perdido</b> é pedida a confirmação.</p>`;
}

/* ============ Cadastros ============ */
function companyRows() {
  const f = UI.cad, q = f.q.trim().toLowerCase();
  return S.companies.filter(c => (f.tab === 'todos' || (f.tab === 'leads' ? c.type !== 'cliente' : c.type === 'cliente'))
    && (!f.seg || c.segment === f.seg) && (!f.origin || c.origin === f.origin) && (!f.owner || c.owner === f.owner)
    && (!q || [c.name, c.segment, c.site, c.notes, ...S.contacts.filter(x => x.companyId === c.id).flatMap(x => [x.name, x.email, x.phone])].join(' ').toLowerCase().includes(q)))
    .map(c => { const ct = S.contacts.find(x => x.companyId === c.id && x.primary) || S.contacts.find(x => x.companyId === c.id); const od = S.deals.filter(d => d.companyId === c.id && d.status === 'aberto'); return { c, ct, open: sum(od, d => d.value), nOpen: od.length, ownerN: memberName(c.owner) }; })
    .sort(by(r => ({ name: r.c.name.toLowerCase(), type: r.c.type, segment: r.c.segment || '', origin: r.c.origin || '', owner: r.ownerN, open: r.open, createdAt: r.c.createdAt || '' })[f.sort], f.dir));
}
function vCadastros() {
  const f = UI.cad, rows = companyRows();
  const th = (k, l, cls = '') => `<th class="${cls}"><button data-a="sortCad" data-k="${k}">${esc(l)}${f.sort === k ? (f.dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
  const counts = { todos: S.companies.length, leads: S.companies.filter(c => c.type !== 'cliente').length, clientes: S.companies.filter(c => c.type === 'cliente').length };
  return `<div class="bar"><div class="seg" role="tablist">${[['todos', 'Todos'], ['leads', 'Leads'], ['clientes', 'Clientes']].map(([k, l]) => `<button class="${f.tab === k ? 'on' : ''}" data-a="cadTab" data-k="${k}">${l} (${counts[k]})</button>`).join('')}</div><span class="sp"></span>
    ${can('export') ? `<button class="btn" data-a="exportCad">Exportar CSV</button>` : ''}${can('edit') ? `<button class="btn pri" data-a="newLead">+ Lead</button>` : ''}</div>
  <div class="bar">
    <input type="search" id="cq" data-c="cad.q" placeholder="Pesquisar empresa, contacto, email, telefone" value="${esc(f.q)}" aria-label="Pesquisar">
    <select id="cs" data-c="cad.seg" aria-label="Segmento">${opts(SEGMENTOS, f.seg, 'Todos os segmentos')}</select>
    <select id="cor" data-c="cad.origin" aria-label="Origem">${opts(ORIGENS, f.origin, 'Todas as origens')}</select>
    <select id="cow" data-c="cad.owner" aria-label="Responsável">${memberOpts(f.owner, 'Todos os responsáveis')}</select>
  </div>
  ${rows.length ? `<table class="stack"><thead><tr>${th('name', 'Empresa')}${th('type', 'Tipo')}${th('segment', 'Segmento')}${th('origin', 'Origem')}<th>Contacto principal</th>${th('owner', 'Responsável')}${th('open', 'Em negociação', 'n')}${th('createdAt', 'Criado em')}</tr></thead><tbody>
  ${rows.map(r => `<tr class="ck" data-a="openCompany" data-id="${esc(r.c.id)}"><td><b>${esc(r.c.name)}</b>${demoBadge(r.c)}</td><td><span class="bd ${r.c.type === 'cliente' ? 'ok' : ''}">${r.c.type === 'cliente' ? 'Cliente' : 'Lead'}</span></td><td>${esc(r.c.segment || '')}</td><td>${esc(r.c.origin || '')}</td><td>${r.ct ? esc(r.ct.name) + (r.ct.phone ? '<br><small class="muted">' + esc(r.ct.phone) + '</small>' : '') : ''}</td><td>${esc(r.ownerN)}</td><td class="n">${r.nOpen ? money0(r.open) : ''}</td><td>${fmtD(tsDay(r.c.createdAt))}</td></tr>`).join('')}
  </tbody></table><p class="muted" style="font-size:13px">${rows.length} registo(s)</p>` : `<div class="empty"><b>${S.companies.length ? 'Nenhum registo corresponde aos filtros' : 'Ainda não há leads nem clientes'}</b>${S.companies.length ? 'Limpe a pesquisa ou os filtros.' : can('edit') ? 'Use “+ Lead” para registar a primeira empresa.' : ''}</div>`}`;
}

/* ============ Operação (clientes) ============ */
function vClientes() {
  const f = UI.cli, q = f.q.trim().toLowerCase(), t = today();
  const rows = S.clients.filter(c => (!f.status || c.status === f.status) && (!f.owner || c.manager === f.owner) && (!q || (companyName(c.companyId) + ' ' + c.service).toLowerCase().includes(q)))
    .sort(by(c => ({ onboarding: 0, ativo: 1, pausado: 2, encerrado: 3 })[c.status] + companyName(c.companyId)));
  const cnt = k => S.clients.filter(c => c.status === k).length;
  return `<div class="kpis">${Object.entries(STATUS_CLI).map(([k, l]) => `<button class="kpi" style="border:0;text-align:left;cursor:pointer;${f.status === k ? 'outline:2px solid var(--ink)' : ''}" data-a="cliStatus" data-k="${k}"><span>${l}</span><b>${cnt(k)}</b><small>${money0(sum(S.clients.filter(c => c.status === k), c => c.monthly))}/mês</small></button>`).join('')}</div>
  <div class="bar"><input type="search" id="lq" data-c="cli.q" placeholder="Pesquisar cliente ou serviço" value="${esc(f.q)}" aria-label="Pesquisar">
  <select id="ls" data-c="cli.status" aria-label="Estado">${opts(STATUS_CLI, f.status, 'Todos os estados')}</select>
  <select id="lo" data-c="cli.owner" aria-label="Responsável pela conta">${memberOpts(f.owner, 'Todos os gestores de conta')}</select>
  <span class="sp"></span>${can('export') ? `<button class="btn" data-a="exportCli">Exportar CSV</button>` : ''}</div>
  ${rows.length ? `<table class="stack"><thead><tr><th>Cliente</th><th>Estado</th><th>Serviço</th><th class="n">Mensal</th><th>Onboarding</th><th>Renovação</th><th>Gestor da conta</th><th>Último contacto</th></tr></thead><tbody>
  ${rows.map(c => { const done = CHECK.filter(([k]) => c.checklist?.[k]).length, d = c.renewal ? daysBetween(t, c.renewal) : null, lc = lastContact(c); return `<tr class="ck" data-a="openClient" data-id="${esc(c.id)}"><td><b>${esc(companyName(c.companyId))}</b>${demoBadge(c)}</td><td><span class="bd ${c.status === 'ativo' ? 'ok' : c.status === 'onboarding' ? 'warn' : c.status === 'encerrado' ? 'bad' : ''}">${STATUS_CLI[c.status]}</span></td><td>${esc(c.service)}</td><td class="n">${money(c.monthly)}</td><td><div style="display:flex;gap:8px;align-items:center"><div class="prog ${done === CHECK.length ? 'full' : ''}" style="width:70px"><i style="width:${done / CHECK.length * 100}%"></i></div><small>${done}/${CHECK.length}</small></div></td><td>${fmtD(c.renewal)}${d != null && d <= 45 && c.status !== 'encerrado' ? ` <span class="bd ${d < 0 ? 'bad' : 'warn'}">${d < 0 ? 'vencido' : d + 'd'}</span>` : ''}</td><td>${esc(memberName(c.manager))}</td><td>${lc ? fmtD(lc) : '<span class="muted">nunca</span>'}</td></tr>`; }).join('')}
  </tbody></table>` : `<div class="empty"><b>${S.clients.length ? 'Nenhum cliente com estes filtros' : 'Ainda não há clientes'}</b>${S.clients.length ? 'Ajuste os filtros acima.' : 'Os clientes nascem de negócios ganhos: marque um negócio como ganho no Pipeline e converta-o em cliente.'}</div>`}`;
}

/* ============ Tarefas ============ */
function taskRow(x) {
  const t = today(), late = !x.done && x.due && x.due < t, rel = relLabel(x);
  return `<div class="tk ${x.done ? 'done' : ''}"><input type="checkbox" ${x.done ? 'checked' : ''} ${can('edit') ? '' : 'disabled'} data-a="toggleTask" data-id="${esc(x.id)}" aria-label="Concluir ${esc(x.title)}">
  <span class="t"><button class="lnk" data-a="editTask" data-id="${esc(x.id)}"><b>${esc(x.title)}</b></button>${demoBadge(x)}<small>${esc(TIPOS_TAREFA[x.type] || '')} · ${x.due ? `<span class="${late ? 'prio-alta' : ''}">${fmtD(x.due)}${x.time ? ' ' + esc(x.time) : ''}</span>` : 'sem prazo'} · <span class="${x.priority === 'alta' ? 'prio-alta' : ''}">prioridade ${esc((PRIOS[x.priority] || '').toLowerCase())}</span>${x.reminder !== '' && x.reminder != null ? ' · lembrete ' + esc((LEMBRETES[x.reminder] || '').toLowerCase()) : ''}${rel ? ' · ' + esc(rel) : ''}</small></span>${av(x.owner)}</div>`;
}
function filteredTasks() {
  const f = UI.tasks;
  return S.tasks.filter(x => (f.status === 'todas' || (f.status === 'pend' ? !x.done : f.status === 'late' ? !x.done && x.due && x.due < today() : x.done)) && (!f.owner || x.owner === f.owner) && (!f.type || x.type === f.type));
}
function vTarefas() {
  const f = UI.tasks, t = today(), list = filteredTasks();
  const head = `<div class="bar"><div class="seg">${[['lista', 'Lista'], ['cal', 'Calendário']].map(([k, l]) => `<button class="${f.mode === k ? 'on' : ''}" data-a="taskMode" data-k="${k}">${l}</button>`).join('')}</div>
   <select id="ts" data-c="tasks.status" aria-label="Estado">${opts({ pend: 'Pendentes', late: 'Atrasadas', feitas: 'Concluídas', todas: 'Todas' }, f.status)}</select>
   <select id="to" data-c="tasks.owner" aria-label="Responsável">${memberOpts(f.owner, 'Todos os responsáveis')}</select>
   <select id="tt" data-c="tasks.type" aria-label="Tipo">${opts(TIPOS_TAREFA, f.type, 'Todos os tipos')}</select><span class="sp"></span>
   ${can('edit') ? `<button class="btn pri" data-a="newTask">+ Tarefa</button>` : ''}</div>`;
  if (f.mode === 'cal') return head + vCalendar(list);
  if (!list.length) return head + `<div class="empty"><b>${S.tasks.length ? 'Nenhuma tarefa com estes filtros' : 'Ainda não há tarefas'}</b>${S.tasks.length ? 'Experimente “Todas” no filtro de estado.' : 'Crie tarefas ligadas a leads, negócios ou clientes.'}</div>`;
  const groups = [['Atrasadas', x => !x.done && x.due && x.due < t, 'late'], ['Hoje', x => !x.done && x.due === t], ['Próximos 7 dias', x => !x.done && x.due > t && x.due <= addDays(t, 7)], ['Mais tarde', x => !x.done && x.due > addDays(t, 7)], ['Sem prazo', x => !x.done && !x.due], ['Concluídas', x => x.done]];
  return head + groups.map(([l, fn, cls]) => { const g = list.filter(fn).sort(by(x => (x.due || '9') + (x.time || ''), l === 'Concluídas' ? -1 : 1)); return g.length ? `<div class="grp ${cls || ''}">${l} (${g.length})</div>${g.map(taskRow).join('')}` : ''; }).join('');
}
function vCalendar(list) {
  const f = UI.tasks, t = today(), [y, m] = f.month.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)), start = addDays(f.month + '-01', -((first.getUTCDay() + 6) % 7));
  const cells = []; for (let i = 0; i < 42; i++) cells.push(addDays(start, i));
  const mName = (s => s[0].toUpperCase() + s.slice(1))(new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first));
  const sel = list.filter(x => x.due === f.sel).sort(by(x => x.time || ''));
  return `<div class="bar"><button class="btn sm" data-a="calNav" data-k="-1" aria-label="Mês anterior">‹</button><b style="min-width:150px;text-align:center">${esc(mName)}</b><button class="btn sm" data-a="calNav" data-k="1" aria-label="Mês seguinte">›</button><button class="btn sm" data-a="calNav" data-k="0">Hoje</button></div>
  <div class="cal">${['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(d => `<div class="wd">${d}</div>`).join('')}
  ${cells.map(d => { const ts = list.filter(x => x.due === d).sort(by(x => x.time || '')); return `<div class="${d.slice(0, 7) !== f.month ? 'out' : ''} ${d === t ? 'tod' : ''} ${d === f.sel ? 'sel' : ''}" data-a="calDay" data-d="${d}"><span class="dn">${+d.slice(8)}</span>${ts.slice(0, 3).map(x => `<button class="ev ${x.done ? 'done' : !x.done && d < t ? 'late' : ''}" data-a="editTask" data-id="${esc(x.id)}">${x.time ? esc(x.time) + ' ' : ''}${esc(x.title)}</button>`).join('')}${ts.length > 3 ? `<small class="muted">+${ts.length - 3}</small>` : ''}${ts.length ? `<span class="cnt">${ts.length}•</span>` : ''}</div>`; }).join('')}</div>
  <div class="panel" style="margin-top:14px"><h2>${fmtD(f.sel)}${f.sel === t ? ' · hoje' : ''}</h2>${sel.length ? sel.map(taskRow).join('') : `<div class="empty">Sem tarefas neste dia.</div>`}${can('edit') ? `<p><button class="btn sm" data-a="newTask" data-due="${f.sel}">+ Tarefa neste dia</button></p>` : ''}</div>`;
}

/* ============ Relatórios ============ */
function repData() {
  const f = UI.rep, inR = d => d && d >= f.from && d <= f.to, own = o => !f.owner || o.owner === f.owner;
  const deals = S.deals.filter(d => own(d) && inR(tsDay(d.createdAt)));
  const order = stagesSorted(), openS = order.filter(s => s.kind === 'open'), wonS = order.filter(s => s.kind === 'won');
  const reached = s => deals.filter(d => (d.stageHistory || [d.stageId]).includes(s.id) || (stageOf(d) && s.kind === 'open' && stageOf(d).kind === 'open' && stageOf(d).order >= s.order)).length;
  const funnel = [...openS, ...wonS].map(s => ({ s, n: s.kind === 'won' ? deals.filter(d => d.status === 'ganho').length : reached(s) }));
  const closedW = S.deals.filter(d => own(d) && d.status === 'ganho' && inR(d.wonAt)), closedL = S.deals.filter(d => own(d) && d.status === 'perdido' && inR(d.lostAt));
  const origins = {}; deals.forEach(d => { const k = d.origin || 'Sem origem'; origins[k] = origins[k] || { n: 0, w: 0, v: 0 }; origins[k].n++; if (d.status === 'ganho') { origins[k].w++; origins[k].v += +d.value || 0; } });
  const reasons = {}; closedL.forEach(d => reasons[d.lostReason || 'Sem motivo'] = (reasons[d.lostReason || 'Sem motivo'] || 0) + 1);
  const openD = S.deals.filter(d => own(d) && d.status === 'aberto');
  const fc = {}; openD.forEach(d => { const k = (d.expectedClose || 'sem data').slice(0, 7); fc[k] = fc[k] || { v: 0, w: 0, n: 0 }; fc[k].v += +d.value || 0; fc[k].w += (+d.value || 0) * (d.prob || 0) / 100; fc[k].n++; });
  const act = S.clients.filter(c => (!f.owner || c.manager === f.owner) && (c.status === 'ativo' || c.status === 'onboarding'));
  const bySvc = {}; act.forEach(c => bySvc[c.service] = (bySvc[c.service] || 0) + (+c.monthly || 0));
  const ren = S.clients.filter(c => (!f.owner || c.manager === f.owner) && c.status !== 'encerrado' && c.renewal && c.renewal <= addDays(today(), 90)).sort(by(c => c.renewal));
  const res = S.results.filter(r => { const c = byId('clients', r.clientId); return c && (!f.owner || c.manager === f.owner) && r.periodEnd >= f.from && r.periodStart <= f.to; });
  const perCli = {}; res.forEach(r => { const k = r.clientId + '|' + (r.platform || ''); perCli[k] = perCli[k] || { c: r.clientId, p: r.platform, spend: 0, leads: 0, conv: 0, rev: 0, n: 0 }; const x = perCli[k]; x.spend += +r.spend || 0; x.leads += +r.leads || 0; x.conv += +r.conversions || 0; x.rev += +r.revenue || 0; x.n++; });
  return { deals, funnel, closedW, closedL, origins, reasons, fc, act, bySvc, ren, perCli: Object.values(perCli).sort(by(x => -x.spend)) };
}
function vRelatorios() {
  const f = UI.rep, R = repData(), ex = can('export');
  const exb = k => ex ? `<span class="sp"></span><button class="btn sm" data-a="exportRep" data-k="${k}">Exportar CSV</button>` : '';
  const winRate = R.closedW.length + R.closedL.length ? R.closedW.length / (R.closedW.length + R.closedL.length) : NaN;
  return `<div class="bar"><label class="f" style="width:170px">De${DateIn('', f.from, 'id="rf" data-c="rep.from"')}</label><label class="f" style="width:170px">Até${DateIn('', f.to, 'id="rt" data-c="rep.to"')}</label>
  <label class="f" style="width:auto">Responsável<select id="ro" data-c="rep.owner">${memberOpts(f.owner, 'Todos')}</select></label>
  <div class="seg" style="align-self:end">${[['30', '30 dias'], ['90', '90 dias'], ['ano', 'Este ano']].map(([k, l]) => `<button data-a="repPeriod" data-k="${k}">${l}</button>`).join('')}</div></div>
  <p class="muted" style="font-size:13px;margin-top:-6px">Período: ${fmtD(f.from)} a ${fmtD(f.to)} (hora de São Paulo). Funil e origens consideram negócios criados no período; ganhos/perdidos pela data de fecho.</p>
  <div class="kpis"><div class="kpi"><span>Negócios criados</span><b>${R.deals.length}</b></div><div class="kpi"><span>Ganhos</span><b>${R.closedW.length}</b><small>${money0(sum(R.closedW, d => d.value))}</small></div><div class="kpi"><span>Perdidos</span><b>${R.closedL.length}</b><small>${money0(sum(R.closedL, d => d.value))}</small></div><div class="kpi"><span>Taxa de ganho</span><b>${pct(winRate)}</b></div><div class="kpi hi"><span>Receita recorrente mensal</span><b>${money0(sum(R.act, c => c.monthly))}</b><small>${R.act.length} clientes ativos</small></div></div>
  <div class="grid2">
   <div class="panel"><h2>Conversão entre etapas${exb('funil')}</h2>${bars(R.funnel.map((x, i) => ({ l: x.s.name, v: x.n, c: x.s.kind === 'won' ? 'acc' : '', t: x.n + (i ? ' · ' + pct(R.funnel[i - 1].n ? x.n / R.funnel[i - 1].n : NaN) : '') })))}<p class="muted" style="font-size:13px;margin-bottom:0">Percentagem = negócios que chegaram a esta etapa ÷ etapa anterior.</p></div>
   <div class="panel"><h2>Leads por origem${exb('origens')}</h2>${bars(Object.entries(R.origins).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => ({ l: k, v: v.n, t: v.n + ' · ' + v.w + ' ganho(s)' })))}</div>
   <div class="panel"><h2>Motivos de perda${exb('perdas')}</h2>${bars(Object.entries(R.reasons).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ l: k, v, c: 'bad' })))}</div>
   <div class="panel"><h2>Receita prevista por mês de fecho${exb('previsao')}</h2>${bars(Object.entries(R.fc).sort().map(([k, v]) => ({ l: k === 'sem data' ? 'Sem data' : monthLabel(k), v: v.w, t: money0(v.w) + ' de ' + money0(v.v) })))}<p class="muted" style="font-size:13px;margin-bottom:0">Valor ponderado pela probabilidade de fecho de todos os negócios abertos.</p></div>
   <div class="panel"><h2>Receita recorrente por serviço${exb('mrr')}</h2>${bars(Object.entries(R.bySvc).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ l: k, v, t: money0(v), c: 'acc' })))}</div>
   <div class="panel"><h2>Renovações nos próximos 90 dias${exb('renovacoes')}</h2>${R.ren.length ? `<table class="stack"><thead><tr><th>Cliente</th><th>Renovação</th><th class="n">Mensal</th></tr></thead><tbody>${R.ren.map(c => `<tr class="ck" data-a="openClient" data-id="${esc(c.id)}"><td>${esc(companyName(c.companyId))}</td><td>${fmtD(c.renewal)}</td><td class="n">${money(c.monthly)}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">Nenhuma renovação nos próximos 90 dias.</div>`}</div>
   <div class="panel" style="grid-column:1/-1"><h2>Resultados de campanhas por cliente${exb('resultados')}</h2>${R.perCli.length ? `<div class="scroll"><table><thead><tr><th>Cliente</th><th>Plataforma</th><th class="n">Investimento</th><th class="n">Leads</th><th class="n">Custo por lead</th><th class="n">Conversões</th><th class="n">Custo por conversão</th><th class="n">Registos</th></tr></thead><tbody>${R.perCli.map(x => `<tr class="ck" data-a="openClient" data-id="${esc(x.c)}" data-tab="resultados"><td>${esc(companyName(byId('clients', x.c)?.companyId))}</td><td>${esc(x.p)}</td><td class="n">${money(x.spend)}</td><td class="n">${num(x.leads)}</td><td class="n">${x.leads ? money(x.spend / x.leads) : '—'}</td><td class="n">${num(x.conv)}</td><td class="n">${x.conv ? money(x.spend / x.conv) : '—'}</td><td class="n">${x.n}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><b>Sem resultados registados neste período</b>Registe os números de cada campanha em Operação › cliente › Resultados.</div>`}</div>
  </div>`;
}
function exportRep(k) {
  const R = repData(), f = UI.rep;
  const map = {
    funil: [['Etapa', 'Negócios', 'Conversão da etapa anterior'], R.funnel.map((x, i) => [x.s.name, x.n, i && R.funnel[i - 1].n ? (x.n / R.funnel[i - 1].n * 100).toFixed(1).replace('.', ',') + '%' : ''])],
    origens: [['Origem', 'Negócios', 'Ganhos', 'Valor ganho (€)'], Object.entries(R.origins).map(([o, v]) => [o, v.n, v.w, v.v.toFixed(2).replace('.', ',')])],
    perdas: [['Data', 'Negócio', 'Empresa', 'Motivo', 'Detalhe', 'Valor (€)'], R.closedL.map(d => [fmtD(d.lostAt), d.title, companyName(d.companyId), d.lostReason, d.lostNote || '', (+d.value).toFixed(2).replace('.', ',')])],
    previsao: [['Mês', 'Negócios', 'Valor total (€)', 'Valor ponderado (€)'], Object.entries(R.fc).sort().map(([m, v]) => [m, v.n, v.v.toFixed(2).replace('.', ','), v.w.toFixed(2).replace('.', ',')])],
    mrr: [['Cliente', 'Serviço', 'Estado', 'Mensal (€)', 'Início', 'Renovação'], R.act.map(c => [companyName(c.companyId), c.service, STATUS_CLI[c.status], (+c.monthly).toFixed(2).replace('.', ','), fmtD(c.start), fmtD(c.renewal)])],
    renovacoes: [['Cliente', 'Serviço', 'Renovação', 'Mensal (€)', 'Gestor'], R.ren.map(c => [companyName(c.companyId), c.service, fmtD(c.renewal), (+c.monthly).toFixed(2).replace('.', ','), memberName(c.manager)])],
    resultados: [['Cliente', 'Plataforma', 'Investimento (€)', 'Leads', 'CPL (€)', 'Conversões', 'Custo/conversão (€)'], R.perCli.map(x => [companyName(byId('clients', x.c)?.companyId), x.p, x.spend.toFixed(2).replace('.', ','), x.leads, x.leads ? (x.spend / x.leads).toFixed(2).replace('.', ',') : '', x.conv, x.conv ? (x.spend / x.conv).toFixed(2).replace('.', ',') : ''])]
  };
  const [h, rows] = map[k]; exportCSV('relatorio-' + k + '_' + f.from + '_' + f.to, h, rows);
}

/* ============ Definições ============ */
function vDefinicoes() {
  const r = role(), mine = myMember();
  const team = S.members.slice().sort(by(m => m.name));
  const aud = S.audit.filter(a => !UI.aud.q || (a.summary + ' ' + memberName(a.by) + ' ' + a.action).toLowerCase().includes(UI.aud.q.toLowerCase())).sort(by(a => a.at, -1));
  const INT = [['Google Ads', 'Importar investimento, cliques, conversões por conta.'], ['Meta Ads', 'Importar gastos, leads e resultados de campanhas.'], ['Google Agenda', 'Sincronizar reuniões e tarefas com datas.'], ['Gmail', 'Registar emails trocados com leads e clientes.'], ['WhatsApp Business', 'Registar conversas com contactos.']];
  return `<div class="grid2">
  <div class="panel"><h2>O meu acesso</h2>
    <dl class="dl"><div><dt>Perfil</dt><dd>${esc(ROLES[realRole()])}</dd></div><div><dt>Ligado a</dt><dd>${esc(mine?.name || (MODE === 'local' ? 'Modo local' : ME.owner ? 'Proprietário do CRM' : 'Sem membro associado'))}</dd></div><div><dt>Armazenamento</dt><dd>${MODE === 'db' ? 'Base de dados partilhada' : 'Apenas neste navegador'}</dd></div><div><dt>Fuso horário</dt><dd>São Paulo (UTC−3)</dd></div></dl>
    ${realRole() === 'admin' ? `<p style="margin-bottom:0"><label class="f">Pré-visualizar a interface como<select id="prev" data-a2="preview">${opts(ROLES, ME.preview || 'admin')}</select></label><small class="muted">Só muda o que vê neste ecrã, para testar as permissões. Não altera dados.</small></p>` : ''}
  </div>
  <div class="panel"><h2>Permissões por perfil</h2><table class="perm"><thead><tr><th>Ação</th><th>Admin</th><th>Gestor</th><th>Membro</th></tr></thead><tbody>${Object.entries(PERM_LABEL).map(([k, l]) => `<tr><td>${l}</td>${['admin', 'gestor', 'membro'].map(x => `<td>${PERMS[x][k] ? '✓' : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="muted" style="font-size:13px;margin-bottom:0">Membros podem excluir as próprias tarefas. Ver, criar e editar exige que a pessoa tenha acesso a este CRM no Claude; quem tem acesso só de leitura não altera nada.</p></div>
  <div class="panel" style="grid-column:1/-1"><h2>Equipa e perfis<span class="sp" style="flex:1"></span>${can('team') ? `<button class="btn sm pri" data-a="newMember">+ Membro</button>` : ''}</h2>
   ${team.length ? `<table class="stack"><thead><tr><th>Nome</th><th>Email</th><th>Perfil</th><th>Utilizador associado</th><th></th></tr></thead><tbody>${team.map(m => `<tr><td><b>${esc(m.name)}</b>${demoBadge(m)}${m.inactive ? ' <span class="bd">inativo</span>' : ''}</td><td>${esc(m.email || '')}</td><td>${esc(ROLES[m.role])}</td><td>${m.userId ? esc(PROFILES[m.userId] || 'Associado') + (m.userId === ME.uid ? ' (você)' : '') : '<span class="muted">—</span>'}</td><td>${can('team') ? `<button class="btn sm" data-a="editMember" data-id="${esc(m.id)}">Editar</button>` : ''}</td></tr>`).join('')}</tbody></table>` : `<div class="empty"><b>Sem membros</b>Adicione as pessoas da equipa para as atribuir como responsáveis.</div>`}
   <p class="muted" style="font-size:13px;margin-bottom:0">Associe cada membro ao seu utilizador do Claude para que o perfil (e o “eu” nas tarefas e lembretes) seja reconhecido. Só o proprietário e editores do CRM podem alterar perfis — esta regra é aplicada pela base de dados, não apenas pelo ecrã.</p></div>
  <div class="panel"><h2>Etapas do funil</h2><p class="muted" style="margin-top:0">${S.stages.length} etapas: ${esc(stagesSorted().map(s => s.name).join(' → '))}</p>${can('stages') ? `<button class="btn" data-a="editStages">Gerir etapas</button>` : `<span class="muted">Apenas administradores e gestores.</span>`}</div>
  ${MODE === 'local' ? `<div class="panel" style="grid-column:1/-1"><h2>Cópia de segurança</h2><p class="muted" style="margin-top:0">Os dados estão guardados só neste navegador. Se limpar o histórico, mudar de navegador ou de computador, perdem-se. Descarregue uma cópia regularmente e restaure-a noutro dispositivo quando precisar.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-a="backupExport">Descarregar cópia (.json)</button>${can('team') ? `<label class="btn" style="cursor:pointer">Restaurar cópia<input type="file" id="bkFile" accept=".json,application/json" hidden></label>` : ''}</div></div>` : ''}
  <div class="panel"><h2>Dados de demonstração</h2><p class="muted" style="margin-top:0">${COLS.reduce((s, c) => s + S[c].filter(o => o.demo).length, 0)} registos marcados como <span class="bd demo">Demo</span>.</p>${can('demo') ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-a="loadDemo">Carregar demonstração</button><button class="btn danger" data-a="removeDemo">Remover demonstração</button></div>` : `<span class="muted">Apenas administradores.</span>`}</div>
  <div class="panel" style="grid-column:1/-1"><h2>Integrações</h2><p class="muted" style="margin-top:0">Nenhuma integração está ligada. Até lá, os resultados são registados manualmente em cada cliente; os campos de ID de conta e link já ficam guardados para uma ligação futura.</p>
   <div class="integ">${INT.map(([n, d]) => `<div class="panel"><b>${esc(n)}</b><small class="muted">${esc(d)}</small><span class="bd" style="justify-self:start">Não ligado</span><button class="btn sm" data-a="connect" data-k="${esc(n)}" ${can('integr') ? '' : 'disabled'}>Conectar</button></div>`).join('')}</div></div>
  ${can('audit') ? `<div class="panel" style="grid-column:1/-1"><h2>Histórico de alterações<span class="sp" style="flex:1"></span>${can('export') ? `<button class="btn sm" data-a="exportAudit">Exportar CSV</button>` : ''}</h2>
   <div class="bar"><input type="search" id="aq" data-c="aud.q" placeholder="Pesquisar no histórico" value="${esc(UI.aud.q)}"></div>
   ${aud.length ? `<table class="stack"><thead><tr><th>Data</th><th>Quem</th><th>Ação</th><th>Descrição</th></tr></thead><tbody>${aud.slice(0, 150).map(a => `<tr><td style="white-space:nowrap">${fmtDT(a.at)}</td><td>${esc(memberName(a.by))}</td><td><span class="bd">${esc(a.action)}</span></td><td>${esc(a.summary)}</td></tr>`).join('')}</tbody></table>${aud.length > 150 ? `<p class="muted">A mostrar os 150 mais recentes de ${aud.length}. Exporte para ver todos.</p>` : ''}` : `<div class="empty">Sem alterações registadas.</div>`}</div>` : ''}
  </div>`;
}
