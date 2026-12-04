// Applies the final confirmed corrections to the selected draft, outside the
// public repository. No Google credentials or publication actions are used.
const fs = require("node:fs");
const path = require("node:path");
const { isDeepStrictEqual } = require("node:util");
const { staffServer } = require("./merge-confirmed-arrangements.cjs");

const token = (id) => "{person:" + id + "}";
const unique = (items) => [...new Set(items)];
const text = (item) => typeof item === "string" ? item : item.text;
const confirmed = "confirmed";

function finalizeStaffArrangements(input) {
  const data = JSON.parse(JSON.stringify(input));
  const person = (id, name) => data.people.find((item) => item.id === id) ||
    data.people.find((item) => item.name === name);

  // Transfer only identities explicitly confirmed by the couple. Keep IDs
  // referenced by personal guide links from the ceremony.
  function mergeNames(id, corrected, aliases) {
    const candidates = data.people.filter((item) => item.id === id || [corrected, ...aliases].includes(item.name));
    const keeper = candidates.find((item) => item.id === id) || candidates[0];
    if (!keeper) throw Error("找不到已確認的人員「" + corrected + "」。");
    const duplicates = new Set(candidates.filter((item) => item !== keeper).map((item) => item.id));
    const notes = unique(candidates.map((item) => item.internalNote).filter(Boolean));
    const idFields = new Set(["leaderId", "personId", "operatorId", "hostId", "photographerId"]);
    const rosterFields = new Set(["memberIds", "supportIds", "candidateIds"]);
    function replace(value, key) {
      if (typeof value === "string") {
        if ((idFields.has(key) || rosterFields.has(key)) && duplicates.has(value)) return keeper.id;
        return value.replace(/\{person:([^{}]+)\}|妤塵|曾毅/g, (mention, referenced) => {
          if (referenced) return duplicates.has(referenced) ? token(keeper.id) : mention;
          return aliases.includes(mention) ? token(keeper.id) : mention;
        });
      }
      if (Array.isArray(value)) {
        const result = value.map((item) => replace(item,key));
        return rosterFields.has(key) ? unique(result) : result;
      }
      if (value && typeof value === "object") {
        for (const [field, item] of Object.entries(value)) value[field] = replace(item,field);
      }
      return value;
    }
    keeper.name = corrected;
    if (notes.length) keeper.internalNote = notes.join("\n\n");
    replace(data);
    data.people = data.people.filter((item) => !duplicates.has(item.id));
    return keeper.id;
  }
  const zeng = mergeNames("zeng-yi","曾奕",["曾毅"]);
  const yu = mergeNames("yu-chen","妤晨",["妤塵"]);
  const groom = mergeNames("groom","子靖",["新郎"]);
  const bride = mergeNames("qin-xuan","勤萱",["新娘"]);
  const yan = person("yun-xuan","芸瑄");
  if (!yan || data.people.some((item) => item !== yan && item.name === "芸瑄")) throw Error("芸瑄的資料需先核對。");
  yan.name = "芸瑄";
  const pei = person("lin-pei-xian","沛賢").id;
  const wen = person("wen-fan","文梵").id;
  const yuLong = person("sun-yu-long","孫玉龍").id;

  const events = data.schedule.find(({ id }) => id === "wedding-day").events;
  const teams = [...data.teams, ...data.reception.groups];
  const event = (id) => events.find((item) => item.id === id);
  const team = (id) => teams.find((item) => item.id === id);
  const crew = team("banquet-advance-team");
  crew.memberIds = unique([...crew.memberIds,"en-sheng",yan.id,"zhe-yuan",yu,"chen-xuan","meng-xuan","meng-kai"]);
  const banquetUshers = team("banquet-ushers-team");
  banquetUshers.memberIds = unique([...banquetUshers.memberIds,yan.id,"zhe-yuan",yu,"meng-kai",zeng]);

  function addBefore(id, nextId, fields) {
    let row = event(id);
    if (!row) {
      const next = events.findIndex((item) => item.id === nextId);
      if (next < 0) throw Error("找不到流程 " + nextId);
      row = { id, status:confirmed };
      events.splice(next,0,row);
    }
    Object.assign(row, fields);
    return row;
  }
  function findPeriod(group, label) {
    const period = group.periods.find((item) => item.label === label) || { label,items:[] };
    if (!group.periods.includes(period)) group.periods.push(period);
    return period;
  }
  function modifyTask(group, label, id, attrs) {
    let work = group.periods.flatMap(({ items }) => items).find((item) => item.id === id);
    if (!work) {
      work = { id };
      findPeriod(group,label).items.push(work);
    }
    return Object.assign(work,attrs);
  }
  function linkTask(parent, id) {
    if (!parent.work) parent.work = [];
    if (!parent.work.some((row) => row.workId === id)) parent.work.push({ id:"flow-" + id,workId:id });
  }
  function setRow(parent, id, fields) {
    if (!parent.work) parent.work = [];
    let row = parent.work.find((item) => item.id === id);
    if (!row) {
      row = { id };
      parent.work.push(row);
    }
    Object.assign(row, fields);
  }
  function canonicalMember(task, id) {
    task.leaderId = id;
    delete task.memberIds;
  }
  function updateText(list, pattern, replacement) {
    return list.map((item) => pattern.test(text(item))
      ? typeof item === "string" ? replacement : { ...item,text:replacement } : item);
  }

  delete event("rehearsal").reception;
  // Keep the latest user-edited time slot and notes for rehearsal.
  event("makeup").overviewHidden = false;
  Object.assign(event("lunch"),{ time:"12:00–12:30", overviewTitle:"工作人員午餐" });
  event("ceremony-target").overviewTitle = "預計開始大合照";
  event("ceremony-target").status = "tentative";
  const guestEntry = event("guest-entry");
  guestEntry.overviewTitle = "賓客入場、甜點開放";
  event("backdrop-start").overviewHidden = false;
  for (const entry of data.keyTimes) {
    const item = event(entry.scheduleId);
    if (item && ["couple-leave","ceremony-start","cleanup-complete"].includes(item.id)) entry.time = item.time;
  }
  const chairEarly = addBefore("couple-chairs-early","staff-arrival",{
    time:"09:00", title:"新人先行排列椅子", summary:"新人先行處理椅子排列。"
  });
  setRow(chairEarly,"couple-chairs-early-work",{ teamId:"chairs-stage", memberIds:[groom,bride],text:"先行處理椅子排列。" });

  const av = team("av");
  av.periods = av.periods.map((period) => ({ ...period, items:updateText(period.items,
    /^配合影片播放及設備撤收[。.]?$/, "婚禮節目後負責主會場影音設備撤收。") }));
  // The current website labels avInfo.operatorId as the Zoom focus operator.
  // Use the public note and the structured work owner for the separate task.
  if (!data.avInfo) data.avInfo = {};
  delete data.avInfo.operatorId;
  data.avInfo.note = "婚禮節目結束後，由" + token(pei) + "使用自己的電腦，透過 Zoom 分享成長影片及婚紗輪播。";
  const after = event("after-ceremony");
  after.details = (after.details || []).filter((description) => !/^線上播放成長影片及婚紗輪播[。.]?$/.test(description));
  modifyTask(av, "婚禮節目結束後｜線上影片", "ceremony-online-films", {
    leaderId:pei, text:"使用自己的電腦，透過 Zoom 與線上參加者分享成長影片及婚紗輪播。"
  });
  linkTask(after,"ceremony-online-films");
  data.equipment = data.equipment.map((line) => {
    if (!/(?:沛賢|\{person:lin-pei-xian\})/.test(line)) return line;
    return token(pei) + "使用自己的電腦：相機直播及節目結束後透過 Zoom 分享成長影片及婚紗輪播。";
  });
  for (const cue of data.avCues.filter(({ moment }) => /大合照開始後|婚禮節目結束後/.test(moment))) {
    cue.video = "由" + token(pei) + "使用自己的電腦透過 Zoom 分享影片。";
    cue.audio = "成長影片及婚紗輪播";
  }

  const stop = event("backdrop-stop");
  stop.summary = "停止拍照後，直接開始收拾印表機、攝影燈具及背板。";
  const printing = team("backdrop-photo-print");
  modifyTask(printing, "停止拍照後｜印表機收拾", "backdrop-printer-clear", {
    memberIds:["meng-kai","meng-xuan"], text:"拍照服務停止後，直接收拾印表機及相關配件。"
  });
  const printerPeriod = printing.periods.find(({ items }) => items.some(({ id }) => id === "backdrop-printer-clear"));
  printerPeriod.label = "停止拍照後｜印表機收拾";

  const obsoleteQueue = /^\s*(?:請)?(?:於|在)?\s*15:50\s*(?:停止|截止|不再接收)(?:拍照)?排隊[。！]?\s*$/;
  printing.notes = (printing.notes || []).filter((item) => !obsoleteQueue.test(item));
  for (const entry of [event("backdrop-start"),stop]) {
    if (obsoleteQueue.test(entry.note || "")) delete entry.note;
    if (entry.details) entry.details = entry.details.filter((item) => !obsoleteQueue.test(item));
  }

  const hallA = team("hall-a-ushers");
  modifyTask(hallA,"上午準備","hall-a-advance-coverage",{
    leaderId:"chen-zhen", text:"提前掌握" + token("zhe-yuan") + "於婚宴先遣離場時間離開的人力安排。"
  });
  const throughDeparture = "已安排婚宴先遣的人員協助至先遣離場時間。";
  for (const [id, phaseTest, workTest] of [
    [hallA.id,/大合照後|撤場/,/配合 A 場地撤場及復原/],
    ["chairs-stage",/大合照後|撤場/,/協助復原講台及座位配置/]
  ]) {
    for (const period of team(id).periods.filter(({ label }) => phaseTest.test(label))) {
      period.items = period.items.map((item) => {
        const content = text(item);
        if (!workTest.test(content) || content.includes(throughDeparture)) return item;
        const newText = content + throughDeparture;
        return typeof item === "string" ? newText : { ...item,text:newText };
      });
    }
  }

  // Preserve the user's hidden lunch team. The existing timed work model links
  // the agreed logistics from the schedule to the groom's personal guide.
  const beforeLunch = addBefore("lunch-pickup","lunch", {
    time:"午餐前", title:"午餐準備", summary:"由新人安排取餐。", overviewHidden:true
  });
  setRow(beforeLunch,"lunch-groom-coordination",{
    leaderId:groom, phase:"上午｜訂餐及取餐",text:"負責訂餐，當天委託一位招待員取餐。"
  });

  const projection = team("hall-b-av");
  projection.leaderId = wen;
  projection.memberIds = [wen];
  delete projection.deadline;
  const setup = modifyTask(projection,"上午｜架設及測試","hall-b-projection-setup", {
    text:"架設集會所筆電、投影機、投影幕及音響，確認 Zoom 畫面及聲音正常。上午進場彩排及直播測試所需的投影條件須於彩排前準備好。"
  });
  canonicalMember(setup,wen);
  canonicalMember(modifyTask(projection,"活動期間｜投影操作","hall-b-projection-operation", {
    text:"負責第二會場投影，確認畫面與聲音正常，必要時協助調整。"
  }),wen);
  canonicalMember(modifyTask(projection,"撤場｜投影設備","hall-b-projection-clear", {
    text:"撤收第二會場筆電及投影相關設備。投影機及布幕置放於集會所，電腦歸還。"
  }),wen);
  const projectionDue = addBefore("hall-b-projection-deadline","zoom-open",{
    time:"13:30", title:"第二會場投影架設完成期限", summary:"此期限適用於第二會場投影設備架設及測試。"
  });
  modifyTask(projection,"架設完成期限","hall-b-projection-confirmation", {
    leaderId:wen,text:"確認集會所投影設備已架設並測試完成。"
  });
  linkTask(projectionDue,"hall-b-projection-confirmation");
  const deadlinePeriod = projection.periods.find(({ label }) => label === "架設完成期限");
  const setupIndex = projection.periods.findIndex(({ items }) => items.includes(setup));
  projection.periods = projection.periods.filter((period) => period !== deadlinePeriod);
  projection.periods.splice(setupIndex + 1,0,deadlinePeriod);

  const signing = team("sign-language");
  signing.status = confirmed;
  signing.memberIds = ["bi-fang","hui-lin-bridal"];
  if (signing.candidateIds) signing.candidateIds = signing.candidateIds.filter((id) =>
    !["慧玲","慧琳","慧霖","碧芳"].includes(data.people.find((item) => item.id === id)?.name));
  signing.notes = (signing.notes || []).filter((line) => !/(?:詩歌|傳譯).*(?:待公布|待核對|待確認)/.test(line));
  const seat = "傳譯人員於前排就座，依節目安排進行傳譯。";
  if (!signing.notes.includes(seat)) signing.notes.push(seat);
  const songPeriod = signing.periods.find(({ label }) => /唱詩|詩歌/.test(label));
  modifyTask(signing,songPeriod?.label || "詩歌手語傳譯","sign-song-132", {
    leaderId:"hui-lin-bridal",phase:"全體唱詩",text:"在前排就座，於全體唱詩歌第 132 首時進行詩歌手語傳譯。"
  });
  modifyTask(signing,"婚禮演講","sign-speech", {
    leaderId:"bi-fang",phase:"婚禮演講",text:"在前排就座，於婚禮演講時進行手語傳譯。"
  });
  signing.periods.forEach((period) => {
    if (/婚禮演講/.test(period.label)) {
      period.items = period.items.filter((item) => !/^(?:碧芳|\{person:bi-fang\})負責手語傳譯。?$/.test(text(item)));
    }
  });

  for (const item of data.ceremony.items) {
    if (/^禱告$/.test(item.title)) Object.assign(item,{ detail:"由" + token("bride-father") + "禱告，新人站立。",status:confirmed });
    if (/^介紹新人$/.test(item.title)) Object.assign(item,{ detail:"由婚禮主席，也就是新郎爸爸，介紹新人。",status:confirmed });
    if (/全體唱詩/.test(item.title)) item.detail = "全體唱詩歌第 132 首，由" + token("hui-lin-bridal") + "負責詩歌手語傳譯。";
  }
  const prayerCeremony = addBefore("ceremony-wedding-prayer","ceremony-target",{
    time:"禱告時", title:"證婚禱告", summary:"由" + token("bride-father") + "禱告，新人站立。",overviewHidden:true
  });
  setRow(prayerCeremony,"ceremony-prayer-owner",{ leaderId:"bride-father",phase:"禱告",text:"帶領證婚禱告，新人站立。" });

  const prayerTeam = team("banquet-prayer-team");
  prayerTeam.leaderId = yuLong;
  const prayer = addBefore("banquet-prayer","banquet-dinner-loop",{ time:"18:10",title:"用餐禱告",
    summary:"禱告後正式出菜。",status:confirmed,reception:true,overviewHidden:true });
  delete prayer.hidden;
  setRow(prayer,"banquet-prayer-work-1",{ teamId:prayerTeam.id,text:"帶領用餐禱告，禱告後正式出菜。" });
  setRow(prayer,"banquet-prayer-work-2",{ teamId:"banquet-host-team",text:"銜接新人進場與用餐禱告。" });

  const banquetAv = team("banquet-av-team");
  banquetAv.hidden = false;
  banquetAv.external = "晶宴會館";
  const banquetEntry = event("banquet-guest-entry");
  banquetEntry.summary = "開放賓客入場，晶宴會館先提供冷盤。";
  banquetEntry.work = banquetEntry.work.filter(({ id,text: description }) =>
    id !== "banquet-guest-entry-work-3" || !/^晶宴會館於此階段提供冷盤。?$/.test(description || ""));

  // The period type has only a label, visibility and optional time reference.
  // Keep the order of distinct work and retain the richer original task IDs.
  function combinePeriods(group, label, pattern, redundant = []) {
    const candidates = group.periods.filter((period) => pattern.test(period.label) && !period.hidden && !period.scheduleId);
    if (!candidates.length) return;
    const first = candidates[0];
    const seen = new Set();
    const linkedIds = new Set(events.flatMap((item) => (item.work || []).map(({ workId }) => workId)));
    first.items = candidates.flatMap(({ items }) => items).filter((item) => {
      if (item.id && linkedIds.has(item.id)) return true;
      if (typeof item === "string" && redundant.includes(item) &&
          candidates.some(({ items }) => items.some((entry) => typeof entry === "object" && /搬運並架設|配合花藝組/.test(entry.text)))) return false;
      const signature = typeof item === "string" ? item.trim() : JSON.stringify(item);
      if (seen.has(signature)) return false;
      seen.add(signature);
      return true;
    });
    first.label = label;
    group.periods = group.periods.filter((period) => period === first || !candidates.includes(period));
  }
  combinePeriods(team("backdrop-setup"),"上午｜背板架設",/^上午(?:架設|｜背板架設)?$/,[
    "架設背板並確認穩定安全。","配合攝影燈光，完成背板區準備。"
  ]);
  const lighting = team("photo-lighting");
  combinePeriods(lighting,"上午｜攝影燈光架設",/^上午(?:｜攝影燈光架設)?$/);
  const lightMorning = findPeriod(lighting,"上午｜攝影燈光架設");
  modifyTask(lighting,lightMorning.label,"backdrop-light-setup",{ leaderId:groom,
    text:"完成攝影燈光初步設定，交由" + token("meng-kai") + "與" + token("dexter") + "接手。" });
  delete lightMorning.items.find(({ id }) => id === "backdrop-light-setup").memberIds;
  lightMorning.items = lightMorning.items.map((item) => {
    if (!/^架設背板攝影燈光、調整效果並試拍。$/.test(text(item))) return item;
    return { ...(typeof item === "string" ? { text:item } : item), id:item.id || "backdrop-light-handoff",
      memberIds:["meng-kai","dexter"] };
  });
  function order(label) {
    if (/上午/.test(label)) return 0;
    if (/賓客入場|活動期間/.test(label)) return 1;
    if (/進場|婚禮期間|婚禮進行/.test(label)) return 2;
    if (/婚誓前/.test(label)) return 3;
    if (/場地轉換/.test(label)) return 5;
    if (/大合照後|大合照期間/.test(label)) return 6;
    if (/撤場/.test(label)) return 7;
    return 4;
  }
  hallA.periods.sort((a,b) => order(a.label) - order(b.label));
  team("hall-b-ushers").periods.sort((a,b) => order(a.label) - order(b.label));

  return data;
}

