'use strict';

const deck = window.CAUSAL_DECK;
const titles = [
  'The Button That Was Never Pressed', 'The Causal Architecture', 'Counterfactual Analysis',
  'Historical Reconstruction', 'Nonlinear Simulation Laboratory', 'Boundary Value Analysis',
  'humanity.exe', 'Video d Soq Mghribi', 'Distance ≠ Independence',
  'The Amplification of a Signal', 'HumanRegression.test', 'Five Extra Minutes',
  'Impact Outlives Its Origin', 'Temporal Coordinates', 'Do Good',
  'What Remains Unexecuted?', 'See You in 2076',
];
const cues = {
  13: ['Temporal coordinates', 'Reveal YOU.'],
};
const NS = 'http://www.w3.org/2000/svg';
const element = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const presenter = params.has('presenter');
let state = { slide: 0, cue: 0, black: false, revision: 0 };
const bundledVideo = 'assets/Design%20sans%20titre.mp4';
const soukPoster = 'assets/souk-poster.jpg';
let videoOverride = '';
let consoleWindow;
let stageWindow = presenter ? window.opener : null;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let orbitFrame = 0;
let simulationFrame = 0;
let orbitPhase = 0;
let visibleSlide = null;

function svg(tag, attributes) {
  const node = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

function shapeText(shape, slide, cue) {
  const { w, h, paragraphs, padding } = shape;
  const isCoverCredit = slide === 0 && paragraphs[0].runs[0].text.trim() === 'Prepared & Presented by';
  const box = svg('foreignObject', { width: w, height: isCoverCredit ? 85 : h, overflow: 'visible' });
  const body = document.createElement('div');
  if (isCoverCredit) {
    const [label, ...name] = paragraphs[0].runs;
    body.className = 'cover-credit';
    const lines = [
      ['label', label.text.trim()],
      ['name', name.map(run => run.text).join('').trim()],
      ['role', paragraphs[1].runs.map(run => run.text).join('').trim()],
    ];
    for (const [type, text] of lines) {
      const line = document.createElement(type === 'name' ? 'strong' : 'span');
      line.className = 'cover-credit__' + type;
      line.textContent = text;
      body.append(line);
    }
    box.append(body);
    return box;
  }
  body.className = 'type';
  body.style.padding = padding.map(value => value + 'px').join(' ');
  body.style.justifyContent = { ctr: 'center', b: 'end' }[shape.anchor] || 'start';
  for (const [index, paragraph] of paragraphs.entries()) {
    const line = document.createElement('p');
    line.dir = paragraph.rtl ? 'rtl' : 'auto';
    line.style.textAlign = { ctr: 'center', r: 'right', just: 'justify' }[paragraph.align] || 'left';
    line.style.lineHeight = '1.08';
    line.style.marginBottom = paragraph.after + 'px';
    if (slide === 13 && paragraphs.length === 3 && index >= cue) line.style.visibility = 'hidden';
    for (const run of paragraph.runs) {
      const span = document.createElement('span');
      span.textContent = run.text;
      const coverTitle = slide === 0 && paragraphs[0].runs[0].text === 'THE BUTTON';
      span.style.fontFamily = /mono|courier|consolas/i.test(run.font) ? 'Consolas, monospace' : 'Arial, sans-serif';
      const coverSubtitle = slide === 0 && paragraphs[0].runs[0].text === 'The Butterfly Effect';
      span.style.fontSize = (coverTitle ? 78 : coverSubtitle ? (index ? 21 : 27) : run.size) + 'px';
      span.style.color = coverTitle && index === 2 ? '#354B5E' : run.color;
      span.style.fontWeight = run.bold ? '700' : '400';
      span.style.fontStyle = run.italic ? 'italic' : 'normal';
      span.style.letterSpacing = (coverTitle ? -2.6 : run.spacing) + 'px';
      line.append(span);
    }
    body.append(line);
  }
  box.append(body);
  return box;
}

function drawShape(shape, slide, cue) {
  const { x, y, w, h, rotation, flipX, flipY, geometry, image, fill, stroke, strokeWidth, paragraphs } = shape;
  const name = paragraphs.flatMap(paragraph => paragraph.runs.map(run => run.text)).join('');
  if (slide === 13 && cue < 4 && name === 'YOU.') return null;
  if (slide === 4 && geometry === 'line' && ['#151B22', '#607F94'].includes(stroke)) return null;
  const group = svg('g', {
    transform: 'translate(' + x + ' ' + y + ') translate(' + w/2 + ' ' + h/2 + ') rotate(' + rotation + ') scale(' + (flipX ? -1 : 1) + ' ' + (flipY ? -1 : 1) + ') translate(' + -w/2 + ' ' + -h/2 + ')',
  });
  const paint = { fill, stroke, 'stroke-width': strokeWidth };
  if (image) {
    group.append(svg('image', { href: 'assets/' + image, width: w, height: h }));
  } else if (geometry === 'ellipse') {
    const ellipse = svg('ellipse', { cx: w/2, cy: h/2, rx: w/2, ry: h/2, ...paint });
    if (slide === 1 && y > 480 && x < 250 && w > 40 && h > 40) ellipse.setAttribute('stroke-dasharray','5 4');
    group.append(ellipse);
  } else if (geometry === 'line') {
    group.append(svg('line', { x1: 0, y1: 0, x2: w, y2: h, ...paint }));
  } else if (fill !== 'none' || stroke !== 'none') {
    group.append(svg('rect', { width: w, height: h, rx: geometry === 'roundRect' ? 8 : 0, ...paint }));
  }
  if (paragraphs.length) group.append(shapeText(shape, slide, cue));
  return group;
}

function coverOrbits(frame, shapes, core, button, animate, period = 18000) {
  const tau = 2 * Math.PI;
  const centerX = core.x + core.w / 2;
  const centerY = core.y + core.h / 2;
  const radius = core.w / 2;
  const motifScale = radius / 66.528;
  const focalLength = 1450 * motifScale;
  const definitions = svg('defs', {});
  for (const [id, stops] of [
    ['cover-housing', ['#69818e', '#344854', '#151b22', '#0d121a']],
    ['cover-button', ['#f9a297', '#d85153', '#a52c36', '#631723']],
  ]) {
    const gradient = svg('radialGradient', { id, cx: '32%', cy: '24%', r: '80%' });
    stops.forEach((color, index) => gradient.append(svg('stop', {
      offset: [0, .35, .72, 1][index], 'stop-color': color,
    })));
    definitions.append(gradient);
  }
  const rear = svg('g', {});
  const front = svg('g', {});
  const housing = svg('circle', {
    cx: centerX, cy: centerY, r: radius, fill: 'url(#cover-housing)', stroke: '#354b5e', 'stroke-width': 1.2,
  });
  const bezel = svg('circle', {
    cx: centerX, cy: centerY, r: button.w / 2 + 4, fill: '#131923', stroke: '#687d87', 'stroke-width': .8,
  });
  const cap = svg('circle', {
    cx: centerX, cy: centerY, r: button.w / 2, fill: 'url(#cover-button)', stroke: '#8c2530', 'stroke-width': 1,
  });

  const rings = shapes.map((shape, index) => {
    const angle = shape.rotation * Math.PI / 180;
    const major = shape.w / 2;
    const minor = shape.h / 2;
    const depth = Math.sqrt(major ** 2 - minor ** 2) * (index % 2 ? -1 : 1);
    const far = svg('path', {
      fill: 'none', stroke: shape.stroke, 'stroke-width': 1.05, opacity: .49,
    });
    const near = svg('path', {
      fill: 'none', stroke: shape.stroke, 'stroke-width': 1.35, opacity: .92,
    });
    const tracer = [2, 7, 12].includes(index) ? svg('circle', {
      r: 2.65 * motifScale, fill: '#c95a5f', stroke: '#f2f3f1', 'stroke-width': .7, opacity: .9,
    }) : null;
    rear.append(far);
    front.append(near);
    return {
      far, near, tracer, index,
      u: [major * Math.cos(angle), major * Math.sin(angle), 0],
      v: [-minor * Math.sin(angle), minor * Math.cos(angle), depth],
    };
  });
  frame.append(definitions, rear, housing, bezel, cap, front);

  function project(yaw) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const pitch = (1 - Math.cos(yaw)) * .11 + sy * .12;
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const rotate = ([x, y, z]) => {
      const turnedZ = -x * sy + z * cy;
      return [x * cy + z * sy, y * cp - turnedZ * sp, y * sp + turnedZ * cp];
    };
    const bounds = [0, 0];
    const paths = rings.map(ring => {
      const u = rotate(ring.u);
      const v = rotate(ring.v);
      const toScreen = angle => {
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        const z = u[2] * c + v[2] * s;
        const perspective = focalLength / (focalLength - z);
        return [(u[0] * c + v[0] * s) * perspective, (u[1] * c + v[1] * s) * perspective, z];
      };
      // Split each ring exactly where it crosses the plane through the button.
      const crossing = Math.atan2(v[2], u[2]) - Math.PI / 2;
      const arc = from => Array.from({ length: 41 }, (_, i) => {
        const point = toScreen(from + i * Math.PI / 40);
        bounds[0] = Math.max(bounds[0], Math.abs(point[0]));
        bounds[1] = Math.max(bounds[1], Math.abs(point[1]));
        return point;
      });
      const tracer = ring.tracer && toScreen(yaw * 2 + ring.index * .7);
      return { ring, near: arc(crossing), far: arc(crossing + Math.PI), tracer };
    });
    const scale = Math.min(1, 282 * motifScale / bounds[0], 282 * motifScale / bounds[1]);
    function path(points) {
      return points.map(([x, y], i) => (i ? 'L' : 'M') +
        (centerX + x * scale).toFixed(1) + ' ' + (centerY + y * scale).toFixed(1)).join('');
    }
    for (const { ring, near, far, tracer } of paths) {
      ring.near.setAttribute('d', path(near));
      ring.far.setAttribute('d', path(far));
      if (tracer) {
        const [x, y, z] = tracer;
        ring.tracer.setAttribute('cx', centerX + x * scale);
        ring.tracer.setAttribute('cy', centerY + y * scale);
        const layer = z >= 0 ? front : rear;
        if (ring.tracer.parentNode !== layer) layer.append(ring.tracer);
      }
    }
  }

  const initial = animate ? orbitPhase : 0;
  project(initial);
  if (!animate) return;
  let start;
  function rotateFrame(now) {
    start ??= now;
    orbitPhase = (initial + (now - start) / period * tau) % tau;
    project(orbitPhase);
    orbitFrame = requestAnimationFrame(rotateFrame);
  }
  orbitFrame = requestAnimationFrame(rotateFrame);
}

function orbitShapes(slide) {
  const shapes = slide.shapes.filter(shape => shape.geometry === 'ellipse');
  const orbits = shapes.filter(shape => shape.fill === 'none');
  const [core, button] = shapes.filter(shape => ['#151B22', '#A52C36'].includes(shape.fill));
  return { orbits, core, button };
}

function handoffOrbit(layer, source, destination) {
  const scale = source.w / destination.w;
  const x = source.x + source.w / 2 - (destination.x + destination.w / 2) * scale;
  const y = source.y + source.h / 2 - (destination.y + destination.h / 2) * scale;
  layer.style.transformOrigin = '0 0';
  layer.animate(
    [{ transform: 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')' }, { transform: 'none' }],
    { duration: 1050, easing: 'cubic-bezier(.3,.02,.16,1)' },
  );
}

const moduleSize = { width: 226, height: 54 };

