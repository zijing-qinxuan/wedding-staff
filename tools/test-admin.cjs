const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const baseline = require("./_fixtures/staff-legacy.cjs");
const staffRoster = require("../staff-roster.js");
const staffPersonalGuide = require("../staff-personal-guide.js");
const staffExecution = require("../staff-execution.js");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const schema = read("apps-script/admin/Schema.gs");
const admin = read("apps-script/admin/Code.gs");
const receptionUpdate = read("apps-script/admin/ReceptionUpdate.gs");
const ceremonyUpdate = read("apps-script/admin/CeremonyUpdate.gs");
const reader = read("apps-script/public/Code.gs");
const clone = (value) => JSON.parse(JSON.stringify(value));
const owner = "allowed@example.test";
const api = vm.runInNewContext(schema + "\n({ staffSchema_, validateStaff_, publicStaff_, linkStaffNames_ });");

function newDraft() {
  return clone(api.linkStaffNames_({ ...baseline, sections: {}, privateNotes: "" }));
}

test("personal guides separate shared work from explicitly assigned work and preserve multiple roles", () => {
  const data = api.publicStaff_(newDraft());
  const guide = staffPersonalGuide.build(data, "meng-xuan");
  const work = guide.tasks.map(({ text }) => text).join("\n");
  assert(guide.roles.some(({ title, labels }) => title === "甜點組" && labels.includes("組員")));
  assert(guide.roles.some(({ title }) => title === "背板拍照及照片列印"));
  assert(guide.tasks.some(({ kind, when }) => kind === "工作交接" && when === "照片列印服務開始"));
  assert(guide.tasks.some(({ kind }) => kind === "組別期限"));
  assert(guide.tasks.some(({ kind, when }) => kind === "組別共同工作" && when.startsWith("13:30")));
  assert.match(work, /操作印表機/);
  assert.doesNotMatch(work, /陳萱留守|確認構圖|引導、構圖|拍攝並交付|孟萱轉換崗位/);
  const positions = guide.tasks.map(({ when }) => when);
  assert(positions.indexOf("上午") < positions.findIndex((when) => when.startsWith("13:30")));

  const leader = staffPersonalGuide.build(data, "zhu-yu-lin");
  assert(leader.roles.some(({ title, labels }) => title === "集會所招待組" && labels.includes("負責人")));
  assert(leader.roles.some(({ title, labels }) => title === "胸花及胸章發放" && labels.includes("組員")));
  assert(leader.tasks.some(({ text }) => text.includes("工作人員胸章")));
  assert(!leader.tasks.some(({ text }) => text.includes("新郎負責胸花")));

  const camera = staffPersonalGuide.build(data, "a-jie");
  assert(camera.tasks.some(({ kind, when }) => kind === "工作交接" && when === "新娘進場"));
  assert(camera.tasks.some(({ text }) => text.includes("走出小房間")));
  assert(!camera.tasks.some(({ text }) => text.includes("沿走廊前進")));
});

test("personal guide uses published relation IDs, linked times and no private or unconfirmed work", () => {
  const server = simulate();
  const draft = newDraft();
  const person = { id:"single-work-person", name:"測試工作員", internalNote:"private-person-sentinel" };
  draft.people.push(person, { id:"same-name-person", name:person.name }, { id:"candidate-person", name:"尚待核對員" });
  draft.reception.groups = [{
    id:"single-reception-group", name:"測試婚宴組", status:"confirmed", leaderId:person.id,
    memberIds:[person.id, "same-name-person"], candidateIds:["candidate-person"], internalNote:"private-team-sentinel",
    periods:[
      { label:"婚宴入場", scheduleId:"reception-start", items:[
        "整理迎賓用品。", "整理迎賓用品", { text:"private-work-sentinel", hidden:true }
      ] },
      { label:"{person:candidate-person}｜其他工作", items:["還未確定分工"] },
      { label:person.name + "｜同名歧義", items:["不能把同名者的工作指給任何一人"] }
    ]
  }];
  const initialized = server.rpc("initialize", { revision:0, data:draft });
  const published = server.rpc("publish", { revision:initialized.revision });
  const publicData = server.json().data;
  const view = staffPersonalGuide.build(publicData, person.id);
  assert.equal(view.name,"測試工作員");
  assert.deepEqual(view.roles.map(({ labels }) => labels),[["負責人"]]);
  assert.equal(view.tasks.length,1);
  assert.equal(view.tasks[0].when,"18:00　婚宴入場");
  assert.equal(view.tasks[0].kind,"組別共同工作");
  assert.doesNotMatch(JSON.stringify(view),/private-|歧義|分工/);
  assert.deepEqual(staffPersonalGuide.build(publicData, "candidate-person").tasks,[]);

  published.draft.people.find(({ id }) => id === person.id).name = "改名工作員";
  published.draft.reception.groups[0].periods[0].items = ["變更新工作。"];
  const saved = server.rpc("save", { revision:published.revision, data:published.draft });
  assert.equal(staffPersonalGuide.build(server.json().data, person.id).name,"測試工作員");
  assert.doesNotMatch(JSON.stringify(staffPersonalGuide.build(server.json().data, person.id)),/變更新工作/);
  server.rpc("publish", { revision:saved.revision });
  assert.equal(staffPersonalGuide.build(server.json().data, person.id).name,"改名工作員");
  assert.match(JSON.stringify(staffPersonalGuide.build(server.json().data, person.id)),/變更新工作/);
});


test("execution references share canonical group work across overview, detailed timing and personal guides", () => {
  const server = simulate();
  const draft = newDraft();
  const event = draft.schedule[0].events.find(({id}) => id === "guest-entry");
  const team = draft.teams.find(({id}) => id === "dessert");
  const period = team.periods[0];
  team.place = "組別預設地點";
  period.items[0] = {
    id:"linked-setup-test", text:"聯動工作", leaderId:"meng-xuan", memberIds:["a-jie"],
    place:"工作地點覆寫", time:"13:36", detailManaged:true
  };
  event.work = [
    { id:"standalone-test", text:"獨立合作", teamId:team.id, leaderId:"chen-xuan", memberIds:["a-jie"] },
    { id:"reference-test", workId:"linked-setup-test" }
  ];
  const first = server.rpc("initialize",{ revision:0,data:draft });
  const preview = server.rpc("preview",{ data:first.draft });
  const plan = staffExecution.collect(preview,staffPersonalGuide);
  const block = plan.groups.find(({key}) => key === "event-guest-entry");
  assert.deepEqual(block.rows.slice(0,2).map(({text}) => text),["獨立合作","聯動工作"]);
  assert.equal(block.rows[0].place,"組別預設地點");
  assert.equal(block.rows[1].place,"工作地點覆寫");
  assert.equal(block.rows[1].time,"13:36");
  assert.equal(plan.groups.flatMap(({rows}) => rows).filter(({text}) => text === "聯動工作").length,1);

  const guide = (id, snapshot = preview) => staffPersonalGuide.build(snapshot,id,
    { execution:staffExecution.collect(snapshot,staffPersonalGuide) });
  const linked = guide("meng-xuan").tasks.find(({text}) => text === "聯動工作");
  assert.equal(linked.when,"13:36");
  assert.equal(linked.place,"工作地點覆寫");
  assert.equal(linked.kind,"個人分工");
  assert(!guide("meng-xuan").tasks.some(({text}) => text === "獨立合作"));
  assert(!guide("chen-xuan").tasks.some(({text}) => text === "聯動工作"));
  assert(guide("a-jie").tasks.some(({text}) => text === "聯動工作"));
  assert(guide("a-jie").tasks.some(({text}) => text === "獨立合作"));

  const published = server.rpc("publish",{revision:first.revision});
  assert.deepEqual(server.json().data,preview);
  assert.deepEqual(clone(published.draft.schedule[0].events.find(({id})=>id==="guest-entry").work[1]),event.work[1]);

  const edited = clone(published.draft);
  const editedEvent = edited.schedule[0].events.find(({id}) => id === "guest-entry");
  editedEvent.overviewTitle = "只改簡短摘要";
  editedEvent.work.reverse();
  const canonical = edited.teams.find(({id})=>id==="dessert").periods[0].items[0];
  canonical.text = "修改同一筆工作";
  const saved = server.rpc("save",{revision:published.revision,data:edited});
  assert(!guide("meng-xuan",server.json().data).tasks.some(({text})=>text==="修改同一筆工作"));
  const changed = server.rpc("preview",{data:saved.draft});
  assert.equal(staffExecution.collect(changed,staffPersonalGuide).groups.find(({key})=>key==="event-guest-entry").rows[0].text,"修改同一筆工作");
  assert(guide("meng-xuan",changed).tasks.some(({text})=>text==="修改同一筆工作"));

  editedEvent.work[0].hidden = true;
  const hiddenLink = api.publicStaff_(edited);
  assert(!staffExecution.collect(hiddenLink,staffPersonalGuide).groups.some(({rows})=>rows.some(({text})=>text==="修改同一筆工作")));
  assert(guide("meng-xuan",hiddenLink).tasks.some(({text})=>text==="修改同一筆工作"));
  canonical.hidden = true;
  const hiddenSource = api.publicStaff_(edited);
  assert.doesNotMatch(JSON.stringify(hiddenSource),/修改同一筆工作|reference-test/);
});