if (require.main === module) {
  const [, , serverFile, activeFile, oldUnsavedFile, output] = process.argv;
  if (!output) throw Error("請依序指定伺服器備份、目前編輯備份、原未儲存檔及儲存庫外的輸出檔。");
  const read = (file) => JSON.parse(fs.readFileSync(file,"utf8"));
  const saved = read(serverFile);
  const active = read(activeFile).data;
  const oldUnsaved = read(oldUnsavedFile).data;
  if (!Number.isInteger(saved.version) || saved.kind || !saved.data ||
      !isDeepStrictEqual(saved.data,oldUnsaved)) throw Error("伺服器版本與原未儲存檔有差異，需先核對分支修改。");
  const knownActive = { ...saved.data, people:saved.data.people.filter(({ name }) => name !== "妤塵") };
  if (!isDeepStrictEqual(active,saved.data) && !isDeepStrictEqual(active,knownActive)) throw Error("目前編輯有其他資料差異，需先核對。");
  const target = path.join(fs.realpathSync(path.dirname(output)),path.basename(output));
  if (target.startsWith(path.resolve(__dirname,"..") + path.sep)) throw Error("草稿檔請存於儲存庫外。");
  const server = staffServer();
  server.validateStaff_(active);
  const data = finalizeStaffArrangements(active);
  server.validateStaff_(data);
  if (!isDeepStrictEqual(finalizeStaffArrangements(data),data)) throw Error("重複套用後出現額外變動。");
  fs.writeFileSync(target, JSON.stringify({ ...saved,data },null,2), { flag:"wx",mode:0o600 });
  console.log("基準版本",saved.version,"｜新名單筆數",data.people.length);
  for (const [label, version] of [["修正前",active],["修正後",data]]) {
    console.log(label,"有明確時段重疊",server.receptionWarnings_(version).length,"項");
  }
}

module.exports = { finalizeStaffArrangements };
