'use strict';
/* ============ Utilitários ============ */
const TZ = 'America/Sao_Paulo';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const nowISO = () => new Date().toISOString();
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const today = () => dayFmt.format(new Date());
const tsDay = ts => ts ? dayFmt.format(new Date(ts)) : '';
const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const addMonths = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, d)).toISOString().slice(0, 10); };
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const fmtD = iso => iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '—';
const dtFmt = new Intl.DateTimeFormat('pt-PT', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const fmtDT = ts => ts ? dtFmt.format(new Date(ts)).replace(',', '') : '—';
const eurF = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });
const eur0 = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const money = v => eurF.format(+v || 0);
const money0 = v => eur0.format(+v || 0);
const num = v => new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 2 }).format(+v || 0);
const pct = v => isFinite(v) ? new Intl.NumberFormat('pt-PT', { style: 'percent', maximumFractionDigits: 1 }).format(v) : '—';
const initials = n => (n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const safeUrl = u => { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; return /^https:\/\//i.test(u) || /^http:\/\//i.test(u) ? u.replace(/^http:/i, 'https:') : ''; };
const sum = (a, f) => a.reduce((s, x) => s + (+f(x) || 0), 0);
const by = (f, dir = 1) => (a, b) => { const x = f(a), y = f(b); return (x > y ? 1 : x < y ? -1 : 0) * dir; };
const monthLabel = ym => { const [y, m] = ym.split('-'); return ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][+m - 1] + '/' + y.slice(2); };

/* ============ Listas fixas ============ */
const ORIGENS = ['Google Ads', 'Meta Ads', 'Indicação', 'Site / formulário', 'Instagram orgânico', 'LinkedIn', 'Prospeção ativa', 'Evento', 'Outro'];
const SERVICOS = ['Gestão Google Ads', 'Gestão Meta Ads', 'Gestão multicanal', 'Configuração de rastreamento', 'Consultoria de tráfego', 'Landing page + campanhas'];
const SEGMENTOS = ['Saúde e clínicas', 'Imobiliário', 'Comércio / e-commerce', 'Educação', 'Restauração', 'Turismo e hotelaria', 'Serviços profissionais', 'Fitness e bem-estar', 'Indústria', 'Outro'];
const RECORR = { mensal: 'Mensal', trimestral: 'Trimestral', anual: 'Anual', unico: 'Pagamento único' };
const TIPO_NEG = { novo: 'Novo cliente', expansao: 'Expansão', renovacao: 'Renovação' };
const TIPOS_TAREFA = { ligacao: 'Ligação', reuniao: 'Reunião', proposta: 'Envio de proposta', otimizacao: 'Otimização', relatorio: 'Relatório', acompanhamento: 'Acompanhamento' };
const PRIOS = { baixa: 'Baixa', media: 'Média', alta: 'Alta' };
const LEMBRETES = { '': 'Sem lembrete', '0': 'No momento', '15': '15 min antes', '60': '1 hora antes', '1440': '1 dia antes' };
const STATUS_CLI = { onboarding: 'Onboarding', ativo: 'Ativo', pausado: 'Pausado', encerrado: 'Encerrado' };
const CHECK = [['contrato', 'Contrato assinado'], ['acessos', 'Acessos às contas de anúncios'], ['briefing', 'Briefing recebido'], ['rastreamento', 'Configuração de rastreamento'], ['campanhas', 'Criação de campanhas'], ['aprovacao', 'Aprovação do cliente']];
const PLATAFORMAS = ['Google Ads', 'Meta Ads', 'TikTok Ads', 'LinkedIn Ads', 'Microsoft Ads', 'Outra'];
const MOTIVOS = ['Preço', 'Escolheu concorrente', 'Sem orçamento', 'Sem resposta', 'Momento errado', 'Não qualificado', 'Fez internamente', 'Outro'];
const ATIV = { nota: 'Nota', conversa: 'Conversa', reuniao: 'Reunião', proposta: 'Proposta', etapa: 'Mudança de etapa', tarefa: 'Tarefa', resultado: 'Resultado', sistema: 'Sistema' };
const ROLES = { admin: 'Administrador', gestor: 'Gestor', membro: 'Membro da equipa' };
const PERMS = {
  admin: { edit: 1, del: 1, stages: 1, export: 1, team: 1, audit: 1, demo: 1, integr: 1 },
  gestor: { edit: 1, del: 1, stages: 1, export: 1, team: 0, audit: 1, demo: 0, integr: 1 },
  membro: { edit: 1, del: 0, stages: 0, export: 0, team: 0, audit: 0, demo: 0, integr: 0 }
};
const PERM_LABEL = { edit: 'Criar e editar registos', del: 'Excluir registos', stages: 'Gerir etapas do funil', export: 'Exportar dados', audit: 'Ver histórico de alterações', integr: 'Gerir integrações', team: 'Gerir equipa e perfis', demo: 'Carregar/remover demonstração' };
const DEFAULT_STAGES = [['Novo lead', 'open', 10], ['Contacto feito', 'open', 20], ['Reunião agendada', 'open', 40], ['Proposta enviada', 'open', 60], ['Negociação', 'open', 80], ['Fechado ganho', 'won', 100], ['Fechado perdido', 'lost', 0]];

/* ============ Estado ============ */
const COLS = ['stages', 'companies', 'contacts', 'deals', 'clients', 'tasks', 'results', 'activities', 'members', 'audit'];
const S = Object.fromEntries(COLS.map(c => [c, []]));
const loaded = {};
let DB = null, USERCAP = null, DL = null, MODE = 'loading', READONLY = false;
const ME = { uid: null, owner: true, canWrite: true, preview: null };
const PROFILES = {};
const LS_KEY = 'alcance-crm-local-v1';

const byId = (col, id) => S[col].find(x => x.id === id);
const stagesSorted = () => [...S.stages].sort(by(s => s.order));
const openStages = () => stagesSorted().filter(s => s.kind === 'open');
const stageOf = d => byId('stages', d.stageId);
const companyName = id => byId('companies', id)?.name || '—';
const memberOf = id => byId('members', id);
const memberName = id => memberOf(id)?.name || (id && id.startsWith('u:') ? (PROFILES[id.slice(2)] || 'Utilizador') : id === 'local' ? 'Você (local)' : '—');
const activeMembers = () => S.members.filter(m => !m.inactive).sort(by(m => m.name));
const clientOfCompany = cid => S.clients.find(c => c.companyId === cid && c.status !== 'encerrado') || S.clients.find(c => c.companyId === cid);

/* ============ Identidade e perfis ============ */
function myMember() { return ME.uid ? S.members.find(m => m.userId === ME.uid) : null; }
function realRole() { if (MODE === 'local') return 'admin'; const m = myMember(); if (ME.owner) return 'admin'; return m?.role || 'membro'; }
function role() { return ME.preview || realRole(); }
function can(p) { if (READONLY && p !== 'audit') return false; return !!PERMS[role()]?.[p]; }
function actor() { return myMember()?.id || (ME.uid ? 'u:' + ME.uid : 'local'); }
function canDel(col, o) { if (can('del')) return true; return col === 'tasks' && can('edit') && o && o.owner === actor(); }

/* ============ Armazenamento ============ */
let renderQueued = false;
function queueRender() { if (renderQueued) return; renderQueued = true; requestAnimationFrame(() => { renderQueued = false; render(true); }); }
function saveLocal() { if (MODE !== 'local') return; try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) { } }
function clean(o) { return JSON.parse(JSON.stringify(o)); }

