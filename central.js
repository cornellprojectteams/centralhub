(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const teams = window.HubTeams;
  const picker = $('overview-team');
  const requested = new URLSearchParams(location.search).get('team') || '';
  const team = teams.canonical(requested);
  teams.names.forEach(name => picker.add(new Option(name, name)));
  if (team && !teams.names.includes(team)) picker.add(new Option(team, team));
  picker.value = team;
  picker.addEventListener('change', () => {
    const url = new URL('central.html', location.href);
    if (picker.value) url.searchParams.set('team', picker.value);
    location.assign(url.href);
  });
  document.querySelectorAll('[data-team]').forEach(el => { el.hidden = !team; });
  document.querySelectorAll('[data-central]').forEach(el => { el.hidden = !!team; });
  if (team) {
    $('overview-title').textContent = team;
    $('overview-description').textContent = 'Your team’s open issues, equipment, and approved drivers in one place.';
    $('inventory-heading').textContent = team + ' inventory';
    $('inventory-description').textContent = 'Equipment owned by your team. Search any part of an item’s title.';
    document.title = team + ' | Project Teams Ops Hub';
  }

  function moduleUrl(params) {
    if (!window.SPACE_STATUS_URL) return '';
    const url = new URL(window.SPACE_STATUS_URL, location.href);
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
    return url.href;
  }
  function embed(container, fullLink, src, title, inventory) {
    if (!src) { $(container).textContent = 'This view is temporarily unavailable.'; return; }
    $(fullLink).href = src;
    const url = new URL(src, location.href);
    url.searchParams.set('embed', '1');
    const note = document.createElement('p');
    note.className = 'overview-frame-note';
    note.textContent = 'Loading ' + title.toLowerCase() + '… If it does not appear, use the link above to open it in a new tab.';
    const frame = document.createElement('iframe');
    frame.className = 'overview-frame' + (inventory ? ' overview-frame--inventory' : '');
    frame.title = title;
    frame.src = url.href;
    frame.loading = 'lazy';
    frame.addEventListener('load', () => {
      note.textContent = 'If this view does not load, use the link above to open it in a new tab.';
    });
    $(container).append(note, frame);
  }
  const inventoryUrl = new URL('inventory.html', location.href);
  inventoryUrl.searchParams.set('titleOnly', '1');
  if (team) inventoryUrl.searchParams.set('scopeTeam', team);
  embed('inventory-embed', 'inventory-full', inventoryUrl.href, team ? team + ' inventory' : 'All teams’ inventory', true);
  if (team) {
    embed('issues-embed', 'issues-full', moduleUrl({ view: team, act: '1' }), team + ' open issues');
  } else {
    embed('proposals-embed', 'proposals-full', moduleUrl({ module: 'proposals' }), 'Project proposals');
  }
  const schedule = window.SCHEDULE_SHEET || {};
  if (schedule.id) $('duty-source').href = 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(schedule.id) + '/edit#gid=' + encodeURIComponent(schedule.gid || '0');
  else $('on-duty').textContent = 'The schedule is not connected yet.';

  $('overview-share').addEventListener('click', async () => {
    try {
      const share = new URL('central.html', location.href);
      if (team) share.searchParams.set('team', team);
      await navigator.clipboard.writeText(share.href);
      $('overview-share').textContent = 'Link copied';
    } catch (_) { $('overview-share').textContent = 'Copy the address from your browser'; }
  });

  // JSONP follows the existing inventory/Command Center transport. Only public
  // roster fields are returned; the Approval tab itself is never sent to visitors.
  function loadDrivers() {
    const status = $('drivers-status');
    const check = $('drivers-check');
    const refresh = $('drivers-refresh');
    $('driver-list').replaceChildren();
    $('driver-count').textContent = '';
    check.textContent = '';
    check.className = 'overview-note';
    status.textContent = 'Loading approved drivers…';
    if (!window.TEAM_OVERVIEW_API) { status.textContent = 'The approved driver list is not connected yet.'; return; }
    refresh.disabled = true;
    const callback = '__teamDrivers' + Math.random().toString(36).slice(2);
    const script = document.createElement('script');
    let settled = false;
    function cleanup() {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.remove();
      // A slow response may still execute after timeout; keep a harmless callback briefly.
      window[callback] = function () {};
      setTimeout(() => { delete window[callback]; }, 60000);
      refresh.disabled = false;
    }
    function fail() {
      if (settled) return;
      cleanup();
      status.textContent = 'Approved drivers are unavailable. Try refreshing in a moment.';
    }
    const timer = setTimeout(fail, 15000);
    window[callback] = data => {
      if (settled) return;
      if (!data || data.ok !== true || !Array.isArray(data.drivers) || !Array.isArray(data.distribution)) { fail(); return; }
      cleanup();
      const drivers = data.drivers.filter(d => teams.canonical(d.team) === team).sort((a, b) => a.name.localeCompare(b.name));
      $('driver-count').textContent = '(' + drivers.length + ')';
      status.textContent = drivers.length ? 'Approved drivers for ' + team + ':' : 'No approved drivers are listed for ' + team + '.';
      drivers.forEach(driver => {
        const li = document.createElement('li');
        li.textContent = driver.name;
        $('driver-list').appendChild(li);
      });
      if (!data.distributionAvailable) {
        check.textContent = 'The distribution chart could not be checked. This list uses the initials in column O.';
        return;
      }
      const expected = data.distribution.filter(d => teams.canonical(d.team) === team).reduce((sum, d) => sum + Number(d.count), 0);
      if (expected === drivers.length) check.textContent = 'Matches the spreadsheet’s distribution chart: ' + expected + ' approved.';
      else {
        check.className = 'overview-warning';
        check.textContent = 'Count needs review: ' + drivers.length + ' rows have approval initials, while the distribution chart shows ' + expected + '. Ask staff to check the Approval tab and chart criteria.';
      }
    };
    script.onerror = fail;
    const url = new URL(window.TEAM_OVERVIEW_API, location.href);
    url.searchParams.set('action', 'teamOverview');
    url.searchParams.set('callback', callback);
    url.searchParams.set('_', Date.now());
    script.src = url.href;
    document.body.appendChild(script);
  }
  $('drivers-refresh').addEventListener('click', loadDrivers);
  if (team) loadDrivers();
})();
