import { worlds, itineraries } from './urise-walkthrough-map.js';
import { createRenderer } from './urise-walkthrough-render.js?v=2';

const byId = id => document.getElementById(id);
const canvas = byId('campus');
const renderer = createRenderer(canvas);
const picker = byId('destination');
const status = byId('walk-status');
const avatarLabel = byId('avatar-label');
const roleLabels = { participant:'Participant', presenter:'Presenter', exhibitor:'Exhibitor' };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pressed = new Map();
const directions = {
  up: { x: -1, z: -1 }, right: { x: 1, z: -1 },
  down: { x: 1, z: 1 }, left: { x: -1, z: 1 },
};
const keys = {
  arrowup: 'up', w: 'up', arrowright: 'right', d: 'right',
  arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left',
};
const arenaGroups = [
  [undefined, 'Orientation'], ['exhibition', 'Exhibitions · front and left'],
  ['stall', 'Stalls'], ['workshop', 'Workshops · centre'],
  ['food', 'Food vendors · right side'], ['photo', 'Photo booth · right side'],
];
const currentUrl = new URL(location.href);
const attendeeRole = currentUrl.searchParams.get('role');
const sharedStand = worlds.arena.stops.find(stop => stop.id === currentUrl.searchParams.get('stall'));
const sharedVenue = worlds.campus.stops.find(stop => stop.id === currentUrl.searchParams.get('venue'));

let role = Object.hasOwn(itineraries, attendeeRole) ? attendeeRole : sharedStand ? 'exhibitor' : 'participant';
let scene = sharedStand ? 'arena' : 'campus';
let player = {...worlds[scene].start};
let selected = sharedStand ?? sharedVenue ?? worlds[scene].stops[0];
let routeIndex = 0;
let path = [];
let afterWalk = null;
let frame = 0;
let lastTime = 0;

const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const world = () => worlds[scene];

function passable({x,z}) {
  return x >= .55 && x <= world().width-.55 && z >= .55 && z <= world().depth-.55 &&
    !world().blocks.some(b => x > b.x-.26 && x < b.x+b.width+.26 && z > b.z-.26 && z < b.z+b.depth+.26) &&
    !world().trees.some(t => distance(t,{x,z}) < .4);
}

function closestTile(point) {
  const options = [];
  for (let z = Math.floor(point.z)-1; z <= Math.ceil(point.z)+1; z++) {
    for (let x = Math.floor(point.x)-1; x <= Math.ceil(point.x)+1; x++) {
      if (passable({x,z})) options.push({x,z});
    }
  }
  return options.sort((a,b) => distance(a,point)-distance(b,point))[0];
}

// Walk on the traversable grid so the avatar detours around rooms and stands.
function planRoute(point) {
  const from = closestTile(player);
  const to = closestTile(point);
  if (!from || !to) return null;
  const key = tile => `${tile.x},${tile.z}`;
  const queue = [from];
  const parents = new Map([[key(from),null]]);
  for (let index = 0; index < queue.length; index++) {
    const here = queue[index];
    if (key(here) === key(to)) {
      const route = [to];
      let previous = parents.get(key(to));
      while (previous) {
        route.push(previous);
        previous = parents.get(key(previous));
      }
      route.reverse();
      if (distance(route[0],player) < .1) route.shift();
      return route;
    }
    for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const next = {x:here.x+dx,z:here.z+dz};
      if (!parents.has(key(next)) && passable(next)) {
        queue.push(next);
        parents.set(key(next),here);
      }
    }
  }
  return null;
}

function render() {
  const anchor = renderer?.draw(world(),player,path,selected,path.length > 0 || pressed.size > 0);
  if (!anchor) return;
  avatarLabel.style.left = `${anchor.x}px`;
  avatarLabel.style.top = `${anchor.y}px`;
  avatarLabel.hidden = false;
}

function animate(now) {
  frame = 0;
  const dt = lastTime ? Math.min(.04,(now-lastTime)/1000) : .016;
  lastTime = now;
  if (pressed.size) {
    const total = [...pressed.values()].map(direction => directions[direction])
      .reduce((v,d) => ({x:v.x+d.x,z:v.z+d.z}),{x:0,z:0});
    const magnitude = Math.hypot(total.x,total.z);
    if (magnitude) move(total.x/magnitude,total.z/magnitude,dt*4.6);
  } else if (path.length) {
    const target = path[0];
    const remaining = distance(player,target);
    if (remaining <= dt*6.6) {
      player = {...target};
      path.shift();
      if (!path.length) finishWalk();
    } else {
      player.x += (target.x-player.x)*dt*6.6/remaining;
      player.z += (target.z-player.z)*dt*6.6/remaining;
    }
  }
  render();
  if (pressed.size || path.length) startFrame();
  else lastTime = 0;
}