test("timeline layout changes survive publication without changing the original assignments", () => {
  const server = simulate();
  const draft = newDraft();
  const events = draft.schedule[0].events;
  const makeup = events.find(({ id }) => id === "makeup");
  const team = draft.teams.find(({ id }) => id === "bridal-aid");
  makeup.guideTeamIds = [team.id];
  makeup.summary = "組別仍需協助測試妝髮。";
  const period = team.periods[0];
  period.items.push({ id:"linked-makeup-test",text:"到指定位置協助",leaderId:"hui-lin-bridal",detailManaged:true });
  makeup.work = [
    { id:"makeup-reference-test",workId:"linked-makeup-test" },
    { id:"alternate-action",text:"確認備用物品",teamId:team.id,leaderId:"hui-lin-bridal" },
    { id:"hidden-makeup-test",text:"僅管理者看見",hidden:true }
  ];
  const banquet = events.find(({ id }) => id === "reception-start");
  banquet.reception = true;
  delete banquet.work;
  banquet.summary = "";
  const baseline = server.rpc("initialize",{ revision:0,data:draft });
  const official = server.rpc("publish",{ revision:baseline.revision });
  const original = server.json().data;
  makeup.detailLayout = {
    summary:"總流程獨立提醒",
    detached:["guide:bridal-aid:summary"],
    omitted:["work:linked-makeup-test"],
    order:["event-work:alternate-action","timeline-summary","event-work:hidden-makeup-test"]
  };
  const saved = server.rpc("save",{ revision:official.revision,data:draft });
  assert.deepEqual(server.json().data,original);
  const loaded = server.rpc("load");
  const preview = server.rpc("preview",{ data:loaded.draft });
  const plan = staffExecution.collect(preview,staffPersonalGuide);
  const board = plan.groups.find(({ eventId }) => eventId === makeup.id);
  assert.deepEqual(board.rows.map(({ text }) => text),["確認備用物品","總流程獨立提醒"]);
  assert(plan.catalog.find(({ eventId }) => eventId === makeup.id).rows.some(({ text }) => text === makeup.summary));
  const personal = staffPersonalGuide.build(preview,"hui-lin-bridal",{ execution:plan }).tasks.map(({ text }) => text);
  assert(personal.includes(makeup.summary));
  assert(personal.includes("到指定位置協助"));
  assert(!personal.includes("總流程獨立提醒"));
  assert.deepEqual(plan.groups.find(({ eventId }) => eventId === banquet.id).rows,[]);
  assert.doesNotMatch(JSON.stringify(preview),/hidden-makeup-test|僅管理者看見/);
  server.rpc("publish",{ revision:saved.revision });
  assert.deepEqual(server.json().data,preview);
  assert(server.rpc("load").history.some(({ version }) => version === official.published.version));
  makeup.detailLayout.onlyTitle = true;
  const titleOnly = api.publicStaff_(draft);
  assert.deepEqual(staffExecution.collect(titleOnly,staffPersonalGuide).groups.find(({eventId}) => eventId === makeup.id).rows,[]);
  assert.doesNotMatch(JSON.stringify(titleOnly),/總流程獨立提醒/);
  assert.match(JSON.stringify(titleOnly),/組別仍需協助測試妝髮/);
});

test("execution schema rejects dangling links, duplicate references and conflicting copies", () => {
  const draft = newDraft();
  const event = draft.schedule[0].events[0];
  event.work = [{ id:"dangling-reference", workId:"missing-item" }];
  assert.throws(()=>api.validateStaff_(draft),/找不到參照/);
  draft.teams[0].periods[0].items[0] = { id:"real-task", text:"測試連結" };
  event.work[0].workId = "real-task";
  event.work[0].place = "不應有重複資料";
  assert.throws(()=>api.validateStaff_(draft),/在引用來源設定/);
  delete event.work[0].place;
  event.work.push({ id:"duplicate-reference", workId:"real-task" });
  assert.throws(()=>api.validateStaff_(draft),/只能引用一次/);
});

function simulate() {
  const grid = [];
  const ranges = [];
  let exists = false;
  let identity = owner;
  let locked = false;
  let columns = 26;
  const properties = {
    STAFF_ADMIN_EMAILS: owner,
    STAFF_SHEET_ID: "fake-staff-book",
    STAFF_SITE_URL: "https://example.test/wedding-staff/"
  };
  const PropertiesService = { getScriptProperties: () => ({
    getProperty: (key) => properties[key]
  }) };
  const sheet = {
    getLastRow: () => grid.length,
    getMaxRows: () => 1000,
    getMaxColumns: () => columns,
    insertColumnsAfter: (_, delta) => { columns += delta; },
    setFrozenRows() {},
    getRange(row, col, height, width) {
      if (typeof row === "string") return { setNumberFormat() {} };
      return {
        setValues(records) {
          assert(locked);
          records.forEach((record, index) => {
            grid[row + index - 1] ||= [];
            record.forEach((value, colIndex) => {
              grid[row + index - 1][col + colIndex - 1] = value;
            });
          });
        },
        getValues: () => Array.from({ length: height }, (_, r) =>
          Array.from({ length: width }, (_, c) => grid[row + r - 1]?.[col + c - 1] || ""))
      };
    }
  };
  const book = {
    getSheetByName: () => exists ? sheet : null,
    insertSheet: () => { exists = true; return sheet; }
  };
  const context = {
    PropertiesService,
    Session: { getActiveUser: () => ({ getEmail: () => identity }) },
    LockService: { getScriptLock: () => ({
      waitLock: () => { assert(!locked); locked = true; },
      releaseLock: () => { assert(locked); locked = false; }
    }) },
    SpreadsheetApp: { openById: (id) => { assert.equal(id, properties.STAFF_SHEET_ID); return book; }, flush() {} }
  };
  const rpc = vm.runInNewContext([schema, admin, receptionUpdate, ceremonyUpdate, "adminRequest"].join("\n"), context);
  const cache = new Map();
  const doGet = vm.runInNewContext(reader + "\ndoGet", {
    PropertiesService,
    CacheService: { getScriptCache: () => ({ get:key => cache.get(key), put:(key,value) => cache.set(key,value) }) },
    Sheets: { Spreadsheets: { Values: { get(id, range) {
      assert.equal(id, properties.STAFF_SHEET_ID);
      ranges.push(range);
      if (!exists) throw new Error("fake private spreadsheet error");
      if (range.endsWith("A2:C")) return { values: grid.slice(1).map((row) => row.slice(0, 3)) };
      const rowNumber = Number(range.match(/Q(\d+):AB/)[1]);
      return { values: [grid[rowNumber - 1].slice(16).filter(Boolean)] };
    } } } },
    ContentService: {
      MimeType: { JAVASCRIPT: "javascript", JSON: "json" },
      createTextOutput: (text) => ({ setMimeType: (type) => ({ text, type }) })
    }
  });
  return {
    rpc: (...args) => clone(rpc(...args)),
    read: (parameters = {}) => doGet({ parameter: parameters }),
    json: () => JSON.parse(doGet().text),
    login: (person) => { identity = person; },
    ranges, grid
  };
}

test("latest local migration keeps the visible guide and links names", () => {
  const draft = newDraft();
  const view = clone(api.publicStaff_(draft));
  assert.deepEqual(view, { ...baseline, sections: {} });
  assert.equal(view.schedule[0].events[0].time, "09:30–10:00");
  assert.equal(view.schedule[1].events[0].id, "stored-items-pickup");
  assert.match(view.photoGroups.steps.join(""), /講台及前方拍照空間完全清空/);
  draft.people.find(({ id }) => id === "you-lei").name = "測試姓名";
  const renamed = api.publicStaff_(draft);
  assert.match(renamed.photoGroups.steps.join(""), /攝影師測試姓名/);
  assert.match(renamed.teams.find(({ id }) => id === "documentary-photo").periods[0].label, /測試姓名/);
  assert.equal(renamed.people.find(({ id }) => id === "you-lei").name, "測試姓名");
});