function moduleCard(circle, number, label) {
  const { width, height } = moduleSize;
  const x = circle.x + (circle.w - width) / 2;
  const y = circle.y + (circle.h - height) / 2;
  const classified = number === '06';
  const ink = classified ? '#526875' : '#243b4a';
  const group = svg('g', { transform: 'translate(' + x + ' ' + y + ')' });
  const panel = svg('rect', {
    x: 0, y: 0, width, height, rx: 8, fill: classified ? '#eef1ef' : '#fbfcfa',
    stroke: classified ? '#9baab0' : '#9badb5', 'stroke-width': 1.15,
  });
  if (classified) panel.setAttribute('stroke-dasharray', '4 3');
  const badge = svg('rect', {
    x: 10, y: 8, width: 42, height: 38, rx: 5, fill: classified ? '#dde4e4' : '#e6eef0',
  });
  const index = svg('text', {
    x: 31, y: 33, fill: ink, 'text-anchor': 'middle',
    'font-family': 'Consolas, monospace', 'font-size': 17, 'font-weight': 700,
  });
  index.textContent = number;
  const name = svg('text', {
    x: 62, y: 33, fill: ink, 'font-family': 'Arial, sans-serif',
    'font-size': 17, 'font-weight': 700, 'letter-spacing': .65,
  });
  name.textContent = label;
  group.append(panel, badge, index, name);
  return group;
}

function networkCards(shapes) {
  const cards = [];
  const text = shape => shape?.paragraphs.flatMap(paragraph => paragraph.runs.map(run => run.text)).join('').trim();
  for (const [index, shape] of shapes.entries()) {
    if (shape.geometry !== 'ellipse' || shape.fill !== '#F2F3F1') continue;
    const number = text(shapes[index + 1]);
    const label = text(shapes[index + 2]);
    if (!/^0[1-6]$/.test(number) || !label) continue;
    cards.push({ shape, number, label });
  }
  return cards;
}

function shapeCopy(shape) {
  return shape.paragraphs.flatMap(paragraph => paragraph.runs.map(run => run.text)).join('');
}

function investigationChrome(frame, slide, dark) {
  const ink = dark ? '#b9ccd9' : '#354b5e';
  const rule = dark ? '#47637a' : '#9aafb9';
  for (const shape of slide.shapes) {
    const copy = shapeCopy(shape);
    if (!copy) continue;
    const header = shape.y < 70;
    if (!header && shape.y < 650) continue;
    const page = /^\d{2} \/ 16$/.test(copy);
    const line = svg('text', {
      x: page ? 1218 : 62, y: header ? 52 : 681, fill: ink,
      'text-anchor': page ? 'end' : 'start', 'font-family': 'Consolas, monospace',
      'font-size': header ? 16 : 14, 'letter-spacing': .55,
    });
    line.textContent = copy;
    frame.append(line);
  }
  for (const y of [66, 655]) {
    frame.append(svg('line', { x1: 62, y1: y, x2: 1218, y2: y, stroke: rule, opacity: .72 }));
  }
}

const counterfactualBackground = '#101b25';
const decisionPoint = { x: 500, y: 419 };

function orbitCenter(slide) {
  const { core } = orbitShapes(slide);
  return { x: core.x + core.w / 2, y: core.y + core.h / 2 };
}

function decisionTransfer(frame, from, to) {
  const marker = svg('circle', {
    cx: from.x, cy: from.y, r: 10, fill: '#c74f57', stroke: '#f4a1a5', 'stroke-width': 1.5,
  });
  frame.append(marker);
  marker.animate([
    { opacity: 1, transform: 'translate(0px,0px)' },
    { opacity: 1, transform: 'translate(' + (to.x - from.x) + 'px,' + (to.y - from.y) + 'px)', offset: .78 },
    { opacity: 0, transform: 'translate(' + (to.x - from.x) + 'px,' + (to.y - from.y) + 'px)' },
  ], { duration: 680, fill: 'forwards', easing: 'cubic-bezier(.25,.65,.25,1)' });
}

function caseCard(label, x, y, width, alternative = false) {
  const group = svg('g', { transform: 'translate(' + x + ' ' + y + ')' });
  const panel = svg('rect', {
    width, height: 50, rx: 8, fill: '#162633',
    stroke: alternative ? '#7292aa' : '#647d8e', 'stroke-width': 1.15,
  });
  if (alternative) panel.setAttribute('stroke-dasharray', '4 4');
  const name = svg('text', {
    x: width / 2, y: 31, fill: alternative ? '#bad0e0' : '#e9f1f4',
    'font-family': 'Arial, sans-serif', 'font-size': 16, 'font-weight': 700,
    'text-anchor': 'middle', 'letter-spacing': .85,
  });
  name.textContent = label;
  group.append(panel, name);
  return group;
}

function fadeIn(node, delay, duration = 260) {
  node.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration, delay, fill: 'backwards', easing: 'ease-out',
  });
}

function counterfactualLoops(layer, branches, delay) {
  const pulse = svg('circle', {
    cx: decisionPoint.x, cy: decisionPoint.y, r: 12, fill: 'none', stroke: '#ef7b80', 'stroke-width': 1.2,
  });
  pulse.style.transformOrigin = decisionPoint.x + 'px ' + decisionPoint.y + 'px';
  layer.append(pulse);
  pulse.animate([
    { transform: 'scale(1)', opacity: 0 },
    { transform: 'scale(1.15)', opacity: .55, offset: .09 },
    { transform: 'scale(3.45)', opacity: 0, offset: .57 },
    { transform: 'scale(3.45)', opacity: 0 },
  ], { duration: 4600, delay, iterations: Infinity, fill: 'backwards' });

  branches.forEach((branch, index) => {
    const timing = { begin: (delay / 1000 + index * .13) + 's', dur: '4.6s', repeatCount: 'indefinite' };
    const dot = svg('circle', { r: 3.2, opacity: 0, fill: branch.signal });
    dot.append(
      svg('animateMotion', {
        path: branch.path, calcMode: 'linear', keyPoints: '0;1;1', keyTimes: '0;.49;1', ...timing,
      }),
      svg('animate', { attributeName: 'opacity', values: '0;.95;0;0', keyTimes: '0;.1;.48;1', ...timing }),
    );
    layer.append(dot);
  });
}

function caseDepthPlane() {
  const plane = svg('g', { 'aria-hidden': 'true' });
  const at = (depth, across) => [
    279 - 185 * depth + across * (690 + 435 * depth),
    310 + 269 * depth,
  ];
  function gridLine(from, to) {
    plane.append(svg('line', {
      x1: from[0], y1: from[1], x2: to[0], y2: to[1],
      stroke: '#6d91ab', 'stroke-width': .8,
    }));
  }
  plane.setAttribute('opacity', '.15');
  for (const depth of [0, .13, .29, .48, .72, 1]) gridLine(at(depth, 0), at(depth, 1));
  for (let column = 0; column <= 12; column++) gridLine(at(0, column / 12), at(1, column / 12));
  return plane;
}

function darkOrbit(layer, slide, destination, scale, motion, capWidth, period) {
  const { orbits, core, button } = orbitShapes(slide);
  const center = orbitCenter(slide);
  const place = shape => ({
    ...shape,
    x: destination.x + (shape.x - center.x) * scale,
    y: destination.y + (shape.y - center.y) * scale,
    w: shape.w * scale,
    h: shape.h * scale,
  });
  const rings = orbits.map(shape => ({
    ...place(shape),
    stroke: shape.stroke === '#354B5E' ? '#668ba5' : '#9abbd0',
  }));
  const cap = place(button);
  if (capWidth) cap.w = cap.h = capWidth;
  coverOrbits(layer, rings, place(core), cap, motion, period);
}

function counterfactual(frame, slide, motion, fromMap) {
  const question = slide.shapes.find(shape => shapeCopy(shape).startsWith('Can something'));
  if (question) {
    const paragraphs = question.paragraphs.map(paragraph => ({
      ...paragraph,
      runs: paragraph.runs.map(run => ({ ...run, size: 46, color: '#f1f4f4' })),
    }));
    const heading = drawShape({ ...question, x: 62, y: 89, paragraphs }, 2, 0);
    frame.append(heading);
    if (fromMap) fadeIn(heading, 130, 320);
  }

  const defs = svg('defs', {});
  const falloff = svg('linearGradient', { id: 'case-branch-falloff' });
  const light = svg('radialGradient', { id: 'case-light' });
  light.append(
    svg('stop', { offset: 0, 'stop-color': '#427497', 'stop-opacity': .25 }),
    svg('stop', { offset: 1, 'stop-color': '#427497', 'stop-opacity': 0 }),
  );
  for (const [offset, color] of [[0, '#a2c0d4'], [.72, '#86a9c2'], [1, '#506c83']]) {
    falloff.append(svg('stop', { offset, 'stop-color': color }));
  }
  defs.append(falloff, light);
  frame.append(defs);

  const diagram = svg('g', { 'aria-label': 'Shared past, decision point, observed reality and unobserved alternative' });
  frame.append(diagram);
  diagram.append(svg('ellipse', { cx: 559, cy: 434, rx: 500, ry: 172, fill: 'url(#case-light)' }), caseDepthPlane());
  const past = svg('path', {
    d: 'M270 419H500', fill: 'none', stroke: '#95b8cb', 'stroke-width': 2.4,
    'stroke-linecap': 'round', pathLength: 1,
  });
  diagram.append(past);
  if (motion) {
    past.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], {
      duration: 420, delay: fromMap ? 165 : 0, fill: 'backwards', easing: 'ease-out',
    });
  }

  const branches = [
    { label: 'OBSERVED REALITY', path: 'M500 419 C652 419 671 327 826 327 H930', y: 327, signal: '#e1f6ff' },
    { label: 'UNOBSERVED ALTERNATIVE', path: 'M500 419 C652 419 671 511 826 511 H930', y: 511, signal: '#a4c5db', alternative: true },
  ];
  const branchDelay = fromMap ? 470 : 190;
  branches.forEach((branch, index) => {
    const delay = branchDelay + index * 135;
    const rail = svg('g', {});
    const depth = branch.alternative ? 5 : 15;
    const reflection = svg('path', {
      d: branch.path, transform: 'translate(0 ' + depth + ')',
      fill: 'none', stroke: branch.alternative ? '#41647e' : '#5083a0',
      opacity: branch.alternative ? .28 : .45, 'stroke-width': branch.alternative ? 2 : 4.5,
      'stroke-linecap': 'round',
    });
    const stem = svg('line', {
      x1: 902, y1: branch.y, x2: 902, y2: branch.y + depth,
      stroke: '#8cacbe', opacity: .45, 'stroke-width': 1,
    });
    const stroke = svg('path', {
      d: branch.path, fill: 'none', stroke: branch.alternative ? 'url(#case-branch-falloff)' : '#c5dfed',
      'stroke-width': branch.alternative ? 2.8 : 4, 'stroke-linecap': 'round',
    });
    if (branch.alternative) {
      stroke.setAttribute('stroke-dasharray', '7 10');
      reflection.setAttribute('stroke-dasharray', '5 9');
    }
    rail.append(reflection, stem, stroke);
    diagram.append(rail);

    if (motion) {
      const id = 'case-branch-' + index;
      const clip = svg('clipPath', { id });
      const window = svg('rect', { x: 499, y: 270, width: 434, height: 300 });
      clip.append(window);
      defs.append(clip);
      rail.setAttribute('clip-path', 'url(#' + id + ')');
      window.animate([{ width: '0px' }, { width: '434px' }], {
        duration: 660, delay, fill: 'backwards', easing: 'cubic-bezier(.28,.5,.35,1)',
      });
    }
    const label = caseCard(branch.label, 930, branch.y - 25, 288, branch.alternative);
    diagram.append(label);
    if (motion) fadeIn(label, delay + 485);
  });

  const shared = caseCard('SHARED PAST', 62, 394, 208);
  const decision = caseCard('DECISION POINT', 401, 481, 198);
  const core = svg('g', {});
  core.append(
    svg('line', { x1: 500, y1: 454, x2: 500, y2: 481, stroke: '#6f8696', opacity: .72 }),
    svg('ellipse', { cx: 500, cy: 449, rx: 34, ry: 8, fill: '#0b131c', opacity: .65 }),
  );
  darkOrbit(core, deck[1], decisionPoint, .48, motion, 15);
  diagram.append(shared, decision, core);
  if (motion) {
    fadeIn(shared, fromMap ? 145 : 0);
    fadeIn(decision, fromMap ? 630 : 185);
    fadeIn(core, fromMap ? 505 : 85);
    counterfactualLoops(diagram, branches, branchDelay + 930);
  }
  investigationChrome(frame, slide, true);
}

