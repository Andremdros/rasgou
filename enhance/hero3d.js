const asset = path => new URL(`../assets/${path}`, import.meta.url).href;
// Pacotes do hero: as mesmas embalagens KV pixel de "Escolha seu pacote" (enhance/packs-kv/,
// com o nome do pacote do site). Cada posição do leque pega o KV da mesma cor do sprite antigo.
// Os sprites RIPS (assets/rips-pack/sprites/) continuam no disco, mas não são mais usados.
const HERO_KV = { holo: 'mega', ruby: 'reviravolta', blue: 'treino', violet: 'mitico', gold: 'alvoroco' };
const sprite = name => new URL(`./packs-kv/${HERO_KV[name]}.webp`, import.meta.url).href;
const family = ['holo', 'ruby', 'blue', 'violet', 'gold'];
const cardBack = asset('card-back.jpg');
const threeURL = new URL('../vendor/three/three.module.min.js', import.meta.url);
const turn = Math.PI * 2;
const transitionSeconds = .8;
const stageSeconds = 5;
// 0 = pacotes, 1 = cartas, 2 = slab. O hero abre direto nas cartas.
const initialStage = 1;
const stageNames = ['Pacotes', 'Cartas', 'Slab'];
const fanSlots = [0, -1, 1, -2, 2];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

export function mountHero(section, reduced) {
  const root = document.createElement('div');
  root.className = 'hm-3d rg-hero-fan rp-pack-family';
  root.dataset.stage = String(initialStage);
  root.dataset.paused = 'false';
  root.innerHTML = `
    <div class="rp-pack-family-still is-hidden" aria-hidden="true">
      ${family.map(name => `<img class="family-${name}" src="${sprite(name)}" alt="">`).join('')}
    </div>
    <div class="rg-hero3d is-live"><canvas data-pack-version="4.4" aria-hidden="true" data-engine="three.js r180"></canvas></div>
    <div class="rp-hero-interaction" role="img" tabindex="0" aria-hidden="false" aria-label="Pacotinhos e cartas Pokémon interativos. Clique para girar; arraste a slab." aria-description="Espaço pausa ou retoma a troca automática entre pacotes, cartas e slab."></div>`;
  const still = root.querySelector('.rp-pack-family-still');
  const wrapper = root.querySelector('.rg-hero3d');
  let canvas = wrapper.firstElementChild;
  const interaction = root.querySelector('.rp-hero-interaction');
  const interactiveLabel = interaction.getAttribute('aria-label');
  const interactiveDescription = interaction.getAttribute('aria-description');
  const lifetime = new AbortController();
  let run;
  let generation = 0;
  let lastCards = [];
  let sourceSlide;
  let userPaused = false;

  // Hero "clean": indicador de etapa (clicável).
  const stageNav = document.createElement('div');
  stageNav.className = 'rx-stage-nav';
  stageNav.setAttribute('role', 'group');
  stageNav.setAttribute('aria-label', 'Etapas da vitrine');
  stageNav.innerHTML = stageNames.map((name, index) =>
    `<button type="button" data-go="${index}" aria-pressed="false">${name}</button>`).join('');
  stageNav.addEventListener('click', event => {
    const button = event.target.closest('button[data-go]');
    if (button) run?.goTo(Number(button.dataset.go));
  });
  root.append(stageNav);
  const syncStageNav = () => {
    for (const button of stageNav.children) {
      button.setAttribute('aria-pressed', String(button.dataset.go === root.dataset.stage));
    }
  };
  const stageWatch = new MutationObserver(syncStageNav);
  stageWatch.observe(root, { attributes: true, attributeFilter: ['data-stage'] });
  syncStageNav();

  section.append(root);
  section.classList.add('rx-has-family');

  function refresh() {
    // Keep the original slide while the hidden carousel continues changing its active class.
    if (!sourceSlide || !section.contains(sourceSlide) || !sourceSlide.querySelector('.ps-c img')) {
      sourceSlide = section.querySelector('.hx-slide.on:has(.ps-c img)')
        || section.querySelector('.hx-slide:has(.ps-c img)');
    }
    const images = [...(sourceSlide?.querySelectorAll('.ps-c img[src]') || []),
      ...section.querySelectorAll('.hx-slide .ps-c img[src]')];
    const urls = [...new Set(images.map(image => cardURL(image.src)))].slice(0, 5);
    if (urls.join('\n') === lastCards.join('\n')) return;
    lastCards = urls;
    run?.setCards(urls);
  }

  function showStill() {
    still.classList.remove('is-hidden');
    wrapper.classList.remove('is-live');
    root.dataset.stage = '0';
    interaction.tabIndex = -1;
    interaction.removeAttribute('aria-description');
    interaction.setAttribute('aria-label', 'Cinco pacotinhos Rasgou em leque.');
    root.classList.add('rx-family-static');
  }

  async function start() {
    const current = ++generation;
    run?.dispose();
    run = null;
    showStill();
    if (reduced.matches) return;
    try {
      const THREE = await import(threeURL.href);
      if (current !== generation || lifetime.signal.aborted) return;
      // A renderer that was disposed or lost cannot be reused safely.
      const replacement = canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas = replacement;
      run = buildScene(THREE, { root, canvas, wrapper, interaction, userPaused,
        pauseChanged: value => { userPaused = value; },
        ready: () => {
          if (current !== generation) return;
          wrapper.classList.add('is-live');
          still.classList.add('is-hidden');
          root.classList.remove('rx-family-static');
          interaction.tabIndex = 0;
          interaction.setAttribute('aria-label', interactiveLabel);
          interaction.setAttribute('aria-description', interactiveDescription);
        },
        failed: () => {
          if (current !== generation) return;
          generation++;
          run?.dispose();
          run = null;
          showStill();
        }
      });
      run.setCards(lastCards);
    } catch {
      if (current !== generation) return;
      run?.dispose();
      run = null;
      showStill();
    }
  }

  reduced.addEventListener('change', start, { signal: lifetime.signal });
  refresh();
  start();
  return {
    refresh,
    dispose() {
      generation++;
      lifetime.abort();
      run?.dispose();
      stageWatch.disconnect();
      root.remove();
      section.classList.remove('rx-has-family');
    }
  };
}