test("published data excludes hidden records, private notes, and their dependent links", () => {
  const draft = newDraft();
  draft.privateNotes = "private-global";
  draft.teams[0].internalNote = "private-team";
  draft.teams[0].hidden = true;
  draft.schedule[0].events[0].hidden = true;
  draft.schedule[0].events[2].internalNote = "private-event";
  draft.people[0].internalNote = "private-person";
  draft.reception.note = "hidden-reception-sentinel";
  draft.sections.venues = true;
  draft.sections.reception = true;
  const view = api.publicStaff_(draft);
  assert.doesNotMatch(JSON.stringify(view), /private-|staff-arrival|hall-a-ushers|376 號|hidden-reception-sentinel/);
  assert.equal(view.venues, undefined);
  assert.equal(view.weddingInfo.ceremonyAddress, undefined);
  assert.equal(view.reception, undefined);
  assert.equal(view.weddingInfo.receptionHall, undefined);
  assert.equal(view.photoGroups.assistantTeamId, undefined);
});

test("validation rejects arbitrary fields, duplicate IDs, and missing relations", () => {
  const draft = newDraft();
  draft.people[0].privateAddress = "Not part of schema";
  assert.throws(() => api.validateStaff_(draft), /未支援欄位/);
  delete draft.people[0].privateAddress;
  draft.people[1].id = draft.people[0].id;
  assert.throws(() => api.validateStaff_(draft), /ID 重複/);
  draft.people.shift();
  assert.throws(() => api.validateStaff_(draft), /找不到參照/);
});

test("overview, guide routing, roster visibility, and private work items are independent", () => {
  const draft = newDraft();
  const makeup = draft.schedule[0].events.find(({ id }) => id === "makeup");
  assert.equal(makeup.overviewHidden, true);
  assert.deepEqual(makeup.guideTeamIds, ["bridal-aid"]);
  const team = draft.teams.find(({ id }) => id === "bridal-aid");
  team.indexHidden = true;
  const tasks = team.periods[0].items;
  tasks.push({ text: "visible-work-item" }, { text: "private-work-item", hidden: true });
  team.periods.push({ label: "private-period", hidden: true, items: ["private-period-task"] });
  const view = api.publicStaff_(draft);
  const projected = view.teams.find(({ id }) => id === "bridal-aid");
  assert.equal(projected.indexHidden, true);
  assert.equal(projected.periods[0].items.at(-1), "visible-work-item");
  assert.doesNotMatch(JSON.stringify(view), /private-work-item|private-period/);
  assert.deepEqual(clone(view.schedule[0].events.find(({ id }) => id === "makeup").guideTeamIds), ["bridal-aid"]);

  draft.sections.schedule = true;
  const zoom = draft.schedule[0].events.find(({ id }) => id === "zoom-open");
  zoom.time = "14:10";
  const noOverview = api.publicStaff_(draft);
  assert.equal(noOverview.keyTimes, undefined);
  assert.deepEqual(clone(noOverview.schedule[0].events.find(({ id }) => id === "zoom-open")),
    { id: "zoom-open", time: "14:10", timeOnly: true });
  assert.equal(noOverview.schedule[0].events.find(({ id }) => id === "makeup").summary, makeup.summary);
  draft.teams.find(({ id }) => id === "bridal-aid").hidden = true;
  assert.doesNotMatch(JSON.stringify(api.publicStaff_(draft)), /新秘助手|private-work-item/);
});

test("published association data stays intact and the roster only suppresses duplicate members within their own team", () => {
  const draft = newDraft();
  const published = api.publicStaff_(draft);
  for (const team of draft.teams) {
    const output = published.teams.find(({ id }) => id === team.id);
    assert.equal(output.leaderId, team.leaderId);
    assert.deepEqual(clone(output.memberIds), team.memberIds);
    assert.deepEqual([...(output.supportIds || [])], team.supportIds || []);
    assert.deepEqual([...(output.candidateIds || [])], team.candidateIds || []);
    const roles = new Map(staffRoster.teamRoles(output));
    assert.deepEqual(roles.get("組員") || [], team.memberIds.filter((id) => id !== team.leaderId));
    assert.ok(team.memberIds.every((id) => published.people.some((person) => person.id === id)));
  }
  const member = "fixture-person";
  const repeated = {
    leaderId: member, memberIds: [member, member], supportIds: [member, member], candidateIds: [member]
  };
  assert.deepEqual(staffRoster.teamRoles(repeated), [
    ["負責人", [member]], ["支援", [member]], ["待核對", [member]]
  ]);
  assert.deepEqual(staffRoster.teamRoles({ memberIds: [member] }), [["組員", [member]]]);
});

test("named work assignments apply to any team and do not invent roster entries", () => {
  const draft = newDraft();
  const team = draft.teams.find(({ id }) => id === "badges");
  team.periods[0].items = [
    { id:"assigned-flowers",role:"胸花發放",memberIds:["groom"],status:"pending" },
    { id:"confirmed-badges",role:"胸章發放",leaderId:"groom" },
    { id:"empty-shift",role:"空白角色",memberIds:[] },
    { id:"pending-shift",role:"待排班角色",status:"pending" },
    { id:"hidden-shift",role:"隱藏角色",status:"pending",hidden:true }
  ];
  team.memberIds = ["groom"];
  delete team.leaderId;
  const view = api.publicStaff_(draft);
  const period = view.teams.find(({ id }) => id === team.id).periods[0];
  assert.equal(period.items[0].status,"confirmed");
  assert.deepEqual(staffRoster.teamRoles({ ...team, id:"another-team", periods:[period] }), [
    ["胸花發放",["groom"],false],["胸章發放",["groom"],false],["待排班角色",[],true]
  ]);
  assert.deepEqual(staffRoster.teamRoles({ ...team, periods:[], memberIds:[] }),[]);
});

test("live preview verifies the parent, locks its origin, and only enables editing on request", () => {
  const nonce = "01234567-89ab-4cde-9f01-23456789abcd";
  const posted = [];
  const parent = { postMessage: (data, origin) => posted.push({ data, origin }) };
  let listener;
  const window = {
    parent,
    addEventListener: (_, handler) => { listener = handler; },
    removeEventListener: () => { listener = null; }
  };
  vm.runInNewContext(read("public-data.js"), {
    window, location: { hash: "#staff-preview=" + nonce },
    get localStorage() { throw new Error("Preview must not use public cache."); }
  });
  let received, select, destination;
  window.weddingStaffSource.previewData((data, edit) => { received = data; select = edit; },
    (section) => { destination = section; });
  assert.equal(posted[0].data.nonce, nonce);
  const event = { source: parent, data: { type: "staff-preview-data", nonce, data: baseline } };
  const origin = "https://test-script.googleusercontent.com";
  listener({ ...event, origin: "https://example.test" });
  assert.equal(received, undefined);
  listener({ ...event, origin, data: { ...event.data, nonce: "incorrect" } });
  assert.equal(received, undefined);
  listener({ ...event, origin, source: {}, data: { ...event.data, editing:true } });
  assert.equal(received, undefined);
  listener({ ...event, origin });
  assert.equal(received, baseline);
  assert.equal(select, null);
  listener({ ...event, origin: "https://unrelated.googleusercontent.com", data: { ...event.data, editing:true } });
  assert.equal(select, null);
  listener({ ...event, origin, data: { ...event.data, editing:true } });
  select({ area:"event", id:"staff-arrival" });
  assert.equal(posted.at(-1).origin, origin);
  assert.equal(posted.at(-1).data.target.id, "staff-arrival");
  listener({ ...event, origin, data: { type:"staff-preview-navigate", nonce, section:"teams" } });
  assert.equal(destination, "teams");
});

