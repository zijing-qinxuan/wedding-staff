// This update is applied to an administrator's current draft, once. The sheet
// is still written only through the existing revision-checked save operation.
const RECEPTION_UPDATE = 'reception-2026-12-26-v1';

function receptionPlan_() {
  const couple = ['子靖', '勤萱'];
  const advance = ['恩生', '芸瑄', '哲元', '妤晨', '陳萱', '孟萱', '孟楷'];
  const work = (team, text) => [team, text];
  return {
    venue: '晶宴會館－御豐館', hall: '星辰劇場',
    people: [
      ['en-sheng', '恩生'], ['yun-xuan', '芸瑄', '芸萱'], ['zhe-yuan', '哲元'],
      ['yu-chen', '妤晨'], ['chen-xuan', '陳萱'], ['meng-xuan', '孟萱'], ['meng-kai', '孟楷'],
      ['groom', '子靖', '新郎'], ['qin-xuan', '勤萱', '新娘'], ['bride-father', '新娘爸爸', '新娘父親'],
      ['xin-en', '信恩'], ['hui-lin-bridal', '慧霖', '慧玲', '慧琳'], ['pin-yuan', '品元'],
      ['sun-yu-long', '孫玉龍', '孫育龍', '孙玉龙'], ['jing-ping', '瀞評', '靜評', '淨評']
    ],
    teams: [
      ['lead', '婚宴總負責人', '恩生', [], '', '', [
        ['現場統籌', '確認布置進度，協調招待、詢問處、主持人及會館人員；掌握入席與節目進度，協助處理現場問題。']
      ]],
      ['advance', '婚宴先遣人員', '', advance, '', '婚宴賓客入場前完成準備'],
      ['ushers', '婚宴招待組', '', ['芸瑄', '哲元', '妤晨', '孟楷']],
      ['gifts', '詢問及禮物接收', '', ['陳萱', '孟萱']],
      ['host', '婚宴主持', '品元', []],
      ['av', '影音及音控', '', [], '晶宴會館', '', [
        ['影音檔案交接', '接收新人提供的音樂及影片檔案。'],
        ['節目影音', '配合遊戲及舞蹈表演，依婚宴節目進度切換影音。']
      ]],
      ['photo', '婚宴攝影', '信恩', []],
      ['transport', '新人交通', '新娘爸爸', []],
      ['prayer', '用餐禱告', '孫玉龍', []],
      ['games', '婚宴遊戲', '', ['慧霖', '瀞評'], '', '', [
        ['遊戲準備', '準備遊戲內容、PPT、道具及獎品。']
      ]],
      ['dance', '舞蹈表演', '', [], '2266 舞團'],
      ['couple', '新人及送客安排', '', couple, '', '', [
        ['影音檔案交接', '準備婚宴所需的音樂及影片，交接給晶宴會館。']
      ]]
    ],
    events: [
      ['couple-leave', '16:20', '新人離開證婚會場', 'confirmed', true, [
        work('couple', '子靖、勤萱離開證婚會場。'),
        work('transport', '由新娘爸爸負責新人交通。')
      ]],
      ['banquet-advance-departure', '16:30', '婚宴先遣人員離開證婚會場', 'confirmed', true, [
        work('advance', '前往晶宴會館，抵達後依婚宴流程分工。')
      ]],
      ['banquet-rehearsal', '16:45', '新人抵達晶宴及走位彩排', 'tentative', false, [
        work('couple', '子靖、勤萱預計抵達晶宴，確認進場動線並彩排兩人一同進場。'),
        work('transport', '預計送新人抵達晶宴。'),
        work('photo', '配合新人及會館人員確認進場動線、進行走位彩排。'),
        work('av', '配合新人與攝影師進行進場走位及彩排。')
      ]],
      ['reception-arrival', '17:00', '婚宴先遣人員抵達', 'confirmed', true, [
        work('advance', '確認場地配置，布置照片、婚宴小物及迎賓桌。確認招待區、詢問處及賓客動線，於賓客入場前完成準備並前往各自崗位。'),
        work('lead', '確認婚宴場地與各項布置進度。'),
        work('gifts', '協助迎賓桌及詢問處布置。')
      ]],
      ['banquet-guest-entry', '17:30', '婚宴賓客入場', 'confirmed', true, [
        work('ushers', '接待賓客，協助桌次查詢及座位引導。引導送禮賓客前往詢問處，掌握入席情況並配合總負責人安排。'),
        work('gifts', '回答賓客問題，接收並妥善保管禮物。'),
        work('av', '晶宴會館於此階段提供冷盤。')
      ]],
      ['reception-start', '18:00', '新人進場', 'tentative', true, [
        work('host', '配合恩生與晶宴確認賓客入席及節目進度。約八成賓客入席後即可開始，實際時間依入席情況調整。'),
        work('ushers', '新人進場時維持通道暢通。'),
        work('av', '播放新人進場音樂。'),
        work('couple', '子靖、勤萱一同進場。'),
        work('photo', '紀錄新人進場。')
      ]],
      ['banquet-prayer', '18:10', '用餐禱告', 'confirmed', false, [
        work('prayer', '帶領用餐禱告，禱告後正式出菜。'),
        work('host', '銜接新人進場與用餐禱告。')
      ]],
      ['banquet-dinner-loop', '用餐期間', '影片輪播', 'confirmed', false, [
        work('av', '播放新人交接的輪播影片，依正式節目進度切換或暫停。')
      ]],
      ['banquet-growth-film', '18:25', '成長影片', 'confirmed', false, [
        work('host', '上台介紹成長影片。'), work('av', '主持人介紹後播放成長影片。')
      ]],
      ['banquet-couple-speech', '18:35', '新人上台致詞', 'confirmed', false, [
        work('couple', '子靖、勤萱上台致詞。'), work('host', '銜接新人致詞。'), work('photo', '紀錄新人致詞。')
      ]],
      ['banquet-games', '18:45–19:05', '婚宴活動／遊戲', 'confirmed', false, [
        work('host', '將節目交由遊戲主持人。'),
        work('games', '主持約 20 分鐘的遊戲，務必在列出的時段內結束。整理道具後將流程交回婚宴主持人。'),
        work('photo', '紀錄遊戲與賓客互動。')
      ]],
      ['banquet-table-photos', '19:10', '逐桌拍照互動', 'confirmed', false, [
        work('couple', '新人逐桌與賓客拍照及互動。'), work('photo', '配合新人逐桌拍照、紀錄賓客互動。')
      ]],
      ['banquet-dance', '19:40–20:00', '舞蹈表演', 'confirmed', false, [
        work('host', '介紹 2266 舞團。'), work('dance', '配合主持人介紹進行舞蹈表演，預計表演 20 分鐘。'),
        work('photo', '紀錄舞蹈表演。')
      ]],
      ['banquet-flex', '20:00–20:30', '用餐及自由交流', 'tentative', false, [], '建議保留為用餐、自由交流及節目延遲緩衝。'],
      ['send-off', '約 20:30', '新人送客', 'tentative', false, [work('couple', '新人送客，送客小物放置於迎賓桌。')]],
      ['banquet-pack-up', '送客結束後', '婚宴物資收拾及撤場', 'confirmed', false, [
        work('gifts', '婚宴收到的禮物留給新人。'), work('couple', '整理婚宴物資、收到的禮物及個人物品。')
      ]],
      ['banquet-hall-close', '21:30', '婚宴會場最晚使用期限', 'confirmed', false, [work('couple', '完成婚宴會場收拾。')]],
      ['banquet-room-close', '21:50', '休息室最晚使用期限', 'confirmed', false, [work('couple', '完成休息室物品整理。')]]
    ]
  };
}