// Intermediário de imagens para fora do computador local. O CDN do rasgou.com não manda
// Access-Control-Allow-Origin, e sem ele o WebGL não aceita a imagem como textura: no GitHub Pages
// o leque de cartas ficava vazio. O wsrv.nl busca a mesma imagem e devolve com
// "Access-Control-Allow-Origin: *". Para tirar: deixe CARD_PROXY = '' (o leque volta a ficar vazio
// fora do localhost até o rasgou.com liberar o CORS no /cdn/).
const CARD_PROXY = 'https://wsrv.nl/?url=';
const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

function cardURL(source) {
  const url = new URL(source, location.href);
  // w=480: o CDN entrega 480×660 (~60 KB). w=520 vinha em 960×1320 (~140 KB) para uma carta de ~170 px na tela.
  if (url.searchParams.get('w') === '240') url.searchParams.set('w', '480');
  const isCDN = url.pathname.startsWith('/cdn/')
    && (url.hostname === 'rasgou.com' || url.origin === location.origin);
  if (!isCDN) return url.href;
  if (LOCAL) {
    // O servidor local (server.mjs) repassa /cdn/ para o rasgou.com no mesmo endereço da página.
    url.protocol = location.protocol;
    url.host = location.host;
    return url.href;
  }
  if (!CARD_PROXY) return url.href;
  url.protocol = 'https:';
  url.host = 'rasgou.com';
  return CARD_PROXY + encodeURIComponent(url.href);
}