function startFrame() {
  if (!frame) frame = requestAnimationFrame(animate);
}

function move(x,z,amount) {
  const horizontal = {x:player.x+x*amount,z:player.z};
  if (passable(horizontal)) player = horizontal;
  const vertical = {x:player.x,z:player.z+z*amount};
  if (passable(vertical)) player = vertical;
  const nearby = world().stops.find(stop => distance(player,stop.point) < 1);
  byId('location-label').textContent = nearby?.title ?? (scene === 'arena' ? 'Arena floor' : 'Campus paths');
}

function manualStart(key,direction) {
  if (!pressed.size) {
    path = [];
    afterWalk = null;
    status.textContent = '';
  }
  pressed.set(key,direction);
  startFrame();
}

function walkTo(point, callback) {
  pressed.clear();
  const plan = planRoute(point);
  if (!plan) {
    status.textContent = 'Choose a marked destination or an open part of the path.';
    return;
  }
  afterWalk = callback;
  path = plan;
  if (reducedMotion.matches || !renderer || !path.length) {
    if (path.length) player = {...path.at(-1)};
    path = [];
    finishWalk();
    render();
  } else startFrame();
}

function finishWalk() {
  const complete = afterWalk;
  afterWalk = null;
  complete?.();
}

function choose(id) {
  const stop = world().stops.find(item => item.id === id);
  if (!stop) return;
  selected = stop;
  picker.value = id;
  byId('stop-title').textContent = stop.title;
  byId('stop-description').textContent = stop.description;
  byId('programme-link').href = stop.link;
  byId('copy-stop').hidden = scene !== 'arena' || stop.id === 'arena-entry';
  byId('walk').textContent = id === 'arena' ? 'Walk into the Arena' : 'Walk there';
  for (const button of byId('itinerary').querySelectorAll('button')) {
    if (button.dataset.stop === id) button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  }
  render();
}

function openScene(next, destination) {
  const exitPoint = worlds.campus.stops.find(stop => stop.id === 'arena').point;
  const oldScene = scene;
  scene = next;
  player = {...(oldScene === 'arena' && next === 'campus' ? exitPoint : world().start)};
  path = [];
  afterWalk = null;
  pressed.clear();
  status.textContent = '';
  refreshScene(destination);
}

function refreshScene(destination) {
  const inside = scene === 'arena';
  byId('scene-title').textContent = inside ? 'Inside UMT Arena' : 'UMT campus';
  byId('scene-note').textContent = inside ? 'Ground floor · illustrated stand placements' : 'Illustrated layout · walking rehearsal';
  byId('location-label').textContent = inside ? 'Arena entrance' : distance(player,world().start) < 1 ? 'South Faculty Gate' : 'UMT Arena entrance';
  byId('destination-label').textContent = inside ? 'Choose a stand or activity' : 'Choose a campus stop';
  byId('show-campus').setAttribute('aria-pressed',String(!inside));
  byId('show-arena').setAttribute('aria-pressed',String(inside));
  byId('arena-key').hidden = !inside;
  byId('role-route').hidden = inside;
  picker.replaceChildren();
  for (const [zone,label] of inside ? arenaGroups : [[undefined,'Campus stops']]) {
    const group = document.createElement('optgroup');
    group.label = label;
    for (const stop of world().stops.filter(item => item.zone === zone)) {
      const option = document.createElement('option');
      option.value = stop.id;
      option.textContent = stop.title;
      group.append(option);
    }
    picker.append(group);
  }
  choose(destination ?? world().stops[0].id);
}

function travel(targetScene, id) {
  if (targetScene !== scene) {
    if (targetScene === 'arena') {
      travel('campus','arena');
      return;
    }
    openScene('campus',id);
  }
  choose(id);
  const target = selected;
  status.textContent = 'Walking to ' + target.title + '…';
  walkTo(target.point, () => {
    if (target.id === 'arena') {
      openScene('arena');
      status.textContent = 'You’re inside UMT Arena. Choose a stand or activity to walk to it.';
    } else {
      status.textContent = 'You’ve reached ' + target.title + '.';
      byId('location-label').textContent = target.title;
    }
  });
}