async function put(col, obj) {
  obj = { ...obj };
  if (!obj.id) { obj.id = uid(); obj.createdAt = obj.createdAt || nowISO(); obj.createdBy = obj.createdBy || actor(); }
  obj.updatedAt = nowISO(); obj.updatedBy = actor();
  const i = S[col].findIndex(x => x.id === obj.id);
  const prev = i >= 0 ? S[col][i] : null;
  if (i >= 0) S[col][i] = obj; else S[col].push(obj);
  if (DB) {
    const { id, ...body } = obj;
    try { await DB.doc(col + '/' + id).set(clean(body)); }
    catch (e) {
      if (i >= 0) S[col][i] = prev; else S[col] = S[col].filter(x => x.id !== obj.id);
      dbError(e); throw e;
    }
  } else saveLocal();
  return obj;
}
async function del(col, id) {
  const prev = byId(col, id);
  S[col] = S[col].filter(x => x.id !== id);
  if (DB) { try { await DB.doc(col + '/' + id).delete(); } catch (e) { if (prev) S[col].push(prev); dbError(e); throw e; } }
  else saveLocal();
}
function dbError(e) {
  const c = e?.code;
  if (c === 'invalid_argument' && !READONLY && ME.canWrite === false) READONLY = true;
  const msg = c === 'quota_exceeded' ? 'A base de dados está cheia. Exclua registos antigos para continuar a guardar.'
    : c === 'invalid_argument' ? 'Não tem permissão para guardar esta alteração (o seu acesso a este CRM é só de leitura, ou esta área é reservada a administradores).'
    : c === 'resource_exhausted' ? 'Demasiadas alterações em pouco tempo. Aguarde alguns segundos e tente de novo.'
    : 'Não foi possível guardar. Verifique a ligação e tente de novo.';
  toast(msg, 'err');
}
async function audit(action, entity, entityId, summary) {
  try { await put('audit', { at: nowISO(), by: actor(), action, entity, entityId, summary: String(summary).slice(0, 300) }); } catch (e) { }
}
async function logAct(kind, text, refs) {
  return put('activities', { kind, text, at: nowISO(), by: actor(), ...refs });
}

