(() => {
  const rangePattern = /\b(\d{1,2}):([0-5]\d)\s*(AM|PM)?\s*[–—-]\s*(\d{1,2}):([0-5]\d)\s*(AM|PM)\b/i;
  const daySelector = '#pre-symposium, #day-1, #day-2, #day-3';
  const setupTitle = /^(registration|tea(?:\s|$)|lunch(?:\s|$)|dinner(?:\s|$)|technical setup|evening transition)/i;
  const usedIds = new Set([...document.querySelectorAll('[id]')].map(node => node.id));
  const presentationLists = [];
  // Public names and categories from the volunteer directory and venue crew sheets.
  const volunteerData = {
  "teams": {
    "Abdul Sallam": "SL&H",
    "Ahmed Mumtaz Hussain": "PSV&L",
    "Aiman Ghazanfar": "R&R",
    "Aiman Zahra": "MP&O",
    "Aisha Shoaib": "R&R",
    "Ambreen Ali": "R&R",
    "Muniha": "SL&H",
    "Sumbul Aziz": "SL&H",
    "Areeba Ghazanfar": "R&R",
    "Areej Fatima": "PSV&L",
    "Ayesha Kamal": "R&R",
    "Ayesha Mumtaz": "PSV&L",
    "Ayesha Rehman": "R&R",
    "Eman Fatima": "R&R",
    "Faham Zeeshan": "MP&O",
    "Fatima Rochelle Bukhari": "SL&H",
    "Haadiya Adnan": "SL&H",
    "Hassan Gondal": "MP&O",
    "Humaira Armoghan Malik": "R&R",
    "Humna Razaq": "PSV&L",
    "Iman Masood": "PSV&L",
    "Iman Mohsin": "MP&O",
    "Iqra Azam": "SL&H",
    "Iqra Zainab": "MP&O",
    "Jaweria Saleem": "SL&H",
    "Khadija Iftikhar": "PSV&L",
    "Khadija Rehman": "PSV&L",
    "Khansa Nadeem": "PSV&L",
    "Maida Razaq": "PSV&L",
    "Maira Amjad": "PSV&L",
    "Maisa Aslam": "MP&O",
    "Muhammad Mueez Mumtaz": "PSV&L",
    "Muhammad Tariq Saeed": "PSV&L",
    "Muhammad Yaseen": "MP&O",
    "Naima Shafique": "PSV&L",
    "Ruhma Younas": "SL&H",
    "Rujab Khurram": "R&R",
    "Saba Farooq": "SL&H",
    "Sabeet": "PSV&L",
    "Sadia Shahid": "SL&H",
    "Sarah Muhammad": "MP&O",
    "Shafaq Fatima": "PSV&L",
    "Shamma Basheer": "R&R",
    "Shanzay Rizwan": "R&R",
    "Sheeza Imtiaz": "R&R",
    "Syeda Filza Mehdi": "MP&O",
    "Yasra Sani": "PSV&L",
    "Zaynah Kamran": "MP&O",
    "Zeenat Hashim": "R&R",
    "Zeyena Malik": "MP&O"
  },
  "sessionRoles": {
    "day-1|Digitizing Folk Wisdom · Documentary Screening, Presentation and Discussion": {
      "Khadija Iftikhar": "RC"
    },
    "day-1|Featured Literary Address / Conversation · The Merman and the Book of Power: A Qissa": {
      "Ambreen Ali": "RC",
      "Humaira Armoghan Malik": "SL&H"
    },
    "day-1|International Keynote Address · Language, Identity, and Cultural Expression in a Globalized World: A Sociolinguistic Perspective": {
      "Yasra Sani": "RC"
    },
    "day-1|Roundtable · Writing Society: Storytelling, Justice and Cultural Memory": {
      "Muhammad Tariq Saeed": "RC"
    },
    "day-1|Welcome and Film Introduction": {
      "Yasra Sani": "RC"
    },
    "day-1|academic-papers-i-a": {
      "Maira Amjad": "RC"
    },
    "day-1|academic-papers-i-b": {
      "Muhammad Tariq Saeed": "RC"
    },
    "day-1|dance-of-triumph-screening": {
      "Yasra Sani": "RC"
    },
    "day-1|hast-o-neest-calligraphy-1": {
      "Yasra Sani": "RC"
    },
    "day-1|hast-o-neest-geometric-patterns-1": {
      "Fatima Rochelle Bukhari": "RC"
    },
    "day-1|hast-o-neest-manuscript-illumination-1": {
      "Ambreen Ali": "RC"
    },
    "day-1|hast-o-neest-mughal-miniatures-1": {
      "Fatima Rochelle Bukhari": "RC"
    },
    "day-1|inaugural-ceremony": {
      "Yasra Sani": "RC"
    },
    "day-1|love-the-stories-that-shape-us": {
      "Sarah Muhammad": "RC"
    },
    "day-1|shafag-keynote-conversation": {
      "Yasra Sani": "RC"
    },
    "day-1|sohnni-mahival-performance": {
      "Yasra Sani": "RC"
    },
    "day-1|subbah-mir-featured-talk": {
      "Sarah Muhammad": "RC"
    },
    "day-2|Featured Panel · Preserving/Reviving Pakistan's Oral Heritage": {
      "Muhammad Tariq Saeed": "RC"
    },
    "day-2|Featured Talk · Languages of Memory: Literature, Cultural Identity and the Pashtun Imagination": {
      "Maira Amjad": "RC"
    },
    "day-2|Keynote · Surviving AI: Lessons from Folk Literature": {
      "Maira Amjad": "RC"
    },
    "day-2|academic-papers-ii-a": {
      "Sarah Muhammad": "RC"
    },
    "day-2|academic-papers-ii-b": {
      "Faham Zeeshan": "RC"
    },
    "day-2|acting-for-life": {
      "Faham Zeeshan": "RC"
    },
    "day-2|asghar-nadeem-syed-keynote": {
      "Fatima Rochelle Bukhari": "RC"
    },
    "day-2|hast-o-neest-architecture-panel": {
      "Ambreen Ali": "RC"
    },
    "day-2|hast-o-neest-calligraphy-2": {
      "Yasra Sani": "RC"
    },
    "day-2|hast-o-neest-carpet-weaving-2": {
      "Maira Amjad": "RC"
    },
    "day-2|hast-o-neest-manuscript-illumination-2": {
      "Sarah Muhammad": "RC"
    },
    "day-2|hast-o-neest-mughal-miniatures-2": {
      "Muhammad Tariq Saeed": "RC"
    },
    "day-2|kaash-kalash-screening": {
      "Fatima Rochelle Bukhari": "RC"
    },
    "day-2|khalid-hasan-khan-featured-talk": {
      "Faham Zeeshan": "RC"
    },
    "day-2|pakistan-uzbekistan-cultural-ties": {
      "Maira Amjad": "RC"
    },
    "day-2|submitted-session-ur-045": {
      "Yasra Sani": "RC"
    },
    "day-3|In Conversation with the Author · The Location of the Posthuman in Postcolonial Culture: Human-Machine Entanglements in Pakistani Anglophone Fiction, 2000–2020": {
      "Maira Amjad": "RC"
    },
    "day-3|academic-papers-iii-a": {
      "Muhammad Tariq Saeed": "RC"
    },
    "day-3|academic-papers-iii-b": {
      "Sarah Muhammad": "RC"
    },
    "day-3|chinese-cultural-demonstrations": {
      "Ambreen Ali": "RC"
    },
    "day-3|hast-o-neest-carpet-weaving-3": {
      "Fatima Rochelle Bukhari": "RC"
    },
    "day-3|hast-o-neest-craft-of-poetry-3": {
      "Sarah Muhammad": "RC"
    },
    "day-3|hast-o-neest-rumi-and-masnavi-3": {
      "Khansa Nadeem": "RC"
    },
    "day-3|kabli-pulao-conversation": {
      "Yasra Sani": "RC"
    },
    "day-3|khanum-shaikh-keynote": {
      "Maira Amjad": "RC"
    },
    "day-3|submitted-session-ur-017": {
      "Ambreen Ali": "RC"
    },
    "day-3|submitted-session-ur-025": {
      "Maira Amjad": "RC"
    },
    "day-3|submitted-session-ur-038": {
      "Muhammad Tariq Saeed": "RC"
    },
    "day-3|valedictory-ceremony": {
      "Faham Zeeshan": "RC"
    }
  }
};
  const volunteerCategories = [
    ['RC', 'Room coordinator'],
    ['PSV&L', 'Programme, stage, venue and logistics'],
    ['R&R', 'Registration and reception'],
    ['SL&H', 'Speaker liaison and hospitality'],
    ['MP&O', 'Media, publicity and outreach'],
    ['CE&E', 'Cultural events and exhibition'],
    ['Music', 'Music and orchestra'],
    ['Support', 'Session volunteers'],
  ];

  function groupVolunteers(day) {
    for (const panel of day.querySelectorAll('.event .session-volunteers')) {
      const summary = panel.querySelector(':scope > summary');
      const list = panel.querySelector(':scope > ul');
      if (!summary) continue;
      if (!list?.children.length) {
        summary.textContent = 'Volunteers';
        continue;
      }
      const event = panel.closest('.event');
      const title = event.querySelector('.evtitle')?.textContent.trim().replace(/\s+/g, ' ') ?? '';
      const assignments = volunteerData.sessionRoles[`${day.id}|${event.id || title}`] ?? {};
      const groups = new Map();
      for (const item of list.children) {
        const name = item.textContent.trim().replace(/\s+/g, ' ');
        const role = item.dataset.volunteerRole ?? assignments[name] ?? volunteerData.teams[name] ?? 'Support';
        const members = groups.get(role) ?? [];
        members.push(name);
        groups.set(role, members);
      }

      const categories = document.createElement('dl');
      categories.className = 'session-volunteer-roles';
      for (const [code, title] of volunteerCategories) {
        if (!groups.has(code)) continue;
        const row = document.createElement('div');
        const category = document.createElement('dt');
        if (code.includes('&')) {
          const abbreviation = document.createElement('abbr');
          abbreviation.title = title;
          abbreviation.setAttribute('aria-label', title);
          abbreviation.textContent = code;
          category.append(abbreviation);
        } else {
          category.textContent = title;
        }
        const volunteers = document.createElement('dd');
        volunteers.textContent = groups.get(code).join(', ');
        row.append(category, volunteers);
        categories.append(row);
      }
      summary.textContent = `Volunteers (${list.children.length})`;
      list.replaceWith(categories);
    }
  }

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

  function addPresentationsControl(node, openByDefault = false) {
    const list = node.querySelector('ol.academic-participants');
    if (!list || list.children.length < 4 || list.closest('.parallel-presentations')) return;
    const details = document.createElement('details');
    details.className = 'parallel-presentations';
    details.open = openByDefault || node.hasAttribute('data-keep-presentations-open');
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
      addPresentationsControl(choice.event.node);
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

  function addSiteVisitCounter() {
    if (!document.getElementById('programme') || !document.getElementById('volunteers')) return;
    const footer = document.querySelector('footer.footer > .wrap');
    if (!footer || footer.querySelector('.site-visit-counter')) return;

    const counter = document.createElement('img');
    counter.className = 'site-visit-counter';
    counter.alt = 'Site visits counter';
    counter.height = 20;
    counter.hidden = true;
    counter.decoding = 'async';
    counter.referrerPolicy = 'no-referrer';
    counter.addEventListener('load', () => { counter.hidden = false; }, { once: true });
    footer.append(counter);
    counter.src = 'https://hits.sh/urise-2027.github.io.svg?label=Site%20visits&style=flat-square&color=266c61';
  }

  addSiteVisitCounter();

  function addVolunteerSearch() {
    const directory = document.getElementById('volunteers');
    const form = directory?.querySelector('#attendee-volunteer-search');
    if (!form) return;

    const input = form.querySelector('input');
    const clear = form.querySelector('button');
    const status = form.querySelector('[role="status"]');
    const normalizeName = name => name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
    const teams = [...directory.querySelectorAll('.volunteer-team')].map(team => ({
      team,
      people: [...team.querySelectorAll('.volunteer-card')].map(card => ({
        card,
        name: normalizeName(card.querySelector('.volunteer-person strong')?.textContent ?? ''),
      })),
    }));
    function update() {
      const words = normalizeName(input.value).split(/\s+/);
      let total = 0;
      for (const { team, people } of teams) {
        const matches = people.filter(({ card, name }) => {
          card.hidden = !words.every(word => name.includes(word));
          return !card.hidden;
        }).length;
        total += matches;
        team.hidden = matches === 0;
      }
      clear.hidden = !input.value;
      status.textContent = !input.value ? '' : total
        ? `${total} volunteer${total === 1 ? '' : 's'} found.`
        : 'No volunteers found. Try a different spelling or use a team link.';
    }
    function reset() {
      input.value = '';
      update();
    }
    form.addEventListener('submit', event => event.preventDefault());
    input.addEventListener('input', update);
    clear.addEventListener('click', () => {
      reset();
      input.focus();
    });
    directory.querySelector('.volunteer-team-nav')?.addEventListener('click', reset);
    form.hidden = false;
  }

  function venueGuideFor(details) {
    const venue = [...details.querySelectorAll(':scope > .speaker strong')]
      .find(heading => /^venue:?$/i.test(heading.textContent.trim()))?.parentElement;
    if (venue && !/zaman mosque/i.test(venue.textContent)) return venue;
    return [...details.querySelectorAll(':scope > .status')]
      .find(status => /\broom\s+\d[A-Z]-\d+/i.test(status.textContent));
  }

  function addAttendeeSessionLinks(day) {
    for (const node of day.querySelectorAll('.event')) {
      const details = node.children[1];
      const title = details?.querySelector('.evtitle')?.textContent.trim();
      if (!title || setupTitle.test(title)) continue;
      const id = anchorFor({ node, title, start: readEvent(node)?.start ?? 0 }, day);
      const venue = venueGuideFor(details);
      if (venue) {
        const text = venue.textContent;
        const target = /\b(?:HS Hall|Hakeem Saeed Hall)\b/i.test(text) ? 'venue-hs-hall'
          : /Saleem Asghar Hall/i.test(text) ? 'venue-saleem-asghar'
          : /UMT Arena/i.test(text) ? 'venue-arena'
          : 'venue-rooms';
        const link = document.createElement('a');
        link.className = 'attendee-venue-link';
        link.href = '#' + target;
        link.textContent = 'Venue guide';
        venue.append(' ', link);
        venue.classList.add('attendee-event-venue');
        const titleNode = details.querySelector(':scope > .evtitle');
        if (titleNode) titleNode.after(venue);
      }

      const share = document.createElement('button');
      share.type = 'button';
      share.className = 'attendee-share';
      share.textContent = 'Copy session link';
      share.setAttribute('aria-label', 'Copy session link for ' + title);
      const result = document.createElement('span');
      result.className = 'attendee-share-status';
      result.setAttribute('role', 'status');
      share.addEventListener('click', async () => {
        const url = new URL(location.pathname, location.origin);
        url.hash = id;
        try {
          await navigator.clipboard.writeText(url.href);
          result.textContent = 'Link copied.';
        } catch {
          let input = details.querySelector('.attendee-share-link');
          if (!input) {
            input = document.createElement('input');
            input.className = 'attendee-share-link';
            input.readOnly = true;
            input.setAttribute('aria-label', 'Session link');
            result.after(input);
          }
          input.value = url.href;
          input.select();
          result.textContent = 'Copy the selected link.';
        }
      });
      details.append(share, result);
    }
  }

  function startLiveProgramme() {
    const panel = document.getElementById('attendee-live');
    if (!panel) return;
    const days = new Map([
      ['2027-01-04', 'pre-symposium'], ['2027-01-05', 'day-1'],
      ['2027-01-06', 'day-2'], ['2027-01-07', 'day-3'],
    ]);
    const clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    });
    const dateLabel = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi', weekday: 'long', day: 'numeric', month: 'long',
    });
    function showSessions(container, sessions, empty) {
      if (!sessions.length) {
        container.textContent = empty;
        return;
      }
      const list = document.createElement('ul');
      for (const {node, title, start, end} of sessions) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + node.id;
        link.textContent = title;
        const time = document.createElement('span');
        time.textContent = formatRange(start, end) + ' · ';
        item.append(time, link);
        list.append(item);
      }
      container.replaceChildren(list);
    }
    function update() {
      const instant = new Date();
      const local = Object.fromEntries(clock.formatToParts(instant).map(({type, value}) => [type, value]));
      const day = document.getElementById(days.get(`${local.year}-${local.month}-${local.day}`) ?? '');
      panel.hidden = !day;
      if (!day) return;
      const currentMinute = Number(local.hour) * 60 + Number(local.minute);
      const sessions = [...day.querySelectorAll('.event[id]')].map(readEvent)
        .filter(session => session?.session).sort((a, b) => a.start - b.start);
      const now = sessions.filter(({start, end}) => start <= currentMinute && currentMinute < end);
      const next = sessions.find(({start}) => start > currentMinute);
      const upcoming = next ? sessions.filter(({start}) => start === next.start) : [];
      panel.querySelector('#attendee-live-date').textContent = dateLabel.format(instant) + ' · Lahore time (PKT)';
      showSessions(panel.querySelector('#attendee-now'), now, 'No timed sessions are scheduled at the moment.');
      showSessions(panel.querySelector('#attendee-next'), upcoming, 'No further timed sessions are scheduled today.');
    }
    update();
    setInterval(update, 60_000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) update();
    });
  }

  const attendeeTools = Boolean(document.getElementById('attendee-live'));
  addVolunteerSearch();

  for (const day of document.querySelectorAll(daySelector)) {
    groupVolunteers(day);
    if (attendeeTools) addAttendeeSessionLinks(day);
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
    // Non-parallel lists remain expanded, with the same disclosure control.
    day.querySelectorAll('.event').forEach(node => addPresentationsControl(node, true));
  }

  if (attendeeTools) startLiveProgramme();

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