function mergeReception_(original, choices) {
  validateStaff_(original);
  const plan = receptionPlan_();
  if (original.reception.updateId === RECEPTION_UPDATE) {
    return { applied: false, warnings: receptionWarnings_(original) };
  }
  const draft = JSON.parse(JSON.stringify(original));
  const people = Object.create(null);
  const reviews = [];
  const chosen = new Set();
  for (const [id, name, ...aliases] of plan.people) {
    const exact = draft.people.filter((person) => person.name === name);
    const alternatives = draft.people.filter((person) => person.id === id || aliases.includes(person.name));
    const selection = Object.prototype.hasOwnProperty.call(choices, name) ? choices[name] : '';
    if (exact.length === 1 && !selection) {
      people[name] = exact[0].id;
    } else if (selection === 'new' && exact.length === 0) {
      let key = id;
      while (draft.people.some((person) => person.id === key)) key += '-banquet';
      draft.people.push({ id: key, name });
      people[name] = key;
    } else if (selection && selection !== 'new') {
      const existing = draft.people.find((person) => person.id === selection);
      if (!existing || exact.length && existing.name !== name) throw new Error(name + '的人員選擇已變更，請重新確認。');
      people[name] = existing.id;
    } else {
      reviews.push({ name, exact: exact.length > 0, suggested: [...new Set([...exact, ...alternatives].map((person) => person.id))] });
    }
    if (people[name] && chosen.has(people[name])) throw new Error('請為不同職責名單中的兩個姓名分別選擇對應人員。');
    if (people[name]) chosen.add(people[name]);
  }
  if (reviews.length) return { reviews };

  const reception = draft.reception;
  const day = draft.schedule.find(({ id }) => id === 'wedding-day') ||
    draft.schedule.find(({ events }) => events.some(({ id }) => id === 'ceremony-start'));
  if (!day) throw new Error('找不到證婚當日的流程，請先核對總流程。');
  reception.venue = draft.weddingInfo.receptionVenue = plan.venue;
  reception.hall = draft.weddingInfo.receptionHall = plan.hall;
  const key = (value) => value.replace(/\{person:([^{}]+)\}/g, (_, id) =>
    draft.people.find((person) => person.id === id)?.name || id).replace(/[\s／｜、]/g, '');
  const matching = (records, id, names, label, field) => {
    const keys = names.map(key);
    const matches = records.filter((record) => record.id === id || keys.includes(key(record[field])));
    if (matches.length > 1) throw new Error(label + '已有多筆同名資料，請先在管理介面核對並保留一筆。');
    return matches[0];
  };
  if (!reception.groups) reception.groups = [];
  const originalGroups = reception.groups;
  const teams = new Map();
  for (const [code, name, leader, members, external, deadline, periods = []] of plan.teams) {
    const id = 'banquet-' + code + '-team';
    const names = [name, ...({
      lead: ['婚宴統籌'], advance: ['婚宴先遣', '婚宴先遣組'], host: ['婚宴主持人'],
      gifts: ['婚宴詢問處', '婚宴詢問及禮物接收'], photo: ['婚宴攝影組'],
      av: ['婚宴影音', '婚宴影音及音控'], games: ['婚宴遊戲組'], dance: ['舞蹈表演組'],
      transport: ['新人接送'], couple: ['新人及送客', '送客及物資整理']
    }[code] || [])];
    let team = matching(originalGroups, id, names, name, 'name');
    if (!team) {
      team = { id, name, memberIds: [], status: 'confirmed', periods: [] };
      originalGroups.push(team);
    }
    team.name = name;
    team.memberIds = members.map((person) => people[person]);
    team.status = 'confirmed';
    if (leader) team.leaderId = people[leader];
    else delete team.leaderId;
    if (external) team.external = external;
    if (deadline) team.deadline = deadline;
    for (const [index, [label, text]] of periods.entries()) {
      const id = 'banquet-' + code + '-prep-' + (index + 1);
      let period = team.periods.find((period) => period.label === label);
      if (!period) {
        period = { label, items: [] };
        team.periods.push(period);
      }
      if (!period.items.some((item) => item.id === id || key(typeof item === 'string' ? item : item.text) === key(text))) {
        period.items.push({ id, text });
      }
    }
    teams.set(code, team);
  }

  // These known placeholders are superseded by the structured program.
  if (['待公布', plan.teams[1][3].join('、')].includes(reception.advanceTeam)) reception.advanceTeam = '';
  const oldAdvance = ['提前前往婚宴會場。', '攜帶指定照片及小物前往婚宴會場。', '完成照片及小物布置。'];
  reception.advanceTasks = reception.advanceTasks.filter((text) => !oldAdvance.includes(text));
  if (reception.note === '其他婚宴詳細流程及人員安排後續補充。') delete reception.note;

  const records = day.events;
  const allEvents = draft.schedule.flatMap(({ events }) => events);
  const known = new Map();
  const inserted = [];
  const receptionLinks = new Set(reception.times.map(({ scheduleId }) => scheduleId));
  const aliases = {
    'couple-leave': ['新人離場、背板撤收完成', '新人離場'],
    'banquet-advance-departure': ['婚宴先遣離場', '婚宴先遣人員先行離場'],
    'banquet-rehearsal': ['新人抵達晶宴', '走位彩排', '新人走位彩排'],
    'reception-arrival': ['婚宴工作人員抵達', '婚宴先遣人員抵達晶宴'],
    'reception-start': ['婚宴正式開始', '婚宴開始'],
    'banquet-guest-entry': ['開放賓客入場', '婚宴賓客入場'],
    'banquet-dinner-loop': ['用餐影片輪播'],
    'banquet-couple-speech': ['新人致詞'],
    'banquet-games': ['婚宴遊戲', '遊戲'],
    'banquet-table-photos': ['逐桌拍照'],
    'banquet-dance': ['2266 舞團表演'],
    'banquet-flex': ['用餐及自由活動'],
    'send-off': ['預計送客', '送客'],
    'banquet-pack-up': ['婚宴撤場', '婚宴物資整理'],
    'banquet-hall-close': ['婚宴會場關閉'],
    'banquet-room-close': ['休息室關閉']
  };
  for (const [id, time, title, status, overview, assignments, summary] of plan.events) {
    const existing = matching(id === 'couple-leave' ? records : allEvents.filter((event) =>
      event.id === id || event.reception || receptionLinks.has(event.id)), id, [title, ...(aliases[id] || [])], title, 'title');
    const event = existing || { id };
    const oldSummary = {
      'couple-leave': '新人必須離場；背板也須在此之前完成撤收。後續由各區負責人與工作人員處理。',
      'reception-arrival': '需參加婚宴者抵達會場；交通、停車及步行預估 20–30 分鐘。',
      'reception-start': '晶宴會館－御豐館・星辰劇場。',
      'send-off': '實際時間依現場流程為準。'
    }[id];
    const publishedSummary = summary || (id === 'couple-leave' ? '後續由各區負責人與工作人員處理。' : title + '。');
    if (!event.summary || event.summary === oldSummary) event.summary = publishedSummary;
    Object.assign(event, { time, title, status, reception: true, overviewHidden: !overview });
    if (id === 'couple-leave') event.overviewTitle = '新人離開證婚會場';
    if (id === 'reception-arrival') event.overviewTitle = '婚宴先遣抵達';
    if (id === 'reception-start') event.overviewTitle = '婚宴開始';

    const place = ['couple-leave', 'banquet-advance-departure'].includes(id) ? draft.weddingInfo.ceremonyVenue : '';
    assignments.forEach(([code, text], index) => {
      const team = teams.get(code);
      const row = { id: id + '-work-' + (index + 1), text, teamId: team.id };
      if (place) row.place = place;
      if (!event.work) event.work = [];
      const work = event.work;
      if (!work.some((item) => item.id === row.id || item.teamId === team.id && item.text && key(item.text) === key(text))) {
        work.push(row);
      }
    });
    known.set(id, event);
    if (!existing) inserted.push(event);
  }

  const backdrop = matching(records, 'backdrop-deadline', ['背板撤收完成', '拍照背板撤收完成'],
    '背板撤收完成', 'title') || {
    id: 'backdrop-deadline', time: '16:30', title: '背板撤收完成',
    summary: '拍照背板須在此之前完成撤收。', status: 'confirmed'
  };
  backdrop.time = '16:30';
  if (!records.includes(backdrop)) inserted.push(backdrop);
  const cleanupTimes = draft.cleanup.keyTimes;
  for (const entry of cleanupTimes.filter(({ scheduleId }) => scheduleId === known.get('couple-leave').id)) {
    Object.assign(entry, { time: backdrop.time, label: backdrop.title, scheduleId: backdrop.id });
  }
  if (!cleanupTimes.some(({ scheduleId }) => scheduleId === backdrop.id)) {
    cleanupTimes.unshift({ time: backdrop.time, label: backdrop.title, scheduleId: backdrop.id });
  }
  for (const entry of draft.keyTimes) {
    const event = [...known.values()].find(({ id }) => id === entry.scheduleId);
    if (event) {
      entry.time = event.time;
      if (entry.label.includes('背板')) entry.label = event.title;
    }
  }
  // Retain additional legacy reception rows. Convert superseded entries to the
  // program's stable event references, carrying any extra detail or visibility.
  const timeLabels = new Map();
  for (const [id, event] of known) {
    for (const label of [event.title, ...(aliases[id] || [])]) timeLabels.set(key(label), event);
    timeLabels.set(key(event.overviewTitle || event.title), event);
  }
  reception.times = reception.times.filter((row) => {
    const linked = [...known.values()].find(({ id }) => id === row.scheduleId);
    const event = linked || (!row.scheduleId && (timeLabels.get(key(row.label)) ||
      (/^賓客入場$/.test(row.label) && known.get('banquet-guest-entry'))));
    if (!event) return true;
    if (row.hidden && event.hidden === undefined) event.hidden = true;
    if (row.detail && row.detail !== event.summary && !(event.details || []).includes(row.detail)) {
      if (!event.details) event.details = [];
      event.details.push(row.detail);
    }
    return false;
  });
  const clock = (value) => {
    const match = (value || '').match(/(\d{1,2}):(\d{2})/);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
  };
  // Preserve the relative order of untouched ceremony items, inserting new
  // program rows by the confirmed times and explicit order of non-clock events.
  let afterClock = 0;
  for (const event of [...known.values(), backdrop]) {
    const at = records.indexOf(event);
    if (at >= 0) records.splice(at, 1);
    if (at < 0 && !inserted.includes(event)) continue; // Preserve the date of existing custom rows.
    afterClock = clock(event.time) ?? afterClock;
    const following = records.findIndex((other) => (clock(other.time) ?? -1) > afterClock);
    records.splice(following < 0 ? records.length : following, 0, event);
  }

  const updateDeparture = (value) => value.replace(
    /((?:新人|子靖、勤萱)(?:必須|預計)?\s*(?:於\s*)?)16:30(\s*(?:前)?\s*(?:離場|離開證婚會場))/g,
    (_, before, after) => before + '16:20' + after
  );
  const updateTasks = (items) => items?.forEach((item, i) => {
    if (typeof item === 'string') items[i] = updateDeparture(item);
    else if (item.text) item.text = updateDeparture(item.text);
  });
  if (draft.cleanup.summary) draft.cleanup.summary = updateDeparture(draft.cleanup.summary);
  updateTasks(draft.photoGroups.steps);
  for (const team of draft.teams) {
    if (team.deadline) team.deadline = updateDeparture(team.deadline);
    updateTasks(team.notes);
    team.periods.forEach(({ items }) => updateTasks(items));
  }
  for (const event of allEvents) {
    event.summary = updateDeparture(event.summary);
    updateTasks(event.details);
    updateTasks(event.work);
  }
  reception.updateId = RECEPTION_UPDATE;
  validateStaff_(draft);
  return { applied: true, draft, warnings: receptionWarnings_(draft) };
}