async function initStore() {
  const c = window.claude;
  let timer = setTimeout(() => { if (MODE === 'loading') { setBanner('Os dados estão a demorar a chegar. Verifique a ligação; a página atualiza sozinha quando responderem.'); } }, 10000);
  try { DB = c ? await c.use('db') : null; } catch (e) { DB = null; }
  try { USERCAP = c ? await c.use('user') : null; } catch (e) { USERCAP = null; }
  try { DL = c ? await c.use('downloads') : null; } catch (e) { DL = null; }
  if (!DB) {
    MODE = 'local'; clearTimeout(timer);
    try { const raw = localStorage.getItem(LS_KEY); if (raw) { const d = JSON.parse(raw); COLS.forEach(k => S[k] = Array.isArray(d[k]) ? d[k] : []); } } catch (e) { }
    COLS.forEach(k => loaded[k] = true);
    setBanner(window.claude ? 'Modo local: os dados ficam guardados apenas neste navegador. Abra o CRM com sessão iniciada no Claude para usar a base de dados partilhada da equipa.' : 'Os dados ficam guardados apenas neste navegador e neste dispositivo. Faça uma cópia de segurança regularmente em Definições.');
    render(); return;
  }
  MODE = 'db';
  if (USERCAP) {
    try { ME.owner = (await USERCAP.isOwner()) ?? false; } catch (e) { ME.owner = false; }
    try { ME.uid = await USERCAP.id(); } catch (e) { }
    try { const w = await USERCAP.can?.('data.write'); ME.canWrite = w; if (w === false) READONLY = true; } catch (e) { }
  } else ME.owner = false;
  COLS.forEach(col => {
    DB.collection(col).onSnapshot(snap => {
      S[col] = snap.docs.map(d => ({ ...d.data(), id: d.id }));
      if (!snap.metadata.fromCache) loaded[col] = true;
      if (COLS.every(k => loaded[k])) { clearTimeout(timer); if (MODE === 'db') setBanner(READONLY ? 'Acesso só de leitura: pode consultar, mas não alterar dados.' : ''); }
      queueRender();
    }, err => { clearTimeout(timer); loaded[col] = true; setBanner('Parte dos dados não pôde ser carregada (' + esc(err?.code || 'erro') + '). Recarregue a página mais tarde.'); queueRender(); });
  });
}
async function loadProfiles(ids) {
  if (!USERCAP?.profiles) return;
  const need = [...new Set(ids)].filter(i => i && !(i in PROFILES));
  if (!need.length) return;
  need.forEach(i => PROFILES[i] = '');
  try { const ps = await USERCAP.profiles(need); for (const i of need) PROFILES[i] = ps?.[i]?.name || ''; queueRender(); } catch (e) { }
}