const archiveSignal = { x: 678, y: 267 };

function archiveText(group, copy, x, y, options = {}) {
  const label = svg('text', {
    x, y, fill: options.ink || '#243b4a', 'font-size': options.size || 14,
    'font-family': options.display ? 'Arial, sans-serif' : 'Consolas, monospace',
    'font-weight': options.bold ? 700 : 400, 'letter-spacing': options.display ? 0 : .65,
  });
  label.textContent = copy;
  group.append(label);
  return label;
}

function archiveMonitor() {
  const display = svg('g', { 'aria-label': 'Illustrative early-warning display' });
  display.append(svg('rect', {
    x: 374, y: 230, width: 340, height: 277, rx: 8,
    fill: '#14232d', stroke: '#647d8e', 'stroke-width': 1.15,
  }));
  archiveText(display, 'EARLY-WARNING SYSTEM', 396, 272, { ink: '#bed0d9', size: 13 });
  display.append(svg('line', { x1: 396, y1: 289, x2: 692, y2: 289, stroke: '#486675' }));
  for (const radius of [21, 43, 66, 86]) {
    display.append(svg('circle', { cx: 544, cy: 399, r: radius, fill: 'none', stroke: '#7e9cac', 'stroke-width': .8, opacity: .52 }));
  }
  for (const [x1, y1, x2, y2] of [[458,399,630,399], [544,313,544,485]]) {
    display.append(svg('line', { x1, y1, x2, y2, stroke: '#7e9cac', opacity: .55 }));
  }
  display.append(
    svg('path', { d: 'M544 399L616 351 A86 86 0 0 1 629 389Z', fill: '#9bbdca', opacity: .16 }),
    svg('circle', { cx: archiveSignal.x, cy: archiveSignal.y, r: 6, fill: '#bd4953' }),
  );
  archiveText(display, 'ILLUSTRATIVE RECONSTRUCTION', 374, 530, { ink: '#4c6473', size: 12 });
  return display;
}

function historicalArchive(frame, slide, fromDecision) {
  investigationChrome(frame, slide, false);
  const heading = svg('g', {});
  archiveText(heading, '26.09.1983', 62, 159, { display: true, size: 74, bold: true, ink: '#151b22' });
  archiveText(heading, 'INCIDENT RECORD / EARLY-WARNING SYSTEM', 65, 195, { size: 16 });
  frame.append(heading);

  const portrait = svg('g', {});
  const portraitSource = slide.shapes.find(shape => shape.image);
  if (portraitSource) portrait.append(svg('image', {
    href: 'assets/' + portraitSource.image, x: 62, y: 230, width: 288, height: 377,
    preserveAspectRatio: 'xMidYMid meet',
  }));
  archiveText(portrait, 'STANISLAV PETROV', 62, 631, { size: 15, bold: true });
  const monitor = archiveMonitor();
  monitor.setAttribute('opacity', '.66');
  frame.append(portrait, monitor);

  const report = svg('g', {});
  report.append(svg('line', { x1: 747, y1: 230, x2: 747, y2: 628, stroke: '#a6b6bd' }));
  archiveText(report, 'OFFICER', 775, 259, { size: 13 });
  archiveText(report, 'Stanislav Petrov', 775, 292, { display: true, size: 27, bold: true, ink: '#151b22' });
  archiveText(report, 'DECISION', 775, 345, { size: 13 });
  archiveText(report, 'Question the machine.', 775, 397, { display: true, size: 42, bold: true, ink: '#151b22' });
  frame.append(report);

  const warning = svg('g', {});
  warning.append(svg('rect', { x: 775, y: 443, width: 443, height: 75, rx: 7, fill: '#e2ebeb', stroke: '#91a9ae' }));
  archiveText(warning, 'WARNING STATUS', 793, 468, { size: 12 });
  archiveText(warning, 'FALSE ALARM', 793, 505, { size: 30, bold: true, ink: '#164b3f' });
  const outcome = svg('g', {});
  outcome.append(svg('rect', {
    x: 775, y: 535, width: 443, height: 75, rx: 7,
    fill: '#f7f8f6', stroke: '#8399a6', 'stroke-dasharray': '5 4',
  }));
  archiveText(outcome, 'ALTERNATIVE OUTCOME', 793, 560, { size: 12 });
  archiveText(outcome, 'Unobservable.', 793, 590, { display: true, size: 22, bold: true });
  frame.append(warning, outcome);
  if (fromDecision) {
    fadeIn(heading, 95, 280);
    fadeIn(portrait, 235, 380);
    fadeIn(monitor, 250, 380);
    fadeIn(report, 410, 340);
    fadeIn(warning, 670, 270);
    fadeIn(outcome, 825, 270);
    decisionTransfer(frame, decisionPoint, archiveSignal);
    const pulse = svg('circle', {
      cx: archiveSignal.x, cy: archiveSignal.y, r: 7, fill: 'none', stroke: '#e17b81', 'stroke-width': 1.4,
    });
    pulse.style.transformOrigin = archiveSignal.x + 'px ' + archiveSignal.y + 'px';
    frame.append(pulse);
    pulse.animate([
      { transform: 'scale(1)', opacity: .8 },
      { transform: 'scale(2.8)', opacity: 0 },
    ], { duration: 515, delay: 535, fill: 'forwards', easing: 'ease-out' });
  }
}

const chaosStart = { x: 382, y: 489 };
const iterationCount = 35;

function logisticSamples(initial) {
  const samples = [initial];
  for (let i = 0; i < iterationCount; i++) {
    const value = samples[i];
    samples.push(4 * value * (1 - value));
  }
  return samples;
}

function chaosLaboratory(frame, slide, started, motion, fromArchive) {
  investigationChrome(frame, slide, false);
  const content = svg('g', {});
  frame.append(content);
  archiveText(content, 'Same rules. Different futures.', 62, 145, { display: true, size: 51, bold: true, ink: '#151b22' });
  const inputs = [
    { label: 'INITIAL CONDITION A', value: .2, ink: '#1e3549', y: 227 },
    { label: 'INITIAL CONDITION B', value: .200001, ink: '#18727b', dash: '7 5', y: 324 },
  ];
  const chart = svg('g', { 'aria-label': 'Logistic map trajectories over 35 iterations' });
  content.append(chart);
  chart.append(svg('rect', {
    x: 321, y: 181, width: 897, height: 442, rx: 9, fill: '#fafcfb', stroke: '#9fb1ba',
  }));

  for (const input of inputs) {
    const { label, ink, y, dash } = input;
    const value = input.value.toFixed(6);
    content.append(
      svg('rect', { x: 62, y: y - 37, width: 236, height: 84, rx: 8, fill: '#fbfcfa', stroke: '#a3b5bc' }),
      svg('line', { x1: 81, y1: y - 14, x2: 104, y2: y - 14, stroke: ink, 'stroke-width': 2.8, 'stroke-dasharray': dash || 'none' }),
    );
    archiveText(content, label, 116, y - 9, { size: 13 });
    const number = svg('text', { x: 81, y: y + 29, fill: '#151b22', 'font-family': 'Consolas, monospace', 'font-size': 35, 'font-weight': 700 });
    const prefix = svg('tspan', {});
    prefix.textContent = value.slice(0, -1);
    const digit = svg('tspan', { fill: ink });
    digit.textContent = value.slice(-1);
    number.append(prefix, digit);
    content.append(number);
  }
  content.append(svg('rect', { x: 62, y: 389, width: 236, height: 82, rx: 8, fill: '#e7eff0', stroke: '#a3b5bc' }));
  archiveText(content, 'INITIAL DIFFERENCE', 81, 415, { size: 13 });
  archiveText(content, 'Δ = 0.000001', 81, 450, { size: 29, bold: true, ink: '#8a343a' });
  archiveText(content, 'EDWARD LORENZ / 1960s', 64, 596, { size: 13 });
  const control = svg('foreignObject', { x: 62, y: 499, width: 236, height: 54 });
  const startButton = document.createElement('button');
  startButton.className = 'simulation-start';
  startButton.textContent = started ? 'Replay simulation' : 'Run simulation';
  startButton.onclick = startSimulation;
  control.append(startButton);
  content.append(control);

  const x = iteration => chaosStart.x + iteration * (1149 - chaosStart.x) / iterationCount;
  const y = value => 552 - value * 315;
  for (const [tick, label] of [[0, '0.0'], [.25, '0.25'], [.5, '0.5'], [.75, '0.75'], [1, '1.0']]) {
    chart.append(svg('line', { x1: x(0), y1: y(tick), x2: x(35), y2: y(tick), stroke: '#cedadf' }));
    archiveText(chart, label, 338, y(tick) + 5, { size: 15 });
  }
  for (const tick of [0, 7, 14, 21, 28, 35]) {
    chart.append(svg('line', { x1: x(tick), y1: y(1), x2: x(tick), y2: y(0), stroke: '#d7e1e4' }));
    archiveText(chart, String(tick), x(tick) - (tick < 10 ? 4 : 8), 572, { size: 15 });
  }

  const cursor = svg('line', { y1: y(1), y2: y(0), stroke: '#6d8797', 'stroke-dasharray': '3 4', opacity: .42 });
  chart.append(cursor);
  const series = inputs.map((input, index) => {
    const line = svg('polyline', {
      fill: 'none', stroke: input.ink, 'stroke-width': 3.1,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': input.dash || 'none',
    });
    const head = svg('circle', { r: 4.2, fill: input.ink, stroke: '#fafcfb', 'stroke-width': 1.2 });
    chart.append(line, head);
    const label = archiveText(chart, index === 0 ? 'A' : 'B', 1164, 0, { size: 21, bold: true, ink: input.ink });
    return {
      line, head, label, values: logisticSamples(input.value).map(value => y(value)),
    };
  });
  chart.append(svg('circle', { cx: chaosStart.x, cy: chaosStart.y, r: 4.5, fill: '#a52c36' }));
  archiveText(chart, 'xₙ₊₁ = 4xₙ(1 − xₙ)', 421, 601, { size: 18, bold: true });
  const counter = svg('text', {
    x: 1188, y: 601, fill: '#354b5e', 'font-family': 'Consolas, monospace',
    'font-size': 15, 'font-weight': 700, 'text-anchor': 'end',
  });
  chart.append(counter);

  function draw(iteration) {
    cursor.setAttribute('x1', x(iteration));
    cursor.setAttribute('x2', x(iteration));
    for (const { line, head, label, values } of series) {
      line.setAttribute('points', values.slice(0, iteration + 1).map((value, index) => x(index) + ',' + value).join(' '));
      head.setAttribute('cx', x(iteration));
      head.setAttribute('cy', values[iteration]);
      head.setAttribute('opacity', iteration === 0 ? 0 : 1);
      label.setAttribute('y', values[iteration] + 6);
      label.setAttribute('visibility', iteration === iterationCount ? 'visible' : 'hidden');
    }
    counter.textContent = 'ITERATION ' + String(iteration).padStart(2, '0') + ' / ' + iterationCount;
  }

  draw(started && !motion ? iterationCount : 0);
  if (fromArchive) {
    fadeIn(content, 145, 310);
    decisionTransfer(frame, archiveSignal, chaosStart);
  }
  if (!started || !motion) return;
  let start;
  let last = 0;
  function step(now) {
    start ??= now;
    const iteration = Math.min(iterationCount, Math.floor((now - start) / 150));
    if (iteration !== last) {
      draw(iteration);
      last = iteration;
    }
    if (iteration < iterationCount) simulationFrame = requestAnimationFrame(step);
  }
  simulationFrame = requestAnimationFrame(step);
}