function buildScene(THREE, { root, canvas, wrapper, interaction, userPaused, pauseChanged, ready, failed }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.debug.onShaderError = () => queueMicrotask(failed);
  const resources = new Set();
  const listeners = new AbortController();
  let disposed = false;
  let frame = 0;
  let resizeObserver;
  let visibilityObserver;
  const own = resource => {
    resources.add(resource);
    return resource;
  };
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    listeners.abort();
    resizeObserver?.disconnect();
    visibilityObserver?.disconnect();
    delete root.dataset.dragging;
    for (const resource of resources) resource.dispose();
    resources.clear();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  try {
    return setup();
  } catch (error) {
    dispose();
    throw error;
  }

  function setup() {
    const { signal } = listeners;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 75);
    const packsGroup = new THREE.Group();
    const cardsGroup = new THREE.Group();
    const slabGroup = new THREE.Group();
    const light = new THREE.DirectionalLight(0xc4edff, 2.3);
    light.position.set(3, 4, 6);
    const rim = new THREE.DirectionalLight(0xc89bff, 2);
    rim.position.set(-4, 1, -4);
    scene.add(packsGroup, cardsGroup, slabGroup, light, rim, new THREE.HemisphereLight(0xeff8ff, 0x4a3e7e, 2));

    const textures = new THREE.TextureLoader();
    const uvPointer = new THREE.Vector2(.5, .5);
    const pointer = new THREE.Vector2(0, 0);
    const clock = { value: 0 };
    let loadedPacks = 0;
    let live = false;

    function texture(url, loaded, error) {
      const map = own(textures.load(url, () => {
        if (!disposed) loaded?.(map);
      }, undefined, () => {
        if (!disposed) error?.();
      }));
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = Math.min(6, renderer.capabilities.getMaxAnisotropy());
      return map;
    }

    const packs = family.map((name, i) => {
      const map = texture(sprite(name), () => {
        if (++loadedPacks === family.length) {
          live = true;
          ready();
          resizePending = true;
          wake();
        }
      }, failed);
      const foil = own(foilMaterial(THREE, map, uvPointer, clock, i === 0 ? .72 : .47, true));
      const pack = new THREE.Group();
      const body = new THREE.Mesh(own(pouchGeometry(THREE, false)), foil);
      const strip = new THREE.Mesh(own(pouchGeometry(THREE, true)), foil);
      // Rotate the strip around the seam rather than around the middle of the pouch.
      strip.position.y = .99;
      pack.add(body, strip);
      packsGroup.add(pack);
      return { pack, strip };
    });

    const back = texture(cardBack);
    const cardWidth = 1.49;
    const cardHeight = cardWidth * 88 / 63;
    const cardDepth = .045;
    const cardOutline = roundedShape(THREE, cardWidth, cardHeight, .073);
    const faceGeometry = own(roundedFace(THREE, cardOutline, cardWidth, cardHeight));
    const edgeGeometry = own(new THREE.ExtrudeGeometry(cardOutline, { depth: cardDepth,
      bevelEnabled: true, bevelSize: .009, bevelThickness: .008, bevelSegments: 2, curveSegments: 8 }));
    edgeGeometry.translate(0, 0, -cardDepth / 2);
    const edge = own(new THREE.MeshStandardMaterial({ color: 0xe8e9ef, roughness: .64 }));
    const reverse = own(new THREE.MeshBasicMaterial({ map: back }));
    const cards = fanSlots.map((_, i) => {
      const pivot = new THREE.Group();
      const card = new THREE.Group();
      const foil = own(foilMaterial(THREE, back, uvPointer, clock, [.99, .63, .46, .55, .37][i]));
      const front = new THREE.Mesh(faceGeometry, foil);
      const rear = new THREE.Mesh(faceGeometry, reverse);
      front.position.z = cardDepth / 2 + .009;
      rear.position.z = -front.position.z;
      rear.rotation.y = Math.PI;
      card.add(new THREE.Mesh(edgeGeometry, edge), front, rear);
      pivot.add(card);
      cardsGroup.add(pivot);
      return { pivot, card, foil, lift: 0, spin: null, url: '', map: null };
    });

    function setCards(urls) {
      const currentMap = cards.map(card => card.map);
      cards.forEach((card, index) => {
        const url = urls[index] || '';
        if (card.url === url) return;
        card.url = url;
        card.foil.uniforms.art.value = back;
        card.map = null;
        if (url) {
          card.map = texture(url, map => {
            if (card.map === map) card.foil.uniforms.art.value = map;
          }, () => {
            const original = new URL(url);
            if (card.url !== url || original.searchParams.get('w') !== '480') return;
            original.searchParams.set('w', '240');
            discard(card.map);
            card.map = texture(original.href, map => {
              if (card.map === map) card.foil.uniforms.art.value = map;
            });
          });
        }
      });
      currentMap.forEach((map, index) => {
        if (map && cards[index].map !== map) discard(map);
      });
    }

    function discard(map) {
      map?.dispose();
      resources.delete(map);
    }

    makeSlab(THREE, slabGroup, own);
    // Keep the slab and its flying card in a shared coordinate space at the dock.
    slabGroup.position.z = .65;
    let width = 0;
    let height = 0;
    let resizePending = true;
    let visible = false;
    let stage = initialStage;
    let from = initialStage;
    let to = initialStage;
    root.dataset.stage = String(stage);
    let progress = transitionSeconds;
    let queuedStage = null;
    let timer = 0;
    let last = 0;
    let over = false;
    let point;
    let gesture;
    let focused = false;
    let focusCard = 0;
    let highlighted = -1;
    let wholeSpin = null;
    let faceSpin = 0;
    const slabMotion = { x: 0, y: 0, vx: 0, vy: 0 };
    const project = new THREE.Vector3();
    const restX = -.12;
    const restY = -.20;
    const dock = new THREE.Vector3(0, -.22, .18);

    resizeObserver = new ResizeObserver(() => {
      resizePending = true;
      wake();
    });
    resizeObserver.observe(root);
    visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else sleep();
    });
    visibilityObserver.observe(root);

    document.addEventListener('visibilitychange', () => document.hidden ? sleep() : wake(), { signal });
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      failed();
    }, { signal });

    function samplePointer(event) {
      point = [event.clientX, event.clientY];
    }

    function readPointer() {
      if (!point) return;
      const rect = interaction.getBoundingClientRect();
      const x = clamp((point[0] - rect.left) / (rect.width || 1), 0, 1);
      const y = clamp((point[1] - rect.top) / (rect.height || 1), 0, 1);
      pointer.set(x * 2 - 1, 1 - y * 2);
      point = null;
    }

    function centerPointer() {
      point = null;
      pointer.set(0, 0);
    }

    interaction.addEventListener('pointerenter', event => {
      if (!live || event.pointerType === 'touch') return;
      over = true;
      samplePointer(event);
    }, { signal });
    interaction.addEventListener('pointerleave', () => {
      over = false;
      if (!gesture) centerPointer();
    }, { signal });
    interaction.addEventListener('pointerdown', event => {
      if (!live || !event.isPrimary || event.button !== 0) return;
      samplePointer(event);
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY,
        oldX: event.clientX, oldY: event.clientY, time: event.timeStamp, moved: false, dragging: false };
      interaction.setPointerCapture(event.pointerId);
    }, { signal });
    interaction.addEventListener('pointermove', event => {
      if (!live) return;
      if (event.pointerType !== 'touch' || gesture?.id === event.pointerId) samplePointer(event);
      if (gesture?.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (Math.hypot(dx, dy) >= 8) gesture.moved = true;
      if (!gesture.dragging && stage === 2 && progress >= transitionSeconds
          && gesture.moved && Math.abs(dx) > Math.abs(dy)) {
        gesture.dragging = true;
        root.dataset.dragging = '';
        wholeSpin = null;
        faceSpin = 0;
      }
      const dt = clamp((event.timeStamp - gesture.time) / 1000, .008, .05);
      if (gesture.dragging) {
        const stepX = (event.clientY - gesture.oldY) * .012;
        const stepY = (event.clientX - gesture.oldX) * .014;
        slabMotion.x += stepX;
        slabMotion.y += stepY;
        slabMotion.vx = clamp(stepX / dt, -10, 10);
        slabMotion.vy = clamp(stepY / dt, -14, 14);
      }
      gesture.oldX = event.clientX;
      gesture.oldY = event.clientY;
      gesture.time = event.timeStamp;
    }, { signal });
    function release(event) {
      if (gesture?.id !== event.pointerId) return;
      const { moved, time } = gesture;
      gesture = null;
      delete root.dataset.dragging;
      if (event.timeStamp - time > 90) slabMotion.vx = slabMotion.vy = 0;
      if (event.type === 'pointerup' && !moved) {
        samplePointer(event);
        readPointer();
        spin(nearestCard());
      }
      if (!over) centerPointer();
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      interaction.addEventListener(event, release, { signal });
    }
    interaction.addEventListener('focus', () => { focused = interaction.matches(':focus-visible'); }, { signal });
    interaction.addEventListener('blur', () => { focused = false; }, { signal });
    interaction.addEventListener('keydown', event => {
      if (!live) return;
      if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        if (event.repeat) return;
        userPaused = !userPaused;
        root.dataset.paused = String(userPaused);
        pauseChanged(userPaused);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (!event.repeat) advance(event.key === 'ArrowRight' ? 1 : -1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (!event.repeat) spin(focusCard);
      }
    }, { signal });

    function nearestCard() {
      if (stage !== 1) return 0;
      let closest = Infinity;
      let index = 0;
      cardsGroup.updateMatrixWorld(true);
      cards.forEach(({ pivot }, i) => {
        pivot.getWorldPosition(project).project(camera);
        // o ponteiro está nas coordenadas do palco; a projeção, nas do canvas (maior)
        const px = (((pointer.x + 1) / 2) * root.clientWidth - wrapper.offsetLeft) / (width || 1) * 2 - 1;
        const py = 1 - (((1 - pointer.y) / 2) * root.clientHeight - wrapper.offsetTop) / (height || 1) * 2;
        const distance = Math.hypot((project.x - px) * (width / (height || 1)), project.y - py);
        if (distance >= closest) return;
        closest = distance;
        index = i;
      });
      return index;
    }

    function spin(index = 0) {
      if (progress < transitionSeconds) return;
      if (stage === 1) {
        focusCard = index;
        cards[index].spin = { time: 0, start: cards[index].card.rotation.y };
      } else {
        wholeSpin = { time: 0, start: faceSpin };
      }
    }

    function advance(direction) {
      const next = ((queuedStage ?? stage) + direction + 3) % 3;
      timer = 0;
      if (progress < transitionSeconds) {
        queuedStage = next;
        return;
      }
      from = stage;
      to = stage = next;
      root.dataset.stage = String(stage);
      progress = 0;
      wholeSpin = null;
      faceSpin = 0;
      focusCard = 0;
      for (const card of cards) card.spin = null;
    }

    function wake() {
      if (!frame && live && visible && !document.hidden && !disposed) frame = requestAnimationFrame(render);
    }
    function sleep() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }

    function render(now) {
      frame = 0;
      if (disposed) return;
      const elapsed = last ? clamp((now - last) / 1000, 0, .25) : 0;
      const dt = Math.min(elapsed, .05);
      last = now;
      clock.value += elapsed;
      if (resizePending) {
        resizePending = false;
        width = wrapper.clientWidth;
        height = wrapper.clientHeight;
        // O canvas é maior que o palco (para pacotes/cartas/slab não serem cortados na borda).
        // A câmera continua enquadrada no palco e o view offset só "abre" a área desenhada em volta.
        const baseW = root.clientWidth || width, baseH = root.clientHeight || height;
        if (width && height) {
          camera.aspect = baseW / baseH;
          camera.position.z = Math.max(7.1, 6 / camera.aspect + .8, 8.7 - camera.aspect);
          camera.setViewOffset(baseW, baseH, wrapper.offsetLeft, wrapper.offsetTop, width, height);
          camera.updateProjectionMatrix();
          camera.updateMatrixWorld();
          renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
          renderer.setSize(width, height, false);
        }
      }
      readPointer();
      if (progress < transitionSeconds) {
        progress = Math.min(progress + elapsed, transitionSeconds);
        if (progress === transitionSeconds && queuedStage !== null) {
          const next = queuedStage;
          queuedStage = null;
          if (next !== stage) advance((next - stage + 3) % 3);
        }
      }
      if (!userPaused && !gesture && !over) {
        timer += elapsed;
        if (timer >= stageSeconds && progress >= transitionSeconds) advance(1);
      }
      uvPointer.x = mix(uvPointer.x, (pointer.x + 1) * .5, 1 - Math.exp(-dt * 9));
      uvPointer.y = mix(uvPointer.y, (pointer.y + 1) * .5, 1 - Math.exp(-dt * 9));
      if (wholeSpin) {
        wholeSpin.time += elapsed;
        const t = clamp(wholeSpin.time / 1.05, 0, 1);
        faceSpin = mix(wholeSpin.start, wholeSpin.start + turn, 1 - (1 - t) ** 3);
        if (t === 1) {
          faceSpin %= turn;
          wholeSpin = null;
        }
      }

      const p = progress / transitionSeconds;
      const a = smooth(p);
      const switching = p < 1;
      const tearing = switching && from === 0 && to === 1;
      packsGroup.visible = stage === 0 || (switching && from === 0);
      cardsGroup.visible = stage !== 0 || (switching && from !== 0);
      slabGroup.visible = stage === 2 || (switching && from === 2);
      if (packsGroup.visible) {
        const presence = from === 0 && to !== 0 ? 1 - a : to === 0 && from !== 0 ? a : 1;
        packsGroup.rotation.y = (stage === 0 ? faceSpin : 0) + pointer.x * .15;
        packsGroup.rotation.x = -pointer.y * .065;
        packs.forEach(({ pack, strip }, i) => {
          const slot = fanSlots[i];
          const side = Math.abs(slot);
          const tear = tearing ? smooth(p / .49) : 0;
          pack.position.set(slot * (1.01 + .24 * tear),
            -.09 - side * .13 + Math.sin(clock.value * 1.63 + i * 1.2) * .065 - (1 - presence) * 1.45,
            .65 - side * .58 - (1 - presence) * .48);
          pack.rotation.set(.045 + side * .015, -slot * .12, -slot * (.17 + tear * .10));
          pack.scale.setScalar((1 - side * .065) * (tearing ? 1 - smooth((p - .32) / .68) : presence));
          strip.position.set(slot * tear * .16, .99 + tear * .61, tear * .23);
          strip.rotation.set(-tear * .55, 0, tear * (slot || 1) * .25);
        });
      }

      if (!gesture?.dragging) {
        for (const axis of ['x', 'y']) {
          const speed = `v${axis}`;
          slabMotion[speed] = (slabMotion[speed] - slabMotion[axis] * dt * 20) * Math.exp(-dt * 6);
          slabMotion[axis] += slabMotion[speed] * dt;
        }
      }
      if (slabGroup.visible) {
        const presence = from === 2 && to !== 2 ? 1 - a : to === 2 && from !== 2 ? a : 1;
        slabGroup.scale.setScalar(Math.max(.001, mix(.57, 1, presence)));
        slabGroup.position.set((1 - presence) * .85, (presence - 1) * 1.25, .65);
        slabGroup.rotation.set(restX + slabMotion.x, restY + slabMotion.y + (stage === 2 ? faceSpin : 0), -.045);
        slabGroup.updateMatrixWorld(true);
      }

      if (cardsGroup.visible) {
        const idleY = Math.sin(clock.value * .53) * .24 + pointer.x * .14;
        const idleX = .035 - pointer.y * .11;
        const flyingIn = from === 1 && to === 2;
        const flyingOut = from === 2 && to === 1;
        const enteringFan = from === 0 && to === 1;
        const exitingFan = from === 1 && to === 0;
        const inFan = stage === 1 || (switching && from === 1);
        highlighted = inFan && !switching ? over || gesture ? nearestCard() : focused ? focusCard : -1 : -1;
        cards.forEach((item, i) => {
          const { pivot, card } = item;
          const slot = fanSlots[i];
          const side = Math.abs(slot);
          const fanX = slot * .94;
          const fanY = .02 - side * .125 + Math.sin(clock.value * 1.36 + i * 1.17) * .043;
          const fanZ = .74 - side * .44;
          item.lift = mix(item.lift, highlighted === i ? 1 : 0, 1 - Math.exp(-dt * 9));
          pivot.position.set(fanX, fanY + item.lift * .19, fanZ + item.lift * .55);
          pivot.rotation.set(idleX, idleY - slot * .16, -slot * .15);
          pivot.scale.setScalar((1 - side * .045) * (1 + item.lift * .045));
          pivot.visible = inFan || i === 0;
          if (enteringFan || exitingFan) {
            const unfold = enteringFan ? smooth((p - .12 - side * .025) / (.88 - side * .025)) : 1 - a;
            pivot.position.x *= unfold;
            pivot.position.y = mix(-.72, pivot.position.y, unfold) + Math.sin(Math.PI * unfold) * .76;
            pivot.position.z = mix(.14, pivot.position.z, unfold);
            pivot.rotation.z *= unfold;
            pivot.scale.multiplyScalar(mix(.38, 1, unfold));
            pivot.visible &&= unfold > .02;
          }
          if (i === 0 && slabGroup.visible) {
            const docked = slabGroup.localToWorld(project.copy(dock));
            const flight = flyingIn ? a : flyingOut ? 1 - a : 1;
            const rise = (flyingIn || flyingOut) ? Math.sin(Math.PI * flight) : 0;
            pivot.position.lerp(docked, flight);
            pivot.position.y += rise * .43;
            pivot.position.z += rise * .62;
            pivot.rotation.set(mix(pivot.rotation.x, slabGroup.rotation.x, flight),
              mix(pivot.rotation.y, slabGroup.rotation.y, flight),
              mix(pivot.rotation.z, slabGroup.rotation.z, flight));
            pivot.scale.setScalar(mix(pivot.scale.x, slabGroup.scale.x * .88, flight));
            if ((stage === 0 || from === 0) && !flyingIn && !flyingOut) {
              pivot.scale.multiplyScalar(stage === 0 ? 1 - a : a);
            }
          } else if (flyingIn || flyingOut) {
            const stay = flyingIn ? 1 - a : a;
            pivot.position.x += slot * (1 - stay) * .61;
            pivot.position.y -= (1 - stay) * .82;
            pivot.scale.multiplyScalar(stay);
            pivot.visible &&= stay > .016;
          }
          if (item.spin) {
            item.spin.time += elapsed;
            const t = clamp(item.spin.time / .94, 0, 1);
            card.rotation.y = item.spin.start + turn * (1 - (1 - t) ** 3);
            if (t === 1) item.spin = null;
          } else {
            card.rotation.y = 0;
          }
        });
      }
      if (width && height) {
        try {
          renderer.render(scene, camera);
        } catch {
          failed();
          return;
        }
      }
      wake();
    }
    function goTo(target) {
      const current = queuedStage ?? stage;
      if (!live || target === current) return;
      advance((target - current + 3) % 3);
    }
    return { setCards, dispose, goTo };
  }
}