/* ============ UI básica ============ */
function setBanner(html) { $('#banner').innerHTML = html ? esc(html) : ''; }
function toast(msg, kind = 'ok') {
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; t.setAttribute('role', kind === 'err' ? 'alert' : 'status');
  $('#toasts').append(t); setTimeout(() => t.remove(), kind === 'err' ? 6500 : 3200);
}
function demoBadge(o) { return o?.demo ? ' <span class="bd demo" title="Registo de demonstração">Demo</span>' : ''; }
function av(memberId) { const n = memberName(memberId); return `<span class="av" title="${esc(n)}">${esc(initials(n))}</span>`; }
function opts(list, val, empty) {
  const arr = Array.isArray(list) ? list.map(x => Array.isArray(x) ? x : [x, x]) : Object.entries(list);
  return (empty !== undefined ? `<option value="">${esc(empty)}</option>` : '') + arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(val ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join('');
}
function memberOpts(val, empty = '— Sem responsável —') { return opts(activeMembers().map(m => [m.id, m.name]), val, empty); }
const parseDMY = s => { s = String(s || '').trim(); if (!s) return ''; const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (!m) return null; const iso = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; const d = new Date(iso + 'T00:00:00Z'); return isNaN(d) || d.toISOString().slice(0, 10) !== iso ? null : iso; };
const CAL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/></svg>';
function DateIn(name, iso, extra = '') { return `<span class="dt"><input ${name ? `name="${name}"` : ''} type="text" inputmode="numeric" placeholder="DD/MM/AAAA" maxlength="10" autocomplete="off" data-date value="${esc(iso ? fmtD(iso) : '')}" ${extra}><input type="date" class="dtp" tabindex="-1" aria-hidden="true"><button type="button" class="dtb" aria-label="Escolher data no calendário">${CAL_SVG}</button></span>`; }
function F(label, name, val = '', type = 'text', extra = '') {
  if (type === 'date') return `<label class="f"><span>${esc(label)}${/required/.test(extra) ? ' <span class="req">*</span>' : ''}</span>${DateIn(name, val, extra.replace(/required/, ''))}</label>`;
  const req = /required/.test(extra) ? ' <span class="req">*</span>' : '';
  if (type === 'textarea') return `<label class="f full"><span>${esc(label)}${req}</span><textarea name="${name}" ${extra}>${esc(val)}</textarea></label>`;
  return `<label class="f"><span>${esc(label)}${req}</span><input name="${name}" type="${type}" value="${esc(val)}" ${extra}></label>`;
}
function Sel(label, name, optionsHtml, extra = '') { const req = /required/.test(extra) ? ' <span class="req">*</span>' : ''; return `<label class="f"><span>${esc(label)}${req}</span><select name="${name}" ${extra}>${optionsHtml}</select></label>`; }

/* modal genérico: onSubmit(data, form) devolve string de erro ou nada */
let modalStack = null;
function openModal({ title, body, submit = 'Guardar', onSubmit, danger = false, cancel = 'Cancelar', wide = false, onOpen }) {
  const m = $('#modal');
  $('#mdBody').innerHTML = `<form novalidate><div class="mdh"><h2>${esc(title)}</h2><button type="button" class="ib" data-a="closeModal" aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="mdb"><div class="ferr" role="alert"></div>${body}</div>
  <div class="mdf">${cancel ? `<button type="button" class="btn" data-a="closeModal">${esc(cancel)}</button>` : ''}${onSubmit ? `<button class="btn ${danger ? 'dark danger' : 'pri'}" type="submit">${esc(submit)}</button>` : ''}</div></form>`;
  $('.md', m).style.width = wide ? 'min(860px,100%)' : '';
  m.hidden = false; modalStack = document.activeElement;
  const form = $('form', m);
  form.onsubmit = async e => {
    e.preventDefault(); if (!onSubmit) return;
    const data = Object.fromEntries(new FormData(form));
    for (const di of $$('input[data-date][name]', form)) { const v = parseDMY(di.value); if (v === null) { $('.ferr', form).textContent = 'Data inválida: “' + di.value + '”. Use o formato DD/MM/AAAA.'; di.focus(); return; } data[di.name] = v; }
    $$('input[type=checkbox]', form).forEach(c => { if (c.name) data[c.name] = c.checked; });
    const btn = $('button[type=submit]', form); btn.disabled = true;
    try {
      const err = await onSubmit(data, form);
      if (err) { $('.ferr', form).textContent = err; btn.disabled = false; return; }
      closeModal();
    } catch (ex) { console.error(ex); $('.ferr', form).textContent = ex?.code ? '' : 'Ocorreu um erro inesperado: ' + (ex?.message || ex); btn.disabled = false; }
  };
  onOpen?.(form);
  setTimeout(() => ($('[autofocus]', m) || $('input,select,textarea', $('.mdb', m)))?.focus(), 30);
}
function closeModal() { $('#modal').hidden = true; $('#mdBody').innerHTML = ''; modalStack?.focus?.(); }
function confirmBox(title, text, okLabel, fn) { openModal({ title, body: `<p>${esc(text)}</p>`, submit: okLabel, danger: true, onSubmit: async () => { await fn(); } }); }
function need(cond, msg) { return cond ? '' : msg; }

/* ============ Exportação CSV ============ */
function toCSV(headers, rows) {
  const q = v => { v = v == null ? '' : String(v); return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  return '\ufeff' + [headers.map(q).join(';'), ...rows.map(r => r.map(q).join(';'))].join('\r\n');
}
async function exportCSV(name, headers, rows) {
  if (!can('export')) { toast('O seu perfil não permite exportar dados.', 'err'); return; }
  const filename = `${name}-${today()}.csv`;
  const data = toCSV(headers, rows);
  audit('exportar', 'relatorio', '', `Exportou ${filename} (${rows.length} linhas)`);
  if (!DL && !window.claude) { saveBlob(filename, new Blob([data], { type: 'text/csv;charset=utf-8' })); toast('Ficheiro ' + filename + ' descarregado.'); return; }
  if (DL) {
    try { await DL.save({ filename, data: new Blob([data], { type: 'text/csv;charset=utf-8' }) }); toast('Ficheiro ' + filename + ' pronto.'); return; }
    catch (e) { if (e?.code === 'cancelled' || e?.name === 'AbortError') return; }
  }
  openModal({ title: 'Exportar ' + filename, body: `<p class="muted">Copie o conteúdo abaixo e cole numa folha de cálculo (separador: ponto e vírgula).</p><textarea readonly style="min-height:240px;font-size:13px">${esc(data.slice(1))}</textarea>`, cancel: 'Fechar', submit: 'Copiar', onSubmit: async (d, f) => { try { await navigator.clipboard.writeText(data.slice(1)); toast('Copiado.'); } catch (e) { $('textarea', f).select(); return 'Não foi possível copiar automaticamente: selecione o texto e copie.'; } } });
}

/* ============ Dados de demonstração ============ */
function buildDemo() {
  const t = today(), D = n => addDays(t, n), TS = (n, h = 10) => new Date(Date.parse(D(n) + 'T' + String(h).padStart(2, '0') + ':00:00-03:00')).toISOString();
  const out = Object.fromEntries(COLS.map(c => [c, []]));
  const mk = (col, o) => { o.id = o.id || ('demo-' + col.slice(0, 3) + '-' + (out[col].length + 1)); o.demo = true; o.createdAt = o.createdAt || TS(-60); out[col].push(o); return o; };
  const st = {}; DEFAULT_STAGES.forEach(([name, kind, prob], i) => { st[i] = mk('stages', { id: 'stg-' + (i + 1), name, kind, prob, order: i }); delete st[i].demo; });
  const m = [['Ana Ribeiro', 'admin', 'ana@exemplo.pt'], ['Bruno Costa', 'gestor', 'bruno@exemplo.pt'], ['Carla Mendes', 'membro', 'carla@exemplo.pt'], ['Diogo Alves', 'membro', 'diogo@exemplo.pt']].map(([name, role, email]) => mk('members', { name, role, email }));
  const C = [
    ['Clínica Sorriso Atlântico', 'Saúde e clínicas', 'sorrisoatlantico.pt', 'Google Ads', 'Marta Lopes', 'Diretora clínica'],
    ['Imobiliária Porto Sul', 'Imobiliário', 'portosul-imoveis.pt', 'Indicação', 'Rui Teixeira', 'Sócio-gerente'],
    ['Verde Moda Online', 'Comércio / e-commerce', 'verdemoda.pt', 'Meta Ads', 'Inês Faria', 'Fundadora'],
    ['Academia Força Viva', 'Fitness e bem-estar', 'forcaviva.pt', 'Instagram orgânico', 'Paulo Nunes', 'Proprietário'],
    ['Restaurante Maré Alta', 'Restauração', 'marealta.pt', 'Site / formulário', 'Sofia Pires', 'Gerente'],
    ['EducaMais Cursos', 'Educação', 'educamais.pt', 'LinkedIn', 'Tiago Moreira', 'Diretor de marketing'],
    ['Hotel Baía Azul', 'Turismo e hotelaria', 'baiaazul-hotel.pt', 'Evento', 'Helena Cruz', 'Diretora comercial'],
    ['Estética Bella Pele', 'Saúde e clínicas', 'bellapele.pt', 'Meta Ads', 'Joana Reis', 'Proprietária'],
    ['Construtora Horizonte', 'Indústria', 'horizonte-obras.pt', 'Prospeção ativa', 'Miguel Santos', 'Administrador'],
    ['Lima & Sá Advogados', 'Serviços profissionais', 'limasa.pt', 'Indicação', 'Catarina Lima', 'Sócia'],
    ['Pet Feliz Loja', 'Comércio / e-commerce', 'petfeliz.pt', 'Google Ads', 'André Gomes', 'Gerente'],
    ['Oficina Rápida Auto', 'Serviços profissionais', 'rapidaauto.pt', 'Site / formulário', 'Nuno Barros', 'Proprietário']
  ];
  const co = C.map(([name, segment, site, origin, cn, crole], i) => {
    const c = mk('companies', { name, segment, site, instagram: '@' + site.split('.')[0], facebook: '', linkedin: '', origin, owner: m[i % 4].id, type: i < 4 ? 'cliente' : 'lead', notes: '', createdAt: TS(-120 + i * 9) });
    mk('contacts', { companyId: c.id, name: cn, role: crole, email: cn.split(' ')[0].toLowerCase() + '@' + site, phone: '+351 9' + (10000000 + i * 1234567).toString().slice(0, 8), primary: true });
    return c;
  });
  // negócios ganhos -> clientes
  const won = [[0, 'Gestão Google Ads', 1200, -100], [1, 'Gestão multicanal', 1800, -75], [2, 'Gestão Meta Ads', 950, -40], [3, 'Gestão Meta Ads', 700, -12]];
  const cl = won.map(([ci, service, value, d], k) => {
    const dl = mk('deals', { title: service + ' — ' + co[ci].name, companyId: co[ci].id, contactId: out.contacts[ci].id, origin: co[ci].origin, service, value, recurrence: 'mensal', type: 'novo', owner: co[ci].owner, prob: 100, stageId: st[5].id, stageHistory: [st[0].id, st[1].id, st[2].id, st[3].id, st[4].id, st[5].id], status: 'ganho', wonAt: D(d), expectedClose: D(d), nextActivity: '', nextActivityDate: '', createdAt: TS(d - 30) });
    const status = k === 3 ? 'onboarding' : k === 2 ? 'ativo' : 'ativo';
    const checklist = Object.fromEntries(CHECK.map(([key], j) => [key, k === 3 ? j < 2 : true]));
    const c = mk('clients', { companyId: co[ci].id, dealId: dl.id, status, service, monthly: value, start: D(d), renewal: k === 0 ? D(18) : k === 1 ? D(40) : addMonths(D(d), 12), manager: co[ci].owner, checklist, notes: '', platforms: [], createdAt: TS(d) });
    dl.clientId = c.id;
    return c;
  });
  cl[0].platforms = [{ id: 'p1', platform: 'Google Ads', objective: 'Marcações de consultas', budget: 1500, link: 'https://ads.google.com', accountId: '123-456-7890', notes: 'Pesquisa + Performance Max' }];
  cl[1].platforms = [{ id: 'p2', platform: 'Google Ads', objective: 'Pedidos de visita', budget: 1200, link: 'https://ads.google.com', accountId: '234-567-8901', notes: '' }, { id: 'p3', platform: 'Meta Ads', objective: 'Leads de formulário', budget: 900, link: 'https://business.facebook.com', accountId: 'act_1029384756', notes: 'Formulários instantâneos' }];
  cl[2].platforms = [{ id: 'p4', platform: 'Meta Ads', objective: 'Vendas no site', budget: 2000, link: 'https://business.facebook.com', accountId: 'act_5647382910', notes: 'Catálogo dinâmico' }];
  cl[3].platforms = [{ id: 'p5', platform: 'Meta Ads', objective: 'Inscrições experimentais', budget: 600, link: '', accountId: '', notes: 'A aguardar acessos' }];
  // resultados de demonstração (fictícios)
  const R = [[0, 'Google Ads', [[1480, 62, 21], [1510, 71, 25], [1495, 78, 29]]], [1, 'Google Ads', [[1150, 34, 6], [1210, 39, 8]]], [1, 'Meta Ads', [[880, 95, 9], [905, 112, 12]]], [2, 'Meta Ads', [[1900, 0, 143]]]];
  R.forEach(([ci, platform, rows]) => rows.forEach(([spend, leads, conv], j) => {
    const end = addDays(t.slice(0, 8) + '01', -1 - (rows.length - 1 - j) * 30), ym = end.slice(0, 8);
    mk('results', { clientId: cl[ci].id, platform, periodStart: ym + '01', periodEnd: end, spend, leads, conversions: conv, revenue: ci === 2 ? 7400 + j * 300 : 0, notes: 'Dados de demonstração (fictícios)', createdAt: TS(-((rows.length - 1 - j) * 30)) });
  }));
  // negócios abertos e perdidos
  const open = [
    [4, 0, 'Gestão Meta Ads', 600, 'mensal', 'novo', 6, 'Ligar para apresentar a agência', 0],
    [5, 1, 'Gestão multicanal', 2200, 'mensal', 'novo', 25, 'Enviar estudo de caso', -2],
    [6, 2, 'Gestão Google Ads', 1400, 'mensal', 'novo', 20, 'Reunião de diagnóstico', 2],
    [7, 3, 'Gestão Meta Ads', 750, 'mensal', 'novo', 12, 'Acompanhar proposta', 1],
    [8, 3, 'Landing page + campanhas', 3500, 'unico', 'novo', 30, 'Rever orçamento com o cliente', -1],
    [9, 4, 'Gestão Google Ads', 900, 'mensal', 'novo', 8, 'Negociar desconto de setup', 3],
    [10, 0, 'Gestão Google Ads', 500, 'mensal', 'novo', 40, '', ''],
    [0, 4, 'Gestão Meta Ads', 800, 'mensal', 'expansao', 15, 'Apresentar plano Meta Ads', 4],
    [1, 2, 'Gestão multicanal', 1800, 'mensal', 'renovacao', 35, 'Reunião de renovação anual', 6]
  ];
  open.forEach(([ci, si, service, value, recurrence, type, close, na, nad]) => {
    const hist = []; for (let i = 0; i <= si; i++) hist.push(st[i].id);
    const contact = out.contacts.find(c => c.companyId === co[ci].id);
    mk('deals', { title: (type === 'expansao' ? 'Expansão: ' : type === 'renovacao' ? 'Renovação: ' : '') + service + ' — ' + co[ci].name, companyId: co[ci].id, contactId: contact?.id || '', origin: co[ci].origin, service, value, recurrence, type, owner: co[ci].owner, prob: st[si].prob, stageId: st[si].id, stageHistory: hist, status: 'aberto', expectedClose: D(close), nextActivity: na, nextActivityDate: nad === '' ? '' : D(nad), createdAt: TS(-30 + si * 3) });
  });
  [[11, 'Gestão Google Ads', 650, 'Preço', -20, 3], [4, 'Configuração de rastreamento', 400, 'Escolheu concorrente', -35, 2]].forEach(([ci, service, value, reason, d, si]) => {
    const hist = []; for (let i = 0; i <= si; i++) hist.push(st[i].id); hist.push(st[6].id);
    mk('deals', { title: service + ' — ' + co[ci].name, companyId: co[ci].id, contactId: out.contacts.find(c => c.companyId === co[ci].id)?.id || '', origin: co[ci].origin, service, value, recurrence: service.startsWith('Config') ? 'unico' : 'mensal', type: 'novo', owner: co[ci].owner, prob: 0, stageId: st[6].id, stageHistory: hist, status: 'perdido', lostReason: reason, lostNote: 'Registo de demonstração', lostAt: D(d), expectedClose: D(d), createdAt: TS(d - 25) });
  });
  // tarefas
  const tk = [
    ['Ligar para Sofia (Maré Alta)', 'ligacao', 'company', co[4].id, m[0].id, -2, 'alta'],
    ['Enviar estudo de caso à EducaMais', 'proposta', 'company', co[5].id, m[1].id, -1, 'media'],
    ['Otimizar campanhas de pesquisa', 'otimizacao', 'client', cl[0].id, m[0].id, 0, 'alta'],
    ['Relatório mensal Porto Sul', 'relatorio', 'client', cl[1].id, m[1].id, 1, 'media'],
    ['Reunião de diagnóstico Hotel Baía Azul', 'reuniao', 'company', co[6].id, m[2].id, 2, 'media'],
    ['Pedir acessos Meta à Academia', 'acompanhamento', 'client', cl[3].id, m[3].id, 0, 'alta'],
    ['Rever criativos Verde Moda', 'otimizacao', 'client', cl[2].id, m[2].id, 5, 'baixa'],
    ['Preparar proposta de renovação Porto Sul', 'proposta', 'client', cl[1].id, m[1].id, 8, 'media']
  ];
  tk.forEach(([title, type, kind, id, owner, d, priority], i) => mk('tasks', { title, type, relKind: kind, relId: id, owner, due: D(d), time: ['09:30', '11:00', '15:00', '10:00'][i % 4], priority, reminder: i % 3 === 0 ? '60' : '', done: false, notes: '' }));
  mk('tasks', { title: 'Enviar contrato à Academia Força Viva', type: 'acompanhamento', relKind: 'client', relId: cl[3].id, owner: m[3].id, due: D(-10), time: '10:00', priority: 'alta', reminder: '', done: true, doneAt: TS(-10), notes: '' });
  // histórico
  const A = [
    ['conversa', 'Primeira conversa: a clínica quer aumentar marcações de implantes.', { companyId: co[0].id }, -105],
    ['proposta', 'Proposta enviada: gestão Google Ads 1 200 €/mês.', { companyId: co[0].id }, -102],
    ['reuniao', 'Reunião de resultados trimestral. Cliente satisfeito com o custo por marcação.', { companyId: co[0].id, clientId: cl[0].id }, -9],
    ['conversa', 'Rui pediu para incluir Meta Ads no próximo ciclo.', { companyId: co[1].id, clientId: cl[1].id }, -35],
    ['nota', 'Catálogo atualizado com a coleção de inverno.', { companyId: co[2].id, clientId: cl[2].id }, -4],
    ['conversa', 'Paulo enviou o contrato assinado. Falta acesso ao Business Manager.', { companyId: co[3].id, clientId: cl[3].id }, -10],
    ['nota', 'Lead veio do formulário do site. Tem 2 restaurantes.', { companyId: co[4].id }, -6],
    ['reuniao', 'Reunião inicial com Tiago: orçamento de 3 000 €/mês em media.', { companyId: co[5].id }, -12],
    ['proposta', 'Proposta enviada para gestão Meta Ads.', { companyId: co[7].id }, -5]
  ];
  A.forEach(([kind, text, refs, d]) => mk('activities', { kind, text, at: TS(d, 11), by: m[0].id, ...refs }));
  out.deals.forEach(dl => { const dd = out.activities; mk('activities', { kind: 'sistema', text: 'Negócio criado: ' + dl.title, at: dl.createdAt, by: dl.owner, companyId: dl.companyId, dealId: dl.id }); });
  return out;
}
async function loadDemo(progress) {
  const data = buildDemo();
  let n = 0; const total = COLS.reduce((s, c) => s + data[c].length, 0);
  for (const col of COLS) for (const o of data[col]) {
    if (col === 'stages' && byId('stages', o.id)) continue;
    if (DB) { const { id, ...body } = o; await DB.doc(col + '/' + id).set(clean({ ...body, createdBy: 'demo', updatedAt: nowISO() })); }
    else { const i = S[col].findIndex(x => x.id === o.id); if (i >= 0) S[col][i] = o; else S[col].push(o); }
    progress?.(++n, total);
  }
  saveLocal(); await audit('demo', 'sistema', '', 'Carregou dados de demonstração'); render();
}
async function removeDemo(progress) {
  const list = []; COLS.forEach(c => S[c].forEach(o => { if (o.demo) list.push([c, o.id]); }));
  let n = 0;
  for (const [c, id] of list) { await del(c, id); progress?.(++n, list.length); }
  await audit('demo', 'sistema', '', 'Removeu dados de demonstração'); render();
}
async function createDefaultStages() {
  for (let i = 0; i < DEFAULT_STAGES.length; i++) { const [name, kind, prob] = DEFAULT_STAGES[i]; await put('stages', { id: 'stg-' + (i + 1), name, kind, prob, order: i }); }
  await audit('criar', 'etapa', '', 'Criou as etapas iniciais do funil');
}

/* ============ Lembretes ============ */
const FIRED = new Set((() => { try { return JSON.parse(localStorage.getItem('alcance-lembretes') || '[]'); } catch (e) { return []; } })());
let REMINDERS = [];
function taskTs(t) { return Date.parse(`${t.due}T${t.time || '09:00'}:00-03:00`); }
function checkReminders() {
  const now = Date.now(), me = actor();
  REMINDERS = S.tasks.filter(t => !t.done && t.due && t.reminder !== '' && t.reminder != null && (MODE === 'local' || t.owner === me) && now >= taskTs(t) - (+t.reminder) * 60000 && now - taskTs(t) < 864e5 * 2);
  for (const t of REMINDERS) if (!FIRED.has(t.id + t.due + t.time)) { FIRED.add(t.id + t.due + t.time); toast('Lembrete: ' + t.title + ' (' + fmtD(t.due) + (t.time ? ' ' + t.time : '') + ')'); }
  try { localStorage.setItem('alcance-lembretes', JSON.stringify([...FIRED].slice(-300))); } catch (e) { }
  const late = S.tasks.filter(t => !t.done && t.due && t.due < today() && (MODE === 'local' || t.owner === me || role() !== 'membro')).length;
  const n = late + REMINDERS.length; $('#bellN').textContent = n ? String(n) : '';
}

/* campos de data DD/MM/AAAA com calendário */
document.addEventListener('input', e => {
  const el = e.target; if (!el.matches?.('input[data-date]') || e.inputType?.startsWith('delete')) return;
  let v = el.value.replace(/[^\d]/g, '').slice(0, 8);
  if (v.length > 4) v = v.slice(0, 2) + '/' + v.slice(2, 4) + '/' + v.slice(4); else if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
  if (/^[\d/]*$/.test(el.value) && el.value !== v && !el.value.includes('/')) el.value = v;
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest?.('.dtb'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const wrap = b.closest('.dt'), txt = $('input[data-date]', wrap), p = $('.dtp', wrap);
  p.value = parseDMY(txt.value) || today();
  try { p.showPicker(); } catch (x) { p.focus(); p.click(); }
}, true);
document.addEventListener('change', e => {
  const p = e.target; if (!p.matches?.('.dtp')) return;
  const txt = $('input[data-date]', p.closest('.dt')); txt.value = p.value ? fmtD(p.value) : '';
  txt.dispatchEvent(new Event('input', { bubbles: true })); txt.dispatchEvent(new Event('change', { bubbles: true }));
}, true);

/* rótulos das tabelas empilhadas no telemóvel */
new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } }).observe(document, { childList: true, subtree: true });

