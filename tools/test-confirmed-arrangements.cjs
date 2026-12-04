const test = require("node:test");
const assert = require("node:assert/strict");
const { mergeConfirmedArrangements, staffServer } = require("./merge-confirmed-arrangements.cjs");
const original = require("./_fixtures/staff-legacy.cjs");
const fallback = require("../data.js");
const timing = require("../staff-personal-guide.js");
const execution = require("../staff-execution.js");

const server = staffServer();
const json = (data) => JSON.parse(JSON.stringify(data));
const view = (data) => json(server.publicStaff_(server.linkStaffNames_(data)));

function rehearsalDraft() {
  const draft = json(original);
  const answer = server.mergeReception_(draft, {});
  const choices = Object.fromEntries(answer.reviews.map(({ name, suggested }) => [name, suggested[0] || "new"]));
  return json(server.mergeReception_(draft, choices).draft);
}

function build(snapshot, name) {
  const person = snapshot.people.find((person) => person.name === name);
  assert(person, name + " must be present in the public roster");
  return timing.build(snapshot, person.id, { execution:execution.collect(snapshot,timing) });
}

test("confirmed merge preserves draft-only edits and approved work when consolidating identities and teams", () => {
  const draft = rehearsalDraft();
  draft.privateNotes = "private-review-sentinel";
  draft.people.push({ id:"groom-banquet", name:"新郎", internalNote:"alias-only-note" },
    { id:"bride-alias", name:"新娘" }, { id:"separate-yun-xuan", name:"芸萱" });
  draft.reception.groups.find(({ id }) => id === "banquet-couple-team").memberIds.push("groom-banquet","bride-alias");
  draft.reception.groups.find(({ id }) => id === "banquet-advance-team").memberIds = [
    "yun-xuan","zhe-yuan","yu-chen","chen-xuan","meng-xuan","meng-kai","hui-lin-bridal"
  ];
  const extra = draft.teams.find(({ id }) => id === "dessert");
  extra.internalNote = "other-team-private-note";
  draft.teams.push({ id:"alternate-backdrop-team", name:"背板設置組", leaderId:"guang-zhong",
    memberIds:["en-sheng","yun-xuan"], status:"confirmed", periods:[
      { label:"上午架設", items:[{ id:"approved-setup-step", text:"保留其他已確認的架設步驟。" }] },
      { label:"撤場及收拾", items:[{ id:"old-backdrop-step", text:"拆卸背板、整理配件及相關物資。" }] }
    ] });
  const before = json(draft);
  const result = mergeConfirmedArrangements(draft);
  server.validateStaff_(result);
  assert.deepEqual(draft,before);
  assert.deepEqual(mergeConfirmedArrangements(result),result);
  assert.equal(result.people.find(({ id }) => id === "groom").internalNote,"alias-only-note");
  assert(!result.people.some(({ id }) => ["groom-banquet","bride-alias"].includes(id)));
  assert(result.people.some(({ id }) => id === "separate-yun-xuan"));
  assert.equal(result.teams.filter(({ name }) => /背板設置組/.test(name)).length,1);
  assert.match(JSON.stringify(result.teams),/approved-setup-step/);
  assert.equal(result.privateNotes,before.privateNotes);
  assert.equal(result.teams.find(({ id }) => id === extra.id).internalNote,extra.internalNote);
  assert(!/private-review-sentinel|alias-only-note|other-team-private-note/.test(JSON.stringify(view(result))));
});

