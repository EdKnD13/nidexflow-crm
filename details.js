'use strict';
/* ============ Painéis de detalhe ============ */
const DR = { kind: null, id: null, tab: 'geral' };
function openDrawer(kind, id, tab) { DR.kind = kind; DR.id = id; DR.tab = tab || 'geral'; $('#drawer').hidden = false; renderDrawer(); $('.dr').scrollTop = 0; setTimeout(() => $('.dr .ib')?.focus(), 20); }
function closeDrawer() { $('#drawer').hidden = true; DR.kind = null; }
function renderDrawer() {
  if (!DR.kind) return;
  const html = DR.kind === 'company' ? drCompany() : DR.kind === 'deal' ? drDeal() : drClient();
  if (!html) { closeDrawer(); return; }
  $('#drBody').innerHTML = html;
}
const closeBtn = `<button class="ib" data-a="closeDrawer" aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
function dl(pairs) { return `<dl class="dl">${pairs.filter(Boolean).map(([k, v, raw]) => `<div><dt>${esc(k)}</dt><dd>${raw ? (v || '—') : esc(v || '—')}</dd></div>`).join('')}</dl>`; }
function linkOr(u, label) { const s = safeUrl(u); return s ? `<a href="${esc(s)}" target="_blank" rel="noopener">${esc(label || u)}</a>` : esc(u || '—'); }
function timeline(acts) {
  if (!acts.length) return `<div class="empty">Sem histórico ainda.</div>`;
  return `<ul class="tl">${acts.sort(by(a => a.at, -1)).slice(0, 60).map(a => `<li class="${a.kind === 'etapa' ? 'etapa' : ''}"><small>${fmtDT(a.at)} · ${esc(ATIV[a.kind] || a.kind)} · ${esc(memberName(a.by))}${a.dealId && DR.kind !== 'deal' && byId('deals', a.dealId) ? ' · ' + esc(byId('deals', a.dealId).title) : ''}${demoBadge(a)}</small><p>${esc(a.text)}</p></li>`).join('')}</ul>`;
}
function tasksBlock(list, preset) {
  const pend = list.filter(t => !t.done).sort(by(t => t.due || '9')), done = list.filter(t => t.done);
  return `<div class="sec"><h3>Tarefas <span class="bd">${pend.length}</span><span class="sp"></span>${can('edit') ? `<button class="btn sm" data-a="newTask" data-rk="${preset[0]}" data-ri="${esc(preset[1])}">+ Tarefa</button>` : ''}</h3>${pend.length ? pend.map(taskRow).join('') : `<div class="empty">Sem tarefas pendentes.</div>`}${done.length ? `<details><summary class="muted" style="cursor:pointer;margin-top:8px">${done.length} concluída(s)</summary>${done.map(taskRow).join('')}</details>` : ''}</div>`;
}

function drCompany() {
  const c = byId('companies', DR.id); if (!c) return '';
  const contacts = S.contacts.filter(x => x.companyId === c.id).sort(by(x => x.primary ? 0 : 1));
  const deals = S.deals.filter(d => d.companyId === c.id).sort(by(d => d.createdAt, -1));
  const cl = S.clients.filter(x => x.companyId === c.id);
  const tasks = S.tasks.filter(t => (t.relKind === 'company' && t.relId === c.id) || (t.relKind === 'deal' && deals.some(d => d.id === t.relId)) || (t.relKind === 'client' && cl.some(x => x.id === t.relId)));
  const acts = S.activities.filter(a => a.companyId === c.id);
  return `<div class="drh"><div class="row1"><h2>${esc(c.name)}</h2>${closeBtn}</div>
   <div><span class="bd ${c.type === 'cliente' ? 'ok' : ''}">${c.type === 'cliente' ? 'Cliente' : 'Lead'}</span>${demoBadge(c)}</div>
   <div class="acts">${can('edit') ? `<button class="btn sm" data-a="editCompany" data-id="${esc(c.id)}">Editar</button><button class="btn sm" data-a="newDeal" data-co="${esc(c.id)}">+ Negócio</button><button class="btn sm" data-a="newInteraction" data-co="${esc(c.id)}">Registar interação</button>` : ''}${canDel('companies') ? `<button class="btn sm danger" data-a="delCompany" data-id="${esc(c.id)}">Excluir</button>` : ''}</div></div>
  <div class="drb">
   ${dl([['Segmento', c.segment], ['Origem do lead', c.origin], ['Responsável', memberName(c.owner)], ['Site', linkOr(c.site), 1], ['Instagram', c.instagram], ['Facebook', linkOr(c.facebook), 1], ['LinkedIn', linkOr(c.linkedin), 1], ['Criado em', fmtD(tsDay(c.createdAt))]])}
   ${c.notes ? `<div class="sec"><h3>Observações</h3><p style="white-space:pre-wrap;margin:0">${esc(c.notes)}</p></div>` : ''}
   <div class="sec"><h3>Contactos <span class="bd">${contacts.length}</span><span class="sp"></span>${can('edit') ? `<button class="btn sm" data-a="newContact" data-co="${esc(c.id)}">+ Contacto</button>` : ''}</h3>
    ${contacts.length ? `<ul class="list">${contacts.map(x => `<li><span class="t"><b>${esc(x.name)}</b>${x.primary ? ' <span class="bd">principal</span>' : ''}<small>${esc([x.role, x.email, x.phone].filter(Boolean).join(' · '))}</small></span>${can('edit') ? `<button class="btn sm" data-a="editContact" data-id="${esc(x.id)}">Editar</button>` : ''}</li>`).join('')}</ul>` : `<div class="empty">Sem contactos. Adicione a pessoa com quem fala.</div>`}</div>
   ${cl.length ? `<div class="sec"><h3>Cliente</h3><ul class="list">${cl.map(x => `<li><span class="t"><button class="lnk" data-a="openClient" data-id="${esc(x.id)}">${esc(x.service)}</button><small>${STATUS_CLI[x.status]} · ${money(x.monthly)}/mês · renova ${fmtD(x.renewal)}</small></span></li>`).join('')}</ul></div>` : ''}
   <div class="sec"><h3>Negócios <span class="bd">${deals.length}</span></h3>${deals.length ? `<ul class="list">${deals.map(d => `<li><span class="t"><button class="lnk" data-a="openDeal" data-id="${esc(d.id)}">${esc(d.title)}</button><small>${esc(stageOf(d)?.name || '')} · ${money(d.value)} ${esc((RECORR[d.recurrence] || '').toLowerCase())}</small></span><span class="bd ${d.status === 'ganho' ? 'ok' : d.status === 'perdido' ? 'bad' : ''}">${d.status}</span></li>`).join('')}</ul>` : `<div class="empty">Sem negócios.</div>`}</div>
   ${tasksBlock(tasks, ['company', c.id])}
   <div class="sec"><h3>Histórico</h3>${timeline(acts)}</div>
  </div>`;
}

function drDeal() {
  const d = byId('deals', DR.id); if (!d) return '';
  const st = stageOf(d), ct = byId('contacts', d.contactId), cl = d.clientId && byId('clients', d.clientId);
  const order = stagesSorted().filter(s => s.kind === 'open');
  const ed = can('edit');
  const chips = `<div class="seg" style="flex-wrap:wrap;margin-top:12px">${order.map(s => `<button class="${s.id === d.stageId ? 'on' : ''}" ${ed && d.status === 'aberto' && s.id !== d.stageId ? `data-a="moveTo" data-id="${esc(d.id)}" data-s="${esc(s.id)}"` : 'disabled'} title="${esc(s.name)}" style="font-size:13px">${esc(s.name)}</button>`).join('')}</div>`;
  return `<div class="drh"><div class="row1"><h2>${esc(d.title)}</h2>${closeBtn}</div>
   <div><button class="lnk" data-a="openCompany" data-id="${esc(d.companyId)}">${esc(companyName(d.companyId))}</button> · <span class="bd ${d.status === 'ganho' ? 'ok' : d.status === 'perdido' ? 'bad' : ''}">${d.status === 'aberto' ? esc(st?.name || '') : d.status === 'ganho' ? 'Ganho' : 'Perdido'}</span>${demoBadge(d)}</div>
   ${d.status === 'aberto' ? chips : ''}
   <div class="acts">${ed ? `<button class="btn sm" data-a="editDeal" data-id="${esc(d.id)}">Editar</button>` : ''}
    ${ed && d.status === 'aberto' ? `<button class="btn sm pri" data-a="wonDeal" data-id="${esc(d.id)}">Marcar ganho</button><button class="btn sm" data-a="lostDeal" data-id="${esc(d.id)}">Marcar perdido</button>` : ''}
    ${ed && d.status === 'ganho' && !cl ? `<button class="btn sm pri" data-a="convertDeal" data-id="${esc(d.id)}">Converter em cliente</button>` : ''}
    ${cl ? `<button class="btn sm" data-a="openClient" data-id="${esc(cl.id)}">Ver cliente</button>` : ''}
    ${ed && d.status !== 'aberto' ? `<button class="btn sm" data-a="reopenDeal" data-id="${esc(d.id)}">Reabrir</button>` : ''}
    ${ed ? `<button class="btn sm" data-a="newInteraction" data-co="${esc(d.companyId)}" data-deal="${esc(d.id)}">Registar interação</button>` : ''}
    ${canDel('deals') ? `<button class="btn sm danger" data-a="delDeal" data-id="${esc(d.id)}">Excluir</button>` : ''}</div></div>
  <div class="drb">
   ${d.status === 'perdido' ? `<div class="panel" style="border-color:var(--bad)"><b>Perdido em ${fmtD(d.lostAt)}</b> — ${esc(d.lostReason || 'sem motivo')}${d.lostNote ? `<p style="margin:4px 0 0;white-space:pre-wrap">${esc(d.lostNote)}</p>` : ''}</div>` : ''}
   ${dl([['Valor estimado', money(d.value)], ['Recorrência', RECORR[d.recurrence]], ['Tipo de negócio', TIPO_NEG[d.type || 'novo']], ['Serviço de interesse', d.service], ['Contacto', ct ? ct.name + (ct.phone ? ' · ' + ct.phone : '') : ''], ['Origem do lead', d.origin], ['Responsável', memberName(d.owner)], ['Probabilidade de fecho', (+d.prob || 0) + '%'], ['Próxima atividade', d.nextActivity ? d.nextActivity + (d.nextActivityDate ? ' · ' + fmtD(d.nextActivityDate) : '') : ''], ['Data prevista de fecho', fmtD(d.expectedClose)], d.status === 'ganho' ? ['Ganho em', fmtD(d.wonAt)] : null, ['Criado em', fmtD(tsDay(d.createdAt))]])}
   ${d.notes ? `<div class="sec"><h3>Notas</h3><p style="white-space:pre-wrap;margin:0">${esc(d.notes)}</p></div>` : ''}
   ${tasksBlock(S.tasks.filter(t => t.relKind === 'deal' && t.relId === d.id), ['deal', d.id])}
   <div class="sec"><h3>Histórico do negócio</h3>${timeline(S.activities.filter(a => a.dealId === d.id))}</div>
  </div>`;
}

function drClient() {
  const c = byId('clients', DR.id); if (!c) return '';
  const co = byId('companies', c.companyId), ed = can('edit'), t = DR.tab;
  const done = CHECK.filter(([k]) => c.checklist?.[k]).length;
  const res = S.results.filter(r => r.clientId === c.id).sort(by(r => r.periodEnd, -1));
  const tabs = [['geral', 'Visão geral'], ['onboarding', `Onboarding ${done}/${CHECK.length}`], ['plataformas', `Plataformas (${(c.platforms || []).length})`], ['resultados', `Resultados (${res.length})`], ['historico', 'Histórico e tarefas']];
  let body = '';
  if (t === 'geral') {
    const deals = S.deals.filter(d => d.companyId === c.companyId && d.status === 'aberto');
    body = `${ed ? `<label class="f" style="max-width:260px">Estado do cliente<select data-a2="cliStatus" data-id="${esc(c.id)}">${opts(STATUS_CLI, c.status)}</select></label>` : ''}
    ${dl([['Serviço contratado', c.service], ['Valor mensal', money(c.monthly)], ['Data de início', fmtD(c.start)], ['Renovação', fmtD(c.renewal) + (c.renewal ? ' (' + daysBetween(today(), c.renewal) + ' dias)' : '')], ['Responsável pela conta', memberName(c.manager)], ['Estado', STATUS_CLI[c.status]], ['Segmento', co?.segment], ['Site', linkOr(co?.site), 1]])}
    ${c.notes ? `<div class="sec"><h3>Observações</h3><p style="white-space:pre-wrap;margin:0">${esc(c.notes)}</p></div>` : ''}
    <div class="sec"><h3>Contactos</h3>${S.contacts.filter(x => x.companyId === c.companyId).map(x => `<p style="margin:0 0 6px"><b>${esc(x.name)}</b> <small class="muted">${esc([x.role, x.email, x.phone].filter(Boolean).join(' · '))}</small></p>`).join('') || '<div class="empty">Sem contactos.</div>'}</div>
    <div class="sec"><h3>Oportunidades em aberto<span class="sp"></span>${ed ? `<button class="btn sm" data-a="newDeal" data-co="${esc(c.companyId)}" data-type="expansao">+ Expansão</button><button class="btn sm" data-a="newDeal" data-co="${esc(c.companyId)}" data-type="renovacao">+ Renovação</button>` : ''}</h3>${deals.length ? `<ul class="list">${deals.map(d => `<li><span class="t"><button class="lnk" data-a="openDeal" data-id="${esc(d.id)}">${esc(d.title)}</button><small>${esc(stageOf(d)?.name || '')} · ${money(d.value)}</small></span></li>`).join('')}</ul>` : `<div class="empty">Sem oportunidades abertas. Crie uma expansão (novo serviço, mais orçamento) ou a renovação do contrato.</div>`}</div>`;
  } else if (t === 'onboarding') {
    body = `<div style="display:flex;gap:10px;align-items:center"><div class="prog ${done === CHECK.length ? 'full' : ''}" style="flex:1;height:12px"><i style="width:${done / CHECK.length * 100}%"></i></div><b>${done}/${CHECK.length}</b></div>
    <div>${CHECK.map(([k, l]) => `<label class="chk" style="border-bottom:1px solid var(--ln)"><input type="checkbox" data-a="checkItem" data-id="${esc(c.id)}" data-k="${k}" ${c.checklist?.[k] ? 'checked' : ''} ${ed ? '' : 'disabled'}>${esc(l)}${c.checkDates?.[k] ? `<small class="muted" style="font-weight:500;margin-left:auto">${fmtD(c.checkDates[k])}</small>` : ''}</label>`).join('')}</div>
    ${done === CHECK.length && c.status === 'onboarding' && ed ? `<div class="panel"><b>Onboarding concluído.</b> <button class="btn sm pri" data-a="setActive" data-id="${esc(c.id)}">Marcar cliente como ativo</button></div>` : ''}`;
  } else if (t === 'plataformas') {
    const ps = c.platforms || [];
    body = `<div class="sec"><h3>Plataformas de anúncios<span class="sp"></span>${ed ? `<button class="btn sm pri" data-a="newPlatform" data-id="${esc(c.id)}">+ Plataforma</button>` : ''}</h3>
    ${ps.length ? ps.map(p => `<div class="panel" style="margin-bottom:10px"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1">${esc(p.platform)}</b><span class="bd">Registo manual</span>${ed ? `<button class="btn sm" data-a="editPlatform" data-id="${esc(c.id)}" data-p="${esc(p.id)}">Editar</button>` : ''}</div>${dl([['Objetivo', p.objective], ['Orçamento mensal', p.budget ? money(p.budget) : ''], ['ID da conta', p.accountId], ['Link da conta', linkOr(p.link), 1]])}${p.notes ? `<p class="muted" style="margin:8px 0 0">${esc(p.notes)}</p>` : ''}</div>`).join('') : `<div class="empty"><b>Sem plataformas registadas</b>Registe as contas usadas (Google Ads, Meta Ads…), objetivo e orçamento.</div>`}
    <p class="muted" style="font-size:13px">As contas não estão ligadas por API. Os dados de campanha são inseridos à mão em Resultados.</p></div>`;
  } else if (t === 'resultados') {
    const tot = { spend: sum(res, r => r.spend), leads: sum(res, r => r.leads), conv: sum(res, r => r.conversions), rev: sum(res, r => r.revenue) };
    const chart = res.slice(0, 8).reverse();
    body = `<div class="sec"><h3>Resultados das campanhas<span class="sp"></span>${ed ? `<button class="btn sm pri" data-a="newResult" data-id="${esc(c.id)}">+ Registar resultados</button>` : ''}</h3>
    ${res.length ? `<div class="kpis" style="margin-bottom:12px"><div class="kpi"><span>Investimento</span><b>${money0(tot.spend)}</b></div><div class="kpi"><span>Leads</span><b>${num(tot.leads)}</b><small>CPL ${tot.leads ? money(tot.spend / tot.leads) : '—'}</small></div><div class="kpi"><span>Conversões</span><b>${num(tot.conv)}</b><small>${tot.conv ? money(tot.spend / tot.conv) + ' por conversão' : '—'}</small></div></div>
    <h3 style="font-size:14px">Custo por lead por registo</h3>${bars(chart.filter(r => +r.leads).map(r => ({ l: monthLabel(r.periodEnd.slice(0, 7)) + ' · ' + r.platform, v: r.spend / r.leads, t: money(r.spend / r.leads) })))}
    <div class="scroll" style="margin-top:12px"><table><thead><tr><th>Período</th><th>Plataforma</th><th class="n">Investimento</th><th class="n">Leads</th><th class="n">CPL</th><th class="n">Conversões</th><th class="n">Receita</th><th></th></tr></thead><tbody>
    ${res.map(r => `<tr><td style="white-space:nowrap">${fmtD(r.periodStart)} – ${fmtD(r.periodEnd)}${demoBadge(r)}</td><td>${esc(r.platform)}</td><td class="n">${money(r.spend)}</td><td class="n">${num(r.leads)}</td><td class="n">${+r.leads ? money(r.spend / r.leads) : '—'}</td><td class="n">${num(r.conversions)}</td><td class="n">${+r.revenue ? money(r.revenue) : '—'}</td><td>${ed ? `<button class="btn sm" data-a="editResult" data-id="${esc(r.id)}">Editar</button>` : ''}</td></tr>${r.notes ? `<tr><td colspan="8" class="muted" style="font-size:13px;padding-top:0">${esc(r.notes)}</td></tr>` : ''}`).join('')}</tbody></table></div>` : `<div class="empty"><b>Sem resultados registados</b>Insira os números de cada período (investimento, leads, conversões). O CRM calcula o custo por lead e mostra a evolução.</div>`}</div>`;
  } else {
    body = `${tasksBlock(S.tasks.filter(x => x.relKind === 'client' && x.relId === c.id), ['client', c.id])}
    <div class="sec"><h3>Histórico do cliente<span class="sp"></span>${ed ? `<button class="btn sm" data-a="newInteraction" data-co="${esc(c.companyId)}" data-cli="${esc(c.id)}">Registar interação</button>` : ''}</h3>${timeline(S.activities.filter(a => a.clientId === c.id || a.companyId === c.companyId))}</div>`;
  }
  return `<div class="drh"><div class="row1"><h2>${esc(co?.name || 'Cliente')}</h2>${closeBtn}</div>
   <div><span class="bd ${c.status === 'ativo' ? 'ok' : c.status === 'onboarding' ? 'warn' : c.status === 'encerrado' ? 'bad' : ''}">${STATUS_CLI[c.status]}</span> · ${esc(c.service)} · ${money(c.monthly)}/mês${demoBadge(c)}</div>
   <div class="acts">${ed ? `<button class="btn sm" data-a="editClient" data-id="${esc(c.id)}">Editar</button>` : ''}<button class="btn sm" data-a="openCompany" data-id="${esc(c.companyId)}">Ficha da empresa</button>${canDel('clients') ? `<button class="btn sm danger" data-a="delClient" data-id="${esc(c.id)}">Excluir</button>` : ''}</div>
   <div class="tabs" style="margin-top:10px">${tabs.map(([k, l]) => `<button class="${t === k ? 'on' : ''}" data-a="cliTab" data-k="${k}">${esc(l)}</button>`).join('')}</div></div>
  <div class="drb">${body}</div>`;
}

/* ============ Formulários ============ */
function leadForm(c) {
  const isNew = !c; c = c || { owner: actor().startsWith('u:') || actor() === 'local' ? '' : actor() };
  const body = `<div class="fg">
   ${F('Nome da empresa', 'name', c.name, 'text', 'required maxlength="120" autofocus')}
   ${Sel('Segmento', 'segment', opts(SEGMENTOS, c.segment, '— Escolher —'))}
   ${Sel('Origem do lead', 'origin', opts(ORIGENS, c.origin, '— Escolher —'), 'required')}
   ${Sel('Responsável', 'owner', memberOpts(c.owner))}
   ${F('Site', 'site', c.site, 'text', 'placeholder="exemplo.pt"')}
   ${F('Instagram', 'instagram', c.instagram, 'text', 'placeholder="@perfil"')}
   ${F('Facebook (link)', 'facebook', c.facebook, 'text')}
   ${F('LinkedIn (link)', 'linkedin', c.linkedin, 'text')}
   ${F('Observações', 'notes', c.notes, 'textarea')}
   ${isNew ? `<fieldset class="full"><legend>Contacto principal</legend><div class="fg">${F('Nome', 'cName', '', 'text', 'maxlength="100"')}${F('Cargo', 'cRole', '')}${F('Email', 'cEmail', '', 'email')}${F('Telefone / WhatsApp', 'cPhone', '', 'tel')}</div></fieldset>
   <fieldset class="full"><legend>Negócio</legend><label class="chk"><input type="checkbox" name="mkDeal" checked> Criar negócio no pipeline</label><div class="fg">
    ${Sel('Serviço de interesse', 'service', opts(SERVICOS, '', '— Escolher —'))}${F('Valor estimado (€)', 'value', '', 'number', 'min="0" step="0.01" inputmode="decimal"')}
    ${Sel('Recorrência', 'recurrence', opts(RECORR, 'mensal'))}${Sel('Etapa', 'stageId', opts(openStages().map(s => [s.id, s.name]), openStages()[0]?.id))}</div></fieldset>` : ''}
  </div>`;
  openModal({
    title: isNew ? 'Novo lead' : 'Editar empresa', body, submit: isNew ? 'Criar lead' : 'Guardar', wide: true,
    onSubmit: async d => {
      d.name = d.name.trim();
      const e = need(d.name, 'Indique o nome da empresa.') || need(d.origin, 'Indique a origem do lead.') || need(!S.companies.some(x => x.id !== c.id && x.name.trim().toLowerCase() === d.name.toLowerCase()), `Já existe uma empresa chamada “${d.name}”. Abra-a em Leads e clientes para evitar duplicados.`)
        || (isNew && d.mkDeal ? need(d.service, 'Escolha o serviço de interesse do negócio (ou desmarque “Criar negócio”).') : '') || (d.cEmail && !/^\S+@\S+\.\S+$/.test(d.cEmail) ? 'O email do contacto não parece válido.' : '');
      if (e) return e;
      const co = await put('companies', { ...c, name: d.name, segment: d.segment, origin: d.origin, owner: d.owner, site: d.site.trim(), instagram: d.instagram.trim(), facebook: d.facebook.trim(), linkedin: d.linkedin.trim(), notes: d.notes, type: c.type || 'lead' });
      if (isNew) {
        let ct = null;
        if (d.cName.trim()) ct = await put('contacts', { companyId: co.id, name: d.cName.trim(), role: d.cRole, email: d.cEmail.trim(), phone: d.cPhone.trim(), primary: true });
        await logAct('sistema', 'Lead registado (origem: ' + d.origin + ')', { companyId: co.id });
        if (d.mkDeal) {
          const s = byId('stages', d.stageId) || openStages()[0];
          const dl = await put('deals', { title: d.service + ' — ' + co.name, companyId: co.id, contactId: ct?.id || '', origin: d.origin, service: d.service, value: +d.value || 0, recurrence: d.recurrence, type: 'novo', owner: d.owner, prob: s.prob, stageId: s.id, stageHistory: [s.id], status: 'aberto', expectedClose: addDays(today(), 30), nextActivity: 'Primeiro contacto', nextActivityDate: today() });
          await logAct('sistema', 'Negócio criado: ' + dl.title, { companyId: co.id, dealId: dl.id });
        }
        audit('criar', 'lead', co.id, 'Criou o lead ' + co.name);
        toast('Lead “' + co.name + '” criado' + (d.mkDeal ? ' com negócio no pipeline.' : '.'));
        render(); openDrawer('company', co.id);
      } else { audit('editar', 'empresa', co.id, 'Editou a empresa ' + co.name); toast('Empresa atualizada.'); render(); renderDrawer(); }
    }
  });
}
function contactForm(companyId, x) {
  const isNew = !x; x = x || { companyId, primary: !S.contacts.some(c => c.companyId === companyId) };
  openModal({
    title: isNew ? 'Novo contacto' : 'Editar contacto', submit: 'Guardar',
    body: `<div class="fg">${F('Nome', 'name', x.name, 'text', 'required autofocus')}${F('Cargo', 'role', x.role)}${F('Email', 'email', x.email, 'email')}${F('Telefone / WhatsApp', 'phone', x.phone, 'tel')}<label class="chk full"><input type="checkbox" name="primary" ${x.primary ? 'checked' : ''}> Contacto principal</label>${!isNew && canDel('contacts') ? `<p class="full"><button type="button" class="btn sm danger" data-a="delContact" data-id="${esc(x.id)}">Excluir contacto</button></p>` : ''}</div>`,
    onSubmit: async d => {
      const e = need(d.name.trim(), 'Indique o nome do contacto.') || (d.email && !/^\S+@\S+\.\S+$/.test(d.email) ? 'O email não parece válido.' : ''); if (e) return e;
      if (d.primary) for (const o of S.contacts.filter(c => c.companyId === x.companyId && c.id !== x.id && c.primary)) await put('contacts', { ...o, primary: false });
      await put('contacts', { ...x, name: d.name.trim(), role: d.role, email: d.email.trim(), phone: d.phone.trim(), primary: d.primary });
      audit(isNew ? 'criar' : 'editar', 'contacto', x.id || '', (isNew ? 'Adicionou' : 'Editou') + ' o contacto ' + d.name + ' (' + companyName(x.companyId) + ')');
      toast('Contacto guardado.'); renderDrawer();
    }
  });
}
function dealForm(d, preset = {}) {
  const isNew = !d;
  const co = preset.companyId ? byId('companies', preset.companyId) : null;
  d = d || { companyId: preset.companyId || '', stageId: preset.stageId || openStages()[0]?.id, recurrence: 'mensal', type: preset.type || 'novo', origin: co?.origin || '', owner: co?.owner || (actor().startsWith('u:') || actor() === 'local' ? '' : actor()), expectedClose: addDays(today(), 30), value: '', prob: null };
  const coOpts = opts(S.companies.slice().sort(by(c => c.name.toLowerCase())).map(c => [c.id, c.name]), d.companyId, '— Escolher empresa —');
  const ctOpts = cid => opts(S.contacts.filter(x => x.companyId === cid).map(x => [x.id, x.name]), d.contactId, '— Sem contacto —');
  openModal({
    title: isNew ? (d.type === 'expansao' ? 'Nova oportunidade de expansão' : d.type === 'renovacao' ? 'Nova renovação' : 'Novo negócio') : 'Editar negócio', wide: true,
    body: `<div class="fg">
     ${Sel('Empresa', 'companyId', coOpts, 'required')}${Sel('Contacto', 'contactId', ctOpts(d.companyId))}
     ${F('Nome do negócio', 'title', d.title, 'text', 'placeholder="Gerado a partir do serviço se ficar vazio" maxlength="140"')}
     ${Sel('Serviço de interesse', 'service', opts(SERVICOS, d.service, '— Escolher —'), 'required')}
     ${F('Valor estimado (€)', 'value', d.value, 'number', 'required min="0" step="0.01" inputmode="decimal"')}${Sel('Recorrência', 'recurrence', opts(RECORR, d.recurrence))}
     ${Sel('Tipo de negócio', 'type', opts(TIPO_NEG, d.type || 'novo'))}${Sel('Origem do lead', 'origin', opts(ORIGENS, d.origin, '— Escolher —'))}
     ${Sel('Responsável', 'owner', memberOpts(d.owner))}${isNew ? Sel('Etapa', 'stageId', opts(openStages().map(s => [s.id, s.name]), d.stageId)) : ''}
     ${F('Probabilidade de fecho (%)', 'prob', d.prob ?? '', 'number', 'min="0" max="100" step="1" placeholder="Usa a da etapa se ficar vazio"')}${F('Data prevista de fecho', 'expectedClose', d.expectedClose, 'date')}
     ${F('Próxima atividade', 'nextActivity', d.nextActivity, 'text', 'placeholder="Ex.: ligar para marcar reunião"')}${F('Data da próxima atividade', 'nextActivityDate', d.nextActivityDate, 'date')}
     ${F('Notas', 'notes', d.notes, 'textarea')}</div>`,
    onOpen: f => { f.companyId.onchange = () => { f.contactId.innerHTML = ctOpts(f.companyId.value); const c = byId('companies', f.companyId.value); if (c && !f.origin.value) f.origin.value = c.origin || ''; }; },
    onSubmit: async x => {
      const e = need(x.companyId, 'Escolha a empresa (crie primeiro o lead, se for novo).') || need(x.service, 'Escolha o serviço de interesse.') || need(x.value !== '' && +x.value >= 0, 'Indique um valor estimado (pode ser 0).') || need(x.prob === '' || (+x.prob >= 0 && +x.prob <= 100), 'A probabilidade deve estar entre 0 e 100.');
      if (e) return e;
      const s = byId('stages', isNew ? x.stageId : d.stageId) || openStages()[0];
      const nd = { ...d, companyId: x.companyId, contactId: x.contactId, title: x.title.trim() || ((x.type === 'expansao' ? 'Expansão: ' : x.type === 'renovacao' ? 'Renovação: ' : '') + x.service + ' — ' + companyName(x.companyId)), service: x.service, value: +x.value, recurrence: x.recurrence, type: x.type, origin: x.origin, owner: x.owner, prob: x.prob === '' ? (s?.prob ?? 0) : +x.prob, expectedClose: x.expectedClose, nextActivity: x.nextActivity.trim(), nextActivityDate: x.nextActivityDate, notes: x.notes };
      if (isNew) Object.assign(nd, { stageId: s.id, stageHistory: [s.id], status: 'aberto' });
      const saved = await put('deals', nd);
      if (isNew) await logAct('sistema', 'Negócio criado: ' + saved.title, { companyId: saved.companyId, dealId: saved.id });
      else if (d.value !== nd.value || d.owner !== nd.owner) await logAct('sistema', `Negócio editado${d.value !== nd.value ? ': valor ' + money(d.value) + ' → ' + money(nd.value) : ''}${d.owner !== nd.owner ? '; responsável ' + memberName(d.owner) + ' → ' + memberName(nd.owner) : ''}`, { companyId: saved.companyId, dealId: saved.id });
      audit(isNew ? 'criar' : 'editar', 'negocio', saved.id, (isNew ? 'Criou' : 'Editou') + ' o negócio ' + saved.title);
      toast(isNew ? 'Negócio criado.' : 'Negócio atualizado.'); render();
      if (isNew) openDrawer('deal', saved.id); else renderDrawer();
    }
  });
}
async function moveDeal(id, sid) {
  const d = byId('deals', id), s = byId('stages', sid);
  if (!d || !s || d.stageId === sid) return;
  if (!can('edit')) { toast('O seu perfil não permite mover negócios.', 'err'); return; }
  if (s.kind === 'won') return wonDialog(d, sid);
  if (s.kind === 'lost') return lostDialog(d, sid);
  const from = stageOf(d);
  const nd = { ...d, stageId: sid, prob: s.prob ?? d.prob, status: 'aberto', stageHistory: [...new Set([...(d.stageHistory || []), sid])] };
  delete nd.lostReason; delete nd.lostNote; delete nd.lostAt;
  await put('deals', nd);
  await logAct('etapa', `${from?.name || '—'} → ${s.name}`, { companyId: d.companyId, dealId: d.id });
  audit('mover', 'negocio', d.id, `${d.title}: ${from?.name || '—'} → ${s.name}`);
  toast('Movido para “' + s.name + '”.'); render(); renderDrawer();
}
function wonDialog(d, sid) {
  const ws = sid ? byId('stages', sid) : stagesSorted().find(s => s.kind === 'won');
  if (!ws) { toast('Não existe etapa de “ganho”. Crie uma em Etapas.', 'err'); return; }
  const ex = S.clients.find(c => c.companyId === d.companyId && c.status !== 'encerrado');
  openModal({
    title: 'Marcar como ganho', submit: 'Confirmar ganho',
    body: `<p><b>${esc(d.title)}</b><br><span class="muted">${esc(companyName(d.companyId))} · ${money(d.value)} ${esc((RECORR[d.recurrence] || '').toLowerCase())}</span></p>
     <div class="fg">${F('Data do fecho', 'wonAt', today(), 'date', 'required')}${F('Valor final (€)', 'value', d.value, 'number', 'min="0" step="0.01" required')}</div>
     <label class="chk"><input type="checkbox" name="convert" checked> ${ex ? 'Aplicar ao cliente existente (' + esc(STATUS_CLI[ex.status].toLowerCase()) + ', ' + money(ex.monthly) + '/mês)' : 'Converter em cliente agora (aproveita empresa e contactos, sem duplicar)'}</label>`,
    onSubmit: async x => {
      if (!x.wonAt) return 'Indique a data do fecho.';
      const nd = { ...d, status: 'ganho', stageId: ws.id, prob: 100, wonAt: x.wonAt, value: +x.value, stageHistory: [...new Set([...(d.stageHistory || []), ws.id])] };
      await put('deals', nd);
      await logAct('etapa', `${stageOf(d)?.name || '—'} → ${ws.name} (ganho, ${money(nd.value)})`, { companyId: d.companyId, dealId: d.id });
      audit('ganho', 'negocio', d.id, 'Marcou como ganho: ' + d.title + ' (' + money(nd.value) + ')');
      if (x.convert) await convertToClient(nd); else { toast('Negócio ganho! Pode convertê-lo em cliente mais tarde.'); render(); openDrawer('deal', d.id); }
    }
  });
}
async function convertToClient(d) {
  d = byId('deals', d.id) || d;
  if (d.clientId && byId('clients', d.clientId)) { toast('Este negócio já está ligado a um cliente.'); openDrawer('client', d.clientId); return; }
  const monthly = d.recurrence === 'mensal' ? +d.value : d.recurrence === 'trimestral' ? +d.value / 3 : d.recurrence === 'anual' ? +d.value / 12 : 0;
  const ex = S.clients.find(c => c.companyId === d.companyId && c.status !== 'encerrado');
  let cl;
  if (ex) {
    const upd = { ...ex };
    if (d.type === 'renovacao') upd.renewal = addMonths(ex.renewal && ex.renewal > today() ? ex.renewal : today(), 12);
    else upd.monthly = Math.round(((+ex.monthly || 0) + monthly) * 100) / 100;
    if (d.type === 'renovacao' && monthly) upd.monthly = monthly;
    if (d.service && !String(ex.service).includes(d.service)) upd.service = d.type === 'renovacao' ? ex.service : ex.service + ' + ' + d.service;
    cl = await put('clients', upd);
    await logAct('sistema', d.type === 'renovacao' ? 'Contrato renovado até ' + fmtD(upd.renewal) + ' (' + money(upd.monthly) + '/mês)' : 'Expansão aplicada: mensal ' + money(ex.monthly) + ' → ' + money(upd.monthly), { companyId: d.companyId, clientId: cl.id, dealId: d.id });
    audit('editar', 'cliente', cl.id, (d.type === 'renovacao' ? 'Renovação' : 'Expansão') + ' aplicada a ' + companyName(d.companyId));
    toast(d.type === 'renovacao' ? 'Renovação aplicada ao cliente.' : 'Cliente atualizado com a expansão.');
  } else {
    const start = d.wonAt || today();
    cl = await put('clients', { companyId: d.companyId, dealId: d.id, status: 'onboarding', service: d.service, monthly: Math.round(monthly * 100) / 100, start, renewal: addMonths(start, 12), manager: d.owner, checklist: {}, checkDates: {}, platforms: [], notes: d.recurrence === 'unico' ? 'Negócio de pagamento único: ' + money(d.value) : '' });
    const co = byId('companies', d.companyId); if (co && co.type !== 'cliente') await put('companies', { ...co, type: 'cliente' });
    await logAct('sistema', 'Convertido em cliente (onboarding). Serviço: ' + d.service, { companyId: d.companyId, clientId: cl.id, dealId: d.id });
    await put('tasks', { title: 'Iniciar onboarding — ' + companyName(d.companyId), type: 'acompanhamento', relKind: 'client', relId: cl.id, owner: d.owner, due: addDays(today(), 1), time: '10:00', priority: 'alta', reminder: '', done: false, notes: 'Contrato, acessos, briefing, rastreamento, campanhas e aprovação.' });
    audit('converter', 'cliente', cl.id, 'Converteu ' + companyName(d.companyId) + ' em cliente');
    toast('Cliente criado em onboarding, com tarefa de arranque.');
  }
  await put('deals', { ...byId('deals', d.id), clientId: cl.id });
  render(); openDrawer('client', cl.id, ex ? 'geral' : 'onboarding');
}
function lostDialog(d, sid) {
  const ls = sid ? byId('stages', sid) : stagesSorted().find(s => s.kind === 'lost');
  if (!ls) { toast('Não existe etapa de “perdido”. Crie uma em Etapas.', 'err'); return; }
  openModal({
    title: 'Marcar como perdido', submit: 'Confirmar perda', danger: true,
    body: `<p><b>${esc(d.title)}</b></p><div class="fg">${Sel('Motivo da perda', 'reason', opts(MOTIVOS, '', '— Escolher —'), 'required autofocus')}${F('Data', 'lostAt', today(), 'date')}${F('Detalhes (opcional)', 'note', '', 'textarea', 'placeholder="O que aconteceu? O que podemos aprender?"')}</div>`,
    onSubmit: async x => {
      if (!x.reason) return 'Escolha o motivo da perda: é usado nos relatórios.';
      await put('deals', { ...d, status: 'perdido', stageId: ls.id, prob: 0, lostReason: x.reason, lostNote: x.note, lostAt: x.lostAt || today(), stageHistory: [...new Set([...(d.stageHistory || []), ls.id])] });
      await logAct('etapa', `${stageOf(d)?.name || '—'} → ${ls.name} · motivo: ${x.reason}${x.note ? '\n' + x.note : ''}`, { companyId: d.companyId, dealId: d.id });
      audit('perdido', 'negocio', d.id, 'Marcou como perdido: ' + d.title + ' (' + x.reason + ')');
      toast('Negócio marcado como perdido.'); render(); renderDrawer();
    }
  });
}
async function reopenDeal(d) {
  const ops = openStages(), back = [...(d.stageHistory || [])].reverse().map(id => ops.find(s => s.id === id)).find(Boolean) || ops[0];
  const nd = { ...d, status: 'aberto', stageId: back.id, prob: back.prob }; delete nd.lostReason; delete nd.lostNote; delete nd.lostAt; delete nd.wonAt;
  await put('deals', nd); await logAct('etapa', 'Reaberto em ' + back.name, { companyId: d.companyId, dealId: d.id });
  audit('reabrir', 'negocio', d.id, 'Reabriu ' + d.title); toast('Negócio reaberto em “' + back.name + '”.'); render(); renderDrawer();
}
function clientForm(c) {
  openModal({
    title: 'Editar cliente', wide: true,
    body: `<div class="fg">${Sel('Estado', 'status', opts(STATUS_CLI, c.status))}${Sel('Serviço contratado', 'service', opts([...new Set([...SERVICOS, c.service])], c.service))}
     ${F('Valor mensal (€)', 'monthly', c.monthly, 'number', 'min="0" step="0.01" required')}${Sel('Responsável pela conta', 'manager', memberOpts(c.manager))}
     ${F('Data de início', 'start', c.start, 'date', 'required')}${F('Data de renovação', 'renewal', c.renewal, 'date')}${F('Observações', 'notes', c.notes, 'textarea')}</div>`,
    onSubmit: async x => {
      const e = need(x.start, 'Indique a data de início.') || need(+x.monthly >= 0 && x.monthly !== '', 'Indique o valor mensal.') || need(!x.renewal || x.renewal >= x.start, 'A renovação não pode ser anterior ao início.'); if (e) return e;
      const ch = []; if (c.status !== x.status) ch.push('estado ' + STATUS_CLI[c.status] + ' → ' + STATUS_CLI[x.status]); if (+c.monthly !== +x.monthly) ch.push('mensal ' + money(c.monthly) + ' → ' + money(x.monthly)); if (c.renewal !== x.renewal) ch.push('renovação ' + fmtD(c.renewal) + ' → ' + fmtD(x.renewal));
      await put('clients', { ...c, ...x, monthly: +x.monthly });
      if (ch.length) await logAct('sistema', 'Cliente atualizado: ' + ch.join('; '), { companyId: c.companyId, clientId: c.id });
      audit('editar', 'cliente', c.id, 'Editou o cliente ' + companyName(c.companyId) + (ch.length ? ' (' + ch.join('; ') + ')' : ''));
      toast('Cliente atualizado.'); render(); renderDrawer();
    }
  });
}
function platformForm(c, p) {
  const isNew = !p; p = p || { id: uid() };
  openModal({
    title: isNew ? 'Nova plataforma' : 'Editar plataforma',
    body: `<div class="fg">${Sel('Plataforma', 'platform', opts(PLATAFORMAS, p.platform, '— Escolher —'), 'required')}${F('Objetivo', 'objective', p.objective, 'text', 'placeholder="Ex.: leads de formulário"')}
     ${F('Orçamento mensal de media (€)', 'budget', p.budget, 'number', 'min="0" step="0.01"')}${F('ID da conta', 'accountId', p.accountId, 'text', 'placeholder="Ex.: 123-456-7890 ou act_…"')}
     ${F('Link da conta', 'link', p.link, 'url', 'placeholder="https://"')}${F('Observações', 'notes', p.notes, 'textarea')}
     ${!isNew ? `<p class="full"><button type="button" class="btn sm danger" data-a="delPlatform" data-id="${esc(c.id)}" data-p="${esc(p.id)}">Remover plataforma</button></p>` : ''}</div>`,
    onSubmit: async x => {
      if (!x.platform) return 'Escolha a plataforma.';
      if (x.link && !/^https:\/\//i.test(x.link.trim())) return 'O link da conta deve começar por https://';
      const list = (c.platforms || []).filter(q => q.id !== p.id); list.push({ ...p, ...x, budget: x.budget === '' ? '' : +x.budget });
      await put('clients', { ...c, platforms: list });
      audit(isNew ? 'criar' : 'editar', 'plataforma', c.id, (isNew ? 'Adicionou ' : 'Editou ') + x.platform + ' em ' + companyName(c.companyId));
      toast('Plataforma guardada.'); renderDrawer();
    }
  });
}
function resultForm(c, r) {
  const isNew = !r, t = today();
  r = r || { clientId: c.id, platform: c.platforms?.[0]?.platform || '', periodStart: addMonths(t.slice(0, 8) + '01', -1), periodEnd: addDays(t.slice(0, 8) + '01', -1) };
  const plats = [...new Set([...(c.platforms || []).map(p => p.platform), ...PLATAFORMAS])];
  openModal({
    title: (isNew ? 'Registar resultados' : 'Editar resultados') + ' — ' + companyName(c.companyId), wide: true,
    body: `<p class="muted" style="margin-top:0">Insira os números tal como aparecem no gestor de anúncios. O custo por lead e por conversão são calculados automaticamente.</p>
    <div class="fg">${Sel('Plataforma', 'platform', opts(plats, r.platform, '— Escolher —'), 'required')}<span></span>
     ${F('Início do período', 'periodStart', r.periodStart, 'date', 'required')}${F('Fim do período', 'periodEnd', r.periodEnd, 'date', 'required')}
     ${F('Investimento (€)', 'spend', r.spend ?? '', 'number', 'min="0" step="0.01" required inputmode="decimal"')}${F('Leads', 'leads', r.leads ?? '', 'number', 'min="0" step="1" inputmode="numeric"')}
     ${F('Conversões (vendas, marcações…)', 'conversions', r.conversions ?? '', 'number', 'min="0" step="1"')}${F('Receita atribuída (€, opcional)', 'revenue', r.revenue || '', 'number', 'min="0" step="0.01"')}
     <p class="full muted" id="calcOut" style="margin:0"></p>${F('Notas do período', 'notes', r.notes, 'textarea', 'placeholder="Otimizações feitas, contexto, próximos passos"')}
     ${!isNew && canDel('results') ? `<p class="full"><button type="button" class="btn sm danger" data-a="delResult" data-id="${esc(r.id)}">Excluir registo</button></p>` : ''}</div>`,
    onOpen: f => { const calc = () => { const s = +f.spend.value, l = +f.leads.value, cv = +f.conversions.value; $('#calcOut').textContent = s ? `Custo por lead: ${l ? money(s / l) : '—'} · Custo por conversão: ${cv ? money(s / cv) : '—'}` : ''; }; f.oninput = calc; calc(); },
    onSubmit: async x => {
      const e = need(x.platform, 'Escolha a plataforma.') || need(x.periodStart && x.periodEnd, 'Indique o início e o fim do período.') || need(x.periodEnd >= x.periodStart, 'O fim do período não pode ser anterior ao início.') || need(x.spend !== '' && +x.spend >= 0, 'Indique o investimento (pode ser 0).') || need(['leads', 'conversions', 'revenue'].every(k => x[k] === '' || +x[k] >= 0), 'Os valores não podem ser negativos.');
      if (e) return e;
      const saved = await put('results', { ...r, ...x, clientId: c.id, spend: +x.spend, leads: +x.leads || 0, conversions: +x.conversions || 0, revenue: +x.revenue || 0, demo: false });
      if (isNew) await logAct('resultado', `Resultados ${x.platform} ${fmtD(x.periodStart)}–${fmtD(x.periodEnd)}: ${money(x.spend)} investidos, ${+x.leads || 0} leads${+x.leads ? ' (CPL ' + money(x.spend / x.leads) + ')' : ''}, ${+x.conversions || 0} conversões`, { companyId: c.companyId, clientId: c.id });
      audit(isNew ? 'criar' : 'editar', 'resultado', saved.id, (isNew ? 'Registou' : 'Editou') + ' resultados de ' + companyName(c.companyId) + ' (' + x.platform + ')');
      toast('Resultados guardados.'); DR.tab = 'resultados'; render(); renderDrawer();
    }
  });
}
function relOptions(kind, val) {
  if (kind === 'company') return opts(S.companies.slice().sort(by(c => c.name.toLowerCase())).map(c => [c.id, c.name + (c.type === 'cliente' ? ' (cliente)' : ' (lead)')]), val, '— Escolher —');
  if (kind === 'deal') return opts(S.deals.filter(d => d.status === 'aberto' || d.id === val).map(d => [d.id, d.title]), val, '— Escolher —');
  if (kind === 'client') return opts(S.clients.map(c => [c.id, companyName(c.companyId) + ' — ' + c.service]), val, '— Escolher —');
  return '<option value="">—</option>';
}
function taskForm(x, preset = {}) {
  const isNew = !x;
  x = x || { type: 'acompanhamento', priority: 'media', relKind: preset.relKind || '', relId: preset.relId || '', owner: actor().startsWith('u:') || actor() === 'local' ? '' : actor(), due: preset.due || today(), time: '', reminder: '', done: false };
  openModal({
    title: isNew ? 'Nova tarefa' : 'Editar tarefa', wide: true,
    body: `<div class="fg">${F('Título', 'title', x.title, 'text', 'required maxlength="140" autofocus')}${Sel('Tipo', 'type', opts(TIPOS_TAREFA, x.type))}
     ${Sel('Ligada a', 'relKind', opts({ '': 'Nenhum registo', company: 'Lead / empresa', deal: 'Negócio', client: 'Cliente' }, x.relKind))}${Sel('Registo', 'relId', relOptions(x.relKind, x.relId))}
     ${Sel('Responsável', 'owner', memberOpts(x.owner))}${Sel('Prioridade', 'priority', opts(PRIOS, x.priority))}
     ${F('Prazo', 'due', x.due, 'date')}${F('Hora (São Paulo)', 'time', x.time, 'time')}
     ${Sel('Lembrete', 'reminder', opts(LEMBRETES, x.reminder ?? ''))}<label class="chk"><input type="checkbox" name="done" ${x.done ? 'checked' : ''}> Concluída</label>
     ${F('Notas', 'notes', x.notes, 'textarea')}
     <p class="full muted" style="font-size:13px;margin:0">Os lembretes aparecem no CRM (sino e aviso) para o responsável, enquanto o CRM estiver aberto.</p>
     ${!isNew && canDel('tasks', x) ? `<p class="full"><button type="button" class="btn sm danger" data-a="delTask" data-id="${esc(x.id)}">Excluir tarefa</button></p>` : ''}</div>`,
    onOpen: f => { f.relKind.onchange = () => { f.relId.innerHTML = relOptions(f.relKind.value, ''); }; },
    onSubmit: async d => {
      const e = need(d.title.trim(), 'Indique o título da tarefa.') || need(!d.relKind || d.relId, 'Escolha o registo a que a tarefa fica ligada (ou “Nenhum registo”).') || need(!d.reminder || d.due, 'Para ter lembrete, a tarefa precisa de prazo.');
      if (e) return e;
      const was = x.done;
      const saved = await put('tasks', { ...x, ...d, title: d.title.trim(), relId: d.relKind ? d.relId : '', doneAt: d.done ? (x.doneAt || nowISO()) : '' });
      const refs = taskRefs(saved);
      if (isNew) await logAct('tarefa', 'Tarefa criada: ' + saved.title + (saved.due ? ' (prazo ' + fmtD(saved.due) + ')' : ''), refs);
      else if (!was && d.done) await logAct('tarefa', 'Tarefa concluída: ' + saved.title, refs);
      audit(isNew ? 'criar' : 'editar', 'tarefa', saved.id, (isNew ? 'Criou' : 'Editou') + ' a tarefa ' + saved.title);
      toast(isNew ? 'Tarefa criada.' : 'Tarefa atualizada.'); render(); renderDrawer();
    }
  });
}
function taskRefs(t) {
  if (t.relKind === 'deal') { const d = byId('deals', t.relId); return { dealId: t.relId, companyId: d?.companyId || '' }; }
  if (t.relKind === 'client') { const c = byId('clients', t.relId); return { clientId: t.relId, companyId: c?.companyId || '' }; }
  if (t.relKind === 'company') return { companyId: t.relId };
  return {};
}
function interactionForm(refs) {
  openModal({
    title: 'Registar interação',
    body: `<div class="fg">${Sel('Tipo', 'kind', opts({ conversa: 'Conversa / chamada', reuniao: 'Reunião', proposta: 'Proposta enviada', nota: 'Nota interna' }, 'conversa'))}${F('Data', 'date', today(), 'date', 'required')}${F('O que aconteceu?', 'text', '', 'textarea', 'required autofocus')}</div>`,
    onSubmit: async x => {
      if (!x.text.trim()) return 'Descreva a interação.';
      const at = x.date === today() ? nowISO() : new Date(Date.parse(x.date + 'T12:00:00-03:00')).toISOString();
      await put('activities', { kind: x.kind, text: x.text.trim(), at, by: actor(), ...refs });
      if (refs.dealId && x.kind !== 'nota') { const d = byId('deals', refs.dealId); if (d && d.status === 'aberto') { /* mantém */ } }
      toast('Interação registada.'); render(); renderDrawer();
    }
  });
}
function stagesForm() {
  const rows = stagesSorted().map(s => ({ ...s })), removed = [];
  const key = s => s.id || s.tmp;
  const draw = f => {
    $('#stList', f).innerHTML = rows.map((s, i) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 120px 76px auto;gap:6px;align-items:end;margin-bottom:8px;${s._remove ? 'opacity:.55' : ''}">
      <label class="f">Nome<input data-i="${i}" data-k="name" value="${esc(s.name)}" maxlength="40" ${s._remove ? 'disabled' : ''}></label>
      <label class="f">Tipo<select data-i="${i}" data-k="kind" ${s._remove ? 'disabled' : ''}>${opts({ open: 'Em aberto', won: 'Ganho', lost: 'Perdido' }, s.kind)}</select></label>
      <label class="f">Prob. %<input data-i="${i}" data-k="prob" type="number" min="0" max="100" value="${esc(s.prob)}" ${s._remove ? 'disabled' : ''}></label>
      <span style="display:flex;gap:4px"><button type="button" class="btn sm" data-mv="${i}" data-d="-1" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button type="button" class="btn sm" data-mv="${i}" data-d="1" aria-label="Descer" ${i < rows.length - 1 ? '' : 'disabled'}>↓</button><button type="button" class="btn sm ${s._remove ? '' : 'danger'}" data-rm="${i}" aria-label="${s._remove ? 'Manter' : 'Remover'}">${s._remove ? '↺' : '✕'}</button></span></div>
      ${s._remove ? `<div style="margin:-2px 0 12px;font-size:13px">A remover. ${S.deals.filter(d => d.stageId === s.id).length} negócio(s) passam para: <select data-i="${i}" data-k="_target" style="width:auto;min-height:34px">${opts(rows.filter(o => !o._remove).map(o => [key(o), o.name]), s._target)}</select></div>` : ''}`).join('');
  };
  openModal({
    title: 'Etapas do funil', wide: true, submit: 'Guardar etapas',
    body: `<p class="muted" style="margin-top:0">Renomeie, reordene, adicione ou remova etapas. Tem de existir pelo menos uma etapa “em aberto”, uma de “ganho” e uma de “perdido”. A probabilidade é aplicada aos negócios que entram na etapa.</p><div id="stList"></div><button type="button" class="btn sm" id="stAdd">+ Adicionar etapa</button>`,
    onOpen: f => {
      draw(f);
      const upd = e => { const el = e.target; if (el.dataset.i === undefined || !el.dataset.k) return; rows[+el.dataset.i][el.dataset.k] = el.dataset.k === 'prob' ? +el.value : el.value; };
      f.addEventListener('input', upd); f.addEventListener('change', e => { upd(e); if (e.target.dataset.k === 'name') draw(f); });
      f.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b.type === 'submit' || b.dataset.a) return;
        if (b.id === 'stAdd') { const lastOpen = rows.map(s => s.kind).lastIndexOf('open'); rows.splice(lastOpen + 1, 0, { tmp: 'n' + uid(), name: 'Nova etapa', kind: 'open', prob: 50 }); }
        else if (b.dataset.mv) { const i = +b.dataset.mv, j = i + +b.dataset.d; [rows[i], rows[j]] = [rows[j], rows[i]]; }
        else if (b.dataset.rm) {
          const i = +b.dataset.rm, s = rows[i];
          if (s._remove) { delete s._remove; delete s._target; }
          else if (s.id && S.deals.some(d => d.stageId === s.id)) { s._remove = true; s._target = key(rows.find(o => o !== s && !o._remove && o.kind === s.kind) || rows.find(o => o !== s && !o._remove) || {}); }
          else { rows.splice(i, 1); if (s.id) removed.push(s); }
        } else return;
        draw(f);
      });
    },
    onSubmit: async () => {
      const kept = rows.filter(s => !s._remove);
      if (kept.some(s => !String(s.name).trim())) return 'Todas as etapas precisam de nome.';
      if (!['open', 'won', 'lost'].every(k => kept.some(s => s.kind === k))) return 'Precisa de pelo menos uma etapa em aberto, uma de ganho e uma de perdido.';
      const names = kept.map(s => s.name.trim().toLowerCase()); if (new Set(names).size !== names.length) return 'Há etapas com nomes repetidos.';
      const moving = rows.filter(s => s._remove);
      if (moving.some(s => !kept.some(o => key(o) === s._target))) return 'Escolha a etapa de destino dos negócios das etapas a remover.';
      const idMap = {};
      for (let i = 0; i < kept.length; i++) { const { _remove, _target, tmp, ...rest } = kept[i]; const saved = await put('stages', { ...rest, name: kept[i].name.trim(), order: i, prob: Math.max(0, Math.min(100, +kept[i].prob || 0)) }); idMap[key(kept[i])] = saved.id; }
      for (const s of moving) {
        const tgt = byId('stages', idMap[s._target]);
        for (const d of S.deals.filter(d => d.stageId === s.id)) {
          await put('deals', { ...d, stageId: tgt.id, status: tgt.kind === 'won' ? 'ganho' : tgt.kind === 'lost' ? 'perdido' : 'aberto', stageHistory: [...new Set([...(d.stageHistory || []), tgt.id])] });
          await logAct('etapa', `Etapa “${s.name}” removida: negócio movido para ${tgt.name}`, { companyId: d.companyId, dealId: d.id });
        }
        await del('stages', s.id);
      }
      for (const s of removed) if (byId('stages', s.id) && !S.deals.some(d => d.stageId === s.id)) await del('stages', s.id);
      audit('editar', 'etapa', '', 'Atualizou as etapas do funil: ' + kept.map(s => s.name.trim()).join(' → '));
      toast('Etapas guardadas.'); render();
    }
  });
}
function memberForm(m) {
  const isNew = !m; m = m || { role: 'membro' };
  openModal({
    title: isNew ? 'Novo membro da equipa' : 'Editar membro',
    body: `<div class="fg">${F('Nome', 'name', m.name, 'text', 'required autofocus')}${F('Email', 'email', m.email, 'email')}${Sel('Perfil', 'role', opts(ROLES, m.role))}
     <label class="f">Utilizador do Claude associado<select name="userId" id="muser">${opts(m.userId ? [[m.userId, PROFILES[m.userId] || 'Associado']] : [], m.userId, '— Nenhum —')}${ME.uid && m.userId !== ME.uid ? `<option value="${esc(ME.uid)}">Eu (${esc(PROFILES[ME.uid] || 'a minha conta')})</option>` : ''}</select></label>
     <label class="chk"><input type="checkbox" name="inactive" ${m.inactive ? 'checked' : ''}> Inativo (deixa de aparecer como responsável)</label>
     ${MODE === 'local' ? `<p class="full muted" style="font-size:13px;margin:0">Em modo local não há contas de utilizador: os perfis servem para atribuir responsáveis.</p>` : ''}
     ${!isNew ? `<p class="full"><button type="button" class="btn sm danger" data-a="delMember" data-id="${esc(m.id)}">Excluir membro</button></p>` : ''}</div>`,
    onOpen: async f => {
      if (!USERCAP?.search) return;
      try { const hits = await USERCAP.search(''); const sel = $('#muser'); if (!sel) return; const have = new Set([...sel.options].map(o => o.value)); (hits || []).forEach(h => { if (h?.id && !have.has(h.id)) { const o = document.createElement('option'); o.value = h.id; o.textContent = h.name || 'Utilizador'; sel.append(o); PROFILES[h.id] = h.name || ''; } }); } catch (e) { }
    },
    onSubmit: async x => {
      if (!x.name.trim()) return 'Indique o nome.';
      if (x.userId && S.members.some(o => o.id !== m.id && o.userId === x.userId)) return 'Esse utilizador já está associado a outro membro.';
      if (!isNew && m.userId === ME.uid && x.role !== 'admin' && !ME.owner && realRole() === 'admin') return 'Não pode retirar o seu próprio perfil de administrador.';
      const saved = await put('members', { ...m, name: x.name.trim(), email: x.email.trim(), role: x.role, userId: x.userId || '', inactive: x.inactive });
      audit(isNew ? 'criar' : 'perfil', 'membro', saved.id, (isNew ? 'Adicionou ' : 'Atualizou ') + saved.name + ' como ' + ROLES[saved.role]);
      toast('Membro guardado.'); render();
    }
  });
}