function boundaryAnalysis(frame, slide, motion) {
  investigationChrome(frame, slide, false);
  archiveText(frame, 'One character.', 62, 148, { display: true, size: 62, bold: true, ink: '#151b22' });
  archiveText(frame, 'One modification. A different execution.', 65, 187, { display: true, size: 25 });

  const value = 10;
  const forks = svg('path', {
    d: 'M640 278V303H342V335 M640 303H938V335',
    fill: 'none', stroke: '#8ca3ae', 'stroke-width': 1.4, pathLength: 1,
  });
  frame.append(forks, svg('rect', { x: 497, y: 230, width: 286, height: 48, rx: 7, fill: '#e6eef0', stroke: '#91a9b3' }));
  archiveText(frame, 'TEST INPUT: x = ' + value, 540, 260, { size: 18, bold: true });
  if (motion) {
    forks.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], {
      duration: 470, fill: 'backwards', easing: 'ease-out',
    });
  }

  const versions = [
    { label: 'VERSION_A', inclusive: false, x: 62, result: value < 10 },
    { label: 'VERSION_B', inclusive: true, x: 658, result: value <= 10 },
  ];
  for (const { label, inclusive, x, result } of versions) {
    const card = svg('g', {});
    card.append(
      svg('rect', { x, y: 335, width: 560, height: 244, rx: 9, fill: '#fbfcfa', stroke: '#a4b5bd' }),
      svg('line', { x1: x + 25, x2: x + 535, y1: 401, y2: 401, stroke: '#d0dbde' }),
    );
    archiveText(card, label, x + 27, 380, { size: 16, bold: true });

    const code = svg('text', {
      x: x + 27, y: 482, fill: '#151b22', 'font-family': 'Consolas, monospace', 'font-size': 56,
      'font-weight': 700, 'xml:space': 'preserve',
    });
    const common = svg('tspan', {});
    common.textContent = 'x <';
    code.append(common);
    if (inclusive) {
      const highlight = svg('rect', { x: x + 123, y: 437, width: 36, height: 55, rx: 5, fill: '#f9e6e6' });
      const equals = svg('tspan', { fill: '#9b3038' });
      equals.textContent = '=';
      code.append(equals);
      card.append(highlight);
      if (motion) {
        fadeIn(equals, 365, 190);
        highlight.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: 365, duration: 290, fill: 'backwards', easing: 'ease-out',
        });
      }
    }
    const threshold = svg('tspan', {});
    threshold.textContent = inclusive ? ' 10' : '  10';
    code.append(threshold);
    card.append(code);

    const output = svg('g', {});
    output.append(svg('rect', {
      x: x + 27, y: 515, width: 111, height: 38, rx: 6,
      fill: result ? '#dcebea' : '#e9edef', stroke: result ? '#75a09e' : '#a5b3ba',
    }));
    archiveText(output, result ? 'TRUE' : 'FALSE', x + (result ? 59 : 54), 540, {
      size: 18, bold: true, ink: result ? '#225758' : '#354b5e',
    });
    card.append(output);
    frame.append(card);
    if (motion) {
      fadeIn(card, 130, 250);
      fadeIn(output, 675, 260);
    }
  }
}

function humanitySystem(frame, slide, motion) {
  investigationChrome(frame, slide, true);
  const details = svg('g', {});
  frame.append(details);
  archiveText(details, 'SYSTEM UNDER TEST', 64, 116, { size: 16, ink: '#b9ccd9', bold: true });
  const title = svg('text', {
    x: 60, y: 197, fill: '#f1f4f4', 'font-family': 'Consolas, monospace',
    'font-size': 68, 'font-weight': 700, 'letter-spacing': -2.8,
  });
  title.textContent = 'humanity.exe';
  details.append(title);

  const status = slide.shapes.find(shape => shapeCopy(shape).startsWith('USERS:'));
  if (status) {
    const metrics = svg('g', { opacity: .78 });
    details.append(metrics);
    metrics.append(svg('rect', {
      x: 62, y: 245, width: 555, height: 205, rx: 8, fill: '#192832', stroke: '#4d6574',
    }));
    status.paragraphs.forEach((paragraph, index) => {
      const copy = paragraph.runs.map(run => run.text).join('');
      const separator = copy.indexOf(':');
      const y = 245 + 51 * index;
      if (index) metrics.append(svg('line', { x1: 79, y1: y, x2: 600, y2: y, stroke: '#374e5d' }));
      archiveText(metrics, copy.slice(0, separator + 1), 82, y + 32, { size: 15, ink: '#b9ccd9' });
      archiveText(metrics, copy.slice(separator + 1).trim(), 298, y + 33, { size: 18, ink: '#f1f4f4', bold: true });
    });
  }

  const statement = svg('g', {});
  statement.append(svg('rect', { x: 62, y: 518, width: 3, height: 60, fill: '#c14d56' }));
  archiveText(statement, 'Humanity has no test environment.', 80, 555, {
    display: true, size: 37, bold: true, ink: '#f1f4f4',
  });
  frame.append(statement);

  const center = { x: 945, y: 360 };
  const orbital = svg('g', { 'aria-hidden': 'true' });
  const defs = svg('defs', {});
  const halo = svg('radialGradient', { id: 'humanity-orbit-halo' });
  halo.append(
    svg('stop', { offset: 0, 'stop-color': '#527c97', 'stop-opacity': .27 }),
    svg('stop', { offset: 1, 'stop-color': '#527c97', 'stop-opacity': 0 }),
  );
  defs.append(halo);
  orbital.append(defs, svg('circle', { cx: center.x, cy: center.y, r: 255, fill: 'url(#humanity-orbit-halo)' }));
  darkOrbit(orbital, deck[0], center, .84, motion);
  frame.append(orbital);
  if (motion) {
    fadeIn(details, 35, 320);
    fadeIn(orbital, 115, 520);
    fadeIn(statement, 760, 380);
  }
}

function hormuzMap(frame, motion) {
  const map = svg('g', { transform: 'translate(62 190)', 'aria-label': 'Schematic map: Strait of Hormuz between Iran and the Musandam Peninsula in Oman' });
  const defs = svg('defs', {});
  const boundary = svg('clipPath', { id: 'hormuz-map-edge' });
  boundary.append(svg('rect', { width: 558, height: 306, rx: 9 }));
  const sea = svg('linearGradient', { id: 'hormuz-water', x2: 1, y2: 1 });
  sea.append(svg('stop', { offset: 0, 'stop-color': '#142a3b' }), svg('stop', { offset: 1, 'stop-color': '#244c62' }));
  defs.append(boundary, sea);
  map.append(defs);
  const geography = svg('g', { 'clip-path': 'url(#hormuz-map-edge)' });
  geography.append(svg('rect', { width: 558, height: 306, fill: 'url(#hormuz-water)' }));

  const coasts = [
    // Southern Iran, Qeshm island, and the southern shore with Musandam.
    'M0 0H558V116L526 102 503 105 474 96 450 98 427 87 407 88 388 78 370 74 351 71 333 65 313 69 296 67 277 74 263 66 242 77 221 71 199 78 178 69 162 72 140 67 127 57 101 57 71 47 54 49 30 39 0 38Z',
    'M143 105L160 99 177 103 198 93 220 96 242 86 257 90 249 101 231 105 211 108 193 114 169 116 155 122 143 116Z',
    'M0 236L30 238 55 226 70 231 95 218 121 218 141 208 160 210 179 199 192 198 211 184 229 185 247 171 261 162 269 149 264 139 270 130 266 121 276 117 279 108 288 106 293 113 289 122 299 128 295 140 306 151 302 165 309 183 324 195 333 211 348 223 371 231 397 242 422 251 452 266 480 272 506 285 535 292 558 294V306H0Z',
  ];
  for (const coast of coasts) geography.append(svg('path', {
    d: coast, fill: '#607987', stroke: '#9bb2bc', 'stroke-width': .9, 'stroke-linejoin': 'round',
  }));
  geography.append(svg('path', {
    d: 'M246 172L262 181 288 178 305 165 M342 306L367 264 391 240',
    fill: 'none', stroke: '#b6c8cf', 'stroke-width': .8, 'stroke-dasharray': '4 4', opacity: .72,
  }));

  const route = svg('path', {
    d: 'M52 157 C125 157 163 150 211 135 S258 104 282 95 S319 111 357 138 S432 166 500 172',
    fill: 'none', stroke: '#add6e8', 'stroke-width': 2.5, 'stroke-linecap': 'round', pathLength: 1,
  });
  geography.append(route);
  const pointer = svg('g', {});
  pointer.append(
    svg('circle', { cx: 282, cy: 95, r: 13, fill: '#1d3545', stroke: '#f5a2a7', 'stroke-width': 1.4 }),
    svg('circle', { cx: 282, cy: 95, r: 5.5, fill: '#ef7c85' }),
    svg('path', { d: 'M294 91L320 53H335', fill: 'none', stroke: '#f5a2a7', 'stroke-width': 1.2 }),
    svg('rect', { x: 335, y: 36, width: 193, height: 30, rx: 5, fill: '#172938', stroke: '#dd8790' }),
  );
  archiveText(pointer, 'STRAIT OF HORMUZ', 347, 56, { size: 14, bold: true, ink: '#ffd5d7' });
  geography.append(pointer);

  const land = { ink: '#fff', size: 14, bold: true };
  const water = { ink: '#c7e9f4', size: 16, bold: true };
  archiveText(geography, 'IRAN', 181, 43, land);
  archiveText(geography, 'PERSIAN GULF', 46, 138, water);
  archiveText(geography, 'GULF OF OMAN', 371, 145, water);
  archiveText(geography, 'UNITED ARAB EMIRATES', 38, 265, land);
  archiveText(geography, 'OMAN', 398, 286, land);
  geography.append(svg('path', { d: 'M284 143L313 166H338', fill: 'none', stroke: '#d5e8ef', 'stroke-width': .9 }));
  archiveText(geography, 'MUSANDAM', 342, 170, { ...land, size: 12 });
  archiveText(geography, '(OMAN)', 342, 186, { ...land, size: 11 });
  geography.append(svg('path', { d: 'M30 88V54M24 62L30 54L36 62', fill: 'none', stroke: '#edf5f9', 'stroke-width': 1.2 }));
  archiveText(geography, 'N', 25, 47, { ...land, size: 13 });

  map.append(geography, svg('rect', { width: 558, height: 306, rx: 9, fill: 'none', stroke: '#8aa2ae' }));
  frame.append(map);
  archiveText(frame, 'SCHEMATIC MAP · ILLUSTRATIVE MARITIME PASSAGE', 62, 520, { size: 12, bold: true });
  if (motion) {
    route.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], {
      duration: 530, delay: 110, fill: 'backwards', easing: 'ease-out',
    });
    fadeIn(pointer, 410, 300);
  }
}

