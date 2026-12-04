const CEREMONY_UPDATE = 'ceremony-2026-12-26-program';

function mergeCeremony_(input) {
  validateStaff_(input);
  if (input.ceremony.updateId === CEREMONY_UPDATE) return { applied:false };
  const draft = JSON.parse(JSON.stringify(input));
  const notes = [];
  const program = draft.ceremony;
  const events = draft.schedule.flatMap(({ events }) => events);
  const start = events.find(({ id }) => id === (program.startEventId || 'ceremony-start'));
  const zoom = events.find(({ id }) => id === 'zoom-open');
  const after = events.find(({ id }) => id === 'after-ceremony');
  if (!start || !zoom || !after) throw new Error('找不到原有的 Zoom 開放、證婚開始或大合照流程。請先核對總流程。');
  const teams = new Map(draft.teams.map((team) => [team.id,team]));
  const stable = (id, aliases, create = false) => {
    const original = draft.people.find((person) => person.id === id);
    if (original) return original.id;
    const matches = draft.people.filter(({name}) => aliases.includes(name));
    if (matches.length === 1) return matches[0].id;
    if (matches.length > 1 || !create) throw new Error('請先在工作人員名單核對「' + aliases[0] + '」，再套用證婚更新。');
    draft.people.push({ id,name:aliases[0] });
    notes.push('名單已加入新郎爸爸，供主席開場及介紹新人指派。');
    return id;
  };
  const chair = stable('groom-father',['新郎爸爸','新郎父親','子靖爸爸','子靖父親'],true);
  const brideFather = stable('bride-father',['新娘爸爸','新娘父親','勤萱爸爸','勤萱父親']);
  const groom = stable('groom',['子靖','新郎']);
  const assistant = stable('hui-lin-bridal',['慧霖']);
  const interpreter = stable('bi-fang',['碧芳']);
  const camera = stable('lin-pei-xian',['沛賢','林沛賢']);
  const photoHost = stable('jing-wei',['敬偉']);
  const ushersLead = stable('chen-zhen',['陳真']);
  const names = new Map(draft.people.map(({id,name}) => [id,name]));
  const display = (text = '') => text.replace(/\{person:([^{}]+)\}/g,(_,id) => names.get(id) || id);
  const av = teams.get('av');
  if (!av || !teams.get('hall-a-ushers') || !teams.get('bridal-aid') || !teams.get('sign-language')) {
    throw new Error('請先核對影音、聚會所招待、婚紗協助及手語傳譯組別。');
  }
  const avLead = draft.avInfo?.operatorId || av.leaderId;
  const allWork = () => [...draft.teams,...(draft.reception.groups || [])]
    .flatMap(({periods}) => periods.flatMap(({items}) => items));
  const findWork = (id) => allWork().find((item) => item?.id === id);
  function ensure(teamId,label,work,scheduleId) {
    const original = findWork(work.id);
    if (original) return original;
    const team = teams.get(teamId);
    if (!team) return null;
    let period = team.periods.find((item) => item.label === label && item.scheduleId === scheduleId);
    if (!period) {
      period = { label,items:[] };
      if (scheduleId) period.scheduleId = scheduleId;
      team.periods.push(period);
    }
    period.items.push(work);
    return work;
  }
  function linkWork(event,workId) {
    if (!workId || events.some(({work}) => work?.some((item) => item.workId === workId))) return;
    if (!event.work) event.work = [];
    event.work.push({ id:'flow-' + workId,workId });
  }
  function assign(work,leaderId) {
    if (work) work.leaderId = leaderId;
    return work?.id;
  }
  function promote(teamId,pattern,details) {
    const existing = findWork(details.id);
    if (existing) return existing;
    for (const period of teams.get(teamId).periods) {
      const index = period.items.findIndex((item) => pattern.test(display(typeof item === 'string' ? item : item.text)));
      if (index === -1) continue;
      const item = period.items[index];
      if (typeof item === 'string') period.items[index] = { ...details,text:item };
      else if (!item.id) item.id = details.id;
      return period.items[index];
    }
    return ensure(teamId,details.phase,details);
  }

  zoom.time = '14:00';
  start.time = '14:30';
  program.start = start.time;
  program.startEventId = start.id;
  const avOpening = promote('av',/^開放 Zoom[，、].*婚紗輪播/,{
    id:'ceremony-zoom-open-media',text:'開放線上參加者進入，播放婚紗輪播。',phase:'Zoom 開放'
  });
  linkWork(zoom,avOpening.id);
  const openingCheck = ensure('av','Zoom 開放',{
    id:'ceremony-zoom-opening-check',text:'確認線上參加者與第二會場的畫面及聲音正常。'
  },zoom.id);
  linkWork(zoom,openingCheck.id);
  let ready = events.find(({id}) => id === 'ceremony-zoom-ready');
  if (!ready) {
    ready = { id:'ceremony-zoom-ready',time:'婚禮開始前',title:'Zoom 最後準備',summary:'',
      status:'confirmed',overviewHidden:true };
    const day = draft.schedule.find(({events}) => events.includes(start));
    day.events.splice(day.events.indexOf(start),0,ready);
    notes.push('Zoom 最後準備預設為「婚禮開始前」。可在工作上選填時間，建議為 14:28。');
  }
  const finalCheck = ensure('av','Zoom 最後準備',{
    id:'ceremony-zoom-ready-work',text:'確認線上影音及各攝影機狀態。關閉線上參加者自行解除靜音的權限。',
    ...(avLead ? { leaderId:avLead } : {})
  },ready.id);
  linkWork(ready,finalCheck.id);

  const gown = promote('bridal-aid',/^新人上台後視需要整理婚紗[。.]?$/,{
    id:'ceremony-gown-work',text:'新人上台後協助整理婚紗，與新秘配合。',leaderId:assistant,phase:'新娘進場'
  });
  if (!/新秘/.test(gown.text || '')) gown.text = [gown.text,'與新秘配合。'].filter(Boolean).join(' ');
  const entranceAV = promote('av',/^配合主席、播放進場音樂，依新娘位置切換焦點視訊[。.]?$/,{
    id:'ceremony-entrance-av',text:'配合主席播放進場音樂，依新娘位置切換焦點視訊。',
    phase:'新娘進場',...(avLead ? { leaderId:avLead } : {})
  });
  const bridal = teams.get('bridal-aid');
  if (!findWork('ceremony-vow-microphone') && !findWork('ceremony-ring-handoff')) {
    for (const period of bridal.periods) {
      period.items = period.items.filter((item) => typeof item !== 'string' ||
        !/^婚誓提供麥克風[，、；]交換戒指時遞交戒指[。.]?$/.test(item));
    }
  }
  const microphone = ensure(bridal.id,'婚誓',{
    id:'ceremony-vow-microphone',text:'協助準備及提供婚誓用無線麥克風。',leaderId:assistant,phase:'婚誓'
  });
  const rings = ensure(bridal.id,'交換戒指',{
    id:'ceremony-ring-handoff',text:'將戒指交給新人。',leaderId:assistant,phase:'交換戒指'
  });
  const speechSign = ensure('sign-language','婚禮演講',{
    id:'sign-speech',text:'於婚禮演講時進行手語傳譯。',leaderId:interpreter,phase:'婚禮演講'
  });
  const songSign = ensure('sign-language','唱詩歌第 132 首',{
    id:'sign-song-132',text:'全體唱詩歌第 132 首時負責詩歌手語傳譯。',leaderId:assistant,phase:'全體唱詩'
  });
  const chairs = ensure('hall-a-ushers','婚誓前',{
    id:'vow-chair-removal',text:'婚誓前協助移除新人座椅。',phase:'婚誓前'
  });
  const bridalPrayer = events.flatMap(({work}) => work || []).find(({id}) => id === 'ceremony-prayer-owner');
  [gown,microphone,rings,songSign].forEach((work) => assign(work,assistant));
  assign(speechSign,interpreter);
  if (bridalPrayer) assign(bridalPrayer,brideFather);
  const cameraC = draft.cameraPositions.find(({id,label,operatorId}) => operatorId === camera && (id === 'C' || label === 'C'));

  const coordination = ensure('hall-a-ushers','節目結束後｜大合照場地轉換',{
    id:'group-photo-coordination',text:'協調聚會所招待員完成大合照場地轉換。',leaderId:ushersLead
  });
  const changeover = ensure('hall-a-ushers','節目結束後｜大合照場地轉換',{
    id:'group-photo-changeover',text:'引導前三排賓客移動，安排親屬及有需要的賓客等候座位。撤除前三排座椅，清空講台以準備正式大合照。'
  });
  const photo = ensure('group-photo-host','正式大合照主持',{
    id:'group-photo-host-work',text:'接過新人麥克風，依新人提供的 PPT 主持大合照。',leaderId:photoHost
  });
  const films = ensure('av','婚禮節目結束後｜線上影片',{
    id:'ceremony-online-films',text:'使用自己的電腦透過 Zoom 分享成長影片及婚紗輪播，依現場進度可與大合照並行。',leaderId:camera
  });
  if (!/可.{0,8}並行|同步進行/.test(films.text || '')) {
    films.text = [films.text,'可與大合照並行。'].filter(Boolean).join(' ');
  }
  [assign(coordination,ushersLead),changeover.id,assign(photo,photoHost),assign(films,camera)].forEach((id) => linkWork(after,id));
  draft.photoGroups.hostId = photoHost;
  draft.photoGroups.status = 'confirmed';
  if (!/PPT/i.test(draft.photoGroups.message || '')) draft.photoGroups.message =
    [draft.photoGroups.message,'大合照分組及順序依新人提供的 PPT。'].filter(Boolean).join(' ');
  const filmCue = draft.avCues.find((cue) => /^大合照開始後$/.test(cue.moment) && /成長影片|婚紗輪播/.test(cue.audio || ''));
  if (filmCue) filmCue.moment = '婚禮節目結束後';

  const bindCues = (cues) => cues.flatMap(([code,pattern]) => {
    const cue = draft.avCues.find(({moment}) => pattern.test(display(moment)));
    if (!cue) return [];
    if (!cue.id) cue.id = 'ceremony-cue-' + code;
    return [cue.id];
  });
  const specs = [
    ['opening','主席開場',/^(主席開場|主席宣布新娘進場)$/,
      { leaderId:chair,detail:'宣布婚禮開始，接著宣布新娘進場。' },[['opening',/^主席開場$/]]],
    ['entrance','新娘進場',/^(新娘進場|新娘與父親走出小房間|新娘與父親經走廊前往聚會所|子靖迎接新娘|新人一起走上講台|整理婚紗|新人就座)$/,
      { detail:'新娘與爸爸自集會所小房間出發。播放詩歌第 132 首，依實際進場時間重複播放，依既有影音提示切換畫面。新郎從新娘爸爸手中牽過新娘，兩人一同上台。',duration:'約 10 分鐘（主席開場至新人就座）',
        teamIds:['av','livestream'],workIds:[entranceAV.id,gown.id] },[
        ['room',/新娘走出化妝室/],['hallway',/新娘沿走廊/],['enter',/進入聚會所|新郎迎接新娘/],['seated',/新人就座/]
      ]],
    ['speech','婚禮演講',/^婚禮演講$/,
      { leaderId:brideFather,workIds:[speechSign.id],duration:'約 28 分鐘',teamIds:['av','documentary-photo'] },
      [['speech',/^婚禮演講$/]]],
    ['vows','婚誓',/^(婚誓|移除新人座椅)$/,
      { detail:'新人於原地站立，以口語及手語進行婚誓。',workIds:[chairs.id,microphone.id],
        teamIds:['av','livestream','documentary-photo'],...(cameraC ? { cameraIds:[cameraC.id] } : {}) },[['vows',/^婚誓$/]]],
    ['rings','交換戒指',/^交換戒指$/,
      { detail:'攝影師記錄交換戒指畫面，影音及直播攝影沿用既有分工。',workIds:[rings.id],
        teamIds:['av','livestream','documentary-photo'],...(cameraC ? { cameraIds:[cameraC.id] } : {}) },[['rings',/^交換戒指$/]]],
    ['prayer','禱告',/^禱告$/,
      bridalPrayer ? { workIds:[bridalPrayer.id] } : { leaderId:brideFather,detail:'帶領禱告，新人站立。' },
      [['prayer',/禱告及介紹新人|^禱告$/]]],
    ['introduction','介紹新人',/^介紹新人$/,
      { leaderId:chair,detail:'由主席介紹新人。' },[]],
    ['song','唱詩歌第 132 首',/^(全體唱詩|唱詩歌第\s*132\s*首)/,
      { detail:'影音組播放詩歌第 132 首，全體唱詩。',workIds:[songSign.id],teamIds:['av'] },
      [['song',/^全體唱詩/]]],
    ['thanks','新郎致謝',/^(子靖致謝|新郎致謝|交接大合照主持人)$/,
      { leaderId:groom,detail:'感謝父母、賓客及工作人員，說明接下來的大合照、甜點及拍照安排，並將主持工作交給{person:' + photoHost + '}。' },
      [['thanks',/^(子靖|新郎)致謝$/]]]
  ];
  const anchors = new Map();
  const oldDetails = /^(?:由子靖父親主持|循環播放詩歌第\s*132\s*首|慧霖及新秘視需要協助|新娘父親演講，碧芳手語傳譯|由聚會所招待員協助移除新人座椅，讓新人於原地站立進行婚誓|口語及手語進行；慧霖提供麥克風，沛賢拍近景|慧霖遞交戒指，攝影人員捕捉畫面|由新娘爸爸禱告，新人站立|由婚禮主席，也就是新郎爸爸，介紹新人|全體唱詩歌第\s*132\s*首，由慧霖負責詩歌手語傳譯|並宣布甜點、背板拍照及大合照安排|將麥克風交給敬偉)[。.]?$/;
  const items = specs.map(([id,title,pattern,fields,cues]) => {
    const itemId = 'ceremony-' + id;
    const matches = program.items.filter((item) => item.id === itemId || pattern.test(display(item.title)));
    const existing = matches.find((item) => item.id === itemId || display(item.title) === title) ||
      matches.find((item) => !item.hidden) || matches[0];
    const resultId = existing?.id || itemId;
    const adopted = matches.filter((item) => !item.hidden || item === existing);
    adopted.forEach((item) => anchors.set(item,resultId));
    const extras = adopted.map(({detail}) => detail).filter((detail) => {
      if (!detail || oldDetails.test(display(detail))) return false;
      return !fields.detail?.includes(detail);
    });
    const result = { id:resultId,title,status:'confirmed',...fields,...bindProgramChanges_(existing) };
    if (fields.leaderId) result.leaderId = fields.leaderId;
    if (result.teamIds) result.teamIds = result.teamIds.filter((id) => teams.has(id));
    const refs = bindCues(cues);
    if (refs.length && !result.cueIds) result.cueIds = refs;
    if (extras.length) result.detail = [result.detail,...new Set(extras)].filter(Boolean).join(' ');
    return result;
  });
  const custom = new Map();
  let anchor;
  for (const item of program.items) {
    if (anchors.has(item)) {
      anchor = anchors.get(item);
      continue;
    }
    if (!item.id && !item.hidden && item.title === '正式大合照及後續活動開始') {
      if (item.detail && !/^確認聚會所講台及前方拍照空間完全清空後開始拍攝[。.]?$/.test(item.detail)) {
        if (!after.details) after.details = [];
        if (!after.details.includes(item.detail)) after.details.push(item.detail);
      }
      continue;
    }
    if (!custom.has(anchor)) custom.set(anchor,[]);
    custom.get(anchor).push(item);
  }
  program.items = [...(custom.get(undefined) || []),...items.flatMap((item) => [item,...(custom.get(item.id) || [])])];
  program.updateId = CEREMONY_UPDATE;
  validateStaff_(draft);
  return { applied:true,draft,notes };
}

function bindProgramChanges_(item) {
  if (!item) return {};
  return Object.fromEntries(Object.entries(item).filter(([key]) =>
    ['time','timeStatus','trigger','duration','leaderId','memberIds','status','hidden','teamIds','workIds','cueIds','cameraIds'].includes(key)));
}