function pouchGeometry(THREE, strip) {
  const columns = 24;
  const rows = 8;
  const positions = [];
  const uv = [];
  const triangles = [];
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns; col++) {
      const u = col / columns;
      const x = (u - .5) * 1.78;
      const seam = .87 + (col % 2 ? .014 : -.014);
      const v = strip ? mix(seam, 1, row / rows) : mix(0, seam, row / rows);
      const y = (v - .5) * 2.68 - (strip ? .99 : 0);
      const z = .13 * (1 - (2 * u - 1) ** 2) * Math.sin(Math.PI * v)
        + Math.sin(u * Math.PI * 8) * .015 * Math.sin(Math.PI * v);
      positions.push(x, y, z);
      uv.push(u, v);
      if (row && col) {
        const i = row * (columns + 1) + col;
        triangles.push(i - columns - 2, i - columns - 1, i - 1, i - 1, i - columns - 1, i);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

function roundedShape(THREE, width, height, radius) {
  const x = width / 2;
  const y = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.quadraticCurveTo(x, -y, x, -y + radius);
  shape.lineTo(x, y - radius);
  shape.quadraticCurveTo(x, y, x - radius, y);
  shape.lineTo(-x + radius, y);
  shape.quadraticCurveTo(-x, y, -x, y - radius);
  shape.lineTo(-x, -y + radius);
  shape.quadraticCurveTo(-x, -y, -x + radius, -y);
  return shape;
}

function roundedFace(THREE, shape, width, height) {
  const geometry = new THREE.ShapeGeometry(shape, 12);
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, position.getX(i) / width + .5, position.getY(i) / height + .5);
  }
  return geometry;
}

