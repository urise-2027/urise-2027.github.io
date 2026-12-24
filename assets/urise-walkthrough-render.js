const COS = Math.sqrt(3) / 2;
const SIN = .48;

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return null;
  let width = 1;
  let height = 1;
  let scale = 1;
  let centerX = 0;
  let centerY = 0;
  let labels = [];

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  const project = (x, z, y = 0) => [
    centerX + (x - z) * COS * scale,
    centerY + ((x + z) * SIN - y) * scale,
  ];

  function polygon(points, fill, outline) {
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    if (outline) {
      context.strokeStyle = outline;
      context.lineWidth = .75;
      context.stroke();
    }
  }

  function floor(x, z, w, d, color, level = 0) {
    polygon([project(x,z,level), project(x+w,z,level), project(x+w,z+d,level), project(x,z+d,level)], color);
  }

  function quadAtZ(x, z, w, height, bottom, fill) {
    polygon([project(x,z,bottom), project(x+w,z,bottom), project(x+w,z,bottom+height), project(x,z,bottom+height)], fill);
  }

  function quadAtX(x, z, d, height, bottom, fill) {
    polygon([project(x,z,bottom), project(x,z+d,bottom), project(x,z+d,bottom+height), project(x,z,bottom+height)], fill);
  }

  function block({ x, z, width: w, depth: d, height: h, wall, side, roof, stand, zone }) {
    quadAtZ(x, z+d, w, h, 0, wall);
    quadAtX(x+w, z, d, h, 0, side);
    polygon([project(x,z,h),project(x+w,z,h),project(x+w,z+d,h),project(x,z+d,h)], roof, '#18352b55');

    if (!stand && h > 1) {
      const door = Math.min(w*.24, 1.35);
      quadAtZ(x+(w-door)/2, z+d, door, h*.56, 0, '#284940');
      for (let i = .8; i < w-.6; i += 1.3) {
        if (Math.abs(i-w/2) < door*.64) continue;
        quadAtZ(x+i, z+d, .58, h*.26, h*.46, '#44675d');
      }
      for (let i = .7; i < d-.5; i += 1.25) {
        quadAtX(x+w, z+i, .54, h*.25, h*.47, '#38534d');
      }
    } else if (stand && zone !== 'workshop') {
      quadAtZ(x+.24, z+d, w-.48, .46, h*.33, '#314a43');
      quadAtZ(x+.15, z+d, w-.30, .18, h*.28, '#fcdf9f');
    }
  }

  function ellipse(point, rx, ry, fill) {
    context.beginPath();
    context.ellipse(point[0], point[1], rx, ry, 0, 0, 2*Math.PI);
    context.fillStyle = fill;
    context.fill();
  }

  function tree({x,z}) {
    ellipse(project(x+.17,z+.14), .59*scale, .21*scale, '#16352c60');
    quadAtZ(x-.08,z,.16,.85,0,'#614b33');
    ellipse(project(x,z,1.05), .50*scale, .60*scale, '#2f6650');
    ellipse(project(x-.15,z-.12,1.27), .33*scale, .41*scale, '#4f805e');
  }

  function avatar({x,z}, moving) {
    const size = Math.max(scale, 9);
    const [px, py] = project(x,z);
    ellipse([px,py+1], .67*size, .24*size, '#142b27a8');
    ellipse([px,py], .48*size, .15*size, '#fbd478');
    const stride = moving ? Math.sin(performance.now()/95) * size*.16 : 0;
    context.strokeStyle = '#173d36';
    context.lineWidth = Math.max(2,size*.21);
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(px-size*.12,py-size*.50); context.lineTo(px-size*.22+stride,py-size*.06);
    context.moveTo(px+size*.12,py-size*.50); context.lineTo(px+size*.22-stride,py-size*.06);
    context.stroke();
    ellipse([px,py-size*.76], size*.38, size*.42, '#fbedd1');
    ellipse([px,py-size*1.25], size*.27, size*.30, '#a96847');
    ellipse([px-size*.06,py-size*1.35], size*.24, size*.19, '#283d34');
  }

  function showLabel(stop, point, highlighted) {
    if (point[0] < 32 || point[0] > width-32 || point[1] < 40 || point[1] > height-34) return;
    const font = width < 550 ? 10 : 12;
    context.font = `700 ${font}px system-ui, sans-serif`;
    const text = stop.name;
    const labelWidth = context.measureText(text).width + 13;
    const h = font+9;
    const baseY = point[1]-font-10;
    const positions = [[0,0],[0,-h-3],[0,h+3],[0,-2*h-6],[-labelWidth*.55,-h/2],[labelWidth*.55,-h/2],[0,2*h+6]];
    const candidate = positions.map(([dx,dy]) => ({
      x: Math.max(3, Math.min(width-labelWidth-3, point[0]-labelWidth/2+dx)),
      y: baseY+dy,
    })).find(({x,y}) => y >= 6 && y+h <= height-6 && !labels.some(other =>
      x < other.x+other.width+3 && x+labelWidth+3 > other.x && y < other.y+other.height+2 && y+h+2 > other.y));
    if (!candidate) return;
    const {x,y} = candidate;
    if (Math.abs(y-baseY) > 4 || Math.abs(x+labelWidth/2-point[0]) > 8) {
      context.beginPath();
      context.moveTo(...point);
      context.lineTo(Math.min(x+labelWidth,Math.max(x,point[0])),y+h/2);
      context.strokeStyle = highlighted ? '#ffd47b' : '#405746';
      context.lineWidth = 1;
      context.stroke();
    }
    context.fillStyle = highlighted ? '#ffd47b' : '#132f28ed';
    context.beginPath();
    context.roundRect(x,y,labelWidth,h,4);
    context.fill();
    context.fillStyle = highlighted ? '#222d22' : '#f3f5eb';
    context.textBaseline = 'middle';
    context.fillText(text,x+6,y+h/2);
    labels.push({stop,x,y,width:labelWidth,height:h});
  }

  function draw(world, player, route, goal, moving) {
    if (!width || !height) return;
    scale = Math.min(width/(COS*(world.width+world.depth)+5), height/(SIN*(world.width+world.depth)+8));
    centerX = width/2-(world.width-world.depth)*COS*scale/2;
    centerY = (height-(world.width+world.depth)*SIN*scale)/2+scale*.8;
    const light = context.createLinearGradient(0,0,0,height);
    light.addColorStop(0, '#254f42');
    light.addColorStop(1, '#122c25');
    context.fillStyle = light;
    context.fillRect(0,0,width,height);

    const arena = world.id === 'arena';
    quadAtZ(0,world.depth,world.width,.48,-.48,'#304c3f');
    quadAtX(world.width,0,world.depth,.48,-.48,'#243c31');
    floor(0,0,world.width,world.depth,arena ? '#d7cbae' : '#72956a');
    if (arena) {
      floor(.8,1.1,5,17,'#a8bcc2',.02);
      floor(1.8,15.4,22,3.2,'#b1c6cd',.02);
      floor(9,8,11,6,'#a4c4a0',.02);
      floor(24,7,5,11,'#dbb38b',.02);
      floor(24,4,5,3,'#caa7b8',.02);
    }
    for (const path of world.paths) floor(path.x,path.z,path.width,path.depth,arena ? '#e5dbc0' : '#c0b291',.035);
    for (const building of world.blocks) floor(building.x+.2,building.z+.18,building.width+.22,building.depth+.2,'#1b40314d',.04);

    if (route.length) {
      context.beginPath();
      context.moveTo(...project(player.x,player.z,.06));
      for (const point of route) context.lineTo(...project(point.x,point.z,.06));
      context.lineWidth = Math.max(2,scale*.22);
      context.strokeStyle = '#366c58';
      context.lineJoin = 'round';
      context.lineCap = 'round';
      context.stroke();
      for (const point of route) ellipse(project(point.x,point.z,.07),scale*.14,scale*.105,'#ffe296');
    }
    if (goal) ellipse(project(goal.point.x,goal.point.z,.07),scale*.6,scale*.34,'#ffe389');

    const items = world.blocks.map(b => ({depth: b.x+b.z+(b.width+b.depth)*.55, draw: () => block(b)}));
    for (const t of world.trees) items.push({depth:t.x+t.z,draw: () => tree(t)});
    if (!arena) {
      for (const offset of [-1.25, .8]) {
        const pillar = {x:14+offset,z:21.45,width:.45,depth:.42,height:1.2,wall:'#ddc296',side:'#a38b67',roof:'#f4e5bd'};
        items.push({depth:pillar.x+pillar.z+.4, draw: () => block(pillar)});
      }
    }
    items.push({depth:player.x+player.z,draw:()=>avatar(player,moving)});
    items.sort((a,b)=>a.depth-b.depth).forEach(item=>item.draw());

    labels = [];
    const labelPoint = stop => stop.block
      ? project(stop.block.x+stop.block.width/2,stop.block.z+stop.block.depth/2,stop.block.height+.3)
      : project(stop.point.x,stop.point.z,.65);
    if (goal) showLabel(goal,labelPoint(goal),true);
    for (const stop of world.stops) {
      if (stop.id === goal?.id || stop.id === 'dinner') continue;
      showLabel(stop,labelPoint(stop),false);
    }
    const [x,y] = project(player.x,player.z);
    return {x:Math.max(41,Math.min(width-41,x)),y:y+9};
  }

  function targetAt(event) {
    const bounds = canvas.getBoundingClientRect();
    const px = event.clientX - bounds.left;
    const py = event.clientY - bounds.top;
    const label = labels.find(l => px >= l.x && px <= l.x+l.width && py >= l.y && py <= l.y+l.height);
    if (label) return {stop:label.stop};
    const delta = (px-centerX)/(COS*scale);
    const sum = (py-centerY)/(SIN*scale);
    return {point:{x: Math.round((sum+delta)/2), z: Math.round((sum-delta)/2)}};
  }

  return { resize, draw, targetAt };
}