test("preview verifies the public response by both revision and content", async () => {
  const nonce = "01234567-89ab-4cde-9f01-23456789abcd";
  const posted = [];
  const parent = { postMessage: (data) => posted.push(data) };
  let listener;
  let current = baseline;
  let reads = 0;
  const window = {
    weddingStaffConfig: { publishedUrl:"https://script.google.com/macros/s/verify/exec" },
    parent, addEventListener: (_, handler) => { listener = handler; }
  };
  vm.runInNewContext(read("public-data.js"), {
    window, location: { hash:"#staff-preview=" + nonce }, URL, AbortController, setTimeout, clearTimeout,
    fetch: async (url, options) => {
      reads++;
      assert.equal(options.cache,"no-store");
      return { ok:true, json:async () => ({
        ok:true, kind:"wedding-staff-published", version:9, updatedAt:"2026-11-27T11:00:00Z", data:current
      }) };
    }
  });
  window.weddingStaffSource.previewData(() => {});
  const origin = "https://test-script.googleusercontent.com";
  const send = (message) => listener({ source:parent, origin, data:{ ...message, nonce } });
  const verify = { type:"staff-preview-verify", request:"verification", version:9, expected:baseline };
  send(verify);
  assert.equal(reads,0);
  send({ type:"staff-preview-data", data:baseline });
  send(verify);
  await new Promise(setImmediate);
  assert.equal(posted.at(-1).matches,true);
  assert.equal(posted.at(-1).type,"staff-preview-verified");
  assert.equal(posted.at(-1).data,undefined);

  function reverseObjectKeys(value) {
    if (Array.isArray(value)) return value.map(reverseObjectKeys);
    if (!value || typeof value !== "object") return value;
    return Object.fromEntries(Object.entries(value).reverse().map(([key, child]) => [key, reverseObjectKeys(child)]));
  }
  const reordered = reverseObjectKeys(baseline);
  assert.notEqual(JSON.stringify(reordered),JSON.stringify(baseline));
  send({ ...verify, expected:reordered });
  await new Promise(setImmediate);
  assert.equal(posted.at(-1).matches,true);

  send({ ...verify, version:8, expected:reordered });
  await new Promise(setImmediate);
  assert.equal(posted.at(-1).matches,false);

  current = { ...baseline, teams: [...baseline.teams].reverse() };
  send(verify);
  await new Promise(setImmediate);
  assert.equal(posted.at(-1).matches,false);

  send({ ...verify, expected:{ ...baseline, teams:current.teams, privateNotes:"private" } });
  await new Promise(setImmediate);
  assert.equal(posted.at(-1).matches,false);

  current = { ...baseline, weddingInfo: { ...baseline.weddingInfo, title:"不同內容" } };
  send(verify);
  await new Promise(setImmediate);
  assert.equal(posted.at(-1).matches,false);
});

test("the server checks Google identity for every admin operation", () => {
  const server = simulate();
  for (const address of ["", "intruder@example.test"]) {
    server.login(address);
    for (const action of ["load", "preview", "review", "export", "initialize", "save", "publish", "restore"]) {
      assert.throws(() => server.rpc(action), /沒有管理權限/, action);
    }
  }
  assert.equal(server.grid.length, 0);
  assert.equal(server.json().ok, false);
});

test("editor compares changes in Chinese and previews the exact public projection without writing", () => {
  const editor = read("apps-script/admin/Editor.html").match(/<script>([\s\S]+)<\/script>/)[1].replace(/\nreload\(\);\s*$/, "");
  const inertElement = { addEventListener() {} };
  const reviewChanges = vm.runInNewContext(editor + "\nreviewChanges", {
    document:{ getElementById:() => ({ ...inertElement }) }, window:inertElement
  });
  const server = simulate();
  const initialDraft = newDraft();
  initialDraft.teams.find(({id}) => id === "hall-b-ushers").memberIds = ["a-jie"];
  const original = server.rpc("initialize", { revision:0, data:initialDraft });
  const published = server.rpc("publish", { revision:original.revision });
  const changed = clone(published.draft);
  const event = changed.schedule[0].events[0];
  event.time = "09:35–10:00";
  event.summary = "新增測試工作，由友蕾協助。";
  changed.schedule[0].events[1].overviewHidden = true;
  const team = changed.teams.find(({id}) => id === "hall-b-ushers");
  team.leaderId = "zhu-yu-lin";
  team.memberIds = ["zhu-yu-lin", "a-jie"];
  changed.privateNotes = "release-review-private";
  changed.photoGroups.groups = [{ name:"測試新組別" }];
  changed.cameraPositions.reverse();
  const projection = server.rpc("preview", { data:changed });
  assert.equal(server.rpc("load").revision,published.revision);
  assert.doesNotMatch(JSON.stringify(projection), /release-review-private/);
  const saved = server.rpc("save", { revision:published.revision, data:changed });
  assert.equal(server.json().version,published.revision);
  const compare = server.rpc("review", { revision:saved.revision });
  const changes = reviewChanges(compare.before, compare.after, api.staffSchema_());
  assert(changes.some(({ title,after }) => title.includes("時間") && after === "09:35–10:00"));
  assert(changes.some(({ title,after }) => title.includes("組員") && after === "朱育麟、阿傑"));
  assert(changes.some(({ title,after }) => title.includes("工作說明") && after.includes("友蕾")));
  assert(changes.some(({ title,before,after }) => title.includes("從當日總流程隱藏") && before === "顯示" && after === "隱藏"));
  assert(changes.some(({ title }) => title.includes("直播機位") && title.endsWith("順序")));
  assert(changes.some(({ title }) => title.includes("測試新組別") && title.endsWith("新增")));
  assert.doesNotMatch(JSON.stringify(changes), /release-review-private|zhu-yu-lin|a-jie/);
  const later = server.rpc("save", { revision:saved.revision, data:changed });
  assert.throws(() => server.rpc("review", { revision:compare.revision }), /版本衝突/);
  assert.throws(() => server.rpc("publish", { revision:compare.revision }), /版本衝突/);
  server.rpc("publish", { revision:later.revision });
  assert.deepEqual(server.json().data,projection);
});

test("candidate management clears duplicated notes, exposes genuine work links, and keeps unrelated people and tasks", () => {
  const script = read("apps-script/admin/Editor.html").match(/<script>([\s\S]+)<\/script>/)[1].replace(/\nreload\(\);\s*$/, "");
  const inertElement = { addEventListener() {} };
  const editor = vm.runInNewContext(script + "\n({ personLinks, changeCandidate, renamePerson, reviewChanges });", {
    document: { getElementById: () => ({ ...inertElement }) },
    window: inertElement
  });
  const draft = newDraft();
  const original = clone(draft);
  const schema = api.staffSchema_();
  const team = draft.teams.find(({id}) => id === "sign-language");
  const [first, second] = team.candidateIds.map((id) => draft.people.find((person) => person.id === id));
  draft.assignments.push({ personId:second.id, from:"原崗位", to:"手語詩歌傳譯", trigger:"唱詩歌前", returnTo:"回原崗位" });

  editor.changeCandidate(draft,team,second,null,false);
  assert.deepEqual([...team.candidateIds],[first.id]);
  assert.doesNotMatch(team.notes.join(""), /hui-lin-interpreter/);
  const links = editor.personLinks(draft,second,schema);
  assert.equal(links.length,1);
  assert.match(links[0].label,/手語詩歌傳譯/);
  links[0].unlink();
  assert.equal(editor.personLinks(draft,second,schema).length,0);
  assert.doesNotMatch(JSON.stringify(api.publicStaff_(draft)),/慧琳/);
  assert(draft.people.some((person) => person.id === second.id));

  editor.renamePerson(draft,first,"測試傳譯員",schema);
  assert.match(JSON.stringify(api.publicStaff_(draft)),/測試傳譯員/);
  editor.changeCandidate(draft,team,first,first,true);
  assert.equal(team.candidateIds.length,0);
  assert(team.memberIds.includes(first.id));
  assert.deepEqual([...team.notes],["固定攝影機不需為傳譯改變構圖。"]);
  const projection = JSON.stringify(api.publicStaff_(draft));
  assert.doesNotMatch(projection,/待核對；|慧玲|慧琳/);
  assert.match(projection,/慧霖/);
  assert.throws(() => editor.renamePerson(draft,first,"慧霖",schema), /名單已有/);
  const changes = editor.reviewChanges(original,draft,schema);
  assert(changes.some(({ title }) => title.includes("已移除待確認人員：慧玲、慧琳")));
  assert(changes.some(({ title }) => title.includes("已新增組員：測試傳譯員")));
});

