  const TARGET = 5;
  const SPEED = 300;
  const LANES = [369, 470, 571];
  const TOP = 275;
  const BOTTOM = 592;
  const INTRO_LENGTH = 2.65;
  const FIRST_CRASH = 1.66;
  const DUCK_SPACING = 2.56;
  const PLAYER_LOCK = 0.54;
  const SKIP_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const scoreLabel = $("duck-score");
  const livesLabel = $("lives");
  const hearts = [...livesLabel.children];
  const notice = $("notice");
  const screen = $("screen");
  const pauseButton = $("pause");
  const actionButton = $("action");
  const up = $("lane-up");
  const down = $("lane-down");
  const muteButton = $("sound");
  const palette = [
    ["bus","#ddad51"], ["van","#68aea6"], ["truck","#9389b8"],
    ["taxi","#f0c35b"], ["police","#6a99bb"], ["race","#d8493f"],
    ["compact","#8fbb71"], ["truck","#77976f"], ["bus","#d88970"],
    ["compact","#af83a9"], ["van","#67aeb1"], ["compact","#e5a667"]
  ];
  const levels = [
    { time: 4.25, lane: 0, type: 0 },
    { time: 5.05, lane: 2, type: 1 },
    { time: 6.27, lane: 1, type: 2 },
    { time: 7.10, lane: 0, type: 5 },
    { time: 8.15, lane: 2, type: 3 },
    { time: 8.82, lane: 0, type: 4 },
    { time: 9.55, lane: 1, type: 6 },
    { time: 10.83, lane: 2, type: 7 },
    { time: 11.72, lane: 1, type: 8 },
    { time: 12.19, lane: 0, type: 9 },
    { time: 13.07, lane: 0, type: 10 },
    { time: 13.82, lane: 2, type: 11 }
  ];
  const repeatingTypes = [0,1,2,3,4,6,7,8,9,10,11];
  const duckLanes = [1,0,2,1,2,0,1,2,1,0];

  let game;
  let phase = "welcome";
  let paused = false;
  let muted = false;
  let audioContext;
  let soundBus;
  let animationTime = 0;
  let previousFrame = 0;
  let viewWidth = W;
  let left = 0;
  let scale = 1;
  let playerX = 225;
  let visibleNotice = "";

  const scenery = document.createElement("canvas");
  scenery.width = W;
  scenery.height = H;
  function cacheScenery() {
    ctx.setTransform(1,0,0,1,0,0);
    backdrop(0);
    scenery.getContext("2d").drawImage(canvas,0,0,W,H);
  }
  cacheScenery();

  function freshGame() {
    return {
      time: 0, lane: 1, y: LANES[1], lives: 3, ducks: 0,
      objects: [], duckIndex: 0, carIndex: 0, starIndex: 0,
      nextTraffic: 14.9, nextStar: 5.2, invincible: 0, broken: 0,
      effects: [], noticeText: "", noticeUntil: 0, ending: 0
    };
  }
  game = freshGame();

  function audioReady() {
    if (muted) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!audioContext) {
      audioContext = new Audio();
      soundBus = audioContext.createGain();
      soundBus.gain.value = .40;
      soundBus.connect(audioContext.destination);
    }
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
  }

  function voice(at, length, initial, final, amplitude, timbre = "sine") {
    if (!audioContext || muted) return;
    const oscillator = audioContext.createOscillator();
    const level = audioContext.createGain();
    oscillator.type = timbre;
    oscillator.frequency.setValueAtTime(initial,at);
    oscillator.frequency.exponentialRampToValueAtTime(final,at+length);
    level.gain.setValueAtTime(.0001,at);
    level.gain.exponentialRampToValueAtTime(amplitude,at+.025);
    level.gain.exponentialRampToValueAtTime(.0001,at+length);
    oscillator.connect(level).connect(soundBus);
    oscillator.start(at);
    oscillator.stop(at+length);
  }

  function foley(name) {
    if (!audioContext || muted) return;
    const at = audioContext.currentTime;
    switch (name) {
      case "duck":
        voice(at,.17,420,280,.16,"triangle");
        voice(at,.141,830,580,.078,"triangle");
        voice(at+.154,.12,490,350,.13,"triangle");
        break;
      case "crash": {
        const buffer = audioContext.createBuffer(1,Math.round(audioContext.sampleRate*.28),audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i=0;i<data.length;i++) {
          const t = i/data.length;
          data[i] = (hash(i)-.5)*Math.min(1,t*110)*Math.exp(-8*t)*.95;
        }
        const source = audioContext.createBufferSource();
        const filter = audioContext.createBiquadFilter();
        source.buffer = buffer;
        filter.type = "lowpass";
        filter.frequency.value = 1860;
        source.connect(filter).connect(soundBus);
        source.start();
        voice(at,.22,134,57,.26,"triangle");
        break;
      }
      case "fall":
        voice(at,.43,680,245,.064,"triangle");
        break;
      case "horn":
        voice(at,.22,287,281,.09,"triangle");
        voice(at+.24,.16,387,380,.062,"triangle");
        break;
      case "win":
        [523,659,784,1047].forEach((note,i) => voice(at+i*.115,.26,note,note,.142,"triangle"));
        break;
      case "switch":
        voice(at,.09,278,356,.034,"sine");
        break;
    }
  }

  function showNotice(message, seconds = 2) {
    game.noticeText = message;
    game.noticeUntil = game.time + seconds;
  }

  function updateHud() {
    scoreLabel.textContent = game.ducks + " / " + TARGET;
    livesLabel.setAttribute("aria-label","剩余 " + game.lives + " 辆纸车");
    hearts.forEach((heart,i) => heart.classList.toggle("spent",i >= game.lives));
  }

  function updateNotice() {
    const message = paused || phase === "welcome" || phase === "lost" || phase === "won"
      ? ""
      : game.time < game.noticeUntil ? game.noticeText : "";
    if (message !== visibleNotice) {
      visibleNotice = message;
      notice.textContent = message;
      notice.hidden = !message;
    }
  }

  function showScreen(title, description, button) {
    if (!title) {
      screen.hidden = true;
      return;
    }
    screen.hidden = false;
    screen.classList.toggle("center",paused || phase === "lost");
    $("screen-title").textContent = title;
    $("screen-text").textContent = description;
    $("action-label").textContent = button;
  }

  function updateControls() {
    const canSteer = phase === "play" && !paused;
    up.disabled = !canSteer;
    down.disabled = !canSteer;
    pauseButton.disabled = phase !== "play" && phase !== "intro";
    pauseButton.setAttribute("aria-label",paused ? "继续游戏" : "暂停游戏");
    $("pause-label").textContent = paused ? "继续" : "暂停";
    $("pause-icon").setAttribute("d",paused ? "M8 5v14l11-7z" : "M9 5v14M15 5v14");
    $("hud").hidden = phase === "welcome" || phase === "intro" || phase === "won" || phase === "lost";
    updateNotice();
  }

  function start() {
    game = freshGame();
    phase = "intro";
    paused = false;
    stage.classList.remove("wave");
    updateHud();
    updateControls();
    showScreen();
    showNotice("星星掉下来了！",FIRST_CRASH+.37);
  }

  function startDriving() {
    game = freshGame();
    phase = "play";
    updateControls();
    showNotice("新纸车出发，快去接小鸭！",1.7);
    spawnDuck(0);
    game.duckIndex = 1;
  }

  function togglePause() {
    if (phase !== "intro" && phase !== "play") return;
    paused = !paused;
    if (paused) {
      showScreen("休息一下", "小鸭子会在路边等你。", "继续开车");
    } else {
      showScreen();
    }
    updateControls();
  }

  function finish(won) {
    phase = won ? "won" : "lost";
    game.ending = 0;
    stage.classList.remove("wave");
    updateControls();
    if (won) {
      foley("win");
      showScreen("小鸭到齐啦！", "你接到了 5 只小鸭。各地的车排成长队，都在等星星让路。", "再玩一局");
    } else {
      showScreen("再折一辆吧！", "接到了 " + game.ducks + " / " + TARGET + " 只小鸭。", "再试一次");
    }
  }

  function chooseLane(lane) {
    if (phase !== "play" || paused) return;
    const next = Math.max(0,Math.min(LANES.length-1,lane));
    if (game.lane !== next) {
      game.lane = next;
      foley("switch");
    }
  }

  function spawnX() {
    return left + viewWidth + 80;
  }

  function spawnDuck(index) {
    game.objects.push({
      kind: "duck", lane: duckLanes[index % duckLanes.length], x: spawnX(), age: 0
    });
  }

  function duckCollisionTime(index) {
    return index*DUCK_SPACING + (spawnX() - playerX)/SPEED;
  }

  function protectedDuckLane(at) {
    const endOfPreviousCrossing = .38;
    const leadTime = 1.95;
    const travelTime = (spawnX() - playerX)/SPEED;
    const index = Math.max(0,Math.ceil((at-travelTime-endOfPreviousCrossing)/DUCK_SPACING));
    return duckCollisionTime(index)-at <= leadTime ? duckLanes[index % duckLanes.length] : -1;
  }

  function trafficLane(lane, speed) {
    const collision = game.time + (spawnX() - playerX)/speed;
    const reserved = protectedDuckLane(collision);
    const candidates = [lane,(lane+1)%LANES.length,(lane+2)%LANES.length];
    const spacing = 250;
    return candidates.find((candidate) => candidate !== reserved && !game.objects.some((object) =>
      object.kind === "traffic" && object.lane === candidate && spawnX()-object.x < spacing))
      ?? candidates.find((candidate) => candidate !== reserved);
  }

  function spawnVehicle(lane, type) {
    const [model,color] = palette[type];
    const speed = model === "race" ? 360 : SPEED;
    game.objects.push({
      kind: "traffic", lane: trafficLane(lane,speed),
      x: spawnX(), speed, model, color, age: 0
    });
  }

  function spawnStar() {
    let lane = [0,2,1,0,1,2][game.starIndex % 6];
    const reserved = protectedDuckLane(game.time+1.36);
    if (lane === reserved) lane = (lane+2)%LANES.length;
    game.objects.push({ kind: "star", lane, x: playerX, age: 0 });
    game.starIndex++;
  }

  const burstPieces = fragments.slice(0,19);
  function burst(x,y,big = false,colors = null) {
    game.effects.push({ x, y, age: 0, big, colors });
  }

  function dealHit(kind, x) {
    if (game.invincible > 0 || game.lives === 0) return;
    game.lives--;
    game.broken = PLAYER_LOCK;
    game.invincible = 1.8;
    burst(x,game.y,true);
    foley("crash");
    updateHud();
    if (game.lives === 0) return;
    showNotice(kind === "star" ? "纸车碎了！换一辆再来" : "撞到车啦！换一辆再来",1.55);
  }

  function updateIntro(dt) {
    const before = game.time;
    game.time += dt;
    if (before < .7 && game.time >= .7) foley("fall");
    if (before < FIRST_CRASH && game.time >= FIRST_CRASH) {
      const x = left + viewWidth*.48;
      burst(x,LANES[1]+5,true);
      foley("crash");
    }
    if (before < 2.25 && game.time >= 2.25) foley("duck");
    if (game.time >= INTRO_LENGTH) startDriving();
  }

  function updateGame(dt) {
    const before = game.time;
    game.time += dt;
    game.y += (LANES[game.lane] - game.y) * (1-Math.exp(-17*dt));
    game.broken = Math.max(0,game.broken-dt);
    game.invincible = Math.max(0,game.invincible-dt);
    if (game.lives === 0) {
      if (game.broken === 0) finish(false);
      return;
    }
    if (game.time >= game.duckIndex*DUCK_SPACING) {
      spawnDuck(game.duckIndex);
      game.duckIndex++;
    }
    if (before < 4.25 && game.time >= 4.25) {
      stage.classList.add("wave");
      showNotice("各地的车都来了！",2.2);
      foley("horn");
    }
    const row = levels[game.carIndex];
    if (row && game.time >= row.time) {
      spawnVehicle(row.lane,row.type);
      game.carIndex++;
    }
    if (game.time >= game.nextTraffic) {
      const index = game.carIndex++ - levels.length;
      spawnVehicle([2,0,1,2,1,0][index % 6],repeatingTypes[index % repeatingTypes.length]);
      game.nextTraffic += 1.14 + hash(index+5)*.28;
    }
    if (game.time >= game.nextStar) {
      spawnStar();
      game.nextStar += 6.2;
    }

    for (const object of game.objects) {
      const lastAge = object.age;
      object.age += dt;
      if (object.kind === "star") {
        object.x = playerX;
        if (lastAge < .91 && object.age >= .91) foley("fall");
        if (lastAge < 1.36 && object.age >= 1.36) {
          burst(playerX,LANES[object.lane]-7,false,["#ffc75b","#ffe79c","#ffefa8"]);
          if (Math.abs(game.y-LANES[object.lane]) < 41 && game.invincible <= 0) {
            dealHit("star",playerX);
          } else {
            foley("crash");
          }
        }
        continue;
      }
      object.x -= (object.speed || SPEED)*dt;
      const laneY = LANES[object.lane];
      const dx = Math.abs(object.x - playerX);
      if (object.done || Math.abs(game.y-laneY) > (object.kind === "duck" ? 46 : 38)
        || dx > (object.kind === "duck" ? 59 : 103)) continue;
      if (object.kind === "duck" && game.broken <= 0) {
        object.done = true;
        game.ducks++;
        foley("duck");
        burst(playerX + 38,laneY-37,false,["#fff3ad","#ffc950","#ffe483"]);
        updateHud();
      } else if (object.kind === "traffic" && game.invincible <= 0) {
        object.done = true;
        dealHit("traffic",playerX);
      }
    }

    game.objects = game.objects.filter((object) => object.kind === "star"
      ? object.age < 2.45
      : object.x > left-220 && (object.kind !== "duck" || !object.done));
    if (game.ducks >= TARGET && game.lives > 0) finish(true);
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const density = Math.min(devicePixelRatio || 1,2);
    const width = Math.round(box.width*density);
    const height = Math.round(box.height*density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    scale = canvas.height / H;
    viewWidth = canvas.width / scale;
    left = (W-viewWidth)/2;
    const nextPlayerX = left + viewWidth*.255;
    const shift = nextPlayerX - playerX;
    if (phase === "play") {
      game.objects.forEach((object) => { object.x += shift; });
      game.effects.forEach((effect) => { effect.x += shift; });
    }
    playerX = nextPlayerX;
    draw();
  }

  function line(x1,y1,x2,y2,color,width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();
  }

  function street(scroll, highlightedLane = null) {
    rect(-30,0,W+60,H,0,"#a8c783");
    ctx.drawImage(scenery,0,0,1280,340,0,0,1280,250);
    path("M-20 245 Q120 238 238 246 T477 247 T702 245 T928 247 T1310 244 L1310 270 L-20 270Z","#a8c783");
    rect(-40,TOP-10,W+80,BOTTOM-TOP+25,0,"#749472");
    rect(-40,TOP-11,W+80,BOTTOM-TOP+21,0,"#f1d7a3");
    rect(-40,TOP-1,W+80,BOTTOM-TOP+2,0,"#777184");
    for (let index=0;index<LANES.length;index++) {
      const y = TOP+index*105;
      rect(-40,y,W+80,103,0,index%2 ? "#756e83" : "#81798a");
      if (highlightedLane === index) {
        rect(-40,y+2,W+80,99,0,"rgba(237,219,178,.13)");
      }
      if (index) {
        for (let x=-96-scroll%102;x<W+102;x+=102) {
          rect(x,y-1,44,4,2,"#eddaa9");
        }
      }
    }
    line(-20,TOP+9,W+20,TOP+9,"#b3a3a2",1.8);
    line(-20,BOTTOM-8,W+20,BOTTOM-8,"#b3a3a2",1.8);
    const verge = "M-60 644 Q134 611 335 649 Q561 690 775 649 Q1008 612 1330 651 L1330 749 L-60 749Z";
    path(verge,"#8db275");
    path("M827 684 Q928 639 1123 665 Q1202 690 1113 724 L857 742 Q813 722 827 684Z","#6daea9");
    path("M866 694 Q925 676 989 682 M1043 706 Q1090 701 1129 705",null,"#add7cf",2.8);
    for (let i=0;i<23;i++) {
      const x=(i*103+hash(i+9)*56+W*5-scroll*.48)%(W+96)-48;
      const y=613+hash(i+92)*128;
      if (y > 665 && x > 806 && x < 1147) continue;
      flower(x,y,.56+hash(i+23)*.4,["#fff0c4","#f6d56c","#e68974"][i%3],
        Math.sin(scroll*.011+i)*.125);
    }
    pine(46,716,1.12,["#679273","#477c64","#578369"]);
    pine(1230,735,1.29,["#63916e","#44765e","#527d62"]);
  }

  function welcome() {
    const scroll = SKIP_MOTION ? 0 : animationTime*24;
    if (viewWidth < 1080) {
      const x = left + viewWidth*.36;
      const f = SKIP_MOTION ? 0 : animationTime;
      ctx.save();
      ctx.translate(0,-105);
      street(scroll);
      car(x,371,1.11,"paper",ORANGE,f*25);
      star(left+viewWidth*.66,253+Math.sin(f*2)*11,55,.23+Math.sin(f*1.6)*.1);
      duck(left+viewWidth*.81,376,.86,f);
      ctx.restore();
      return;
    }
    street(scroll);
    const x = left + viewWidth*.70;
    const f = SKIP_MOTION ? 0 : animationTime;
    trafficInDistance(x-94,f);
    car(x+16,519,1.42,"paper",ORANGE,f*26);
    star(x+111,228+Math.sin(f*2)*11,82,.28+Math.sin(f*1.6)*.1);
    duck(x+211,625,1.43,f);
  }

  function trafficInDistance(x,t) {
    for (const [offset,model,color] of [[-129,"bus","#e1b45a"],[-12,"compact","#6db0a2"],[113,"truck","#a08eb9"]]) {
      car(x+offset+Math.sin(t*.6+offset)*3,342,.37,model,color,10);
    }
  }

  function introScene() {
    const t=game.time;
    const hitX=left+viewWidth*.48;
    street(t*95);
    if (t < FIRST_CRASH) {
      const x=lerp(left+viewWidth*.26, hitX, between(t,0,FIRST_CRASH));
      car(x,LANES[1],1.03,"paper",ORANGE,t*178);
    }
    const fall=between(t,.62,FIRST_CRASH);
    if (t>.62 && t<FIRST_CRASH) {
      const x=hitX+73*(1-fall);
      const y=lerp(31,275,fall**1.2);
      oval(hitX,LANES[1]-11,48+fall*25,11,"rgba(49,37,56,.22)");
      if (fall>.37) {
        for (let i=0;i<4;i++) {
          const dx=(i-1.48)*23;
          line(x+dx+20,y-26-i*11,x+dx+39,y-92-i*14,"#ffedbc",3);
        }
      }
      star(x,y,lerp(35,77,fall),lerp(1.18,.05,fall));
    } else if (t>=FIRST_CRASH) {
      const land=easeOut(between(t,FIRST_CRASH,FIRST_CRASH+.26));
      star(hitX,lerp(275,413,land),80,.13);
    }
    const duckX=hitX+Math.min(viewWidth*.27,257);
    duck(duckX,BOTTOM+29,1.28,t>=2.25 ? 6.58+(t-2.25) : t);
  }

  function effectDrawing(effect) {
    const {x,y,age,big,colors} = effect;
    const time = Math.min(age,big ? .78 : .54);
    ctx.save();
    ctx.globalAlpha = age < .65 ? 1 : 1-between(age,.65,1.04);
    for (const [i,piece] of burstPieces.entries()) {
      const z = piece.size*(big ? .78 : .33);
      const distance = big ? 1 : .73;
      const px = x + piece.ox * (big ? .54 : .19) + piece.vx*time*distance;
      const py = y + Math.min(12,piece.oy*.76+piece.vy*time*distance+236*time*time);
      ctx.save();
      ctx.translate(px,py);
      ctx.rotate(time*piece.spin+i);
      const color = colors ? colors[i%colors.length] : piece.color;
      shape([[-z*.62,-z*.28],[z*.25,-z*.52],[z*.52,z*.2],[-z*.24,z*.47]],color,"#fff0bf",1.2);
      ctx.restore();
    }
    if (big) {
      wheel(x-46-time*144,y-13-Math.sin(time*3.4)*28,16,-time*8);
      wheel(x+58+time*128,y-13-Math.sin(time*3.6)*36,17,time*8);
    }
    ctx.restore();
  }

  function duckMark(x,y,age) {
    const bob = Math.sin(age*5.7)*3;
    const s = .67+Math.sin(age*4.2)*.028;
    oval(x,y,43,9,"rgba(247,211,112,.48)");
    duck(x,y-1+bob,s,age);
  }

  function caution(x,y,age) {
    const glow = .33+Math.sin(age*17)**2*.39;
    oval(x,y,74,18,"rgba(72,47,71,.43)");
    ctx.save();
    ctx.globalAlpha=glow;
    oval(x,y-2,68,15,"#ffd56e");
    ctx.restore();
    ctx.save();
    ctx.setLineDash([7,7]);
    ctx.lineWidth=3;
    ctx.strokeStyle="#fff2b5";
    ctx.beginPath();
    ctx.ellipse(x,y-2,68,15,0,0,TAU);
    ctx.stroke();
    ctx.restore();
    if (age < .96) {
      shape([[x-10,y-54],[x+10,y-54],[x,y-42]],"#ffd06b","#fff2ba",1.8);
    }
  }

  function drawStarHazard(object) {
    const {age,x,lane} = object;
    const y = LANES[lane];
    if (age<1.36) caution(x,y-4,age);
    if (age>.89 && age<1.36) {
      const t = between(age,.89,1.36);
      star(x+36*(1-t),lerp(y-260,y-49,t**1.36),lerp(25,56,t),lerp(.89,.16,t));
    }
    if (age>=1.36) {
      ctx.save();
      ctx.globalAlpha = 1-between(age,2.14,2.45);
      star(x,y-44,55,.16);
      ctx.restore();
    }
  }

  function drivingScene() {
    const scroll=game.time*SPEED;
    const aiming = game.objects.find((object) => object.kind === "duck" && object.x >= playerX-55
      && object.x < left+viewWidth-28);
    street(scroll,aiming?.lane ?? null);
    const drawLane = Math.max(0,Math.min(2,Math.round((game.y-LANES[0])/(LANES[1]-LANES[0]))));
    for (let lane=0;lane<LANES.length;lane++) {
      for (const object of game.objects) {
        if (object.lane !== lane) continue;
        if (object.kind === "duck") duckMark(object.x,LANES[lane]-4,object.age);
        else if (object.kind === "traffic") {
          car(object.x,LANES[lane],object.model === "bus" || object.model === "truck" ? .63 : .7,
            object.model,object.color,object.model === "race" ? scroll*.13 : 12,1,
            object.model !== "race");
        } else {
          drawStarHazard(object);
        }
      }
      if (lane === drawLane && game.broken <= 0) {
        ctx.save();
        if (game.invincible > 0 && !SKIP_MOTION && Math.floor(game.invincible*12)%2) {
          ctx.globalAlpha = .55;
        }
        car(playerX,game.y,.98,"paper",ORANGE,scroll*.21);
        ctx.restore();
      }
    }
  }


  function draw() {
    ctx.setTransform(scale,0,0,scale,-left*scale,0);
    rect(left,0,viewWidth,H,0,SKY);
    if (phase === "welcome") welcome();
    else if (phase === "intro") introScene();
    else if (phase === "won") {
      ctx.save();
      if (viewWidth >= 1080) {
        rect(left,0,viewWidth,H,0,"#f4d87e");
        ctx.translate(viewWidth*.128,-2);
      } else {
        rect(left,0,viewWidth,H,0,"#f4d87e");
        ctx.translate(left+viewWidth*.51-640*.46,132-354*.46);
        ctx.scale(.46,.46);
      }
      globe(12.4 + Math.min(game.ending,2.26));
      ctx.restore();
    } else drivingScene();
    if (phase === "intro" || phase === "play") game.effects.forEach(effectDrawing);
    ctx.save();
    ctx.globalAlpha=.58;
    ctx.fillStyle=grain;
    ctx.fillRect(left,0,viewWidth,H);
    ctx.restore();
  }

  function frame(now) {
    const dt = previousFrame ? Math.min(.05,(now-previousFrame)/1000) : 0;
    previousFrame = now;
    if (!paused) {
      animationTime += dt;
      if (phase === "intro") updateIntro(dt);
      else if (phase === "play") updateGame(dt);
      else if (phase === "won") game.ending += dt;
      for (const effect of game.effects) effect.age += dt;
      game.effects = game.effects.filter((effect) => effect.age < 1.06);
      updateNotice();
    }
    draw();
    requestAnimationFrame(frame);
  }

  actionButton.addEventListener("click",() => {
    audioReady();
    if (paused) togglePause();
    else start();
  });

  pauseButton.addEventListener("click",() => {
    audioReady();
    togglePause();
  });

  muteButton.addEventListener("click",() => {
    muted = !muted;
    if (!muted) audioReady();
    if (soundBus) soundBus.gain.value = muted ? 0 : .40;
    $("sound-label").textContent = muted ? "静音" : "声音";
    $("sound-waves").setAttribute("d",muted ? "m15 9 6 6m0-6-6 6" : "M15 8a6 6 0 0 1 0 8m2.5-10a9 9 0 0 1 0 12");
    muteButton.setAttribute("aria-label",muted ? "开启声音" : "关闭声音");
    muteButton.setAttribute("aria-pressed",String(muted));
  });

  up.addEventListener("click",() => { audioReady(); chooseLane(game.lane-1); });
  down.addEventListener("click",() => { audioReady(); chooseLane(game.lane+1); });
  canvas.addEventListener("pointerdown",(event) => {
    if (phase !== "play" || paused || event.button > 0) return;
    const box = canvas.getBoundingClientRect();
    const y = (event.clientY-box.top) / box.height * H;
    const lane = LANES.reduce((best,next,index) => Math.abs(next-y) < Math.abs(LANES[best]-y) ? index : best,0);
    audioReady();
    chooseLane(lane);
  });

  window.addEventListener("keydown",(event) => {
    const moves = { ArrowUp:-1, ArrowDown:1, w:-1, s:1, W:-1, S:1 };
    const direction = moves[event.key];
    if (direction && phase === "play" && !paused) {
      event.preventDefault();
      if (!event.repeat) {
        audioReady();
        chooseLane(game.lane+direction);
      }
    } else if ((event.key === "p" || event.key === "Escape") && !event.repeat) {
      togglePause();
    } else if (event.code === "Space" && !event.repeat && event.target === document.body) {
      event.preventDefault();
      audioReady();
      if (paused) togglePause();
      else if (phase === "welcome" || phase === "won" || phase === "lost") start();
      else togglePause();
    }
  });

  document.addEventListener("visibilitychange",() => {
    if (document.hidden && !paused && (phase === "play" || phase === "intro")) togglePause();
  });
  new ResizeObserver(resize).observe(stage);
  resize();
  requestAnimationFrame(frame);