function reset() {
  routeIndex = 0;
  scene = 'campus';
  openScene('campus','gate');
}

function renderRoles() {
  avatarLabel.textContent = roleLabels[role];
  avatarLabel.dataset.role = role;
  for (const button of byId('roles').querySelectorAll('button')) {
    button.setAttribute('aria-pressed',String(button.dataset.role === role));
  }
  const list = byId('itinerary');
  const items = itineraries[role].map(([area,id],index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = worlds[area].stops.find(stop => stop.id === id).title;
    button.dataset.stop = id;
    button.addEventListener('click',() => {
      routeIndex = index;
      travel(area,id);
    });
    item.append(button);
    return item;
  });
  list.replaceChildren(...items);
}

byId('roles').addEventListener('click',event => {
  const choice = event.target.closest('[data-role]');
  if (!choice || choice.dataset.role === role) return;
  role = choice.dataset.role;
  renderRoles();
  reset();
});
picker.addEventListener('change',() => {
  path = [];
  afterWalk = null;
  status.textContent = '';
  choose(picker.value);
});
byId('walk').addEventListener('click',() => travel(scene,selected.id));
byId('reset').addEventListener('click',reset);
byId('show-campus').addEventListener('click',() => {
  if (scene !== 'campus') openScene('campus','arena');
});
byId('show-arena').addEventListener('click',() => {
  if (scene !== 'arena') travel('campus','arena');
});
byId('next-stop').addEventListener('click',() => {
  const itinerary = itineraries[role];
  if (role === 'exhibitor' && scene === 'arena') {
    picker.focus();
    status.textContent = 'Choose your stall or exhibition from the Arena list.';
    return;
  }
  routeIndex = (routeIndex + 1) % itinerary.length;
  travel(...itinerary[routeIndex]);
});
byId('copy-stop').addEventListener('click', async () => {
  const link = new URL(location.pathname,location.origin);
  link.searchParams.set('stall',selected.id);
  try {
    await navigator.clipboard.writeText(link.href);
    status.textContent = 'Stand link copied.';
  } catch {
    const copy = document.createElement('input');
    copy.readOnly = true;
    copy.value = link.href;
    copy.setAttribute('aria-label','Stand link');
    status.replaceChildren(copy);
    copy.select();
  }
});

canvas.addEventListener('click',event => {
  canvas.focus({preventScroll:true});
  const target = renderer?.targetAt(event);
  if (target?.stop) travel(scene,target.stop.id);
  else if (target?.point && passable(target.point)) {
    walkTo(target.point,() => {
      status.textContent = '';
      byId('location-label').textContent = scene === 'arena' ? 'Arena floor' : 'Campus paths';
    });
  }
});
canvas.addEventListener('keydown',event => {
  const key = event.key.toLowerCase();
  if (!keys[key] || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  if (!event.repeat) manualStart(key,keys[key]);
});
window.addEventListener('keyup',event => pressed.delete(event.key.toLowerCase()));
canvas.addEventListener('blur',() => pressed.clear());
window.addEventListener('blur',() => pressed.clear());
for (const button of document.querySelectorAll('[data-direction]')) {
  const direction = button.dataset.direction;
  button.addEventListener('pointerdown',event => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    manualStart(event.pointerId,direction);
    const vector = directions[direction];
    move(vector.x,vector.z,.20);
    render();
  });
  button.addEventListener('lostpointercapture',event => pressed.delete(event.pointerId));
  button.addEventListener('click',event => {
    if (event.detail !== 0) return;
    path = [];
    afterWalk = null;
    const vector = directions[direction];
    move(vector.x,vector.z,.4);
    render();
  });
}

byId('simulator').hidden = false;
renderRoles();
if (renderer) {
  new ResizeObserver(() => {
    renderer.resize();
    render();
  }).observe(canvas);
  renderer.resize();
} else {
  canvas.hidden = true;
  document.querySelector('.dpad').hidden = true;
  status.textContent = 'Use the venue list for the guided walkthrough.';
}
refreshScene(selected.id);
