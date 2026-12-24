(() => {
  const venues = {
    'hs-hall': {
      title: 'Hakeem Saeed Hall',
      description: 'Look for Hakeem Saeed Hall (HS Hall) on your schedule. The inaugural ceremony starts here at 9:15 a.m. on 5 January.',
      programme: './#inaugural-ceremony',
    },
    'saleem-asghar': {
      title: 'Saleem Asghar Hall',
      description: 'Show the session listing that names Saleem Asghar Hall. The hall hosts selected talks and performances.',
      programme: './#venue-saleem-asghar',
    },
    'umt-arena': {
      title: 'UMT Arena',
      description: 'The Cultural and Art Exhibition and stalls are on the ground floor of UMT Arena from 5 to 7 January.',
      programme: './#main-art-exhibition',
    },
    rooms: {
      title: 'Workshop and paper rooms',
      description: 'Find the room code beside the session title, such as 1N-10, 1N-11, 1N-12, 1C-15 or 1C-16. Show the code to an usher for directions.',
      programme: './#programme',
    },
    'north-corridor': {
      title: 'North Corridor',
      description: 'Look for the North Corridor on the first floor for the Traditional Architecture and Design exhibition, 4–7 January.',
      programme: './#hast-o-neest-architecture-exhibition',
    },
  };
  const commonSteps = [
    {
      title: 'Enter at South Faculty Gate',
      description: 'Use South Faculty Gate when you arrive at UMT Lahore. It is the designated entrance for symposium attendees.',
    },
    {
      title: 'Confirm your check-in point',
      description: 'Ask symposium staff at the gate where to check in. On 5 January, registration and reception run from 8:45 to 9:15 a.m. Check your workshop listing if you are coming on 4 January.',
    },
  ];

  const navigation = document.querySelector('#navigator');
  const buttons = document.querySelector('#destinations');
  const stepButtons = [...navigation.querySelectorAll('[data-stage]')];
  const title = document.querySelector('#step-title');
  const description = document.querySelector('#step-description');
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const programme = document.querySelector('#venue-programme');
  let venue = 'hs-hall';
  let step = 0;

  for (const [key, details] of Object.entries(venues)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'destination';
    button.dataset.venue = key;
    button.textContent = details.title;
    button.addEventListener('click', () => {
      if (key !== venue) window.location.hash = key;
    });
    buttons.append(button);
  }

  function render() {
    const destination = venues[venue];
    const current = commonSteps[step] ?? destination;
    for (const button of buttons.children) {
      button.setAttribute('aria-pressed', String(button.dataset.venue === venue));
    }
    for (const button of stepButtons) {
      if (Number(button.dataset.stage) === step) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    }
    title.textContent = current.title;
    description.textContent = current.description;
    previous.disabled = step === 0;
    next.textContent = step === 2 ? 'Start again' : 'Next step';
    programme.href = destination.programme;
  }

  function followHash() {
    const requested = window.location.hash.slice(1);
    venue = Object.hasOwn(venues, requested) ? requested : 'hs-hall';
    step = 0;
    render();
  }

  previous.addEventListener('click', () => {
    if (step > 0) step--;
    render();
  });
  next.addEventListener('click', () => {
    step = (step + 1) % 3;
    render();
  });
  for (const button of stepButtons) {
    button.addEventListener('click', () => {
      step = Number(button.dataset.stage);
      render();
    });
  }
  window.addEventListener('hashchange', followHash);
  followHash();
  navigation.hidden = false;
})();
