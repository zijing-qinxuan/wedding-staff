const staffRoster = (() => {
  "use strict";

  function assignedPeople(work) {
    return [...new Set([work?.leaderId, ...(work?.memberIds || [])].filter(Boolean))];
  }

  function isPending(work) {
    return work?.status === "pending" && !assignedPeople(work).length;
  }

  function usesTeamRoster(work) {
    return !work?.role?.trim() && !work?.leaderId && !Array.isArray(work?.memberIds) && !isPending(work);
  }

  function periodAssignment(period) {
    return period?.leaderId || Array.isArray(period?.memberIds) ? period : undefined;
  }

  function workAssignment(work, period) {
    return usesTeamRoster(work) ? periodAssignment(period) || work : work;
  }

  function workText(value) {
    if (typeof value === "string") return value;
    if (!value || value.hidden) return "";
    const role = value.role?.trim();
    const description = value.text?.trim();
    return role && description && role !== description ? role + "｜" + description : role || description || "";
  }

  function teamRoles(team, extraWork = []) {
    const workItems = [...(team.periods || []).filter((period) => !period.hidden).flatMap(({ items }) => items), ...extraWork];
    const roles = new Map();
    for (const item of workItems) {
      const label = item?.role?.trim();
      if (!label || item.hidden) continue;
      const ids = assignedPeople(item);
      const pending = isPending(item);
      if (!ids.length && !pending) continue;
      const key = JSON.stringify([label, pending]);
      const role = roles.get(key) || { label, ids: [], pending };
      role.ids.push(...ids);
      roles.set(key, role);
    }
    const named = [...roles.values()].map(({ label, ids, pending }) => [label, [...new Set(ids)], pending]);
    const assigned = new Set(named.flatMap(([, ids]) => ids));
    const base = [
      ["負責人", team.leaderId ? [team.leaderId] : []],
      ["組員", (team.memberIds || []).filter((id) => id !== team.leaderId && !assigned.has(id))],
      ["支援", team.supportIds],
      ["待核對", team.candidateIds]
    ].map(([label, ids]) => [label, [...new Set(ids || [])]]).filter(([, ids]) => ids.length);
    return [...named, ...base];
  }

  return { assignedPeople, isPending, usesTeamRoster, periodAssignment, workAssignment, teamRoles, workText };
})();

if (typeof module !== "undefined" && module.exports) module.exports = staffRoster;