test("public reader distinguishes a no-data reply from a failed connection", async () => {
  const server = simulate();
  const window = {};
  window.parent = window;
  let offline = false;
  vm.runInNewContext(read("site-config.js"), { window });
  const { publishedUrl, adminUrl } = window.weddingStaffConfig;
  assert.notEqual(publishedUrl, adminUrl);
  for (const url of [publishedUrl, adminUrl]) {
    assert.match(url, /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/);
  }
  vm.runInNewContext(read("public-data.js"), {
    window,
    location: { hash: "" },
    URL,
    AbortController,
    setTimeout: () => {},
    clearTimeout: () => {},
    crypto: require("node:crypto").webcrypto,
    fetch: async () => {
      if (offline) throw new TypeError("network unavailable");
      return { ok: true, json: async () => server.json() };
    },
    document: {
      createElement: () => ({ remove() {} }),
      head: { append: (script) => script.onerror() }
    }
  });
  const source = window.weddingStaffSource;
  await assert.rejects(source.getLatest(), { code: "PUBLISHED_UNAVAILABLE" });
  const state = server.rpc("initialize", { revision: 0, data: newDraft() });
  await assert.rejects(source.getLatest(), { code: "PUBLISHED_UNAVAILABLE" });
  server.rpc("publish", { revision: state.revision });
  assert.equal((await source.getLatest()).version, 2);
  offline = true;
  await assert.rejects(source.getLatest(), (error) => !error.code && error.message === "無法讀取發布資料");
});