function dependencyMap(frame, slide, motion) {
  investigationChrome(frame, slide, false);
  archiveText(frame, 'Distance ≠ Independence.', 62, 147, { display: true, size: 54, bold: true, ink: '#151b22' });
  hormuzMap(frame, motion);

  const photos = ['OIL TANKER', 'TRANSPORTATION', 'SUPERMARKET'];
  photos.forEach((label, index) => {
    const x = 640 + 196 * index;
    const card = svg('g', {});
    card.append(svg('rect', { x, y: 222, width: 186, height: 247, rx: 8, fill: '#e0e9ec', stroke: '#a0b4bd' }));
    const photo = svg('svg', {
      x: x + 1, y: 223, width: 184, height: 199,
      viewBox: (index * 300 + 4) + ' 57 292 316', overflow: 'hidden', opacity: .84,
      'aria-label': label,
    });
    photo.append(svg('image', {
      href: 'assets/supply-chain-illustrations.png', x: 0, y: 0, width: 900, height: 450, preserveAspectRatio: 'none',
    }));
    card.append(photo);
    archiveText(card, label, x + 13, 451, { size: 14, bold: true });
    frame.append(card);
    if (motion) fadeIn(card, 110 + index * 115, 310);
  });

  const chain = ['HORMUZ', 'ENERGY', 'TRANSPORT', 'DISTRIBUTION', 'HOUSEHOLD'];
  chain.forEach((name, index) => {
    const x = 62 + 235 * index;
    const endpoint = index === 0 || index === chain.length - 1;
    const card = svg('g', {});
    if (index < chain.length - 1) card.append(svg('path', {
      d: 'M' + (x + 210) + ' 579H' + (x + 231) + 'm-6-5 6 5-6 5',
      fill: 'none', stroke: '#245446', 'stroke-width': 2,
    }));
    card.append(svg('rect', {
      x, y: 544, width: 208, height: 70, rx: 7,
      fill: endpoint ? '#245446' : '#e7eee8', stroke: '#739286',
    }));
    archiveText(card, name, x + 17, 586, {
      size: 21, display: true, bold: true, ink: endpoint ? '#fff8ea' : '#184539',
    });
    frame.append(card);
    if (motion) fadeIn(card, 325 + index * 105);
  });
}

function humanNetworks(frame, slide, motion) {
  investigationChrome(frame, slide, false);
  archiveText(frame, 'The amplification of a signal.', 62, 147, {
    display: true, size: 51, bold: true, ink: '#151b22',
  });
  const examples = [
    {
      imageLabel: 'MOROCCAN YOUTH MOBILIZATION', date: 'SEPTEMBER 2025 / MOROCCO',
      headline: 'Information amplification.', detail: 'Healthcare · Education · Social concerns', ink: '#365d73',
    },
    {
      imageLabel: 'AL HAOUZ SOLIDARITY', date: 'SEPTEMBER 2023 / AL HAOUZ',
      headline: 'Compassion amplification.', detail: 'SOLIDARITY', ink: '#245446',
    },
  ];
  for (const [index, entry] of examples.entries()) {
    const x = 62 + 590 * index;
    const card = svg('g', {});
    card.append(svg('rect', { x, y: 184, width: 566, height: 416, rx: 9, fill: index ? '#f7f1e6' : '#fbfcfa', stroke: '#a1b4bf' }));
    const photoBounds = { x: x + 1, y: 185, width: 564, height: 234 };
    const photo = index
      ? svg('image', {
        ...photoBounds, href: 'assets/al-haouz-relief.jpg', preserveAspectRatio: 'xMidYMax slice',
        'aria-label': 'Emergency shelter in Ighil after the Al Haouz earthquake',
      })
      : svg('svg', { ...photoBounds, viewBox: '3 117 444 184', overflow: 'hidden', 'aria-label': 'Illustration of Moroccan youth mobilization' });
    if (!index) photo.append(svg('image', {
      href: 'assets/human-network-illustrations.png', width: 900, height: 450, preserveAspectRatio: 'none',
    }));
    card.append(photo, svg('rect', { x: x + 1, y: 387, width: 564, height: 32, fill: '#142431', opacity: .9 }));
    archiveText(card, index ? 'EMERGENCY SHELTER IN IGHIL' : entry.imageLabel, x + 19, 408, { size: 13, bold: true, ink: '#f2f5f5' });
    archiveText(card, entry.date, x + 22, 454, { size: 14, bold: true, ink: entry.ink });
    archiveText(card, entry.headline, x + 21, 507, { size: 32, display: true, bold: true, ink: '#151b22' });
    if (index === 0) {
      archiveText(card, entry.detail, x + 22, 548, { size: 20, display: true });
    } else {
      const arabic = svg('text', {
        x: x + 108, y: 548, 'text-anchor': 'start', direction: 'rtl', fill: '#243b4a',
        'font-family': 'Noto Naskh Arabic, serif', 'font-size': 29, 'font-weight': 700, lang: 'ar-MA',
      });
      arabic.textContent = 'التضامن';
      card.append(arabic);
      archiveText(card, '/  ' + entry.detail, x + 124, 548, { size: 18, display: true, ink: '#245446' });
    }
    const signal = svg('path', {
      d: 'M' + (x + 22) + ' 573h65', fill: 'none', stroke: entry.ink, 'stroke-width': 2, pathLength: 1,
    });
    card.append(signal);
    frame.append(card);
    if (motion) {
      fadeIn(card, 80 + index * 150, 410);
      signal.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], {
        duration: 570, delay: 370 + index * 150, fill: 'backwards', easing: 'ease-out',
      });
    }
  }
  archiveText(frame, 'ILLUSTRATION', 62, 629, { size: 12, bold: true });
  archiveText(frame, 'Lucyin · Wikimedia Commons · CC BY-SA 4.0 · cropped', 652, 629, { size: 12 });
}

function animateHumanParticles(particles) {
  let start;
  function rotate(now) {
    start ??= now;
    const elapsed = now - start;
    const assembly = 1 - Math.min(elapsed / 780, 1);
    const spread = assembly ** 3;
    const phase = elapsed / 10500 * Math.PI * 2;
    const angle = .48 * Math.sin(phase);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (const { node, x, y, z, scatter } of particles) {
      const dx = x - 255;
      const depth = z * cos - dx * sin;
      const scale = 670 / (670 - depth);
      const screenX = 255 + (dx * cos + z * sin) * scale + scatter * spread;
      const screenY = 393.6 + (y - 393.6) * scale + z * .12 * Math.sin(phase) + z * spread;
      node.setAttribute('transform', 'translate(' + screenX.toFixed(2) + ' ' + screenY.toFixed(2) +
        ') scale(' + scale.toFixed(3) + ')');
      node.setAttribute('opacity', Math.max(.19, Math.min(1, .78 + depth / 235 - spread * .48)).toFixed(2));
    }
    orbitFrame = requestAnimationFrame(rotate);
  }
  orbitFrame = requestAnimationFrame(rotate);
}

const humanBranchPaths = [
  'M537.6 393.6L676 316Q691 307.2 707 307.2H1180.8',
  'M537.6 393.6L676 480Q691 489.6 707 489.6H1180.8',
];

function humanBranches(frame, motion) {
  const group = svg('g', {});
  const definitions = svg('defs', {});
  const fade = svg('linearGradient', { id: 'human-unknown-fade' });
  fade.append(
    svg('stop', { offset: 0, 'stop-color': '#9ab9cc' }),
    svg('stop', { offset: .56, 'stop-color': '#7897ac' }),
    svg('stop', { offset: 1, 'stop-color': '#7897ac', 'stop-opacity': .12 }),
  );
  definitions.append(fade);
  group.append(definitions);
  humanBranchPaths.forEach((d, index) => {
    const branch = svg('g', {});
    if (!index) {
      branch.append(svg('path', { d, fill: 'none', stroke: '#82acc4', 'stroke-width': 8, opacity: .1 }));
    }
    branch.append(svg('path', {
      d, fill: 'none', stroke: index ? 'url(#human-unknown-fade)' : '#c4dce8',
      'stroke-width': index ? 2.4 : 4, 'stroke-dasharray': index ? '6 9' : 'none', 'stroke-linecap': 'round',
    }));
    if (!index) {
      branch.append(
        svg('circle', { cx: 1180.8, cy: 307.2, r: 8, fill: '#151b22', stroke: '#9dbccd', 'stroke-width': 1.2 }),
        svg('circle', { cx: 1180.8, cy: 307.2, r: 3.1, fill: '#deedf3' }),
      );
    }
    group.append(branch);
    if (motion) {
      const id = 'human-branch-reveal-' + index;
      const clip = svg('clipPath', { id });
      const sweep = svg('rect', { x: 534, y: 285, width: 660, height: 226 });
      clip.append(sweep);
      definitions.append(clip);
      branch.setAttribute('clip-path', 'url(#' + id + ')');
      sweep.animate([{ width: '0px' }, { width: '660px' }], {
        duration: 520, delay: 560 + 130 * index, fill: 'backwards', easing: 'ease-out',
      });
    }
  });
  frame.append(group);
}

function humanSignals(frame) {
  const layer = svg('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
  for (const [index, branch] of [
    ['M355.2 393.6H537.6' + humanBranchPaths[0].slice('M537.6 393.6'.length), '#daecf5'],
    [humanBranchPaths[1], '#9eb9cb'],
  ].entries()) {
    const [path, color] = branch;
    const timing = { begin: (1.2 + index * .42) + 's', dur: '5.6s', repeatCount: 'indefinite' };
    const signal = svg('circle', { r: 4, fill: color, opacity: 0 });
    signal.append(
      svg('animateMotion', { path, calcMode: 'linear', keyPoints: '0;1;1', keyTimes: '0;.44;1', ...timing }),
      svg('animate', { attributeName: 'opacity', values: index ? '0;.72;0;0' : '0;.92;0;0', keyTimes: index ? '0;.07;.35;1' : '0;.07;.43;1', ...timing }),
    );
    layer.append(signal);
  }
  frame.append(layer);
}

function humanRegression(frame, slide, motion) {
  const particles = svg('g', {});
  const cloud = [];
  let branchesDrawn = false;
  for (const shape of slide.shapes) {
    if (shape.geometry === 'line' && shape.x > 500 && shape.y < 650) {
      if (!branchesDrawn) humanBranches(frame, motion);
      branchesDrawn = true;
      continue;
    }
    const copy = shapeCopy(shape);
    if (copy.startsWith('THE LIFE')) {
      const label = archiveText(frame, copy, shape.x, shape.y + 27, {
        display: true, size: 24, bold: true, ink: copy.includes('CANNOT') ? '#a7c2d4' : '#eef5f7',
      });
      if (motion) fadeIn(label, 735, 300);
      continue;
    }
    const group = drawShape(shape, 10, 0);
    if (!group) continue;
    if (shape.geometry === 'ellipse' && shape.w < 8 && shape.h < 8) {
      if (!particles.parentNode) frame.append(particles);
      if (motion) {
        const x = shape.x + shape.w / 2;
        const y = shape.y + shape.h / 2;
        const index = cloud.length;
        const depth = y < 365 ? 50 : 65;
        const z = Math.sin(index * 2.39996) * depth;
        const scatter = Math.cos(index * 2.39996) * (80 + index % 7 * 9);
        const node = svg('g', { opacity: .25, transform: 'translate(' + x + ' ' + y + ')' });
        const dot = group.firstChild;
        dot.setAttribute('cx', 0);
        dot.setAttribute('cy', 0);
        node.append(dot);
        particles.append(node);
        cloud.push({ node, x, y, z, scatter });
      } else {
        particles.append(group);
      }
      continue;
    }
    frame.append(group);
    if (!motion) continue;
    if (copy.startsWith('TEST RESULT:')) {
      fadeIn(group, 780, 300);
    } else if (shape.geometry === 'line' && shape.y < 650) {
      const length = Math.hypot(shape.w, shape.h);
      group.firstChild.animate([
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDasharray: length, strokeDashoffset: 0 },
      ], { duration: 300, delay: 360, fill: 'backwards', easing: 'ease-out' });
    } else if (shape.geometry === 'ellipse') {
      fadeIn(group, 265, 280);
    }
  }
  if (motion && cloud.length) {
    animateHumanParticles(cloud);
    humanSignals(frame);
  }
}

