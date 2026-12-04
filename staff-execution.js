const staffExecution = (() => {
  "use strict";

  const roster = typeof module !== "undefined" && module.exports ? require("./staff-roster.js") : staffRoster;
  const text = roster.workText;
  const compare = (a, b) => {
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
    }
    return 0;
  };

  function collect(data, timing) {
    const settings = data.sections || {};
    const teams = [...(settings.teams ? [] : data.teams || []),
      ...(settings.reception ? [] : data.reception?.groups || [])].filter((team) => !team.hidden);
    const banquetTeams = new Set((data.reception?.groups || []).map(({ id }) => id));
    const byTeam = new Map(teams.map((team) => [team.id, team]));
    const days = (data.schedule || []).filter((day) => !day.hidden);
    const flow = timing.timeline(days);
    const linked = new Map();
    const standalone = [];
    const groups = new Map();
    const registered = new Map();
    const byWork = new Map();
    const layoutFor = (event) => event?.detailLayout || (!event ? data.executionLayout : null) || {};
    // Match only a venue name explicitly present in the group title.
    const venueNames = settings.venues ? [] : (data.venues || []).filter((venue) => !venue.hidden)
      .flatMap(({ name }) => [name, ...name.split("｜").map((part) => part.trim())]).filter(Boolean)
      .sort((a,b) => b.length - a.length);
    function place(work, team, reception = banquetTeams.has(team?.id)) {
      if (settings.venues) return "";
      return work?.place || team?.place || (reception ? [data.reception?.venue, data.reception?.hall].filter(Boolean).join("｜")
        : venueNames.find((name) => team?.name.startsWith(name))) || "";
    }
    function add(row) {
      if (!row.text && !row.heading) return;
      const event = flow.events.get(row.scheduleId);
      const reception = Boolean(event?.reception || row.reception);
      const position = flow.position(row.time || row.phase || "", { scheduleId: row.scheduleId, time: row.time, reception });
      const stage = position.order[1];
      const key = event ? "event-" + event.id : (reception ? "reception-" : "") + (row.time ? "time-" + row.time : "stage-" + stage);
      const title = event?.status === "tentative" && !/^(預計|暫定)/.test(event.title) ? "預計" + event.title : event?.title;
      const label = event ? [event.dayIndex && event.date, event.time, title].filter(Boolean).join("　")
        : row.time || (reception ? "其他婚宴工作" : timing.phaseNames[stage]);
      if (!groups.has(key)) {
        const order = event ? flow.position(event.title, { scheduleId: row.scheduleId }).order : position.order;
        groups.set(key, { key, eventId: event?.id, label, order, rows: [], reception });
      }
      if (!row.text) return;
      const group = groups.get(key);
      group.reception ||= reception;
      const identity = JSON.stringify([row.text.trim().replace(/[。.]$/, ""), row.team?.id || row.scope,
        row.time, row.deadline, row.place, row.leaderId, row.memberIds]);
      if (!row.work?.id && group.rows.some((item) => item.identity === identity)) return;
      group.rows.push({ ...row, identity, reception });
    }
    const rowsFor = (team, period, value, periodIndex, itemIndex) => {
      const work = typeof value === "string" ? { text: value } : value;
      const source = linked.get(work?.id);
      const assignment = roster.workAssignment(work, period);
      return {
        text: text(value), work, team, place: place(work, team), leaderId: assignment?.leaderId, reception: banquetTeams.has(team.id),
        memberIds: assignment?.memberIds, periodAssigned: assignment !== work, scheduleId: source?.eventId || period.scheduleId,
        deadline: work?.deadline,
        time: work?.time || (!source && timing.minute(period.label) !== null ? period.label : ""),
        phase: work?.phase || (!source ? period.label : ""),
        key: work?.id ? "work:" + work.id : ["team",team.id,periodIndex,itemIndex].join(":"),
        target: { area: "team", id: team.id, periodIndex, itemIndex, sourceId: work?.id }
      };
    };

    for (const team of teams) {
      (team.periods || []).filter((period) => !period.hidden).forEach((period, periodIndex) => {
        (period.items || []).filter((item) => !item?.hidden).forEach((item, itemIndex) => {
          if (item?.id) byWork.set(item.id, { team, period, item, periodIndex, itemIndex });
        });
      });
    }
    for (const event of flow.events.values()) {
      if (event.timeOnly || settings.schedule && !event.reception) continue;
      for (const [index, item] of (event.work || []).entries()) {
        if (item.hidden) continue;
        const target = { area: "event", id: event.id, field: "work", workId: item.id };
        if (item.workId && byWork.has(item.workId)) linked.set(item.workId, { eventId: event.id });
        else if (!item.workId && (!item.teamId || byTeam.has(item.teamId))) {
          const team = byTeam.get(item.teamId);
          const row = {
            text: text(item), work: item, team, scope: event.title, place: place(item, team, event.reception),
            leaderId: item.leaderId, memberIds: item.memberIds, scheduleId: event.id,
            time: item.time, deadline: item.deadline, phase: item.phase, target, key: "event-work:" + item.id, reception: event.reception
          };
          standalone.push(row);
          registered.set(event.id + "\0" + index, row);
        }
      }
    }

    // Manual rows use their authored order before the derived rows for an event.
    for (const event of flow.events.values()) {
      if (event.timeOnly || settings.schedule && !event.reception) continue;
      for (const [index, item] of (event.work || []).entries()) {
        const reference = byWork.get(item.workId);
        if (!item.hidden && reference && linked.has(item.workId)) {
          const { team, period, item: work, periodIndex, itemIndex } = reference;
          add({ ...rowsFor(team, period, work, periodIndex, itemIndex), linkId: item.id });
        } else {
          const row = registered.get(event.id + "\0" + index);
          if (row) add(row);
        }
      }
    }
    for (const team of teams) {
      (team.periods || []).filter((period) => !period.hidden).forEach((period, periodIndex) => {
        (period.items || []).filter((item) => !item?.hidden).forEach((item, itemIndex) => {
          if (!item?.detailManaged && !linked.has(item?.id)) add(rowsFor(team, period, item, periodIndex, itemIndex));
        });
      });
    }
    for (const event of flow.events.values()) {
      if (event.timeOnly || settings.schedule && !event.reception) continue;
      const key = "event-" + event.id;
      const covered = (event.guideTeamIds || []).map((id) => byTeam.get(id)).filter(Boolean);
      const descriptions = [["summary", event.summary], ...(event.details || []).map((text,index) => ["details:" + index,text])];
      for (const team of covered) {
        for (const [field,description] of descriptions) {
          add({ text: description, team, scheduleId: event.id, key: "guide:" + team.id + ":" + field,
            target: { area: "event", id:event.id, sourceField:field, teamId:team.id }, place: place(null, team) });
        }
      }
      const layout = layoutFor(event);
      const hasWork = groups.get(key)?.rows.length;
      const summary = layout.summary ?? (!covered.length &&
        (event.reception ? !(hasWork && event.summary === event.title + "。") : !hasWork && !event.overviewHidden) ? event.summary : "");
      if (summary) add({ text:summary, scheduleId:event.id, key:"timeline-summary", target:{ area:"event", id:event.id, timelineSummary:true } });
      if (!covered.length && event.reception) {
        for (const [field, description] of [...descriptions.slice(1), ["note",event.note]]) {
          add({ text:description, scheduleId:event.id, key:"event:" + field, target:{ area:"event", id:event.id, sourceField:field } });
        }
      }
      if (!groups.has(key) && (event.reception || !event.overviewHidden || layout.onlyTitle)) add({ scheduleId:event.id, heading:true });
    }
    if (!settings.teams) {
      for (const [index,manager] of (data.management || []).filter((item) => !item.hidden).entries()) {
        (manager.duties || []).forEach((work,itemIndex) => add({
          text: work, scope: manager.role, leaderId: manager.personId, key:["management",index,itemIndex].join(":"),
          target:{ area:"management", sourcePath:[index,"duties",itemIndex] }
        }));
      }
      for (const [index,item] of (data.assignments || []).filter((item) => !item.hidden).entries()) {
        const scope = item.from + " → " + item.to;
        add({ text: item.returnTo, scope, leaderId: item.personId, phase: item.trigger, handoff: true,
          key:"assignments:" + index, target:{ area:"assignments", sourcePath:[index,"returnTo"] } });
      }
    }
    if (!settings.cleanup) for (const [index,area] of (data.cleanup?.areas || []).filter((item) => !item.hidden).entries()) {
      (area.items || []).forEach((work,itemIndex) => add({
        text: work, scope: area.name, leaderId: area.leaderId, coordinating: true,
        phase: "撤場", place: settings.venues ? "" : area.name, key:["cleanup",index,itemIndex].join(":"),
        target:{ area:"cleanup", sourcePath:["areas",index,"items",itemIndex] }
      }));
    }
    if (!settings.reception) (data.reception?.advanceTasks || []).forEach((work,index) => add({
      text: work, scope: "婚宴先遣", phase: "婚宴", reception: true,
      place: settings.venues ? "" : data.reception.venue, key:"advance:" + index,
      target:{ area:"reception", sourcePath:["advanceTasks",index] }
    }));

    const catalog = [...groups.values()].sort((a,b) => compare(a.order,b.order)).map((group) => {
      const layout = layoutFor(flow.events.get(group.eventId));
      const order = new Map((layout.order || []).map((key,index) => [key,index]));
      const rows = [...group.rows].sort((a,b) => (order.get(a.key) ?? Infinity) - (order.get(b.key) ?? Infinity) || 0);
      return { ...group, rows };
    });
    const visibleGroups = catalog.map((group) => {
      const layout = layoutFor(flow.events.get(group.eventId));
      return { ...group, rows: layout.onlyTitle ? [] : group.rows.filter(({ key }) =>
        !layout.omitted?.includes(key) && !layout.detached?.includes(key)) };
    }).filter((group) => group.eventId || group.rows.length);
    const startId = data.ceremony?.startEventId || "ceremony-start";
    const startEvent = flow.events.get(startId);
    const items = (data.ceremony?.items || []).filter((item) => !item.hidden);
    const programByWork = new Map();
    let program = [];
    if (!settings.schedule && !settings.program && startEvent && !startEvent.timeOnly && items.some(({id}) => id)) {
      const tasks = new Map([...byWork].map(([id,{team,period,item,periodIndex,itemIndex}]) =>
        [id,rowsFor(team,period,item,periodIndex,itemIndex)]));
      for (const row of standalone) tasks.set(row.work.id,row);
      const cues = new Map((data.avCues || []).filter((cue) => cue.id && !cue.hidden).map((cue) => [cue.id,cue]));
      const cameras = new Map((data.cameraPositions || []).filter((item) => !item.hidden).map((item) => [item.id,item]));
      program = items.map((item,index) => {
        const work = (item.workIds || []).map((id) => tasks.get(id)).filter(Boolean);
        for (const { work:{id},reception } of work) {
          if (!reception && !programByWork.has(id)) programByWork.set(id,{ item,index,eventId:startId });
        }
        return { ...item, work, teams:(item.teamIds || []).map((id) => byTeam.get(id)).filter(Boolean),
          cues:(item.cueIds || []).map((id) => cues.get(id)).filter(Boolean),
          cameras:(item.cameraIds || []).map((id) => cameras.get(id)).filter(Boolean) };
      });
      const parent = visibleGroups.find(({eventId}) => eventId === startId);
      if (parent && !startEvent.detailLayout?.onlyTitle) {
        parent.program = program;
        for (const group of visibleGroups) {
          if (!group.reception) group.rows = group.rows.filter(({work}) => !programByWork.has(work?.id));
        }
      }
    }
    const rendered = visibleGroups.filter((group) => group.rows.length || group.program?.length ||
      (group.eventId && (!flow.events.get(group.eventId)?.overviewHidden || flow.events.get(group.eventId)?.detailLayout?.onlyTitle)) || group.reception);
    return { rowsFor, standalone, timeline: flow, groups: rendered, catalog, program, programByWork, startId };
  }

  return { collect, compare, people: roster.assignedPeople, text };
})();

if (typeof module !== "undefined" && module.exports) module.exports = staffExecution;