test("publish, draft edits, conflict, backup export, and restore are distinct", () => {
  const server = simulate();
  assert.equal(server.rpc("load").revision, 0);
  const draft = newDraft();
  draft.privateNotes = "private-sentinel";
  const init = server.rpc("initialize", { revision: 0, data: draft });
  assert.equal(server.json().ok, false);
  assert.throws(() => server.rpc("initialize", { revision: 1, data: draft }), /已初始化/);
  const first = server.rpc("publish", { revision: init.revision });
  assert.equal(server.json().version, first.revision);
  assert.doesNotMatch(JSON.stringify(server.json()), /private-sentinel/);
  const changed = clone(first.draft);
  changed.schedule[0].events[0].title = "測試新標題";
  changed.schedule[0].events[0].summary = "文字提及友蕾";
  const next = server.rpc("save", { revision: first.revision, data: changed });
  assert.match(next.draft.schedule[0].events[0].summary, /\{person:you-lei\}/);
  assert.throws(() => server.rpc("save", { revision: first.revision, data: draft }), /版本衝突/);
  assert.equal(server.json().version, first.revision);
  const second = server.rpc("publish", { revision: next.revision, summary: "=unused" });
  assert.equal(second.history.length, 2);
  assert.equal(server.json().data.schedule[0].events[0].title, "測試新標題");
  assert.equal(server.rpc("export", { version: first.revision }).data.privateNotes, "private-sentinel");
  const restored = server.rpc("restore", { revision: second.revision, version: first.revision });
  assert.equal(restored.draft.schedule[0].events[0].title, baseline.schedule[0].events[0].title);
  assert.equal(server.json().version, second.revision);
  const third = server.rpc("publish", { revision: restored.revision });
  assert.equal(third.history.length, 3);
  assert.equal(server.json().data.schedule[0].events[0].title, baseline.schedule[0].events[0].title);
  assert(server.ranges.every((range) => /!A2:C$|!Q\d+:AB\d+$/.test(range)));
  const jsonp = server.read({ callback: "weddingStaffRead_0123456789abcdef0123456789abcdef" });
  assert.equal(jsonp.type, "javascript");
  assert.match(jsonp.text, /^weddingStaffRead_0123456789abcdef0123456789abcdef\(/);
  const invalid = server.read({ callback: "bad.callback" });
  assert.equal(invalid.type, "json");
  assert.equal(JSON.parse(invalid.text).ok, false);
});

test("reception update merges the latest draft once, preserves references, and uses normal publication", () => {
  const server = simulate();
  const start = server.rpc("initialize", { revision:0, data:newDraft() });
  const before = server.rpc("publish", { revision:start.revision });
  const draft = before.draft;
  draft.privateNotes = "private-reception-sentinel";
  draft.reception.note = "保留另行確認的補充說明";
  draft.reception.times.push({ time:"17:01", label:"保留婚宴安排", detail:"現有說明" });
  draft.reception.groups = [{
    id:"older-dance", name:"舞蹈表演組", status:"confirmed", memberIds:[],
    periods:[{ label:"既有工作", items:["使用者未發布的婚宴工作"] }]
  }];
  const day = draft.schedule.find(({ id }) => id === "wedding-day");
  const dance = { id:"older-dance-event", time:"19:30", title:"2266 舞團表演", summary:"原有走位細節",
    note:"保留既有提醒", status:"confirmed" };
  day.events.push(dance);
  draft.reception.times.push({ time:dance.time, label:dance.title, scheduleId:dance.id, detail:"保留音樂提示" });
  const ceremony = draft.teams.find(({ id }) => id === "documentary-photo");
  ceremony.periods.push({ label:"證婚攝影", items:[
    { id:"test-ceremony-extension", time:"16:40–16:50", text:"延續攝影", memberIds:["xin-en"] }
  ] });
  const spec = { revision:before.revision, data:draft };
  const review = server.rpc("mergeReception", spec);
  assert(review.reviews.find(({ name }) => name === "子靖").suggested.includes("groom"));
  assert.equal(server.grid.length, 3);
  const choices = Object.fromEntries(review.reviews.map(({ name, suggested }) => [name, suggested[0] || "new"]));
  const result = server.rpc("mergeReception", { ...spec, choices });
  assert(result.applied);
  assert.deepEqual(result.draft.people.slice(0,draft.people.length), draft.people);
  assert.deepEqual(result.draft.teams.find(({ id }) => id === ceremony.id), ceremony);
  assert.equal(result.draft.privateNotes, draft.privateNotes);
  assert.equal(result.draft.reception.note, draft.reception.note);
  assert(result.draft.reception.times.some(({ label }) => label === "保留婚宴安排"));
  assert.equal(result.draft.reception.groups.length, 12);
  assert.match(JSON.stringify(result.draft.reception.groups.find(({ id }) => id === "older-dance")), /使用者未發布的婚宴工作/);
  assert(result.warnings.some((warning) => /信恩.*16:40–16:50.*16:45/.test(warning)));
  const events = result.draft.schedule[0].events;
  assert.equal(events.find(({ id }) => id === "older-dance-event").time, "19:40–20:00");
  assert.equal(events.filter(({ title }) => title === "舞蹈表演").length, 1);
  assert.deepEqual(events.find(({ id }) => id === "older-dance-event").details, ["保留音樂提示"]);
  assert.equal(events.find(({ id }) => id === "couple-leave").time, "16:20");
  assert.equal(events.find(({ id }) => id === "backdrop-deadline").time, "16:30");
  assert.equal(events.find(({ id }) => id === "banquet-guest-entry").time, "17:30");
  assert.equal(result.draft.cleanup.keyTimes[0].scheduleId, "backdrop-deadline");
  assert.deepEqual(result.draft.reception.groups.find(({ id }) => id === "banquet-advance-team").memberIds,
    ["en-sheng","yun-xuan","zhe-yuan","yu-chen","chen-xuan","meng-xuan","meng-kai"]);

  const preview = server.rpc("preview", { data:result.draft });
  assert(!JSON.stringify(preview).includes("private-reception-sentinel"));
  assert(!JSON.stringify(preview).includes("reception-2026-12-26-v1"));
  assert(!JSON.stringify(preview).includes("跨會場安排有時間重疊"));
  const plan = staffExecution.collect(preview, staffPersonalGuide);
  assert(plan.groups.find(({ key }) => key === "event-banquet-guest-entry").reception);
  assert(plan.groups.findIndex(({ key }) => key === "event-banquet-dinner-loop") <
    plan.groups.findIndex(({ key }) => key === "event-banquet-growth-film"));
  const guideFor = (id) => staffPersonalGuide.build(preview,id,{ execution:plan });
  const guide = guideFor("meng-kai");
  assert(guide.roles.some(({ title }) => title === "背板拍照及照片列印"));
  assert(guide.tasks.some(({ when,place }) => when.startsWith("16:30　婚宴先遣人員") && place === draft.weddingInfo.ceremonyVenue));
  assert(guide.tasks.some(({ when,place }) => when.startsWith("17:30　婚宴賓客入場") && place.includes("星辰劇場")));
  assert(!guide.tasks.some(({ text }) => text.includes("接收並妥善保管禮物")));
  assert(!guideFor("xin-en").tasks.some(({ when,text }) => when.startsWith("16:30") && text.includes("離開")));
  assert(guideFor("xin-en").tasks.some(({ when }) => when.startsWith("16:45")));

  result.draft.reception.groups.find(({ id }) => id === "banquet-ushers-team").memberIds.push("en-sheng");
  assert.equal(server.rpc("mergeReception", { revision:before.revision, data:result.draft, choices }).applied, false);
  const saved = server.rpc("save", { revision:before.revision, data:result.draft });
  assert.equal(server.json().version,before.published.version);
  assert.throws(() => server.rpc("mergeReception", { ...spec, choices }),/其他管理者|版本/);
  const expected = server.rpc("preview", { data:server.rpc("load").draft });
  const published = server.rpc("publish", { revision:saved.revision });
  assert.equal(server.json().version,published.published.version);
  assert.deepEqual(server.json().data,expected);
  assert(published.history.some(({ version }) => version === before.published.version));
});

test("reception timing and roles remain editable, hide independently, and keep private work out of preview", () => {
  const server = simulate();
  const start = server.rpc("initialize",{ revision:0, data:newDraft() });
  const spec = { revision:start.revision, data:start.draft };
  const choices = Object.fromEntries(server.rpc("mergeReception",spec).reviews.map(({ name }) => [
    name, name === "子靖" ? "groom" : "new"
  ]));
  const { draft } = server.rpc("mergeReception",{ ...spec, choices });
  const events = draft.schedule[0].events;
  const games = events.find(({ id }) => id === "banquet-games");
  games.time = "18:46–19:06";
  games.work.reverse();
  games.work.splice(games.work.findIndex(({teamId}) => teamId === "banquet-host-team"),1);
  games.work.unshift({
    id:"separate-game-task", teamId:"banquet-games-team", memberIds:["hui-lin-bridal"], text:"測試工作順序"
  });
  games.work.push({ id:"hidden-banquet-task", hidden:true, text:"private-game-task" });
  events.find(({ id }) => id === "banquet-flex").hidden = true;
  draft.sections.schedule = true;
  const preview = server.rpc("preview",{ data:draft });
  const flow = staffExecution.collect(preview,staffPersonalGuide);
  const block = flow.groups.find(({ key }) => key === "event-banquet-games");
  assert.match(block.label,/18:46–19:06/);
  assert.equal(block.rows[0].text,"測試工作順序");
  assert(!block.rows.some(({team}) => team?.id === "banquet-host-team"));
  assert(!JSON.stringify(preview).includes("private-game-task"));
  assert(!JSON.stringify(preview).includes("banquet-flex"));

  draft.sections.schedule = false;
  draft.sections.reception = true;
  const noBanquet = server.rpc("preview",{ data:draft });
  assert(!noBanquet.reception);
  assert(!noBanquet.schedule.flatMap(({events}) => events).some(({reception}) => reception));
  assert(noBanquet.schedule.flatMap(({events}) => events).some(({id}) => id === "backdrop-deadline"));
});

test("role lifecycle preserves empty and explicit pending assignments through saving, preview, reload and publishing", () => {
  const server = simulate();
  const draft = newDraft();
  const ushers = draft.teams.find(({ id }) => id === "hall-a-ushers");
  const work = { id:"added-personal-role",role:"測試新角色",leaderId:"chen-zhen",status:"pending" };
  const workList = ushers.periods[0].items;
  workList.push(work,{ id:"intentional-pending",role:"未確認角色",status:"pending" });
  const eveningTeam = { id:"role-test-team",name:"婚宴分工測試",memberIds:["pin-yuan-fixture"],status:"confirmed",periods:[] };
  draft.people.push({ id:"pin-yuan-fixture",name:"測試人員" });
  draft.reception.groups = [eveningTeam];
  const event = draft.schedule[0].events.find(({ id }) => id === "reception-start");
  event.reception = true;
  event.work = [
    { id:"banquet-role",role:"進場分工",teamId:eveningTeam.id,leaderId:"pin-yuan-fixture" },
    { id:"banquet-empty",role:"無人員分工",teamId:eveningTeam.id,memberIds:[] },
    { id:"test-role-reference",workId:work.id }
  ];
  const personal = (data,id) => {
    const execution = staffExecution.collect(data,staffPersonalGuide);
    return staffPersonalGuide.build(data,id,{ execution }).tasks;
  };
  const initialized = server.rpc("initialize",{ revision:0,data:draft });
  const preview = server.rpc("preview",{ data:initialized.draft });
  const projectedUshers = preview.teams.find(({ id }) => id === ushers.id);
  assert(staffRoster.teamRoles(projectedUshers).some(([role,ids]) => role === "測試新角色" && ids.includes("chen-zhen")));
  assert.match(JSON.stringify(personal(preview,"chen-zhen")),/測試新角色/);
  assert.match(JSON.stringify(personal(preview,"pin-yuan-fixture")),/進場分工/);
  assert.doesNotMatch(JSON.stringify(personal(preview,"pin-yuan-fixture")),/無人員分工/);
  const published = server.rpc("publish",{ revision:initialized.revision });
  assert.deepEqual(preview,server.json().data);
  assert.equal(published.draft.teams.find(({id})=>id===ushers.id).periods[0].items.find(({id})=>id===work.id).status,"confirmed");

  const changed = published.draft;
  const items = changed.teams.find(({ id }) => id === ushers.id).periods[0].items;
  const assigned = items.find(({ id }) => id === work.id);
  delete assigned.leaderId;
  assigned.memberIds = [];
  const noAssignee = server.rpc("preview",{ data:changed });
  assert(!staffRoster.teamRoles(noAssignee.teams.find(({ id }) => id === ushers.id)).some(([role]) => role === work.role));
  assert.doesNotMatch(JSON.stringify(personal(noAssignee,"chen-zhen")),/測試新角色/);
  assert(staffRoster.teamRoles(noAssignee.teams.find(({ id }) => id === ushers.id)).some(([role,,pending])=>role==="未確認角色"&&pending));

  assigned.hidden = true;
  changed.schedule[0].events.find(({ id }) => id === event.id).work.find(({ id }) => id === "banquet-role").hidden = true;
  const saved = server.rpc("save",{ revision:published.revision,data:changed });
  const loaded = server.rpc("load");
  assert.equal(loaded.revision,saved.revision);
  assert.equal(loaded.draft.teams.find(({ id }) => id === ushers.id).periods[0].items.find(({ id }) => id === work.id).hidden,true);
  const hidden = server.rpc("preview",{ data:loaded.draft });
  assert.doesNotMatch(JSON.stringify(hidden),/測試新角色|進場分工|test-role-reference/);
  assert.match(JSON.stringify(server.json().data),/測試新角色/);
  const republished = server.rpc("publish",{ revision:saved.revision });
  assert.deepEqual(server.json().data,hidden);

  const node = () => ({ addEventListener() {} });
  const editor = read("apps-script/admin/Editor.html").split("<script>")[1].split("</script>")[0].replace(/\nreload\(\);\s*$/,"");
  const removeDeletedWorkLinks = vm.runInNewContext(editor + "\nremoveDeletedWorkLinks",{
    document:{ getElementById:node },window:{ addEventListener(){} }
  });
  const deleted = clone(republished.draft);
  const period = deleted.teams.find(({ id }) => id === ushers.id).periods[0];
  period.items = period.items.filter(({ id }) => id !== work.id);
  removeDeletedWorkLinks(deleted,republished.draft);
  const savedDeletion = server.rpc("save",{ revision:republished.revision,data:deleted });
  server.rpc("publish",{ revision:savedDeletion.revision });
  assert.doesNotMatch(JSON.stringify(server.rpc("load").draft),/added-personal-role|test-role-reference/);
  assert.doesNotMatch(JSON.stringify(server.json().data),/測試新角色/);
  assert.match(JSON.stringify(server.json().data),/未確認角色/);
});

test("ceremony merge reuses existing duties and cues, preserves the draft, and publishes the same ordered program", () => {
  const draft = clone(require("../data.js"));
  const server = simulate();
  const initialized = server.rpc("initialize",{ revision:0,data:draft });
  const official = server.rpc("publish",{ revision:initialized.revision });
  const prior = server.json().data;
  const current = clone(official.draft);
  current.ceremony.items[0].detail = "主席請保留現場已排定的提醒。";
  current.ceremony.items.find(({title}) => title === "整理婚紗").hidden = true;
  current.ceremony.items.find(({title}) => title === "整理婚紗").detail = "此段造型備註只留在草稿";
  current.privateNotes = "只留在最新版草稿";
  const result = server.rpc("mergeCeremony",{ revision:official.revision,data:current });
  assert(result.applied);
  assert.deepEqual(result.draft.reception,current.reception);
  assert.equal(result.draft.privateNotes,current.privateNotes);
  assert.deepEqual(server.json().data,prior);
  assert.equal(server.rpc("load").revision,official.revision);
  assert.equal(server.rpc("mergeCeremony",{ revision:official.revision,data:result.draft }).applied,false);
  assert.throws(() => server.rpc("mergeCeremony",{ revision:official.revision-1,data:current }),/版本衝突/);

  const events = result.draft.schedule.flatMap((day) => day.events);
  assert.deepEqual(events.find(({id}) => id === "guest-entry"),current.schedule.flatMap(({events}) => events).find(({id}) => id === "guest-entry"));
  assert.equal(events.find(({id}) => id === "couple-leave").time,"16:20");
  assert.equal(events.find(({id}) => id === "ceremony-zoom-ready").time,"婚禮開始前");
  assert(result.draft.ceremony.items.every(({time}) => time === undefined));
  const preview = server.rpc("preview",{ data:result.draft });
  assert.doesNotMatch(JSON.stringify(preview),/只留在最新版草稿|此段造型備註只留在草稿|ceremony-2026-12-26-program/);
  const plan = staffExecution.collect(preview,staffPersonalGuide);
  const stages = plan.groups.filter(({eventId}) => ["zoom-open","ceremony-zoom-ready","ceremony-start","after-ceremony"].includes(eventId));
  assert.deepEqual(stages.map(({eventId}) => eventId),["zoom-open","ceremony-zoom-ready","ceremony-start","after-ceremony"]);
  const [,,service,photos] = stages;
  assert.deepEqual(service.program.map(({title}) => title),[
    "主席開場","新娘進場","婚禮演講","婚誓","交換戒指","禱告","介紹新人","唱詩歌第 132 首","新郎致謝"
  ]);
  assert.equal(service.program[0].leaderId,service.program[6].leaderId);
  assert.match(service.program[0].detail,/主席請保留現場已排定的提醒/);
  assert.equal(service.program[3].cameras[0].operatorId,"lin-pei-xian");
  assert.deepEqual(service.program[1].cues.map(({id}) => id),["ceremony-cue-room","ceremony-cue-hallway","ceremony-cue-enter","ceremony-cue-seated"]);
  assert(photos.rows.some(({text,leaderId}) => leaderId === "lin-pei-xian" && /可與大合照並行/.test(text)));
  assert(!plan.groups.flatMap(({rows}) => rows).some(({work}) => work?.id === "vow-chair-removal"));
  const guide = staffPersonalGuide.build(preview,"hui-lin-bridal",{ execution:plan }).tasks;
  const duties = guide.map(({text}) => text).join("\n");
  assert.match(duties,/整理婚紗/);
  assert.match(duties,/準備及提供婚誓用無線麥克風/);
  assert.match(duties,/將戒指交給新人/);
  assert.match(duties,/詩歌手語傳譯/);
  assert.doesNotMatch(duties,/主持大合照|撤除前三排/);
  assert.equal(guide.find(({text}) => /準備及提供婚誓/.test(text)).when,"婚誓");
  const song = result.draft.ceremony.items.find(({id}) => id === "ceremony-song");
  song.hidden = true;
  const adjusted = server.rpc("save",{ revision:official.revision,data:result.draft });
  assert.equal(server.rpc("load").draft.ceremony.items.find(({id}) => id === song.id).hidden,true);
  const review = server.rpc("preview",{ data:adjusted.draft });
  assert(!review.ceremony.items.some(({id}) => id === song.id));
  assert.match(JSON.stringify(review.teams),/sign-song-132/);
  server.rpc("publish",{ revision:adjusted.revision });
  assert.deepEqual(server.json().data,review);
  assert(server.rpc("load").history.some(({version}) => version === official.published.version));
});

test("setup image presets only augment the matching morning periods and stay isolated until publication", () => {
  const server = simulate();
  const initial = clone(require("../data.js"));
  const first = server.rpc("initialize",{ revision:0,data:initial });
  const release = server.rpc("publish",{ revision:first.revision });
  const prior = server.json().data;
  const draft = clone(release.draft);
  const editor = read("apps-script/admin/Editor.html").split("<script>")[1].split("</script>")[0].replace(/\nreload\(\);\s*$/,"");
  const apply = vm.runInNewContext(editor + `
    model = { siteUrl:"https://example.test/wedding-staff/" }; addSetupReferences
  `, { document:{ getElementById:() => ({ addEventListener() {} }) },window:{ addEventListener() {} },URL });
  const loaded = (snapshot,id) => snapshot.teams.find((team) => team.id === id).periods[0].referenceImages;
  assert.equal(apply(draft).length,2);
  assert.equal(loaded(draft,"photo-table")[0].url,"images/photo-table.webp");
  assert.equal(loaded(draft,"dessert")[0].url,"images/dessert-table.webp");
  const compare = clone(draft);
  for (const id of ["photo-table","dessert"]) delete compare.teams.find((team) => team.id === id).periods[0].referenceImages;
  assert.deepEqual(compare,release.draft);
  loaded(draft,"photo-table")[0].id = "existing-photo-image";
  loaded(draft,"photo-table")[0].url = "https://example.test/wedding-staff/images/photo-table.webp?utm_source=chatgpt.com";
  loaded(draft,"photo-table")[0].title = "自訂相片桌說明";
  assert(apply(draft).every((line) => line.includes("已有")));
  assert.equal(loaded(draft,"photo-table").length,1);
  const saved = server.rpc("save",{ revision:release.revision,data:draft });
  assert.deepEqual(server.json().data,prior);
  const preview = server.rpc("preview",{ data:server.rpc("load").draft });
  const photoTeam = preview.teams.find(({id}) => id === "photo-table");
  assert.equal(loaded(preview,"photo-table")[0].title,"自訂相片桌說明");
  assert(staffPersonalGuide.build(preview,photoTeam.memberIds[0]).references.some(({team}) => team === photoTeam.name));
  assert.equal(staffPersonalGuide.build(preview,"zi-yi").references.length,0);
  loaded(saved.draft,"dessert")[0].hidden = true;
  const next = server.rpc("save",{ revision:saved.revision,data:saved.draft });
  const visible = server.rpc("preview",{ data:next.draft });
  assert.doesNotMatch(JSON.stringify(visible),/images\/dessert-table\.webp/);
  assert.match(JSON.stringify(server.rpc("load").draft),/images\/dessert-table\.webp/);
  server.rpc("publish",{ revision:next.revision });
  assert.deepEqual(server.json().data,visible);
  assert(server.rpc("load").history.some(({version}) => version === release.published.version));
  for (const url of ["javascript:alert(1)","data:image/png,abcd","//example.test/a.webp","images/../a.webp","https://user@example.test/a.webp"]) {
    loaded(next.draft,"photo-table")[0].url = url;
    assert.throws(() => api.validateStaff_(next.draft),/圖片網址/,url);
  }
});

test("individual and period assignments remain independent through save, preview and publication", () => {
  const server = simulate();
  const input = clone(require("../data.js"));
  const first = server.rpc("initialize",{ revision:0,data:input });
  const release = server.rpc("publish",{ revision:first.revision });
  const original = server.json().data;
  const draft = clone(release.draft);
  const dessert = draft.teams.find(({id}) => id === "dessert");
  const period = dessert.periods.find(({items}) => items.some((item) => item?.id === "dessert-clear"));
  const task = period.items.find(({id}) => id === "dessert-clear");
  const text = task.text;
  const originalFloral = draft.teams.find(({id}) => id === "floral");
  const floral = clone(originalFloral);
  const assignment = (snapshot,id) => {
    const execution = staffExecution.collect(snapshot,staffPersonalGuide);
    return staffPersonalGuide.build(snapshot,id,{execution});
  };
  assert(assignment(original,"ya-lin").tasks.some((item) => item.text === text));
  task.memberIds = ["qiong-zhi"];
  task.deadline = "17:15";
  period.memberIds = ["ya-lin"];
  period.items.push({ id:"period-default-fixture",text:"這筆工作沿用時段指派" });
  const draftSave = server.rpc("save",{ revision:release.revision,data:draft });
  assert.deepEqual(original,server.json().data);
  const loaded = server.rpc("load").draft;
  assert.deepEqual(loaded.teams.find(({id}) => id === "floral"),floral);
  assert(loaded.people.some(({id}) => id === "ya-lin"));
  const preview = server.rpc("preview",{data:loaded});
  const plan = staffExecution.collect(preview,staffPersonalGuide);
  const aTask = plan.groups.flatMap(({rows}) => rows).find(({work}) => work?.id === task.id);
  assert.deepEqual(staffExecution.people(aTask),["qiong-zhi"]);
  assert.equal(aTask.deadline,"17:15");
  const inherited = plan.groups.flatMap(({rows}) => rows).find(({work}) => work?.id === "period-default-fixture");
  assert(inherited.periodAssigned);
  assert.deepEqual(staffExecution.people(inherited),["ya-lin"]);
  const yaLin = assignment(preview,"ya-lin");
  assert(!yaLin.tasks.some((item) => item.text === text));
  assert(yaLin.tasks.some((item) => item.text === "這筆工作沿用時段指派"));
  assert(yaLin.roles.some(({title}) => title === floral.name));
  assert.equal(assignment(preview,"qiong-zhi").tasks.find((item) => item.text === text).deadline,"17:15");
  const savedPublish = server.rpc("publish",{ revision:draftSave.revision });
  assert.deepEqual(server.json().data,preview);

  task.memberIds = [];
  const empty = server.rpc("preview",{data:draft});
  assert(!assignment(empty,"ya-lin").tasks.some((item) => item.text === text));
  assert(!assignment(empty,"qiong-zhi").tasks.some((item) => item.text === text));
  assert(assignment(empty,"ya-lin").tasks.some((item) => item.text === "這筆工作沿用時段指派"));
  delete task.memberIds;
  const restored = server.rpc("preview",{data:draft});
  assert(assignment(restored,"ya-lin").tasks.some((item) => item.text === text));
  task.hidden = true;
  const hidden = server.rpc("preview",{data:draft});
  assert(!assignment(hidden,"ya-lin").tasks.some((item) => item.text === text));
  assert(savedPublish.history.some(({version}) => version === release.published.version));
});

test("publish returns the exact public snapshot, and a warm read still checks for a new release", () => {
  const server = simulate();
  const draft = newDraft();
  draft.privateNotes = "private-sentinel";
  draft.photoGroups.hostId = "you-lei";
  const initial = server.rpc("initialize",{ revision:0,data:draft });
  assert.equal(initial.preview.photoGroups.status,"confirmed");
  assert.equal(initial.preview.photoGroups.host,undefined);
  assert.equal(initial.preview.privateNotes,undefined);
  const first = server.rpc("publish",{ revision:initial.revision });
  assert.deepEqual(first.preview,server.rpc("publishedPreview",{ version:first.revision }));
  assert.deepEqual(first.preview,server.json().data);
  server.ranges.length = 0;
  assert.deepEqual(first.preview,server.json().data);
  assert.equal(server.ranges.length,1);
  assert.match(server.ranges[0],/A2:C$/);
  const saved = server.rpc("save",{ revision:first.revision,
    data:{ ...first.draft,weddingInfo:{ ...first.draft.weddingInfo,title:"下一版" } } });
  assert.equal(server.json().version,first.revision);
  assert.equal(saved.preview.weddingInfo.title,"下一版");
  assert.deepEqual(saved.preview,server.rpc("load").preview);
  const second = server.rpc("publish",{ revision:saved.revision });
  assert.equal(server.json().version,second.revision);
  assert.deepEqual(second.preview,server.json().data);
  server.login("anonymous");
  assert.throws(() => server.rpc("publishedPreview",{ version:second.revision }),/無管理權限|沒有管理權限/);
});

test("deleting ordinary ceremony events and teams cleans up references without discarding independent work", () => {
  const original = newDraft();
  original.teams[0].periods[0].scheduleId = "staff-arrival";
  const event = original.schedule.flatMap(day => day.events).find(item => item.id === "ceremony-target");
  event.guideTeamIds = ["hall-a-ushers"];
  event.work = [{ id:"unlinked-after-delete",teamId:"hall-a-ushers",text:"保留既有工作" }];
  const edited = clone(original);
  edited.teams = edited.teams.filter(item => item.id !== "hall-a-ushers");
  for (const day of edited.schedule) day.events = day.events.filter(({id}) => id !== 'staff-arrival');
  const editor = read("apps-script/admin/Editor.html").split("<script>")[1].split("</script>")[0].replace(/\nreload\(\);\s*$/,"");
  const reconcile = vm.runInNewContext(editor + "\nremoveDeletedWorkLinks",{
    document:{ getElementById:() => ({ addEventListener(){} }) },window:{ addEventListener(){} }
  });
  reconcile(edited,original);
  api.validateStaff_(edited);
  const remaining = edited.schedule.flatMap(day => day.events).find(item => item.id === event.id);
  assert.deepEqual(remaining.guideTeamIds,[]);
  assert.equal(remaining.work[0].text,"保留既有工作");
  assert.equal(remaining.work[0].teamId,undefined);
  assert(!edited.keyTimes.some(item => item.scheduleId === "staff-arrival"));
});

test("public clients share an in-flight request and never replace a newer stored release", async () => {
  const server = simulate();
  const start = server.rpc("initialize",{ revision:0,data:newDraft() });
  server.rpc("publish",{ revision:start.revision });
  const payload = server.json();
  let requests = 0, cache;
  const window = { weddingStaffConfig:{publishedUrl:"https://script.google.com/macros/s/test/exec"} };
  window.parent = window;
  vm.runInNewContext(read("public-data.js"),{
    window,location:{hash:""},URL,AbortController,setTimeout:()=>{},clearTimeout:()=>{},
    fetch:async () => { requests++; return { ok:true,json:async () => payload }; },
    localStorage:{ getItem:()=>cache,setItem:(_,value)=>{ cache=value; } }
  });
  const source = window.weddingStaffSource;
  await Promise.all([source.getLatest(),source.getLatest()]);
  assert.equal(requests,1);
  source.remember({ ...payload,version:payload.version + 1 });
  source.remember(payload);
  assert.equal(source.readCache().version,payload.version + 1);
  await source.getLatest();
  assert.equal(requests,2);
});

test("editing team work preserves older timeline visibility keys and period assignments", () => {
  const draft = newDraft();
  const team = draft.teams.find(({id}) => id === "hall-a-ushers");
  const event = draft.schedule.flatMap(({events}) => events).find(({id}) => id === "staff-arrival");
  const source = {
    label:"上午準備", scheduleId:event.id, leaderId:"qiong-zhi", memberIds:["ya-lin"],
    items:["舊版工作","已從總流程隱藏"]
  };
  team.periods = [source];
  event.detailLayout = { omitted:["team:hall-a-ushers:0:1"] };
  const editor = read("apps-script/admin/Editor.html").split("<script>")[1].split("</script>")[0].replace(/\nreload\(\);\s*$/,"");
  const { pinTeamLayout, moveTeamWork } = vm.runInNewContext(editor + "\n({ pinTeamLayout, moveTeamWork })",{
    document:{ getElementById:() => ({ addEventListener(){} }) },window:{ addEventListener(){} },
    crypto:require("node:crypto")
  });
  pinTeamLayout(draft,team);
  const original = source.items[1];
  source.items.reverse();
  assert.equal(event.detailLayout.omitted[0],"work:" + original.id);
  const destination = draft.teams.find(({id}) => id === "dessert");
  moveTeamWork(source,0,destination);
  const moved = destination.periods.at(-1);
  assert.equal(moved.items[0].id,original.id);
  assert.equal(moved.scheduleId,source.scheduleId);
  assert.equal(moved.leaderId,source.leaderId);
  assert.deepEqual(clone(moved.memberIds),source.memberIds);
  api.validateStaff_(draft);
});

test("a banquet team can work during a ceremony event without reclassifying the event", () => {
  const draft = newDraft();
  const event = draft.schedule.flatMap(({events}) => events).find(({id}) => id === "staff-arrival");
  const work = { id:"reception-early-work",text:"協助上午布置",memberIds:["qiong-zhi"] };
  draft.reception.groups = [{
    id:"reception-early-team",name:"婚宴布置組",status:"confirmed",memberIds:["qiong-zhi"],
    periods:[{ label:"上午準備",items:[work] }]
  }];
  event.work = [{ id:"reception-early-link",workId:work.id }];
  const preview = api.publicStaff_(draft);
  const execution = staffExecution.collect(preview,staffPersonalGuide);
  const group = execution.groups.find(({eventId}) => eventId === event.id);
  assert.equal(group.reception,false);
  assert(group.rows.some((row) => row.work?.id === work.id));
  const task = staffPersonalGuide.build(preview,"qiong-zhi",{execution}).tasks.find(({text}) => text === work.text);
  assert.equal(task.order[1],0);
});
