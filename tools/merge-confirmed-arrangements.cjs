// Apply the confirmed changes to a versioned draft export. Never merge a
// public API response back into the private draft.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function mergeConfirmedArrangements(source) {
  const data = JSON.parse(JSON.stringify(source));
  const token = (id) => "{person:" + id + "}";
  const distinct = (values) => [...new Set(values)];
  const itemText = (item) => typeof item === "string" ? item : item.text;
  const removed = new Map();

  function recordPerson(name, proposed) {
    const matches = data.people.filter((person) => person.name === name);
    if (matches.length > 1) throw Error("需先確認同名人員「" + name + "」。");
    if (matches.length) return matches[0].id;
    if (data.people.some(({ id }) => id === proposed)) throw Error("人員識別資料有衝突，請先確認「" + name + "」。");
    data.people.push({ id: proposed, name });
    return proposed;
  }

  function mergePerson(name, alias, preferred) {
    const records = data.people.filter((person) => person.name === name || person.name === alias);
    const keeper = records.find(({ id }) => id === preferred) || records.find((person) => person.name === name) || records[0];
    if (!keeper) return recordPerson(name, preferred);
    const duplicateIds = records.filter((person) => person !== keeper).map(({ id }) => id);
    const replace = (value, key) => {
      if (typeof value === "string") {
        if (["personId", "leaderId", "operatorId", "hostId", "photographerId", "memberIds", "supportIds", "candidateIds"].includes(key)
          && duplicateIds.includes(value)) return keeper.id;
        return duplicateIds.reduce((text, id) => text.replaceAll(token(id), token(keeper.id)), value);
      }
      if (Array.isArray(value)) {
        const updated = value.map((item) => replace(item, key));
        return ["memberIds", "supportIds", "candidateIds"].includes(key) ? distinct(updated) : updated;
      }
      if (value && typeof value === "object") {
        for (const [field, item] of Object.entries(value)) value[field] = replace(item, field);
      }
      return value;
    };
    const notes = distinct(records.map(({ internalNote }) => internalNote).filter(Boolean));
    if (notes.length) keeper.internalNote = notes.join("\n\n");
    keeper.name = name;
    if (duplicateIds.length) {
      replace(data);
      data.people = data.people.filter(({ id }) => !duplicateIds.includes(id));
    }
    return keeper.id;
  }

  const groom = mergePerson("子靖", "新郎", "groom");
  const bride = mergePerson("勤萱", "新娘", "qin-xuan");
  const host = recordPerson("敬偉", "jing-wei");
  const projection = recordPerson("文梵", "wen-fan");
  const contact = data.people.find(({ id }) => id === "yun-xuan");
  if (!contact || data.people.some(({ id, name }) => id !== contact.id && name === "芸瑄")) {
    throw Error("芸瑄的人員資料需要核對。");
  }
  contact.name = "芸瑄";

  const events = data.schedule.find(({ id }) => id === "wedding-day").events;
  const team = (id) => {
    const record = [...data.teams, ...(data.reception.groups || [])].find((item) => item.id === id);
    if (!record) throw Error("找不到工作組別 " + id);
    return record;
  };
  const event = (id) => events.find((item) => item.id === id);
  // Resolve the current draft's person references before matching obsolete
  // public wording. Exact work IDs below survive future edits in Admin.
  const names = new Map(data.people.map(({ id, name }) => [id, name]));
  const wording = (text = "") => text.replace(/\{person:([^{}]+)\}/g, (_, id) => names.get(id) || id);
  function prune(teamId, test, replacement) {
    const record = team(teamId);
    record.periods = record.periods.filter((period) => {
      if (!period.items.length) return true;
      period.items = period.items.filter((item) => {
        if (replacement && item.id === replacement) return true;
        if (!test(wording(itemText(item)), period.label)) return true;
        if (item.id) removed.set(item.id, replacement);
        return false;
      });
      return period.items.length > 0;
    });
  }
  function notes(record, pattern) {
    if (record.notes) record.notes = record.notes.filter((text) => !pattern.test(wording(text)));
  }
  function setWork(teamId, label, id, fields) {
    const record = team(teamId);
    let period = record.periods.find(({ items }) => items.some((item) => item.id === id));
    if (!period) {
      period = record.periods.find((item) => item.label === label);
      if (!period) {
        period = { label, items: [] };
        record.periods.push(period);
      }
    }
    let item = period.items.find((item) => item.id === id);
    if (!item) {
      item = { id };
      period.items.push(item);
    }
    if (fields.scheduleId) period.scheduleId = fields.scheduleId;
    const { scheduleId, ...details } = fields;
    Object.assign(item, details);
    return id;
  }
  function setEvent(id, fields, before) {
    const existing = event(id);
    if (existing) Object.assign(existing, fields);
    else {
      const index = events.findIndex((item) => item.id === before);
      if (index < 0) throw Error("找不到流程「" + before + "」。");
      events.splice(index, 0, { id, status: "confirmed", ...fields });
    }
    return event(id);
  }
  function linkWork(eventId, ...ids) {
    const parent = event(eventId);
    for (const workId of ids) {
      for (const item of data.schedule.flatMap(({ events }) => events)) {
        if (item.id === eventId || !item.work) continue;
        item.work = item.work.filter((row) => row.workId !== workId);
      }
      if (!parent.work) parent.work = [];
      if (!parent.work.some((row) => row.workId === workId)) parent.work.push({ id: "flow-" + workId, workId });
    }
  }
  function deadline(id, label) {
    const parent = event(id);
    const entry = data.cleanup.keyTimes.find(({ scheduleId }) => scheduleId === id);
    if (entry) Object.assign(entry, { label, time: parent.time });
    else data.cleanup.keyTimes.push({ label, time: parent.time, scheduleId: id });
  }

  const leave = setEvent("couple-leave", { time: "16:20", title: "新人離開證婚會場", overviewTitle: "新人離開證婚會場",
    status: "confirmed", overviewHidden: false }, "cleanup-complete");
  if (/背板/.test(leave.summary)) leave.summary = "後續由各區負責人與工作人員處理。";
  for (const item of data.keyTimes.filter(({ scheduleId }) => scheduleId === leave.id)) {
    item.time = leave.time;
    item.label = "新人離場";
  }
  for (const item of data.cleanup.keyTimes.filter(({ scheduleId }) => scheduleId === leave.id)) {
    item.scheduleId = "backdrop-deadline";
  }
  const advance = team("banquet-advance-team");
  advance.memberIds = ["en-sheng", "yun-xuan", "zhe-yuan", "yu-chen", "chen-xuan", "meng-xuan", "meng-kai"];
  setEvent("banquet-advance-departure", { time: "16:30", title: "婚宴先遣人員離開證婚會場",
    summary: "婚宴先遣人員前往晶宴會館。", overviewTitle: "婚宴先遣人員離場", overviewHidden: false, status: "confirmed" }, "cleanup-complete");
  setEvent("banquet-rehearsal", { time: "16:45", status: "tentative" }, "reception-arrival");
  setEvent("reception-arrival", { time: "17:00", status: "confirmed" }, "cleanup-complete");
  setEvent("cleanup-complete", { time: "17:15" }, "staff-leave");
  setEvent("staff-leave", { time: "17:20" }, "banquet-guest-entry");
  setEvent("banquet-guest-entry", { time: "17:30", status: "confirmed" }, "reception-start");
  team("banquet-couple-team").memberIds = distinct([...team("banquet-couple-team").memberIds, groom, bride]);
  const photoDeparture = setEvent("ceremony-photo-departure", { time: "16:20", title: token("xin-en") + "離開證婚會場",
    summary: token("xin-en") + "前往晶宴會館。", reception: true, overviewHidden: false }, "banquet-advance-departure");
  if (!photoDeparture.work) photoDeparture.work = [{
    id: "ceremony-photo-departure-work", teamId: "banquet-photo-team", memberIds: ["xin-en"],
    place: data.weddingInfo.ceremonyVenue, text: "前往晶宴會館，配合婚宴走位彩排。"
  }];

  const arrival = event("guest-entry");
  if (/背板.*待/.test(arrival.note || "")) delete arrival.note;
  setEvent("backdrop-start", { time: "13:30", title: "背板拍照服務開始", summary: "集會所開始提供背板拍照。" }, "zoom-open");
  setEvent("backdrop-stop", { time: "16:00", title: "背板停止拍照", summary: "停止拍照後，完成剩餘照片的列印與發放，再收拾設備。" }, "couple-leave");
  setEvent("backdrop-deadline", { time: "16:30 前", title: "背板撤收完成", summary: "拍照背板須於此時間前完成撤收。" }, "banquet-rehearsal");
  setEvent("banquet-pack-deadline", { time: "16:30 前", title: "婚宴照片及小物完成打包",
    summary: "指定婚宴照片及小物交由先遣人員攜帶。" }, "banquet-advance-departure");

  const ushers = ["hall-a-ushers", "hall-b-ushers", "downstairs-ushers"];
  const giftDuplicates = /(?:詢問禮物交給誰|送給新人的禮物).*引導.*詢問處/;
  ushers.forEach((id) => prune(id, (text) => giftDuplicates.test(text)));
  setEvent("usher-gift-referral", { time: arrival.time, title: "招待組共同工作｜禮物引導", overviewHidden: true,
    summary: "如賓客有禮物要交給新人，請引導賓客前往聚會所後方的詢問處。", guideTeamIds: ushers }, "backdrop-start");
  for (const person of data.management) {
    person.duties = person.duties.filter((text) => !giftDuplicates.test(wording(text)));
    if (person.personId === "guang-zhong") {
      person.duties = person.duties.filter((text) => !/胸花|大合照.*(?:協調|統籌|轉換)/.test(wording(text)));
      const duty = "統籌拍照背板架設及撤收。";
      if (!person.duties.includes(duty)) person.duties.push(duty);
      if (!person.duties.some((text) => /A 場地/.test(text))) person.duties.push("負責 A 場地及走廊撤場確認。");
    }
    if (person.personId === "zhu-yu-lin") {
      person.duties = person.duties.filter((text) => !/大合照.*(?:協調|轉換|撤除)/.test(wording(text)));
      if (!person.duties.some((text) => /胸章/.test(text))) person.duties.push("發放工作人員胸章。");
    }
  }
  const hallB = team("hall-b-ushers");
  hallB.memberIds = distinct([...hallB.memberIds, "zhu-yu-lin"]);
  const hallA = team("hall-a-ushers");
  hallA.leaderId = "chen-zhen";
  hallA.status = "confirmed";
  notes(hallA, /婚誓.*(?:座椅|椅子).*待(?:公布|指定|確認)/);
  const oldVowChair = hallA.periods.flatMap(({ items }) => items).find((item) => /婚誓前.*(?:移除|搬移).*新人.*(?:座椅|椅子)/.test(itemText(item)));
  const chairLocation = itemText(oldVowChair || "").includes("男廁旁") ? "座椅移至男廁旁的區域。" : "";
  prune(hallA.id, (text) => /婚誓前.*(?:移除|搬移).*新人.*(?:座椅|椅子)/.test(text), "vow-chair-removal");
  setWork(hallA.id, "婚誓前", "vow-chair-removal", { text: "婚誓前協助移除新人座椅，讓新人於原地站立進行婚誓。" + chairLocation });
  const groupPhotoCopies = /聚會所招待員.*主要執行|前三排|清空講台|講台及前方拍照空間|維持動線.*(?:大合照|新人於)|配合大合照主持人及攝影師/;
  prune(hallA.id, (text, label) => /大合照/.test(label) && (groupPhotoCopies.test(text) || /新人椅子搬至講台中央/.test(text)), "group-photo-changeover");
  prune("chairs-stage", (text, label) => /節目結束|大合照前/.test(label) && /清空講台|講台及前方拍照空間/.test(text));
  setWork(hallA.id, "節目結束後｜大合照場地轉換", "group-photo-changeover", {
    text: "引導前三排賓客移動，為親屬及有需要的賓客安排等候座位。撤除前三排椅子，移走講桌、譜架、花藝等講台物品，確認講台及前方拍照空間完全清空。配合攝影師及合照主持人完成場地準備，維持賓客通行動線。"
  });
  setWork(hallA.id, "節目結束後｜大合照場地轉換", "group-photo-coordination", {
    leaderId: "chen-zhen", text: "協調聚會所招待員完成大合照場地轉換。"
  });
  const after = event("after-ceremony");
  after.summary = "大合照場地轉換請見聚會所招待組。集會所的甜點、背板拍照及照片列印依各自時段進行。";
  if (after.details) after.details = after.details.filter((text) => !groupPhotoCopies.test(wording(text)));
  if (/背板.*(?:待公布|待確認)/.test(after.note || "")) delete after.note;
  linkWork(after.id, "group-photo-coordination", "group-photo-changeover");

  const hostTeam = team("group-photo-host");
  hostTeam.leaderId = host;
  hostTeam.status = "confirmed";
  notes(hostTeam, /主持人.*待(?:公布|指定|確認)/);
  prune(hostTeam.id, (text) => /拍照順序|下一組準備|控制流程確保新人.*離場/.test(text), "group-photo-host-work");
  setWork(hostTeam.id, "正式大合照主持", "group-photo-host-work", {
    leaderId: host, text: "婚禮節目結束後接過新人麥克風主持大合照，依新人提供的 PPT 安排分組及拍照順序，提醒下一組提前準備。配合攝影師及聚會所招待員掌握進度，建議以 16:10 前完成需要新人參與的合照為目標。"
  });
  linkWork(after.id, "group-photo-host-work");
  const photos = data.photoGroups;
  photos.hostId = host;
  delete photos.host;
  photos.status = "confirmed";
  photos.message = "大合照分組及拍照順序依照新人提供的 PPT 進行。";
  photos.coordination = "場地轉換請見聚會所招待組。";
  photos.steps = photos.steps.filter((text) => !groupPhotoCopies.test(wording(text)));
  for (const group of photos.groups || []) group.hidden = true;
  for (const item of data.ceremony.items) {
    if (/移除新人座椅/.test(item.title)) {
      item.detail = "由聚會所招待員協助移除新人座椅，讓新人於原地站立進行婚誓。";
      item.status = "confirmed";
    }
    if (/交接大合照主持人/.test(item.title) && /待(?:公布|確認|指定)/.test(item.detail || "")) {
      item.detail = "將麥克風交給" + token(host) + "。";
      item.status = "confirmed";
    }
  }

  const dessert = team("dessert");
  dessert.memberIds = distinct([...dessert.memberIds, "chen-xuan", "meng-xuan", "qiong-zhi"]);
  dessert.supportIds = distinct([...(dessert.supportIds || []), "ya-lin"]);
  dessert.status = "confirmed";
  prune(dessert.id, (text, phase) => /撤場|撤收/.test(phase) && /剩餘甜點|收拾甜點|撤收用品/.test(text), "dessert-clear");
  setWork(dessert.id, "甜點區撤場", "dessert-clear", { memberIds: ["qiong-zhi", "ya-lin"], phase: "甜點區撤場完成前",
    text: "整理剩餘甜點及用品、撤收甜點桌布並復原場地。" });
  linkWork("cleanup-complete", "dessert-clear");
  const backdrop = team("backdrop-setup");
  for (const duplicate of data.teams.filter(({ id, name }) => id !== backdrop.id && /^背板設置組$/.test(name))) {
    backdrop.periods.push(...duplicate.periods);
    if (duplicate.notes?.length) backdrop.notes = distinct([...(backdrop.notes || []), ...duplicate.notes]);
    if (duplicate.internalNote) {
      backdrop.internalNote = distinct([backdrop.internalNote, duplicate.internalNote].filter(Boolean)).join("\n\n");
    }
    if (!duplicate.hidden && !duplicate.indexHidden) backdrop.indexHidden = false;
    for (const item of data.schedule.flatMap(({ events }) => events)) {
      if (item.guideTeamIds) item.guideTeamIds = distinct(item.guideTeamIds.map((id) => id === duplicate.id ? backdrop.id : id));
      for (const work of item.work || []) if (work.teamId === duplicate.id) work.teamId = backdrop.id;
    }
    data.teams = data.teams.filter(({ id }) => id !== duplicate.id);
  }
  backdrop.leaderId = "guang-zhong";
  backdrop.memberIds = ["en-sheng", "yun-xuan"];
  if (backdrop.supportIds) backdrop.supportIds = backdrop.supportIds.filter((id) => id !== groom);
  if (/背板.*撤收/.test(backdrop.deadline || "")) delete backdrop.deadline;
  notes(backdrop, /拆卸人員.*調整|撤收人員.*待|招待員\s*2\s*位/);
  prune(backdrop.id, (text, phase) => /撤場|撤收/.test(phase) && /背板.*撤收|撤收.*背板|拆卸背板/.test(text), "backdrop-clear");
  setWork(backdrop.id, "停止拍照後｜背板撤收", "backdrop-clear", {
    leaderId: "guang-zhong", memberIds: ["zhu-yu-lin", "a-jie"],
    text: "停止拍照後拆卸及收拾背板，於背板撤收期限前完成。"
  });
  linkWork("backdrop-stop", "backdrop-clear");
  setWork(backdrop.id, "背板撤收期限", "backdrop-clear-check", {
    leaderId: "guang-zhong", memberIds: ["zhu-yu-lin", "a-jie"],
    text: "確認背板已拆卸並收拾完畢。"
  });
  linkWork("backdrop-deadline", "backdrop-clear-check");

  const print = team("backdrop-photo-print");
  print.status = "confirmed";
  if (/背板.*撤收/.test(print.deadline || "")) delete print.deadline;
  notes(print, /(?:開始|停止|截止|服務).*時間.*待(?:公布|確認)|工作結束時間為\s*16:30/);
  for (const period of print.periods) {
    if (!/^停止/.test(period.label) && /背板攝影|照片列印|送照片|照片傳送|服務原則/.test(period.label)) {
      period.scheduleId = "backdrop-start";
    }
  }
  const service = data.photoServices?.find(({ label }) => /背板/.test(label));
  if (service) notes(service, /一有賓客到場|服務時間待|背板.*(?:截止|停止).*待/);
  setWork(print.id, "停止拍照後｜照片列印及設備", "backdrop-printer-clear", {
    memberIds: ["meng-kai", "meng-xuan"], text: "停止拍照後，完成剩餘照片的必要處理、列印及發放，再收拾印表機與相關物品。"
  });
  prune("photo-lighting", (text) => /接續.*(?:收拾|撤收).*設備/.test(text), "backdrop-light-setup");
  setWork("photo-lighting", "上午｜攝影燈光架設", "backdrop-light-setup", { memberIds: [groom, "meng-kai", "dexter"],
    text: token(groom) + "完成初步設定，由" + token("meng-kai") + "及" + token("dexter") + "接續架設與測試。" });
  setWork("photo-lighting", "停止拍照後｜攝影燈光撤收", "backdrop-light-clear", { leaderId: "dexter",
    text: "收拾攝影燈具及相關配件。" });
  linkWork("backdrop-stop", "backdrop-printer-clear", "backdrop-light-clear");

  prune("photo-table", (text, phase) => /撤場/.test(phase) && /撤收相片桌及相關物品|指定送往婚宴會場的照片及小物/.test(text));
  setWork("photo-table", "打包婚宴物品", "photo-table-pack", { memberIds: ["bi-fang", "yu-chen"],
    text: "打包需要帶往婚宴的指定照片及小物，交由婚宴先遣人員攜帶。" });
  linkWork("banquet-pack-deadline", "photo-table-pack");
  setWork("photo-table", "相片桌撤場", "photo-table-clear", { leaderId: "bi-fang",
    text: "整理相片桌的剩餘物資。桌布、花材及其他不需帶往婚宴的物品可集中暫放集會所，由新人隔天早上取回。" });
  linkWork("cleanup-complete", "photo-table-clear");
  const prep = team("photo-table").periods.find(({ label }) => /上午/.test(label));
  const prepText = "相片桌及花藝準備在婚禮演講手語傳譯前完成。";
  if (prep && !prep.items.includes(prepText)) prep.items.push(prepText);

  const badges = team("badges");
  badges.memberIds = distinct(badges.memberIds.filter((id) => id !== "guang-zhong").concat([groom, "zhu-yu-lin"]));
  prune(badges.id, (text) => /負責胸花|負責工作人員胸章/.test(text));
  setWork(badges.id, "婚禮開始前", "groom-corsage", { leaderId: groom, text: "負責發放胸花。" });
  setWork(badges.id, "婚禮開始前", "usher-staff-badges", { leaderId: "zhu-yu-lin", text: "負責發放工作人員胸章。" });

  const av = team("hall-b-av");
  av.leaderId = projection;
  av.memberIds = distinct(av.memberIds.filter((id) => id !== "zi-yi" && id !== "meng-kai").concat(projection));
  notes(av, /^(?:安裝及測試加收拾)$/);
  prune(av.id, (text, label) => /上午/.test(label) && /設置集會所|確認 Zoom 畫面與聲音正常/.test(text));
  prune(av.id, (text, label) => /活動期間/.test(label) && /不需專人一直坐在電腦前/.test(text));
  setWork(av.id, "上午｜架設及測試", "hall-b-projection-setup", { leaderId: projection, memberIds: ["meng-kai"],
    text: "架設集會所筆電、投影機、投影幕及音響，確認 Zoom 畫面及聲音正常。" });
  setWork(av.id, "活動期間｜投影操作", "hall-b-projection-operation", { leaderId: projection,
    text: "負責第二會場投影，確認畫面與聲音正常，必要時協助調整。" });
  setWork(av.id, "撤場｜投影設備", "hall-b-projection-clear", { leaderId: projection,
    text: "撤收第二會場筆電及投影相關設備。" });

  for (const assignment of data.assignments) {
    if (/新娘進場/.test(assignment.trigger) && ["a-jie", "zhen-hong"].includes(assignment.personId)) {
      assignment.returnTo = assignment.personId === "a-jie"
        ? "進場拍攝預計約兩分鐘，由" + token("zhu-yu-lin") + "留守集會所。拍攝完成後回到招待崗位"
        : "進場拍攝預計約兩分鐘，拍攝完成後回到聚會所招待崗位";
    }
    if (assignment.personId === "bi-fang" && /手語傳譯/.test(assignment.to)) {
      assignment.returnTo = "傳譯完成後，依下午撤場安排負責相片桌收尾";
    }
  }
  prune(hallA.id, (text) => /振宏.*進場.*機位\s*B/.test(text));
  prune(hallB.id, (text) => /阿傑.*進場.*機位\s*A/.test(text));
  setWork(hallB.id, "新娘進場時", "hall-b-usher-coverage", { leaderId: "zhu-yu-lin",
    text: token("a-jie") + "短暫支援直播機位 A 時，留守集會所招待崗位。" });

  data.cleanup.summary = (data.cleanup.summary || "").replace(/(新人(?:於)?\s*)16:30(\s*離場)/g, (_, a, b) => a + "16:20" + b);
  deadline("backdrop-stop", "停止背板拍照");
  deadline("backdrop-deadline", "背板撤收完成");
  deadline("banquet-pack-deadline", "婚宴照片及小物完成打包");
  const compareClock = (value) => value.match(/\d{2}:\d{2}/)?.[0] || "";
  data.cleanup.keyTimes.sort((a, b) => compareClock(a.time).localeCompare(compareClock(b.time)));
  for (const area of data.cleanup.areas) {
    if (area.leaderId === "guang-zhong") {
      area.items = area.items.filter((text) => !groupPhotoCopies.test(wording(text)));
    }
    if (area.leaderId === "shi-yan") {
      area.items = area.items.filter((text) => !/^拆卸背板並撤收燈光、印表機與耗材/.test(text));
      area.items = area.items.map((text) => text.replace("收拾椅子、桌子、桌巾、甜點及相關物品", "收拾椅子、桌子及相關物品"));
      area.note = "背板、甜點及投影設備依各組撤場分工執行，其餘場地復原由" + token("shi-yan") + "確認。";
    }
  }
  for (const item of data.cleanup.logistics) {
    if (item.title === "婚宴照片及小物") item.text = "由婚宴先遣人員攜帶已打包的指定照片及小物。其他暫存物品留在集會所。";
  }
  // A replaced legacy task may have been selected as a reference in Admin.
  for (const entry of data.schedule.flatMap(({ events }) => events)) {
    if (!entry.work?.length) continue;
    const seen = new Set();
    entry.work = entry.work.filter((row) => {
      if (!row.workId) return true;
      if (removed.has(row.workId)) {
        const replacement = removed.get(row.workId);
        if (!replacement || data.schedule.some(({ events }) => events.some(({ work }) =>
          work?.some((candidate) => candidate.workId === replacement)))) return false;
        row.workId = replacement;
      }
      if (seen.has(row.workId)) return false;
      seen.add(row.workId);
      return true;
    });
  }
  return data;
}