function fiveExtraMinutes(frame, slide, motion) {
  investigationChrome(frame, slide, false);
  const centered = (copy, y, attrs) => {
    const text = svg('text', { x: 640, y, 'text-anchor': 'middle', ...attrs });
    text.textContent = copy;
    frame.append(text);
    return text;
  };
  centered('THE HUMAN VARIABLE', 109, {
    fill: '#3f596a', 'font-family': 'Consolas, monospace', 'font-size': 16, 'letter-spacing': 2.1,
  });
  frame.append(svg('rect', {
    x: 474, y: 129, width: 332, height: 120, rx: 13,
    fill: '#1b2b37', stroke: '#587484', 'stroke-width': 1.15,
  }));
  centered('05:00', 220, {
    fill: '#eef4f5', 'font-family': 'Consolas, monospace', 'font-size': 100,
    'font-weight': 700, 'letter-spacing': 2,
  });
  centered('FIVE EXTRA MINUTES', 286, {
    fill: '#243b4a', 'font-family': 'Arial, sans-serif', 'font-size': 22,
    'font-weight': 700, 'letter-spacing': 1.7,
  });
  frame.append(svg('line', { x1: 640, y1: 301, x2: 640, y2: 326, stroke: '#829ba8', 'stroke-width': 1.25 }));

  const careers = ['MEDICINE', 'ENGINEERING', 'LAW', 'EDUCATION'];
  careers.forEach((name, index) => {
    const x = 62 + index * 293;
    const center = x + 138.5;
    const path = 'M640 328C640 354 ' + center + ' 339 ' + center + ' 386';
    const branch = svg('path', {
      d: path, fill: 'none', stroke: '#89a1ae', 'stroke-width': 1.35, pathLength: 1,
    });
    frame.append(branch);
    const panel = svg('g', {});
    panel.append(svg('rect', {
      x, y: 386, width: 277, height: 225, rx: 8, fill: '#fbfcfa', stroke: '#9fb2bc',
    }));
    const photo = svg('svg', {
      x: x + 1, y: 387, width: 275, height: 182,
      viewBox: (index % 2 * 800 + 65) + ' ' + (Math.floor(index / 2) * 450 + 5) + ' 670 440',
      overflow: 'hidden', 'aria-label': name + ' — imagined career',
    });
    photo.append(svg('image', {
      href: 'assets/five-minutes-careers.png', width: 1600, height: 900, preserveAspectRatio: 'none',
    }));
    photo.setAttribute('opacity', '.74');
    panel.append(photo, svg('line', { x1: x + 1, y1: 569, x2: x + 276, y2: 569, stroke: '#a7b7bf' }));
    const label = svg('text', {
      x: center, y: 596, fill: '#243b4a', 'text-anchor': 'middle',
      'font-family': 'Consolas, monospace', 'font-size': 16, 'font-weight': 700, 'letter-spacing': 1,
    });
    label.textContent = name;
    panel.append(label);
    frame.append(panel);
    if (motion) {
      const delay = 715 + index * 95;
      branch.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], {
        duration: 430, delay, fill: 'backwards', easing: 'ease-out',
      });
      fadeIn(panel, delay + 275, 340);
      const signal = svg('circle', { r: 3.5, fill: '#b14851', opacity: 0 });
      const timing = { begin: (delay / 1000) + 's', dur: '0.43s' };
      signal.append(
        svg('animateMotion', { path, ...timing }),
        svg('animate', { attributeName: 'opacity', values: '0;1;.8;0', keyTimes: '0;.15;.8;1', ...timing }),
      );
      frame.append(signal);
    }
  });

  frame.append(svg('circle', { cx: 640, cy: 328, r: 5.8, fill: '#a52c36' }));
  if (!motion) return;
  const pulse = svg('circle', { cx: 640, cy: 328, r: 8, fill: 'none', stroke: '#bb5159', 'stroke-width': 1.6, opacity: 0 });
  pulse.style.transformOrigin = '640px 328px';
  frame.append(pulse);
  pulse.animate([
    { opacity: .75, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(3.2)' },
  ], { duration: 660, delay: 700, easing: 'ease-out' });

}

function qarawiyyinLegacy(frame, slide, motion) {
  investigationChrome(frame, slide, false);
  const story = svg('g', {});
  archiveText(story, 'Impact outlives', 62, 260, { display: true, size: 54, bold: true, ink: '#184539' });
  archiveText(story, 'its origin.', 62, 321, { display: true, size: 54, bold: true, ink: '#184539' });
  story.append(svg('line', { x1: 62, y1: 368, x2: 451, y2: 368, stroke: '#779387' }));
  archiveText(story, 'Knowledge across generations', 62, 406, { size: 18, bold: true });
  frame.append(story);

  const photograph = svg('g', {});
  photograph.append(
    svg('rect', { x: 493, y: 105, width: 725, height: 525, rx: 8, fill: '#fffbf1', stroke: '#a2afa3' }),
    svg('image', {
      href: 'assets/qarawiyyin-courtyard.jpg', x: 503, y: 115, width: 705, height: 456,
      preserveAspectRatio: 'xMidYMid meet', 'aria-label': 'Courtyard and pavilion of Al-Qarawiyyin in Fez',
    }),
  );
  archiveText(photograph, 'Fatima al-Fihri · Al-Qarawiyyin, Fez', 513, 596, { size: 21, display: true, bold: true, ink: '#184539' });
  archiveText(photograph, 'Ahmed.magdy · Wikimedia Commons · CC BY-SA 4.0', 513, 616, { size: 12 });
  frame.append(photograph);
  if (motion) {
    fadeIn(story, 40, 470);
    fadeIn(photograph, 200, 620);
  }
}