test("fallback and public guide show confirmed times, shared tasks, sole owners and unchanged evening program", () => {
  const snapshot = fallback;
  const events = Object.fromEntries(snapshot.schedule[0].events.map((event) => [event.id,event]));
  const at = (id) => events[id].time;
  assert.deepEqual([
    at("backdrop-start"), at("backdrop-stop"), at("couple-leave"), at("ceremony-photo-departure"),
    at("backdrop-deadline"), at("banquet-pack-deadline"), at("banquet-advance-departure"), at("banquet-rehearsal"),
    at("reception-arrival"), at("cleanup-complete"), at("staff-leave"), at("banquet-guest-entry")
  ],["13:30","16:00","16:20","16:20","16:30 前","16:30 前","16:30","16:45","17:00","17:15","17:20","17:30"]);
  assert.equal(at("banquet-dance"),"19:40–20:00");
  const advance = snapshot.reception.groups.find(({ id }) => id === "banquet-advance-team").memberIds;
  assert(advance.includes("en-sheng"));
  assert(advance.includes("zeng-yi"));
  assert.equal(snapshot.people.filter(({ name }) => ["新郎","子靖","新娘","勤萱"].includes(name)).length,2);
  assert.equal(snapshot.photoGroups.message,"大合照分組及拍照順序依照新人提供的 PPT 進行。");
  assert(snapshot.ceremony.items.some((item) => item.status === "confirmed" && /原地站立進行婚誓/.test(item.detail)));
  const team = (id) => snapshot.teams.find((team) => team.id === id);
  assert.equal(team("hall-a-ushers").leaderId,"chen-zhen");
  assert(team("hall-b-ushers").memberIds.includes("zhu-yu-lin"));
  const detail = execution.collect(snapshot,timing);
  const text = (name) => build(snapshot,name).tasks.map(({ when,text }) => when + " " + text).join("\n");
  const gift = text("阿傑");
  assert.match(gift,/引導賓客前往聚會所後方的詢問處/);
  assert.match(gift,/拍攝預計約兩分鐘/);
  assert.match(text("遠庭"),/引導賓客前往聚會所後方的詢問處/);
  assert.match(text("陳真"),/協調聚會所招待員完成大合照場地轉換/);
  assert.doesNotMatch(text("光中"),/發放胸花|協調聚會所招待員完成大合照場地轉換/);
  assert.match(text("子靖"),/發放胸花/);
  assert.match(text("敬偉"),/建議以 16:10 前.*為目標/);
  for (const name of ["瓊之","雅琳"]) assert.match(text(name),/整理剩餘甜點及用品/);
  for (const name of ["孟楷","孟萱"]) assert.match(text(name),/16:00 .*收拾印表機/);
  for (const name of ["陳萱","孟萱"]) assert.doesNotMatch(text(name),/整理剩餘甜點及用品/);
  for (const name of ["恩生","芸瑄"]) assert.doesNotMatch(text(name),/拆卸及收拾背板/);
  for (const name of ["阿傑",snapshot.people.find(({ id }) => id === "zhu-yu-lin").name]) {
    assert.match(text(name),/16:00 .*拆卸及收拾背板/);
    assert.match(text(name),/16:30 前 .*確認背板已拆卸/);
  }
  assert.match(text("Dexter"),/16:00 .*攝影燈具/);
  assert.match(text("碧芳"),/整理相片桌的剩餘物資/);
  assert.match(text("妤晨"),/16:30 前 .*打包/);
  assert.doesNotMatch(text("妤晨"),/整理相片桌的剩餘物資/);
  assert.match(text("信恩"),/16:20.*前往晶宴/);
  assert.match(text("信恩"),/16:45.*確認進場動線/);
  assert.doesNotMatch(text("信恩"),/17:15|17:20/);
  assert.match(text("文梵"),/負責第二會場投影/);
  assert.doesNotMatch(text("孟楷"),/負責第二會場投影/);
  assert.doesNotMatch(text("子奕"),/負責第二會場投影/);
  assert(detail.groups.find(({ key }) => key === "event-usher-gift-referral").rows.length === 3);
  assert.match(JSON.stringify(snapshot.cleanup.logistics),/禮物送回新娘家/);
  assert.match(text("陳萱"),/婚宴收到的禮物留給新人/);
});

test("cross-venue check uses confirmed departure and leaves on-time work and short handoffs alone", () => {
  const draft = mergeConfirmedArrangements(rehearsalDraft());
  assert.deepEqual(json(server.receptionWarnings_(draft)),[]);
  draft.teams.find(({ id }) => id === "documentary-photo").periods.push({ label:"證婚攝影", items:[
    { id:"test-conflicting-slot", text:"測試逾時拍攝", time:"16:25", memberIds:["xin-en"] }
  ] });
  const warnings = json(server.receptionWarnings_(draft));
  assert.equal(warnings.length,1);
  assert.match(warnings[0],/信恩.*16:25.*16:20/);
});