function staffServer() {
  const read = (file) => fs.readFileSync(path.join(__dirname, "../apps-script/admin", file), "utf8");
  return vm.runInNewContext(["Schema.gs", "ReceptionUpdate.gs"].map(read).join("\n") +
    "\n({ validateStaff_, linkStaffNames_, publicStaff_, mergeReception_, receptionWarnings_ })");
}

if (require.main === module) {
  const [, , input, output] = process.argv;
  if (!input || !output) throw Error("請指定目前已儲存草稿的匯出檔與儲存庫外的輸出檔。");
  const backup = JSON.parse(fs.readFileSync(input, "utf8"));
  if (backup.kind || !Number.isInteger(backup.version) || !backup.data) {
    throw Error("請使用管理端匯出的版本化草稿。");
  }
  const destination = path.join(fs.realpathSync(path.dirname(output)), path.basename(output));
  const repository = path.resolve(__dirname, "..");
  if (destination.startsWith(repository + path.sep)) throw Error("草稿合併檔必須存放於儲存庫外。");
  const server = staffServer();
  server.validateStaff_(backup.data);
  const data = mergeConfirmedArrangements(backup.data);
  server.validateStaff_(data);
  fs.writeFileSync(destination, JSON.stringify({ ...backup, data }, null, 2), { flag: "wx", mode: 0o600 });
  console.log("已合併版本", backup.version, "｜流程", data.schedule[0].events.length, "｜婚宴組別", data.reception.groups.length);
  server.receptionWarnings_(data).forEach((warning) => console.log(warning));
}

module.exports = { mergeConfirmedArrangements, staffServer };