function foilMaterial(THREE, art, pointer, seconds, strength, pouch = false) {
  return new THREE.ShaderMaterial({
    uniforms: { art: { value: art }, pointer: { value: pointer }, seconds, strength: { value: strength } },
    side: pouch ? THREE.DoubleSide : THREE.FrontSide,
    alphaToCoverage: pouch,
    vertexShader: `
      varying vec2 artworkUV;
      varying vec3 faceNormal;
      varying vec3 viewPosition;
      void main() {
        artworkUV = uv;
        vec4 positionInView = modelViewMatrix * vec4(position, 1.0);
        viewPosition = -positionInView.xyz;
        faceNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * positionInView;
      }
    `,
    fragmentShader: `
      uniform sampler2D art;
      uniform vec2 pointer;
      uniform float seconds;
      uniform float strength;
      varying vec2 artworkUV;
      varying vec3 faceNormal;
      varying vec3 viewPosition;

      float hash(vec2 cell) {
        return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec2 uv = artworkUV;
        ${pouch ? 'if (!gl_FrontFacing) uv.x = 1.0 - uv.x;' : ''}
        vec4 color = texture2D(art, uv);
        ${pouch ? 'if (color.a < 0.28) discard;' : ''}
        vec3 N = normalize(faceNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 V = normalize(viewPosition);
        vec3 L = normalize(vec3((pointer - .5) * 1.7, .72));
        float facing = max(0.0, dot(N, V));
        float reflectance = pow(max(0.0, dot(N, normalize(L + V))), 10.0);
        float sweep = 0.5 + 0.57 * sin(seconds * 1.27) + (pointer.x - .5) * .65 - N.x * .72;
        float band = exp(-9.5 * abs(uv.x + uv.y * .37 - sweep));
        float stripe = (uv.x * 2.0 + uv.y * 1.65 + N.x * 1.75 - N.y * 1.35
          + (1.0 - facing) * 2.5 + pointer.x * .8 - pointer.y * .55) * 6.28318;
        vec3 rainbow = .52 + .48 * cos(stripe + vec3(0.0, 4.18879, 2.09439));

        vec2 grainUV = uv * vec2(118., 163.);
        vec2 cell = floor(grainUV);
        float seed = hash(cell);
        vec2 offset = vec2(hash(cell + 5.7), hash(cell - 11.2)) * .62 + .19;
        float grain = 1.0 - smoothstep(.07, .19, length(fract(grainUV) - offset));
        float twinkle = pow(.5 + .5 * sin(seconds * 2.8 + seed * 62.0 + stripe), 5.0);
        float sparkle = step(.89, seed) * grain * twinkle * (.24 + band * .95 + reflectance * .38);

        vec2 hot = vec2(.5) + (pointer - .5) * .62 - N.xy * .31;
        vec2 delta = (uv - hot) * vec2(1.7, 1.03);
        float glare = exp(-dot(delta, delta) * 10.0) * reflectance;
        float foil = strength * (.045 + band * .26 + (1.0 - facing) * .14);
        vec3 base = color.rgb * (.91 + facing * .09);
        vec3 sheen = rainbow * foil * (.35 + base * .8)
          + strength * (vec3(.77, .90, 1.0) * glare * .23 + rainbow * sparkle * .75);
        gl_FragColor = vec4(base + sheen, ${pouch ? 'color.a' : '1.0'});
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}

function makeSlab(THREE, slab, own) {
  const width = 1.86;
  const height = 2.87;
  const acrylic = roundedShape(THREE, width, height, .14);
  const edgeGeometry = own(new THREE.ExtrudeGeometry(acrylic, { depth: .19, bevelEnabled: true,
    bevelSegments: 3, bevelSize: .054, bevelThickness: .045, curveSegments: 14 }));
  edgeGeometry.translate(0, 0, -.14);
  // The clear shell stays in the transparent pass so the artwork behind it remains readable.
  const edges = own(new THREE.MeshPhysicalMaterial({ color: 0x9dd8ff, metalness: .14, roughness: .16,
    transparent: true, opacity: .25, clearcoat: 1, clearcoatRoughness: .08,
    ior: 1.47, depthWrite: false, side: THREE.DoubleSide }));
  const shell = new THREE.Mesh(edgeGeometry, edges);
  shell.renderOrder = 3;
  slab.add(shell);

  const recessed = roundedShape(THREE, 1.65, 2.66, .114);
  const recess = roundedFace(THREE, recessed, 1.65, 2.66);
  const inner = new THREE.Mesh(own(recess), own(new THREE.MeshStandardMaterial({
    color: 0x485375, roughness: .28, metalness: .22, side: THREE.DoubleSide })));
  inner.position.z = -.08;
  slab.add(inner);

  const outlines = [
    [1.91, 2.92, .17, .035, 0xe4f8ff, .77],
    [1.76, 2.77, .12, .039, 0x73a6e3, .62],
    [1.49, 2.02, .09, .06, 0xa4d2ff, .75],
    [1.91, 2.92, .17, -.15, 0xb2d9f4, .64]
  ];
  for (const [w, h, r, z, color, opacity] of outlines) {
    const curve = roundedShape(THREE, w, h, r);
    const points = curve.getPoints(10).map(({ x, y }) => new THREE.Vector3(x, y, z));
    const lineGeometry = own(new THREE.BufferGeometry().setFromPoints(points));
    const line = new THREE.LineLoop(lineGeometry, own(new THREE.LineBasicMaterial({ color, transparent: true, opacity })));
    if (w === 1.49) line.position.y = -.22;
    slab.add(line);
  }

  const labelWidth = 1.57;
  const labelHeight = .405;
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 768;
  labelCanvas.height = 198;
  const pen = labelCanvas.getContext('2d');
  const gradient = pen.createLinearGradient(0, 0, 768, 198);
  gradient.addColorStop(0, '#eef7ff');
  gradient.addColorStop(.55, '#fbf3ff');
  gradient.addColorStop(1, '#cee4fd');
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, 768, 198);
  pen.fillStyle = '#583881';
  pen.fillRect(0, 0, 768, 13);
  pen.fillStyle = '#232146';
  pen.fillRect(546, 32, 2, 136);
  pen.font = '900 88px system-ui';
  pen.fillText('RASGOU', 47, 113);
  pen.font = '700 25px system-ui';
  pen.fillText('CARTA COLECIONÁVEL', 51, 157);
  pen.textAlign = 'center';
  pen.font = '900 91px system-ui';
  pen.fillText('10', 660, 122);
  pen.font = '700 23px system-ui';
  pen.fillText('NOTA', 660, 157);
  const labelTexture = own(new THREE.CanvasTexture(labelCanvas));
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  const labelGeometry = own(roundedFace(THREE, roundedShape(THREE, labelWidth, labelHeight, .068), labelWidth, labelHeight));
  const label = new THREE.Mesh(labelGeometry, own(new THREE.MeshBasicMaterial({ map: labelTexture })));
  label.position.set(0, 1.065, .103);
  slab.add(label);

  const glazingGeometry = own(roundedFace(THREE, acrylic, width, height));
  const glazing = new THREE.Mesh(glazingGeometry, own(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 panelUV;
      varying float angle;
      void main() {
        panelUV = uv;
        angle = (normalMatrix * normal).x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 panelUV;
      varying float angle;
      void main() {
        float p = panelUV.x - panelUV.y * .52 + angle * .51;
        float glint = exp(-38.0 * abs(p - .22)) * .19 + exp(-12.0 * abs(p - .31)) * .10;
        gl_FragColor = vec4(.69, .85, 1.0, .024 + glint);
        #include <colorspace_fragment>
      }
    `
  })));
  glazing.position.z = .25;
  glazing.renderOrder = 5;
  slab.add(glazing);
}