function receptionWarnings_(data) {
  const events = data.schedule.filter((day) => !day.hidden).flatMap(({ events }) => events.filter((event) => !event.hidden));
  const assigned = (item) => [item.leaderId, ...(item.memberIds || [])].filter(Boolean);
  const eventById = (id) => events.find((event) => event.id === id);
  const departure = eventById('banquet-advance-departure');
  const rehearsal = eventById('banquet-rehearsal');
  const cameraDeparture = eventById('ceremony-photo-departure');
  const receptionTeams = new Set((data.reception.groups || []).map(({ id }) => id));
  const limits = new Map();
  const workIndex = new Map([...data.teams, ...(data.reception.groups || [])].flatMap((team) =>
    team.periods.filter((period) => !period.hidden).flatMap(({ items }) =>
      items.filter((item) => item?.id).map((item) => [item.id, { item, team }]))));
  const crew = (event) => (event?.work || []).filter((row) => !row.hidden).flatMap((row) => {
    const reference = workIndex.get(row.workId);
    if (reference) {
      if (reference.team.hidden || reference.item.hidden) return [];
      return assigned(reference.item).length ? assigned(reference.item) : assigned(reference.team);
    }
    const team = (data.reception.groups || []).find(({ id }) => id === row.teamId);
    if (team?.hidden) return [];
    return assigned(row).length || !team ? assigned(row) : assigned(team);
  });
  const minutes = (time) => Array.from((time || '').matchAll(/(\d{1,2})[:：](\d{2})/g), ([, h, m]) => Number(h) * 60 + Number(m));
  for (const id of crew(departure)) limits.set(id, departure.time);
  for (const id of crew(cameraDeparture)) limits.set(id, cameraDeparture.time);
  const photographer = (data.reception.groups || []).find(({ id, name }) => id === 'banquet-photo-team' || name === '婚宴攝影');
  if (rehearsal && photographer?.leaderId && crew(rehearsal).includes(photographer.leaderId)) {
    if (!limits.has(photographer.leaderId)) limits.set(photographer.leaderId, rehearsal.time);
  }
  const alerts = new Set();
  function check(ids, time, source, task, endOnly = false) {
    const times = minutes(time);
    if (!times.length) return;
    const end = times[times.length - 1];
    for (const id of ids) {
      const limit = limits.get(id);
      const cutoff = minutes(limit)[0];
      if (cutoff === undefined || end < cutoff) continue;
      const name = data.people.find((person) => person.id === id)?.name;
      const sameEnd = end === cutoff && (endOnly || times.length > 1 || /前/.test(time));
      if (sameEnd && !endOnly) continue;
      const relation = sameEnd ? '與 ' + limit + ' 跨會場安排同時，請確認能否準時離場。'
        : '與 ' + limit + ' 跨會場安排有時間重疊。';
      alerts.add(name + '｜' + source + ' ' + time + '「' + task + '」' + relation);
    }
  }
  for (const team of data.teams.filter((item) => !item.hidden)) {
    for (const period of team.periods.filter((item) => !item.hidden)) {
      const event = eventById(period.scheduleId);
      if (event?.reception) continue;
      for (const item of period.items.filter((item) => !item?.hidden)) {
        const text = typeof item === 'string' ? item : item.text;
        // Prose may name a different owner or state a deadline. Treat it as
        // verified work only with an explicit structured assignment.
        if (typeof item === 'object' && assigned(item).length) {
          check(assigned(item), item.time || event?.time || period.label, team.name, text);
        }
      }
    }
  }
  for (const event of events.filter((item) => !item.reception)) {
    for (const row of (event.work || []).filter((item) => !item.hidden && !receptionTeams.has(item.teamId))) {
      const reference = workIndex.get(row.workId);
      if (reference) {
        if (!reference.team.hidden && !reference.item.hidden && !receptionTeams.has(reference.team.id)) {
          check(assigned(reference.item), reference.item.time || event.time, reference.team.name, reference.item.text);
        }
      } else check(assigned(row), row.time || event.time, event.title, row.text);
    }
  }
  if (!data.sections?.photos) for (const service of (data.photoServices || []).filter((item) => !item.hidden)) {
    for (const note of service.notes) {
      const end = note.match(/(?:工作|服務|拍攝|列印)?(?:結束|截止)時間(?:為|是|[:：])?\s*(\d{1,2}[:：]\d{2})/);
      if (end) check(service.duties.map(({ personId }) => personId), end[1], service.label, '服務結束', true);
    }
  }
  return [...alerts];
}
