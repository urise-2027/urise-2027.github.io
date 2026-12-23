(() => {
  const rangePattern = /\b(\d{1,2}):([0-5]\d)\s*(AM|PM)?\s*[–—-]\s*(\d{1,2}):([0-5]\d)\s*(AM|PM)\b/i;
  const daySelector = '#pre-symposium, #day-1, #day-2, #day-3';
  const setupTitle = /^(registration|tea(?:\s|$)|lunch(?:\s|$)|dinner(?:\s|$)|technical setup|evening transition)/i;
  const usedIds = new Set([...document.querySelectorAll('[id]')].map(node => node.id));
  const presentationLists = [];

  function minutes(hours, mins, period) {
    return (Number(hours) % 12) * 60 + Number(mins) + (period.toUpperCase() === 'PM' ? 720 : 0);
  }

  function readEvent(node) {
    const time = node.querySelector('.time')?.textContent ?? '';
    const range = time.match(rangePattern);
    if (!range) return null;
    const [, startHour, startMinute, startPeriod, endHour, endMinute, endPeriod] = range;
    if (Number(startHour) < 1 || Number(startHour) > 12 || Number(endHour) < 1 || Number(endHour) > 12) return null;
    const end = minutes(endHour, endMinute, endPeriod);
    let start = minutes(startHour, startMinute, startPeriod || endPeriod);
    if (!startPeriod && start > end) start -= 720;
    if (start < 0 || start >= end) return null;
    const title = node.querySelector('.evtitle')?.textContent.trim() ?? '';
    return { node, start, end, title, session: Boolean(title) && !setupTitle.test(title) };
  }

  function formatTime(value) {
    const hours = Math.floor(value / 60);
    const mins = String(value % 60).padStart(2, '0');
    return `${hours % 12 || 12}:${mins} ${hours < 12 ? 'AM' : 'PM'}`;
  }

  function formatRange(start, end) {
    const a = formatTime(start);
    const b = formatTime(end);
    return `${a.slice(-2) === b.slice(-2) ? a.slice(0, -3) : a}–${b}`;
  }

  function overlaps(a, b) {
    return a.start < b.end && b.start < a.end;
  }

  function anchorFor(event, day) {
    if (event.node.id) return event.node.id;
    const slug = event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const key = `${day.id}-${event.start}-${slug.slice(0, 55) || 'session'}`;
    event.node.id = uniqueId(key);
    return event.node.id;
  }

  function uniqueId(key) {
    let id = key;
    let counter = 2;
    while (usedIds.has(id)) id = `${key}-${counter++}`;
    usedIds.add(id);
    return id;
  }

  function compactPresentations(event) {
    const list = event.node.querySelector('ol.academic-participants');
    if (!list || list.children.length < 4) return;
    const details = document.createElement('details');
    details.className = 'parallel-presentations';
    details.open = event.node.hasAttribute('data-keep-presentations-open');
    const summary = document.createElement('summary');
    summary.textContent = `Presentations (${list.children.length})`;
    list.before(details);
    details.append(summary, list);
    presentationLists.push(details);
  }

  function revealPresentation(hash) {
    if (!hash) return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const details = document.getElementById(id)?.closest('.parallel-presentations');
    if (details) details.open = true;
  }

  function buildBlock(events, day) {
    const sessions = events.filter(event => event.session);
    const choices = sessions.map(event => ({
      event,
      others: sessions.filter(other => other !== event && overlaps(event, other)),
    })).filter(choice => choice.others.length);
    if (!choices.length) return null;

    const block = document.createElement('div');
    block.className = 'parallel-programme-block';
    block.setAttribute('role', 'group');
    const heading = document.createElement('div');
    heading.className = 'parallel-programme-heading';
    const label = document.createElement('strong');
    label.id = uniqueId(`${day.id}-parallel-${events[0].start}`);
    label.textContent = 'Parallel sessions';
    block.setAttribute('aria-labelledby', label.id);
    const time = document.createElement('span');
    heading.append(label, time);
    const grid = document.createElement('div');
    grid.className = 'parallel-programme-grid';
    block.append(heading, grid);
    grid.append(...events.map(event => event.node));

    for (const choice of choices) {
      compactPresentations(choice.event);
      const details = document.createElement('details');
      details.className = 'parallel-overlaps';
      const summary = document.createElement('summary');
      const list = document.createElement('ul');
      details.append(summary, list);
      const items = choice.others.map(other => {
        const entry = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${anchorFor(other, day)}`;
        link.textContent = other.title;
        const intersection = document.createElement('span');
        intersection.textContent = formatRange(Math.max(choice.event.start, other.start), Math.min(choice.event.end, other.end));
        entry.append(link, intersection);
        list.append(entry);
        return { other, entry };
      });
      (choice.event.node.children[1] || choice.event.node).append(details);
      Object.assign(choice, { details, summary, items });
    }

    function refresh() {
      const visibleChoices = [];
      for (const { event, details, items, summary } of choices) {
        let visibleOthers = 0;
        for (const { other, entry } of items) {
          entry.hidden = other.node.hidden;
          if (!entry.hidden) visibleOthers++;
        }
        details.hidden = event.node.hidden || visibleOthers === 0;
        summary.textContent = `Overlaps with ${visibleOthers} ${visibleOthers === 1 ? 'session' : 'sessions'}`;
        if (!details.hidden) visibleChoices.push(event);
      }
      block.hidden = events.every(event => event.node.hidden);
      block.classList.toggle('parallel-programme-flat', visibleChoices.length === 0);
      if (visibleChoices.length) {
        time.textContent = formatRange(Math.min(...visibleChoices.map(event => event.start)), Math.max(...visibleChoices.map(event => event.end)));
      }
    }

    const observer = new MutationObserver(refresh);
    events.forEach(({ node }) => observer.observe(node, { attributeFilter: ['hidden'] }));
    refresh();
    return block;
  }

  function groupRun(run, day) {
    if (run.length < 2) return;
    const marker = document.createComment('timed programme');
    run[0].node.before(marker);
    run.sort((a, b) => a.start - b.start);
    let cluster = [];
    let end = 0;
    function finish() {
      if (cluster.length) {
        const block = buildBlock(cluster, day);
        if (block) marker.before(block);
        else marker.before(...cluster.map(event => event.node));
      }
      cluster = [];
      end = 0;
    }
    for (const event of run) {
      if (event.start >= end) finish();
      cluster.push(event);
      end = Math.max(end, event.end);
    }
    finish();
    marker.remove();
  }

  for (const day of document.querySelectorAll(daySelector)) {
    let run = [];
    for (const child of [...day.children]) {
      const event = child.classList.contains('event') ? readEvent(child) : null;
      if (event) run.push(event);
      else {
        groupRun(run, day);
        run = [];
      }
    }
    groupRun(run, day);
  }

  if (presentationLists.length) {
    revealPresentation(location.hash);
    window.addEventListener('hashchange', () => revealPresentation(location.hash));
    document.addEventListener('click', event => revealPresentation(event.target.closest('a[href^="#"]')?.hash));
    let collapsedForPrint = [];
    window.addEventListener('beforeprint', () => {
      collapsedForPrint = presentationLists.filter(details => !details.open);
      collapsedForPrint.forEach(details => { details.open = true; });
    });
    window.addEventListener('afterprint', () => {
      collapsedForPrint.forEach(details => { details.open = false; });
    });
  }
})();