test("final audit resolves only confirmed aliases and keeps the user's new advance members", () => {
  const { finalizeStaffArrangements } = require("./finalize-staff-arrangements.cjs");
  const source = json(fallback);
  const draft = json(fallback);
  draft.people.find(({ id }) => id === "zeng-yi").name = "曾毅";
  draft.people.push({ id:"banquet-zeng",name:"曾奕",internalNote:"keep-private-alias-note" },
    { id:"duplicate-yu",name:"妤塵" }, { id:"other-zi-yi",name:"子毅" });
  const crew = draft.reception.groups.find(({ id }) => id === "banquet-advance-team");
  crew.memberIds = crew.memberIds.filter((id) => !["zeng-yi","en-sheng"].includes(id)).concat("banquet-zeng");
  draft.teams.find(({ id }) => id === "photo-table").memberIds = ["bi-fang","duplicate-yu"];
  draft.teams.find(({ id }) => id === "lunch")?.periods.push({ label:"其他",items:["核對{person:duplicate-yu}的工作。"] });
  draft.ceremony.items.push({ title:"其他尚待確認",detail:"原有工作細節待確認。",status:"pending" });
  const result = finalizeStaffArrangements(draft);
  server.validateStaff_(result);
  assert.deepEqual(result,finalizeStaffArrangements(result));
  assert.equal(result.people.find(({ id }) => id === "zeng-yi").name,"曾奕");
  assert.equal(result.people.find(({ id }) => id === "zeng-yi").internalNote,"keep-private-alias-note");
  assert(!result.people.some(({ id }) => ["banquet-zeng","duplicate-yu"].includes(id)));
  assert(result.people.some(({ id }) => id === "other-zi-yi"));
  assert(result.teams.find(({ id }) => id === "photo-table").memberIds.includes("yu-chen"));
  assert(result.reception.groups.find(({ id }) => id === crew.id).memberIds.includes("zeng-yi"));
  assert(result.reception.groups.find(({ id }) => id === crew.id).memberIds.includes("en-sheng"));
  assert(result.reception.groups.find(({ id }) => id === "banquet-ushers-team").memberIds.includes("zeng-yi"));
  assert(result.ceremony.items.some(({ title,status }) => title === "其他尚待確認" && status === "pending"));
  assert.deepEqual(result.schedule[0].events.find(({ id }) => id === "banquet-dance"),
    source.schedule[0].events.find(({ id }) => id === "banquet-dance"));
  assert.doesNotMatch(JSON.stringify(view(result)),/keep-private-alias-note/);
});

test("final public projection connects timing, divisions and individual guides across both venues", () => {
  const snapshot = fallback;
  const timeById = new Map(snapshot.schedule[0].events.map((event) => [event.id,event]));
  const events = (id) => timeById.get(id);
  const team = (id) => snapshot.teams.find((team) => team.id === id);
  const tasks = (name) => build(snapshot,name).tasks;
  const work = (name) => tasks(name).map(({ when,text }) => when + " " + text).join("\n");
  assert.equal(events("rehearsal").time,"10:30 前");
  assert(!events("rehearsal").reception);
  assert.equal(events("banquet-prayer").time,"18:10");
  assert(events("banquet-prayer").reception);
  assert.match(work("孫玉龍"),/18:10.*禱告後正式出菜/);
  assert.match(work("恩生"),/16:30.*前往晶宴/);
  assert.match(work("曾奕"),/協助抵達賓客/);
  assert.match(work("曾奕"),/17:30.*接待賓客/);
  assert.match(work("沛賢"),/婚禮節目後.*Zoom.*成長影片及婚紗輪播/);
  assert.doesNotMatch(work("子奕"),/節目後.*分享|後的線上影片播放/);
  assert.match(work("子奕"),/14:00.*播放婚紗輪播/);
  assert.match(snapshot.avInfo.note,/由沛賢使用自己的電腦/);
  assert.match(work("文梵"),/13:30.*投影設備已架設並測試完成/);
  assert.match(work("文梵"),/投影機及布幕置放於集會所，電腦歸還/);
  assert.doesNotMatch(work("孟楷"),/投影設備|投影機/);
  assert.match(work("孟楷"),/16:00.*直接收拾印表機/);
  assert.match(work("孟萱"),/16:00.*直接收拾印表機/);
  assert.doesNotMatch(events("backdrop-stop").summary,/剩餘照片.*列印/);
  assert.doesNotMatch(JSON.stringify(snapshot),/15:50.*停止排隊|妤塵|曾毅/);
  assert.match(work("子靖"),/09:00.*先行處理椅子排列/);
  assert(tasks("子靖").findIndex(({text}) => /委託一位招待員取餐/.test(text)) <
    tasks("子靖").findIndex(({when}) => /16:20/.test(when)));
  assert.doesNotMatch(work("子靖"),/調整效果並試拍/);
  assert.match(work("慧霖"),/全體唱詩.*進行詩歌手語傳譯/);
  assert.equal(team("sign-language").status,"confirmed");
  assert.equal(team("backdrop-setup").periods.filter(({label}) => /上午/.test(label)).length,1);
  assert.equal(team("photo-lighting").periods.filter(({label}) => /上午/.test(label)).length,1);
  const labels = team("hall-a-ushers").periods.map(({label})=>label);
  assert(labels.indexOf("婚誓前") < labels.findIndex((label) => label.includes("大合照場地轉換")));
  assert(snapshot.ceremony.items.some(({title,detail,status})=>title==="禱告" && status==="confirmed" && detail.includes("新人站立")));
  assert(snapshot.ceremony.items.some(({title,detail,status})=>title==="介紹新人" && status==="confirmed" && detail.includes("婚禮主席")));
  const detail=execution.collect(snapshot,timing);
  assert(detail.groups.find(({key})=>key==="event-banquet-dinner-loop").rows.some(({team})=>team?.id==="banquet-av-team"));
});