/* ============ Cópia de segurança (modo local) ============ */
function saveBlob(filename, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
function backupExport() {
  const data = JSON.stringify({ app: 'nidexflow-crm', version: 1, exportedAt: nowISO(), data: S }, null, 1);
  const name = 'nidexflow-copia-' + today() + '.json';
  if (DL) { DL.save({ filename: name, data: new Blob([data], { type: 'application/json' }) }).then(() => toast('Cópia guardada.')).catch(() => { }); return; }
  saveBlob(name, new Blob([data], { type: 'application/json' })); toast('Cópia de segurança descarregada.');
}
function backupImport(file) {
  const r = new FileReader();
  r.onload = () => {
    let j; try { j = JSON.parse(r.result); } catch (e) { toast('Ficheiro inválido: não é uma cópia do NidexFlow.', 'err'); return; }
    if (j?.app !== 'nidexflow-crm' || !j.data) { toast('Ficheiro inválido: não é uma cópia do NidexFlow.', 'err'); return; }
    const n = COLS.reduce((s, k) => s + (Array.isArray(j.data[k]) ? j.data[k].length : 0), 0);
    confirmBox('Restaurar cópia de segurança', `Substituir TODOS os dados atuais deste navegador pela cópia de ${fmtDT(j.exportedAt)} (${n} registos)? Os dados atuais serão perdidos.`, 'Restaurar', async () => {
      COLS.forEach(k => S[k] = Array.isArray(j.data[k]) ? j.data[k] : []); saveLocal(); await audit('restaurar', 'sistema', '', 'Restaurou cópia de segurança de ' + fmtDT(j.exportedAt)); toast('Cópia restaurada.'); render();
    });
  };
  r.readAsText(file);
}
document.addEventListener('change', e => { if (e.target.id === 'bkFile' && e.target.files?.[0]) { backupImport(e.target.files[0]); e.target.value = ''; } });