/* ============ Ações ============ */
const ACT = {
  closeDrawer: () => closeDrawer(), closeModal: () => closeModal(),
  openCompany: el => openDrawer('company', el.dataset.id), openDeal: el => openDrawer('deal', el.dataset.id), openClient: el => openDrawer('client', el.dataset.id, el.dataset.tab),
  newLead: () => leadForm(), editCompany: el => leadForm(byId('companies', el.dataset.id)),
  newContact: el => contactForm(el.dataset.co), editContact: el => { const x = byId('contacts', el.dataset.id); contactForm(x.companyId, x); },
  delContact: el => { const x = byId('contacts', el.dataset.id); confirmBox('Excluir contacto', `Excluir ${x.name}? Esta ação não pode ser anulada.`, 'Excluir', async () => { await del('contacts', x.id); audit('excluir', 'contacto', x.id, 'Excluiu o contacto ' + x.name + ' (' + companyName(x.companyId) + ')'); toast('Contacto excluído.'); renderDrawer(); }); },
  newDeal: el => dealForm(null, { companyId: el.dataset.co, stageId: el.dataset.stage, type: el.dataset.type }), editDeal: el => dealForm(byId('deals', el.dataset.id)),
  moveTo: el => moveDeal(el.dataset.id, el.dataset.s), wonDeal: el => wonDialog(byId('deals', el.dataset.id)), lostDeal: el => lostDialog(byId('deals', el.dataset.id)),
  convertDeal: el => convertToClient(byId('deals', el.dataset.id)), reopenDeal: el => reopenDeal(byId('deals', el.dataset.id)),
  delDeal: el => { const d = byId('deals', el.dataset.id), tk = S.tasks.filter(t => t.relKind === 'deal' && t.relId === d.id); confirmBox('Excluir negócio', `Excluir “${d.title}”${tk.length ? ' e ' + tk.length + ' tarefa(s) ligada(s)' : ''}? O histórico da empresa mantém-se. Esta ação não pode ser anulada.`, 'Excluir', async () => { for (const t of tk) await del('tasks', t.id); await del('deals', d.id); await logAct('sistema', 'Negócio excluído: ' + d.title, { companyId: d.companyId }); audit('excluir', 'negocio', d.id, 'Excluiu o negócio ' + d.title); toast('Negócio excluído.'); closeDrawer(); render(); }); },
  delCompany: el => {
    const c = byId('companies', el.dataset.id), dl = S.deals.filter(d => d.companyId === c.id), cl = S.clients.filter(x => x.companyId === c.id), ct = S.contacts.filter(x => x.companyId === c.id);
    const tk = S.tasks.filter(t => (t.relKind === 'company' && t.relId === c.id) || dl.some(d => d.id === t.relId) || cl.some(x => x.id === t.relId)), rs = S.results.filter(r => cl.some(x => x.id === r.clientId)), ac = S.activities.filter(a => a.companyId === c.id);
    confirmBox('Excluir empresa', `Excluir “${c.name}” e todos os registos ligados: ${ct.length} contacto(s), ${dl.length} negócio(s), ${cl.length} cliente(s), ${tk.length} tarefa(s), ${rs.length} resultado(s) e ${ac.length} entrada(s) de histórico? Esta ação não pode ser anulada.`, 'Excluir tudo', async () => {
      for (const [col, arr] of [['tasks', tk], ['results', rs], ['activities', ac], ['contacts', ct], ['deals', dl], ['clients', cl]]) for (const o of arr) await del(col, o.id);
      await del('companies', c.id); audit('excluir', 'empresa', c.id, `Excluiu ${c.name} (${dl.length} negócios, ${cl.length} clientes)`); toast('Empresa excluída.'); closeDrawer(); render();
    });
  },
  editClient: el => clientForm(byId('clients', el.dataset.id)),
  delClient: el => { const c = byId('clients', el.dataset.id), rs = S.results.filter(r => r.clientId === c.id), tk = S.tasks.filter(t => t.relKind === 'client' && t.relId === c.id); confirmBox('Excluir cliente', `Excluir o registo de cliente de ${companyName(c.companyId)}, com ${rs.length} resultado(s) e ${tk.length} tarefa(s)? A empresa e os contactos mantêm-se. Para apenas terminar o contrato, use o estado “Encerrado”.`, 'Excluir', async () => { for (const r of rs) await del('results', r.id); for (const t of tk) await del('tasks', t.id); await del('clients', c.id); const co = byId('companies', c.companyId); if (co && !S.clients.some(x => x.companyId === co.id)) await put('companies', { ...co, type: 'lead' }); for (const d of S.deals.filter(d => d.clientId === c.id)) await put('deals', { ...d, clientId: '' }); audit('excluir', 'cliente', c.id, 'Excluiu o cliente ' + companyName(c.companyId)); toast('Cliente excluído.'); closeDrawer(); render(); }); },
  cliTab: el => { DR.tab = el.dataset.k; renderDrawer(); },
  checkItem: async el => { const c = byId('clients', el.dataset.id), k = el.dataset.k, v = el.checked; const label = CHECK.find(x => x[0] === k)[1]; await put('clients', { ...c, checklist: { ...(c.checklist || {}), [k]: v }, checkDates: { ...(c.checkDates || {}), [k]: v ? today() : '' } }); await logAct('sistema', 'Onboarding: ' + label + (v ? ' ✓' : ' (desmarcado)'), { companyId: c.companyId, clientId: c.id }); audit('onboarding', 'cliente', c.id, companyName(c.companyId) + ': ' + label + (v ? ' concluído' : ' reaberto')); renderDrawer(); render(); },
  setActive: async el => { const c = byId('clients', el.dataset.id); await put('clients', { ...c, status: 'ativo' }); await logAct('sistema', 'Estado: Onboarding → Ativo', { companyId: c.companyId, clientId: c.id }); audit('editar', 'cliente', c.id, companyName(c.companyId) + ' passou a ativo'); toast('Cliente ativo.'); render(); renderDrawer(); },
  newPlatform: el => platformForm(byId('clients', el.dataset.id)), editPlatform: el => { const c = byId('clients', el.dataset.id); platformForm(c, c.platforms.find(p => p.id === el.dataset.p)); },
  delPlatform: async el => { const c = byId('clients', el.dataset.id), p = c.platforms.find(x => x.id === el.dataset.p); await put('clients', { ...c, platforms: c.platforms.filter(x => x.id !== p.id) }); audit('excluir', 'plataforma', c.id, 'Removeu ' + p.platform + ' de ' + companyName(c.companyId)); closeModal(); toast('Plataforma removida.'); renderDrawer(); },
  newResult: el => resultForm(byId('clients', el.dataset.id)), editResult: el => { const r = byId('results', el.dataset.id); resultForm(byId('clients', r.clientId), r); },
  delResult: async el => { const r = byId('results', el.dataset.id); await del('results', r.id); audit('excluir', 'resultado', r.id, 'Excluiu resultados de ' + companyName(byId('clients', r.clientId)?.companyId) + ' (' + fmtD(r.periodStart) + '–' + fmtD(r.periodEnd) + ')'); closeModal(); toast('Registo excluído.'); render(); renderDrawer(); },
  newTask: el => taskForm(null, { relKind: el.dataset.rk, relId: el.dataset.ri, due: el.dataset.due }), editTask: el => taskForm(byId('tasks', el.dataset.id)),
  delTask: async el => { const t = byId('tasks', el.dataset.id); await del('tasks', t.id); audit('excluir', 'tarefa', t.id, 'Excluiu a tarefa ' + t.title); closeModal(); toast('Tarefa excluída.'); render(); renderDrawer(); },
  toggleTask: async el => { const t = byId('tasks', el.dataset.id); if (!can('edit')) return; await put('tasks', { ...t, done: el.checked, doneAt: el.checked ? nowISO() : '' }); if (el.checked) await logAct('tarefa', 'Tarefa concluída: ' + t.title, taskRefs(t)); audit(el.checked ? 'concluir' : 'reabrir', 'tarefa', t.id, (el.checked ? 'Concluiu' : 'Reabriu') + ' a tarefa ' + t.title); toast(el.checked ? 'Tarefa concluída.' : 'Tarefa reaberta.'); render(); renderDrawer(); },
  newInteraction: el => interactionForm(Object.fromEntries(Object.entries({ companyId: el.dataset.co, dealId: el.dataset.deal, clientId: el.dataset.cli }).filter(([, v]) => v))),
  editStages: () => stagesForm(), backupExport: () => backupExport(),
  newMember: () => memberForm(), editMember: el => memberForm(byId('members', el.dataset.id)),
  delMember: el => { const m = byId('members', el.dataset.id); confirmBox('Excluir membro', `Excluir ${m.name}? Os registos de que é responsável ficam sem responsável. Prefira “Inativo” para manter o histórico.`, 'Excluir', async () => { await del('members', m.id); audit('excluir', 'membro', m.id, 'Excluiu o membro ' + m.name); toast('Membro excluído.'); render(); }); },
  sortCad: el => { const k = el.dataset.k; UI.cad.dir = UI.cad.sort === k ? -UI.cad.dir : 1; UI.cad.sort = k; saveUI(); render(); },
  cadTab: el => { UI.cad.tab = el.dataset.k; saveUI(); render(); },
  cliStatus: el => { UI.cli.status = UI.cli.status === el.dataset.k ? '' : el.dataset.k; saveUI(); render(); },
  taskMode: el => { UI.tasks.mode = el.dataset.k; saveUI(); render(); },
  calNav: el => { const k = +el.dataset.k; if (!k) { UI.tasks.month = today().slice(0, 7); UI.tasks.sel = today(); } else UI.tasks.month = addMonths(UI.tasks.month + '-01', k).slice(0, 7); saveUI(); render(); },
  calDay: el => { UI.tasks.sel = el.dataset.d; saveUI(); render(); },
  repPeriod: el => { const k = el.dataset.k; UI.rep.to = today(); UI.rep.from = k === 'ano' ? today().slice(0, 5) + '01-01' : addDays(today(), -k); saveUI(); render(); },
  exportRep: el => exportRep(el.dataset.k),
  exportCad: () => { const rows = companyRows(); exportCSV('cadastros', ['Empresa', 'Tipo', 'Segmento', 'Origem', 'Responsável', 'Site', 'Instagram', 'Contacto principal', 'Email', 'Telefone', 'Em negociação (€)', 'Criado em', 'Observações', 'Demonstração'], rows.map(r => [r.c.name, r.c.type === 'cliente' ? 'Cliente' : 'Lead', r.c.segment, r.c.origin, r.ownerN, r.c.site, r.c.instagram, r.ct?.name, r.ct?.email, r.ct?.phone, r.open.toFixed(2).replace('.', ','), fmtD(tsDay(r.c.createdAt)), r.c.notes, r.c.demo ? 'sim' : ''])); },
  exportCli: () => exportCSV('clientes', ['Cliente', 'Estado', 'Serviço', 'Mensal (€)', 'Início', 'Renovação', 'Gestor da conta', 'Onboarding', 'Plataformas'], S.clients.map(c => [companyName(c.companyId), STATUS_CLI[c.status], c.service, (+c.monthly).toFixed(2).replace('.', ','), fmtD(c.start), fmtD(c.renewal), memberName(c.manager), CHECK.filter(([k]) => c.checklist?.[k]).length + '/' + CHECK.length, (c.platforms || []).map(p => p.platform).join(', ')])),
  exportAudit: () => exportCSV('historico-alteracoes', ['Data (São Paulo)', 'Quem', 'Ação', 'Entidade', 'Descrição'], S.audit.slice().sort(by(a => a.at, -1)).map(a => [fmtDT(a.at), memberName(a.by), a.action, a.entity, a.summary])),
  connect: el => openModal({ title: 'Conectar ' + el.dataset.k, cancel: 'Fechar', body: `<p>Esta integração precisa de <b>autorização da conta ${esc(el.dataset.k)}</b> (OAuth) e de credenciais de API próprias da agência, que ainda não estão configuradas neste CRM.</p><p><b>Nenhuma ligação foi feita</b> e nenhum dado é importado automaticamente.</p><p class="muted">O que já está preparado: cada cliente guarda as plataformas usadas, com ID e link da conta, e os resultados por período têm os mesmos campos que uma importação usaria (investimento, leads, conversões, receita). Quando a integração for desenvolvida, os dados entram nesses campos.</p>` }),
  loadDemo: () => openModal({ title: 'Carregar dados de demonstração', submit: 'Carregar', body: `<p>Vai adicionar ~120 registos fictícios (empresas, contactos, negócios, clientes, tarefas, resultados), todos marcados como <span class="bd demo">Demo</span>.</p><p class="muted">Pode removê-los a qualquer momento em Definições, sem afetar os seus próprios dados.</p><p id="prg" class="muted"></p>`, onSubmit: async () => { try { await loadDemo((n, t) => { const p = $('#prg'); if (p) p.textContent = `A guardar ${n} de ${t}…`; }); toast('Dados de demonstração carregados.'); location.hash = '#painel'; } catch (e) { return 'Não foi possível carregar tudo (' + (e?.code || e?.message || 'erro') + '). Pode tentar de novo: os registos já guardados são substituídos, não duplicados.'; } } }),
  removeDemo: () => confirmBox('Remover demonstração', 'Remover todos os registos marcados como Demo? Os seus dados reais e as etapas do funil mantêm-se.', 'Remover', async () => { await removeDemo(); toast('Dados de demonstração removidos.'); }),
  startEmpty: async () => { try { await createDefaultStages(); toast('Funil criado. Comece por registar um lead.'); render(); } catch (e) { } },
  quick: () => openModal({ title: 'Criar', cancel: 'Fechar', body: `<div style="display:grid;gap:8px">${[['newLead', 'Lead', 'Empresa, contacto e negócio no pipeline'], ['newDeal', 'Negócio', 'Para uma empresa já registada'], ['newTask', 'Tarefa', 'Ligação, reunião, otimização…'], ['quickResult', 'Resultados de campanha', 'Investimento, leads e conversões de um cliente']].map(([a, l, d]) => `<button type="button" class="btn" style="justify-content:flex-start;text-align:left;min-height:56px" data-a="${a}" data-close="1"><span><b>${l}</b><br><small class="muted" style="font-weight:500">${d}</small></span></button>`).join('')}</div>` }),
  quickResult: () => { if (!S.clients.length) { toast('Ainda não há clientes. Os resultados registam-se em clientes.', 'err'); return; } openModal({ title: 'Registar resultados', submit: 'Continuar', body: Sel('Cliente', 'c', opts(S.clients.filter(c => c.status !== 'encerrado').map(c => [c.id, companyName(c.companyId)]), '', '— Escolher —'), 'required'), onSubmit: async x => { if (!x.c) return 'Escolha o cliente.'; setTimeout(() => { openDrawer('client', x.c, 'resultados'); resultForm(byId('clients', x.c)); }, 0); } }); },
  bell: () => { const t = today(), me = actor(); const late = S.tasks.filter(x => !x.done && x.due && x.due < t && (MODE === 'local' || x.owner === me || role() !== 'membro')).sort(by(x => x.due)); openModal({ title: 'Lembretes e atrasos', cancel: 'Fechar', body: `${REMINDERS.length ? `<h3 style="font-size:15px">Lembretes</h3>${REMINDERS.map(taskRow).join('')}` : ''}<h3 style="font-size:15px;margin-top:12px">Tarefas atrasadas</h3>${late.length ? late.map(taskRow).join('') : '<div class="empty">Nada em atraso.</div>'}` }); }
};
// botões dentro de modais que abrem outro formulário
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const fn = ACT[el.dataset.a]; if (!fn) return;
  if (el.tagName === 'INPUT' && el.type === 'checkbox') { fn(el, e); return; }
  e.preventDefault();
  if (el.dataset.close) closeModal();
  if (['editTask', 'openDeal', 'openClient', 'openCompany'].includes(el.dataset.a) && !$('#modal').hidden && !el.closest('.dr')) closeModal();
  Promise.resolve(fn(el, e)).catch(err => console.error(err));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if (!$('#drawer').hidden) closeDrawer(); }
  if (e.key === 'Enter' && e.target.matches('.dc,tr.ck')) e.target.click();
});
function bindFilter(e) {
  const el = e.target; const p = el.dataset.c; if (!p) return;
  const [a, b] = p.split('.');
  if (el.matches('[data-date]')) { const iso = parseDMY(el.value); if (!iso) return; if (UI[a][b] === iso) return; UI[a][b] = iso; saveUI(); render(); return; }
  UI[a][b] = el.value; saveUI(); render();
}
document.addEventListener('input', e => { if (e.target.matches('input[data-c]')) bindFilter(e); });
document.addEventListener('change', e => {
  if (e.target.matches('select[data-c]')) bindFilter(e);
  const a2 = e.target.dataset.a2;
  if (a2 === 'preview') { ME.preview = e.target.value === 'admin' ? null : e.target.value; toast('A ver a interface como ' + ROLES[e.target.value] + '.'); render(); }
  if (a2 === 'cliStatus') { const c = byId('clients', e.target.dataset.id), v = e.target.value; put('clients', { ...c, status: v }).then(async () => { await logAct('sistema', 'Estado: ' + STATUS_CLI[c.status] + ' → ' + STATUS_CLI[v], { companyId: c.companyId, clientId: c.id }); audit('editar', 'cliente', c.id, companyName(c.companyId) + ': estado ' + STATUS_CLI[c.status] + ' → ' + STATUS_CLI[v]); toast('Estado atualizado para ' + STATUS_CLI[v] + '.'); render(); renderDrawer(); }).catch(() => renderDrawer()); }
});
/* arrastar e largar */
let dragId = null;
document.addEventListener('dragstart', e => { const c = e.target.closest?.('.dc'); if (!c || !can('edit')) return; dragId = c.dataset.id; c.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) { } });
document.addEventListener('dragend', e => { $$('.dc.drag').forEach(x => x.classList.remove('drag')); $$('.col.over').forEach(x => x.classList.remove('over')); });
document.addEventListener('dragover', e => { const col = e.target.closest?.('.col'); if (!col || !dragId) return; e.preventDefault(); $$('.col.over').forEach(x => x !== col && x.classList.remove('over')); col.classList.add('over'); });
document.addEventListener('drop', e => { const col = e.target.closest?.('.col'); if (!col || !dragId) return; e.preventDefault(); col.classList.remove('over'); const id = dragId; dragId = null; moveDeal(id, col.dataset.stage); });

/* ============ Arranque ============ */
render();
initStore().catch(e => { console.error(e); setBanner('Não foi possível iniciar o armazenamento. Recarregue a página.'); });
setInterval(checkReminders, 30000);