function temporalCoordinates(frame, slide, cue, motion) {
  const revealed = cue === 1;
  investigationChrome(frame, slide, true);
  const center = { x: 932, y: 369 };
  const orbital = svg('g', { 'aria-hidden': 'true', opacity: revealed ? .58 : 1 });
  const defs = svg('defs', {});
  const glow = svg('radialGradient', { id: 'upf-orbit-glow' });
  glow.append(
    svg('stop', { offset: 0, 'stop-color': '#4c819a', 'stop-opacity': .25 }),
    svg('stop', { offset: 1, 'stop-color': '#4c819a', 'stop-opacity': 0 }),
  );
  defs.append(glow);
  orbital.append(defs, svg('circle', { cx: center.x, cy: center.y, r: 243, fill: 'url(#upf-orbit-glow)' }));
  darkOrbit(orbital, deck[0], center, revealed ? .78 : .67, motion);
  frame.append(orbital);

  if (!revealed) {
    const coordinates = svg('g', {});
    archiveText(coordinates, '09.12.2026', 62, 190, {
      size: 79, display: true, bold: true, ink: '#eff4f4',
    });
    coordinates.append(svg('line', { x1: 64, y1: 218, x2: 589, y2: 218, stroke: '#415e70' }));
    frame.append(coordinates);
    const rows = ['MOROCCO / FEZ', 'UPF University', 'The Butterfly Effect'];
    rows.forEach((copy, index) => {
      const row = svg('g', {});
      const y = 253 + 64 * index;
      row.append(svg('circle', { cx: 72, cy: y + 15, r: 4, fill: index === 2 ? '#d5676f' : '#83aabb' }));
      archiveText(row, copy, 91, y + 23, {
        size: 28, display: true, bold: true, ink: '#e3edf1',
      });
      frame.append(row);
      if (motion) fadeIn(row, 155 + index * 180, 330);
    });
    archiveText(frame, 'UPF CAMPUS / CONFERENCE ROOM', 64, 528, { size: 17, ink: '#b6ceda' });
    return;
  }

  const payoff = svg('g', {});
  archiveText(payoff, '09.12.2026  /  MOROCCO / FEZ', 68, 199, { size: 16, ink: '#94aead' });
  archiveText(payoff, 'YOU.', 59, 414, { size: 194, display: true, bold: true, ink: '#fff8ea' });
  payoff.append(svg('line', { x1: 72, y1: 445, x2: 224, y2: 445, stroke: '#d5676f', 'stroke-width': 4 }));
  archiveText(payoff, 'UPF CAMPUS / CONFERENCE ROOM', 72, 509, { size: 15, ink: '#94aead' });
  frame.append(payoff);
  if (motion) {
    payoff.animate([
      { opacity: 0, transform: 'translateY(12px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 560, fill: 'backwards', easing: 'cubic-bezier(.21,.7,.28,1)' });
    const pulse = svg('circle', {
      cx: center.x, cy: center.y, r: 28, fill: 'none', stroke: '#ef7b80', 'stroke-width': 1.4, opacity: 0,
    });
    pulse.style.transformOrigin = center.x + 'px ' + center.y + 'px';
    frame.append(pulse);
    pulse.animate([
      { opacity: .65, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(4)' },
    ], { duration: 850, easing: 'ease-out' });
  }
}

const proverbBackground = '#f8f1e4';

function zelligeFrieze(y, motion, delay) {
  const band = svg('g', { 'aria-hidden': 'true', transform: 'translate(64 ' + y + ')' });
  const grout = '#f8edda';
  const glazes = ['#184d41', '#21486d', '#983f30', '#21486d'];
  band.append(svg('rect', { width: 1152, height: 56, fill: '#164b3f' }));
  for (let index = 0; index < 18; index++) {
    const tile = svg('g', {
      transform: 'translate(' + 64 * index + ' 0)',
      stroke: grout, 'stroke-width': 1.1, 'stroke-linejoin': 'round',
    });
    tile.append(
      svg('path', {
        d: 'M0 4H64V52H0Z',
        fill: glazes[index % glazes.length],
      }),
      svg('path', {
        d: 'M0 16L12 28L0 40ZM64 16L52 28L64 40Z',
        fill: '#ce9b48',
      }),
      svg('path', {
        d: 'M32 6L38 14L48 12L46 22L54 28L46 34L48 44L38 42L32 50L26 42L16 44L18 34L10 28L18 22L16 12L26 14Z',
        fill: grout,
      }),
      svg('path', { d: 'M32 18L42 28L32 38L22 28Z', fill: glazes[(index + 2) % glazes.length] }),
    );
    band.append(tile);
    if (motion) fadeIn(tile, delay + Math.abs(index - 8.5) * 38, 420);
  }
  if (motion) fadeIn(band, delay, 450);
  return band;
}

function beyondLimits(frame, slide, motion, fromReveal) {
  const chrome = svg('g', {});
  investigationChrome(chrome, slide, false);
  frame.append(chrome);
  const delay = fromReveal ? 180 : 0;
  const arch = svg('g', { 'aria-hidden': 'true', fill: 'none' });
  arch.append(
    svg('path', {
      d: 'M251 542V410C151 262 390 235 640 111C890 235 1129 262 1029 410V542',
      stroke: '#245446', 'stroke-width': 3,
    }),
    svg('path', {
      d: 'M264 542V407C173 268 396 244 640 125C884 244 1107 268 1016 407V542',
      stroke: '#a56736', 'stroke-width': 1.3,
    }),
  );
  const frieze = zelligeFrieze(542, motion, delay + 90);
  frieze.setAttribute('transform', 'translate(64 542) scale(1 .72)');
  frame.append(arch, frieze);
  if (motion) fadeIn(arch, delay, 450);
  const copy = slide.shapes.map(shapeCopy).filter(Boolean);
  const lines = [
    { copy: copy.find(text => text.startsWith('دير')), y: 361, size: 100, ink: '#164339', delay: 285, arabic: true },
    { copy: copy.find(text => text.startsWith('Do good')), y: 437, size: 34, ink: '#23445a', delay: 675 },
    { copy: copy.find(text => text.startsWith('NOT EVERYTHING')), y: 489, size: 15, ink: '#833d2f', delay: 995, note: true },
  ];
  for (const line of lines) {
    const text = svg('text', {
      x: 640, y: line.y, 'text-anchor': 'middle', fill: line.ink, 'font-size': line.size,
      'font-family': line.arabic ? 'Noto Naskh Arabic, Traditional Arabic, serif' : line.note ? 'Consolas, monospace' : 'Arial, sans-serif',
      'font-weight': line.arabic ? 700 : line.note ? 600 : 400, 'letter-spacing': line.note ? 1.3 : 0,
    });
    if (line.arabic) {
      text.setAttribute('lang', 'ar-MA');
      text.setAttribute('direction', 'rtl');
    }
    text.textContent = line.copy;
    frame.append(text);
    if (motion) fadeIn(text, delay + line.delay, 510);
  }
  if (fromReveal) fadeIn(chrome, 200, 320);
}

const finaleOrigin = { x: 337, y: 395 };
const finaleDestination = { x: 640, y: 353 };

function finaleOrbitTransfer(layer, from, to, fromScale, toScale) {
  const bounds = (point, scale) => ({ x: point.x - scale, y: point.y - scale, w: 2 * scale, h: 2 * scale });
  handoffOrbit(layer, bounds(from, fromScale), bounds(to, toScale));
}

function finalActions(frame, slide, motion, fromProverb, fromSignOff) {
  investigationChrome(frame, slide, true);
  const prompt = archiveText(frame, 'What remains unexecuted?', 62, 143, {
    display: true, size: 55, bold: true, ink: '#f0f4f4',
  });
  if (motion) fadeIn(prompt, fromProverb ? 160 : 0, 350);

  const prompts = slide.shapes.map(shapeCopy).filter(copy => copy.startsWith('THE '));
  prompts.forEach((copy, index) => {
    const feature = copy === 'THE FIVE EXTRA MINUTES';
    const y = 229 + index * 78;
    const path = 'M' + finaleOrigin.x + ' ' + finaleOrigin.y + 'L737 ' + y;
    const line = svg('path', {
      d: path, fill: 'none', stroke: feature ? '#a6c5af' : '#6c8897', 'stroke-width': feature ? 2.4 : 1.35, pathLength: 1,
    });
    frame.append(line);
    const end = svg('g', {});
    if (feature) end.append(svg('rect', { x: 751, y: y - 28, width: 467, height: 57, rx: 8, fill: '#245446' }));
    end.append(svg('circle', {
      cx: 737, cy: y, r: 5.2, fill: '#abbdc7', stroke: '#162630', 'stroke-width': 1,
    }));
    archiveText(end, copy, 768, y + 8, {
      display: true, size: feature ? 29 : 22, bold: feature, ink: feature ? '#fff8ea' : '#cedce2',
    });
    frame.append(end);
    if (motion) {
      const delay = (fromSignOff ? 390 : 180) + index * 112;
      line.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], {
        duration: 415, delay, fill: 'backwards', easing: 'ease-out',
      });
      fadeIn(end, delay + 265, 290);
    }
  });

  const orbital = svg('g', { 'aria-hidden': 'true' });
  darkOrbit(orbital, deck[0], finaleOrigin, .8, motion);
  frame.append(orbital);
  if (motion && fromSignOff) finaleOrbitTransfer(orbital, finaleDestination, finaleOrigin, .98, .8);
  else if (motion && fromProverb) fadeIn(orbital, 70, 500);
}

function signOff(frame, slide, motion, fromActions) {
  const defs = svg('defs', {});
  const aura = svg('radialGradient', { id: 'signoff-aura' });
  aura.append(
    svg('stop', { offset: 0, 'stop-color': '#5484a0', 'stop-opacity': .34 }),
    svg('stop', { offset: .62, 'stop-color': '#31556c', 'stop-opacity': .21 }),
    svg('stop', { offset: 1, 'stop-color': '#31556c', 'stop-opacity': 0 }),
  );
  const yearInk = svg('linearGradient', { id: 'signoff-year', x2: 0, y2: 1 });
  yearInk.append(
    svg('stop', { offset: 0, 'stop-color': '#ffffff' }),
    svg('stop', { offset: 1, 'stop-color': '#c9e0e9' }),
  );
  defs.append(aura, yearInk);
  const atmosphere = svg('ellipse', { cx: 640, cy: 352, rx: 517, ry: 332, fill: 'url(#signoff-aura)' });
  frame.append(defs, atmosphere);
  investigationChrome(frame, slide, true);
  const orbit = svg('g', { opacity: .34, 'aria-hidden': 'true' });
  darkOrbit(orbit, deck[0], finaleDestination, .98, motion, undefined, 32000);
  frame.append(orbit);
  if (motion && fromActions) {
    finaleOrbitTransfer(orbit, finaleOrigin, finaleDestination, .8, .98);
    orbit.animate([{ opacity: .75 }, { opacity: .34 }], {
      delay: 410, duration: 700, fill: 'backwards', easing: 'ease-out',
    });
    fadeIn(atmosphere, 390, 650);
  }
  const title = svg('g', {});
  const lines = [
    { copy: 'SEE YOU IN', y: 218, size: 30, spacing: 9, delay: 450, ink: '#d2e3eb' },
    { copy: '2076', y: 455, size: 227, spacing: -9, delay: 770, ink: 'url(#signoff-year)' },
  ];
  for (const line of lines) {
    const text = svg('text', {
      x: 640, y: line.y, 'text-anchor': 'middle', fill: line.ink, 'font-family': 'Arial, sans-serif',
      'font-size': line.size, 'font-weight': 700, 'letter-spacing': line.spacing,
      'paint-order': 'stroke fill', stroke: '#101b25', 'stroke-width': line.copy === '2076' ? 5 : 2,
    });
    text.textContent = line.copy;
    title.append(text);
    if (motion) {
      text.animate([
        { opacity: 0, transform: 'translateY(' + (line.copy === '2076' ? 26 : 9) + 'px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { delay: fromActions ? line.delay : line.delay - 340, duration: 600, fill: 'backwards', easing: 'cubic-bezier(.21,.7,.28,1)' });
    }
  }
  frame.append(title);
  const signature = svg('g', {});
  signature.append(
    svg('path', { d: 'M529 512H626M654 512H751', fill: 'none', stroke: '#87a6b7', opacity: .68 }),
    svg('circle', { cx: 640, cy: 512, r: 5.5, fill: '#dc737d' }),
  );
  frame.append(signature);
  if (motion) {
    const delay = fromActions ? 1280 : 940;
    fadeIn(signature, delay, 410);
    const pulse = svg('circle', { cx: 640, cy: 512, r: 7, fill: 'none', stroke: '#f2949b', 'stroke-width': 1.25, opacity: 0 });
    pulse.style.transformOrigin = '640px 512px';
    frame.append(pulse);
    pulse.animate([
      { opacity: .8, transform: 'scale(1)' },
      { opacity: 0, transform: 'scale(4)' },
    ], { delay: delay + 115, duration: 760, easing: 'ease-out' });
  }
}

function investigationMap(frame, slide, motion, fromCover, fromCase) {
  investigationChrome(frame, slide, false);
  const heading = svg('g', {});
  archiveText(heading, 'The Causal Architecture.', 62, 139, { display: true, size: 51, bold: true, ink: '#151b22' });
  archiveText(heading, 'Mapping the invisible.', 64, 175, { display: true, size: 24, ink: '#476174' });
  frame.append(heading);
  if (fromCover || fromCase) fadeIn(heading, fromCover ? 510 : 150, 340);

  const center = orbitCenter(slide);
  const { core, button, orbits } = orbitShapes(slide);
  const backdrop = svg('g', {});
  const defs = svg('defs', {});
  const halo = svg('radialGradient', { id: 'network-halo' });
  halo.append(
    svg('stop', { offset: 0, 'stop-color': '#7396ab', 'stop-opacity': .24 }),
    svg('stop', { offset: 1, 'stop-color': '#7396ab', 'stop-opacity': 0 }),
  );
  defs.append(halo);
  backdrop.append(
    defs,
    svg('ellipse', { cx: center.x, cy: center.y, rx: 191, ry: 147, fill: 'url(#network-halo)' }),
    svg('circle', {
      cx: center.x, cy: center.y, r: 123, fill: 'none', stroke: '#a8bcc5',
      'stroke-dasharray': '2 6', opacity: .67,
    }),
  );
  frame.append(backdrop);
  if (fromCover || fromCase) fadeIn(backdrop, fromCover ? 690 : 245, 380);

  const art = svg('g', {});
  const nodes = svg('g', {});
  frame.append(art, nodes);
  for (const [index, { shape, number, label }] of networkCards(slide.shapes).entries()) {
    const target = { x: shape.x + shape.w / 2, y: shape.y + shape.h / 2 };
    const dx = target.x - center.x;
    const dy = target.y - center.y;
    const boundary = Math.min(moduleSize.width / (2 * Math.abs(dx)), moduleSize.height / (2 * Math.abs(dy)));
    const x = target.x - dx * boundary;
    const y = target.y - dy * boundary;
    const isClassified = number === '06';
    const color = isClassified ? '#8b9da3' : '#557485';
    const d = 'M' + center.x + ' ' + center.y + 'Q' +
      (center.x + (x - center.x) * .58) + ' ' + (center.y + (y - center.y) * .4) + ' ' + x + ' ' + y;
    const line = svg('path', {
      d, fill: 'none', stroke: color, 'stroke-width': isClassified ? 1.2 : 1.65, pathLength: 1,
    });
    const branch = svg('g', {});
    branch.append(line);
    if (isClassified) line.setAttribute('stroke-dasharray', '0.016 .012');
    art.append(branch);

    const node = moduleCard(shape, number, label);
    nodes.append(node);
    const rest = svg('circle', { cx: x, cy: y, r: 4.2, fill: color, stroke: '#f2f3f1', 'stroke-width': 1.1 });
    nodes.append(rest);

    if (motion) {
      const delay = (fromCover ? 815 : fromCase ? 395 : 180) + 115 * index;
      if (isClassified) fadeIn(branch, delay, 355);
      else line.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], {
        duration: 385, delay, fill: 'backwards', easing: 'ease-out',
      });
      fadeIn(node, delay + 255, 350);
      fadeIn(rest, delay + 310, 300);

      const tracer = svg('circle', { r: 3.4, fill: color, opacity: 0 });
      const timing = { begin: (delay / 1000) + 's', dur: isClassified ? '.55s' : '6.8s' };
      if (!isClassified) timing.repeatCount = 'indefinite';
      tracer.append(
        svg('animateMotion', { path: d, calcMode: 'linear', ...(!isClassified ? { keyPoints: '0;1;1', keyTimes: '0;.09;1' } : {}), ...timing }),
        svg('animate', {
          attributeName: 'opacity', values: isClassified ? '0;.9;0' : '0;.9;0;0',
          keyTimes: isClassified ? '0;.2;1' : '0;.025;.09;1', ...timing,
        }),
      );
      art.append(tracer);
    }
  }

  const orbital = svg('g', {});
  coverOrbits(orbital, orbits, core, button, motion);
  frame.append(orbital);
  if (fromCover) handoffOrbit(orbital, orbitShapes(deck[0]).core, core);
  if (fromCase) {
    fadeIn(orbital, 260, 360);
    decisionTransfer(frame, decisionPoint, center);
  }
}

function scene(target, animate) {
  cancelAnimationFrame(orbitFrame);
  cancelAnimationFrame(simulationFrame);
  target.querySelector('video')?.pause();
  const frame = svg('svg', {
    viewBox: '0 0 1280 720', class: 'frame', role: state.slide === 4 ? 'group' : 'img',
    'aria-label': titles[state.slide],
  });
  const current = deck[state.slide];
  const background = state.slide === 12 || state.slide === 14 ? proverbBackground : state.slide === 2 || state.slide === 13 || state.slide >= 15
    ? counterfactualBackground : current.background;
  frame.append(svg('rect', { width: 1280, height: 720, fill: state.black ? '#000' : background }));
  target.replaceChildren(frame);
  const previous = visibleSlide;
  visibleSlide = state.black ? null : state.slide;
  if (state.black) return;
  const motion = animate && !reducedMotion.matches;
  const enteringCase = motion && state.slide === 2 && previous === 1;
  const returningToMap = motion && state.slide === 1 && previous === 2;
  const openingArchive = motion && state.slide === 3 && previous === 2;
  const returningToCase = motion && state.slide === 2 && previous === 3;
  const briefingTransition = enteringCase || returningToMap || openingArchive || returningToCase;
  if (briefingTransition) {
    frame.firstChild.animate([{ fill: previous === 2 ? counterfactualBackground : deck[previous].background }, { fill: background }], {
      duration: 470, easing: 'ease-in-out',
    });
  }
  if (state.slide === 2) {
    counterfactual(frame, current, motion, enteringCase || returningToCase);
    if (enteringCase) decisionTransfer(frame, orbitCenter(deck[1]), decisionPoint);
    if (returningToCase) decisionTransfer(frame, archiveSignal, decisionPoint);
    return;
  }
  if (state.slide === 3) {
    historicalArchive(frame, current, openingArchive);
    return;
  }
  if (state.slide === 4) {
    chaosLaboratory(frame, current, state.cue === 1, motion, motion && previous === 3);
    return;
  }
  if (state.slide === 5) {
    boundaryAnalysis(frame, current, motion);
    return;
  }
  if (state.slide === 6) {
    humanitySystem(frame, current, motion);
    return;
  }
  if (state.slide === 7) {
    if (!animate) {
      frame.append(svg('image', { href: soukPoster, width: 1280, height: 720 }));
      return;
    }
    const object = svg('foreignObject', { width: 1280, height: 720 });
    const video = document.createElement('video');
    video.className = 'media';
    video.poster = soukPoster;
    video.src = videoOverride || bundledVideo;
    video.setAttribute('aria-label', 'Moroccan souk video');
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    object.append(video);
    frame.append(object);
    // If browser policy blocks autoplay, the native play control stays available.
    video.play().catch(() => {});
    return;
  }
  if (state.slide === 8) {
    dependencyMap(frame, current, motion);
    return;
  }
  if (state.slide === 9) {
    humanNetworks(frame, current, motion);
    return;
  }
  if (state.slide === 10) {
    humanRegression(frame, current, motion);
    return;
  }
  if (state.slide === 11) {
    fiveExtraMinutes(frame, current, motion);
    return;
  }
  if (state.slide === 12) {
    qarawiyyinLegacy(frame, current, motion);
    return;
  }
  if (state.slide === 13) {
    temporalCoordinates(frame, current, state.cue, motion);
    return;
  }
  if (state.slide === 14) {
    const fromReveal = motion && previous === 13;
    if (fromReveal) frame.firstChild.animate(
      [{ fill: counterfactualBackground }, { fill: background }],
      { duration: 360, easing: 'ease-out' },
    );
    beyondLimits(frame, current, motion, fromReveal);
    return;
  }
  if (state.slide === 15) {
    const fromProverb = motion && previous === 14;
    if (fromProverb) frame.firstChild.animate([{ fill: proverbBackground }, { fill: background }], {
      duration: 420, easing: 'ease-out',
    });
    finalActions(frame, current, motion, fromProverb, motion && previous === 16);
    return;
  }
  if (state.slide === 16) {
    signOff(frame, current, motion, motion && previous === 15);
    return;
  }
  if (state.slide === 1) {
    investigationMap(frame, current, motion, motion && previous === 0, returningToMap);
    return;
  }
  const cover = state.slide === 0 ? orbitShapes(current) : { orbits: [] };
  const parts = new Set([...cover.orbits, cover.core, cover.button]);
  const reversingCover = motion && state.slide === 0 && previous === 1;
  for (const shape of current.shapes) {
    if (parts.has(shape)) {
      if (shape === cover.orbits[0]) {
        const layer = svg('g', {});
        coverOrbits(layer, cover.orbits, cover.core, cover.button, motion);
        frame.append(layer);
        if (reversingCover) handoffOrbit(layer, orbitShapes(deck[1]).core, cover.core);
      }
      continue;
    }
    const group = drawShape(shape, state.slide, state.cue);
    if (!group) continue;
    frame.append(group);
    if (reversingCover) fadeIn(group, 650, 250);
  }
}

function render() {
  scene(element(presenter ? 'preview' : 'stage'), !presenter);
  if (!presenter) {
    const control = element('runGraphMobile');
    control.hidden = state.slide !== 4 || state.black;
    control.textContent = state.cue === 1 ? 'Replay graph' : 'Run graph';
    return;
  }
  const steps = cues[state.slide] || ['Slide'];
  element('position').textContent = (state.slide + 1) + ' / ' + deck.length + ' · ' + titles[state.slide];
  element('upcoming').textContent = state.black ? 'Blackout active' : 'Next · ' + (steps[state.cue + 1] || titles[state.slide + 1] || 'End');
  if (!state.black && state.slide === 4 && state.cue === 0) {
    element('upcoming').textContent = 'Press Space to run the simulation';
  }
  element('jump').value = state.slide;
}

function send(target, message) {
  if (target && !target.closed) target.postMessage(message, '*');
}

function update(change) {
  state = { ...state, ...change, revision: state.revision + 1 };
  render();
  send(presenter ? stageWindow : consoleWindow, { type: 'state', state });
}

function startSimulation() {
  if (state.slide === 4 && !state.black) update({ cue: 1 });
}

function move(direction) {
  const steps = cues[state.slide]?.length || 1;
  const cue = state.cue + direction;
  if (state.slide !== 4 && cue >= 0 && cue < steps) return update({ cue });
  const slide = state.slide + direction;
  if (slide >= 0 && slide < deck.length) {
    update({ slide, cue: direction > 0 ? 0 : (cues[slide]?.length || 1) - 1 });
  }
}

function openPresenter() {
  const url = new URL(location.href);
  url.searchParams.set('presenter', '1');
  consoleWindow = window.open(url, 'causal-presenter', 'popup,width=880,height=900');
}

window.addEventListener('message', event => {
  const peer = presenter ? stageWindow : consoleWindow;
  if (!peer || event.source !== peer) return;
  if (event.data?.type === 'ready' && !presenter) return send(peer, { type: 'state', state });
  if (event.data?.type === 'state') {
    state = event.data.state;
    render();
  }
  if (event.data?.type === 'video' && !presenter && event.data.file instanceof File) {
    if (videoOverride) URL.revokeObjectURL(videoOverride);
    videoOverride = URL.createObjectURL(event.data.file);
    render();
  }
});

function fullscreen() {
  const operation = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  operation.catch(() => {});
}

document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('button,input,select')) return;
  if (event.target.closest('video') && !['PageDown', 'PageUp'].includes(event.key)) return;
  const handlers = {
    ArrowRight: () => move(1), ' ': () => state.slide === 4 ? startSimulation() : move(1), PageDown: () => move(1),
    ArrowLeft: () => move(-1), PageUp: () => move(-1),
    Home: () => update({ slide: 0, cue: 0, black: false }),
    End: () => update({ slide: deck.length - 1, cue: 0, black: false }),
    b: () => update({ black: !state.black }), r: () => update({}),
    p: () => { if (!presenter) openPresenter(); },
    f: fullscreen,
  };
  const action = handlers[event.key] || handlers[event.key.toLowerCase()];
  if (action && !event.repeat) {
    event.preventDefault();
    action();
  }
});

element('back').onclick = () => move(-1);
element('next').onclick = () => move(1);
element('runGraphMobile').onclick = startSimulation;
element('full').onclick = fullscreen;
element('open').onclick = openPresenter;
if (presenter) {
  element('stage').hidden = element('tools').hidden = true;
  element('console').hidden = false;
  titles.forEach((title, index) => element('jump').add(new Option((index + 1) + ' · ' + title, index)));
  element('jump').onchange = event => update({ slide: Number(event.target.value), cue: 0 });
  element('prevCue').onclick = () => move(-1);
  element('nextCue').onclick = () => move(1);
  element('replay').onclick = () => update({});
  element('black').onclick = () => update({ black: !state.black });
  element('videoFile').onchange = event => {
    const file = event.target.files[0];
    if (file) {
      send(stageWindow, { type: 'video', file });
      element('mediaStatus').textContent = stageWindow && !stageWindow.closed ? file.name : 'Open Presenter from the audience window to attach the video.';
    }
  };
  let elapsed = 0;
  let started = null;
  function updateTimer() {
    const seconds = Math.floor((elapsed + (started === null ? 0 : performance.now() - started)) / 1000);
    element('timer').value = [Math.floor(seconds / 60), seconds % 60].map(number => String(number).padStart(2, '0')).join(':');
  }
  element('run').onclick = () => {
    if (started === null) {
      started = performance.now();
      element('run').textContent = 'Pause timer';
    } else {
      elapsed += performance.now() - started;
      started = null;
      element('run').textContent = 'Resume timer';
    }
    updateTimer();
  };
  element('reset').onclick = () => {
    elapsed = 0;
    started = null;
    element('run').textContent = 'Start timer';
    updateTimer();
  };
  setInterval(updateTimer, 250);
  send(stageWindow, { type: 'ready' });
}
reducedMotion.addEventListener('change', render);
render();
