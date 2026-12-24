const FPS = 30;
const LIMITE_X = 240;
const LIMITE_Y = 180;
const VIDA_MAXIMA = 5;
const ABATES_POR_FASE = 16;

const FASES = [
  { mapa: 'mapa1', aviso: 'fase1', duracaoAviso: 4, inimigo: 'filhote', musica: 'musica-fase' },
  { mapa: 'mapa2', aviso: 'fase2', duracaoAviso: 2, inimigo: 'adulto', musica: 'musica-fase' },
  { mapa: 'mapa3', aviso: 'fase3', duracaoAviso: 2, inimigo: 'chefe', musica: 'musica-chefe' },
];

// centros: ponto de ancoragem de cada quadro, em pixels da imagem original
const INIMIGOS = {
  filhote: {
    dano: 1, escala: 19, raio: 20, ronco: 'ronco-filhote', opacidade: 1,
    andando: [[438, 320], [438, 320], [427, 320], [438, 320], [438, 320], [438, 320]],
    caindo: [[471, 317], [471, 317], [471, 317]],
  },
  adulto: {
    dano: 2, escala: 23, raio: 25, ronco: 'ronco', opacidade: 1,
    andando: [[480, 320], [480, 320], [480, 317], [438, 320], [438, 320], [438, 320]],
    caindo: [[438, 320], [438, 320], [438, 320]],
  },
  chefe: {
    dano: 2, escala: 29, raio: 32, ronco: 'ronco', opacidade: 0.8,
    andando: [[145, 222], [438, 102], [159, 166], [320, 278], [137, 103], [147, 104]],
    caindo: [[472, 320], [438, 320], [438, 320], [440, 320]],
  },
};

const BOTOES = {
  comecar: { x: 480, y: 662, largura: 222, altura: 82 },
  instrucoes: { x: 128, y: 66, largura: 215, altura: 78 },
};

const tela = document.getElementById('jogo');
const ctx = tela.getContext('2d');

const imagens = {};
const sons = {};
const teclas = new Set();
const mouse = { x: 0, y: 0, pressionado: false };

let estado;

function carregarRecursos() {
  const nomes = [
    'cacador.png', 'bala.png', 'fogo.svg', 'mira.png', 'coracao.svg', 'kit.png',
    'fase1.png', 'fase2.png', 'fase3.png', 'botao-comecar.png', 'botao-instrucoes.png',
    'inicio.jpg', 'tutorial.jpg', 'mapa1.jpg', 'mapa2.jpg', 'mapa3.jpg', 'vitoria.jpg', 'derrota.jpg',
  ];
  for (const [tipo, dados] of Object.entries(INIMIGOS)) {
    dados.andando.forEach((_, i) => nomes.push(`${tipo}-${i + 1}.png`));
    dados.caindo.forEach((_, i) => nomes.push(`${tipo}-caindo-${i + 1}.png`));
  }
  for (const nome of nomes) {
    const imagem = new Image();
    imagem.src = `assets/img/${nome}`;
    imagens[nome.split('.')[0]] = imagem;
  }

  const audios = [
    'menu.wav', 'musica-fase.wav', 'musica-chefe.mp3', 'tiro.wav', 'ronco.wav',
    'ronco-filhote.wav', 'coleta.wav', 'vitoria.mp3', 'derrota.mp3',
  ];
  for (const nome of audios) {
    sons[nome.split('.')[0]] = new Audio(`assets/sons/${nome}`);
  }
}

// O navegador só libera áudio depois da primeira interação, por isso o erro é ignorado.
function tocar(nome, repetir = false) {
  const som = sons[nome];
  som.loop = repetir;
  som.currentTime = 0;
  som.play()?.catch(() => {});
}

function pararSons() {
  Object.values(sons).forEach((som) => som.pause());
}

function sortear(minimo, maximo) {
  return minimo + Math.random() * (maximo - minimo);
}

function limitar(valor, limite) {
  return Math.max(-limite, Math.min(limite, valor));
}

function distancia(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Converte o mouse (pixels do canvas) para as coordenadas do mapa (centro em 0,0 e Y para cima).
function mouseNoMapa() {
  return { x: (mouse.x - 480) / 2, y: (360 - mouse.y) / 2 };
}

function irParaInicio() {
  pararSons();
  estado = { tela: 'inicio' };
  tocar('menu');
}

function novoJogo() {
  estado = { kits: [], relogioKit: 0 };
  iniciarFase(0);
}

function iniciarFase(indice) {
  pararSons();
  Object.assign(estado, {
    tela: 'aviso',
    fase: indice,
    tempo: 0,
    abates: 0,
    vida: VIDA_MAXIMA,
    heroi: { x: 1, y: 56, angulo: 0 },
    balas: [],
    fogos: [],
    javalis: [],
    recarga: 0,
    invencivel: 0,
  });
  tocar(FASES[indice].musica, true);
}

function criarJavali() {
  const borda = Math.floor(sortear(0, 4));
  const x = [LIMITE_X, -LIMITE_X, sortear(-LIMITE_X, LIMITE_X), sortear(-LIMITE_X, LIMITE_X)][borda];
  const y = [sortear(-LIMITE_Y, LIMITE_Y), sortear(-LIMITE_Y, LIMITE_Y), LIMITE_Y, -LIMITE_Y][borda];
  return { x, y, espera: 4 * FPS, idade: 0, queda: null, paraEsquerda: false };
}

function atualizarHeroi() {
  const { heroi } = estado;
  const passo = 5;
  if (teclas.has('KeyD')) heroi.x += passo;
  if (teclas.has('KeyA')) heroi.x -= passo;
  if (teclas.has('KeyW')) heroi.y += passo;
  if (teclas.has('KeyS')) heroi.y -= passo;
  heroi.x = limitar(heroi.x, LIMITE_X - 15);
  heroi.y = limitar(heroi.y, LIMITE_Y - 15);

  const alvo = mouseNoMapa();
  heroi.angulo = Math.atan2(alvo.y - heroi.y, alvo.x - heroi.x);
}

function aFrente(origem, angulo, passos) {
  return { x: origem.x + Math.cos(angulo) * passos, y: origem.y + Math.sin(angulo) * passos };
}

function atirar() {
  if (estado.recarga > 0) estado.recarga--;
  if (!mouse.pressionado || estado.recarga > 0) return;

  const { heroi } = estado;
  estado.recarga = 0.4 * FPS;
  estado.balas.push({ ...aFrente(heroi, heroi.angulo, 20), angulo: heroi.angulo });
  estado.fogos.push({ ...aFrente(heroi, heroi.angulo, 40), angulo: heroi.angulo, escala: sortear(50, 100), vida: 2 });
  tocar('tiro');
}

function atualizarBalas() {
  const dados = INIMIGOS[FASES[estado.fase].inimigo];
  estado.balas = estado.balas.filter((bala) => {
    Object.assign(bala, aFrente(bala, bala.angulo, 10));
    const atingido = estado.javalis.find(
      (j) => j.espera === 0 && j.queda === null && distancia(j, bala) < dados.raio,
    );
    if (atingido) {
      atingido.queda = 0;
      estado.abates++;
      return false;
    }
    return Math.abs(bala.x) <= LIMITE_X && Math.abs(bala.y) <= LIMITE_Y;
  });

  estado.fogos = estado.fogos.filter((fogo) => --fogo.vida >= 0);
}

function atualizarJavalis() {
  const tipo = FASES[estado.fase].inimigo;
  const dados = INIMIGOS[tipo];
  const { heroi } = estado;

  if (estado.tempo % FPS === 0) estado.javalis.push(criarJavali());

  for (const javali of estado.javalis) {
    if (javali.queda !== null) {
      javali.queda++;
      continue;
    }
    if (javali.espera > 0) {
      if (--javali.espera === 0) tocar(dados.ronco);
      continue;
    }
    const angulo = Math.atan2(heroi.y - javali.y, heroi.x - javali.x);
    Object.assign(javali, aFrente(javali, angulo, 3));
    javali.paraEsquerda = heroi.x < javali.x;
    javali.idade++;
  }

  const duracaoQueda = dados.caindo.length * 3;
  estado.javalis = estado.javalis.filter((j) => j.queda === null || j.queda < duracaoQueda);
}

function verificarDano() {
  if (estado.invencivel > 0) {
    estado.invencivel--;
    return;
  }
  const dados = INIMIGOS[FASES[estado.fase].inimigo];
  const encostou = estado.javalis.some(
    (j) => j.espera === 0 && j.queda === null && distancia(j, estado.heroi) < dados.raio,
  );
  if (!encostou) return;

  estado.vida -= dados.dano;
  estado.invencivel = 0.3 * FPS;
}

// Um kit é agendado a cada 25 s e aparece no mapa 10 s depois.
function atualizarKits() {
  if (estado.relogioKit % (25 * FPS) === 0) {
    estado.kits.push({
      x: sortear(-LIMITE_X + 20, LIMITE_X - 20),
      y: sortear(-LIMITE_Y + 20, LIMITE_Y - 20),
      espera: 10 * FPS,
    });
  }
  estado.relogioKit++;

  estado.kits = estado.kits.filter((kit) => {
    if (kit.espera > 0) {
      kit.espera--;
      return true;
    }
    if (estado.vida < VIDA_MAXIMA && distancia(kit, estado.heroi) < 22) {
      estado.vida++;
      tocar('coleta');
      return false;
    }
    return true;
  });
}

function encerrar(resultado) {
  pararSons();
  estado.tela = resultado;
  tocar(resultado);
}

function atualizar() {
  if (estado.tela === 'aviso') {
    if (++estado.tempo >= FASES[estado.fase].duracaoAviso * FPS) {
      estado.tela = 'jogando';
      estado.tempo = 0;
    }
    return;
  }
  if (estado.tela !== 'jogando') return;

  atualizarHeroi();
  atirar();
  atualizarBalas();
  atualizarJavalis();
  atualizarKits();
  verificarDano();
  estado.tempo++;

  if (estado.vida <= 0) {
    encerrar('derrota');
  } else if (estado.abates >= ABATES_POR_FASE) {
    if (estado.fase + 1 < FASES.length) iniciarFase(estado.fase + 1);
    else encerrar('vitoria');
  }
}

function desenharSprite(nome, x, y, escala, centro, opcoes = {}) {
  const imagem = imagens[nome];
  if (!imagem.naturalWidth) return;

  const { angulo = 0, espelhar = false, opacidade = 1, resolucao = 2 } = opcoes;
  const fator = (2 * escala) / 100 / resolucao;

  ctx.save();
  ctx.globalAlpha = opacidade;
  ctx.translate(480 + x * 2, 360 - y * 2);
  ctx.rotate(-angulo);
  if (espelhar) ctx.scale(-1, 1);
  ctx.drawImage(
    imagem,
    -centro[0] * fator,
    -centro[1] * fator,
    imagem.naturalWidth * fator,
    imagem.naturalHeight * fator,
  );
  ctx.restore();
}

function desenharFundo(nome) {
  if (imagens[nome].naturalWidth) ctx.drawImage(imagens[nome], 0, 0, tela.width, tela.height);
}

function desenharJavali(javali) {
  const tipo = FASES[estado.fase].inimigo;
  const dados = INIMIGOS[tipo];
  const caindo = javali.queda !== null;
  const quadros = caindo ? dados.caindo : dados.andando;
  const duracao = tipo === 'chefe' ? 2 * FPS : 0.2 * FPS;
  const quadro = caindo ? Math.floor(javali.queda / 3) : Math.floor(javali.idade / duracao) % quadros.length;
  const nome = `${tipo}-${caindo ? 'caindo-' : ''}${quadro + 1}`;

  desenharSprite(nome, javali.x, javali.y, dados.escala, quadros[quadro], {
    espelhar: javali.paraEsquerda,
    opacidade: dados.opacidade,
  });
}

function desenharPartida() {
  desenharFundo(FASES[estado.fase].mapa);

  for (const kit of estado.kits) {
    if (kit.espera === 0) desenharSprite('kit', kit.x, kit.y, 7, [471, 317]);
  }
  for (const bala of estado.balas) {
    desenharSprite('bala', bala.x, bala.y, 67, [24, 8], { angulo: bala.angulo });
  }
  estado.javalis.filter((j) => j.espera === 0).forEach(desenharJavali);

  const { heroi } = estado;
  const piscando = estado.invencivel % 3 === 1;
  if (!piscando) desenharSprite('cacador', heroi.x, heroi.y, 18, [438, 320], { angulo: heroi.angulo });

  for (const fogo of estado.fogos) {
    desenharSprite('fogo', fogo.x, fogo.y, fogo.escala, [24, 15], { angulo: fogo.angulo, resolucao: 1 });
  }
  for (let i = 0; i < estado.vida; i++) {
    desenharSprite('coracao', -200 + i * 20, 156, 10, [65, 56], { opacidade: 0.7, resolucao: 1 });
  }
}

function desenhar() {
  ctx.clearRect(0, 0, tela.width, tela.height);

  if (estado.tela === 'jogando') {
    desenharPartida();
  } else if (estado.tela === 'aviso') {
    desenharFundo(FASES[estado.fase].mapa);
    const aviso = FASES[estado.fase].aviso;
    desenharSprite(aviso, 0, 0, 100, aviso === 'fase3' ? [428, 317] : [480, 320], { opacidade: 0.9 });
  } else {
    desenharFundo(estado.tela);
  }

  if (estado.tela === 'inicio') {
    desenharSprite('botao-comecar', 0, -151, 30, [480, 320]);
    desenharSprite('botao-instrucoes', -176, 147, 25, [480, 320]);
  }

  const alvo = mouseNoMapa();
  desenharSprite('mira', alvo.x, alvo.y, 40, [49, 48]);
}

function dentroDoBotao(botao) {
  return Math.abs(mouse.x - botao.x) <= botao.largura / 2 && Math.abs(mouse.y - botao.y) <= botao.altura / 2;
}

function aoClicar() {
  if (estado.tela === 'inicio') {
    if (dentroDoBotao(BOTOES.comecar)) novoJogo();
    else if (dentroDoBotao(BOTOES.instrucoes)) estado.tela = 'tutorial';
    else if (sons.menu.paused) tocar('menu');
  } else if (estado.tela === 'tutorial') {
    estado.tela = 'inicio';
  } else if (estado.tela === 'derrota' || estado.tela === 'vitoria') {
    irParaInicio();
  }
}

function aoPressionarEspaco() {
  if (estado.tela === 'inicio') novoJogo();
  else if (estado.tela === 'tutorial') estado.tela = 'inicio';
  else if (estado.tela === 'derrota' || estado.tela === 'vitoria') irParaInicio();
}

function moverMouse(evento) {
  const area = tela.getBoundingClientRect();
  mouse.x = ((evento.clientX - area.left) / area.width) * tela.width;
  mouse.y = ((evento.clientY - area.top) / area.height) * tela.height;
}

function registrarControles() {
  window.addEventListener('keydown', (evento) => {
    teclas.add(evento.code);
    if (evento.code === 'Space') {
      evento.preventDefault();
      if (!evento.repeat) aoPressionarEspaco();
    }
  });
  window.addEventListener('keyup', (evento) => teclas.delete(evento.code));
  window.addEventListener('mousemove', moverMouse);
  window.addEventListener('mouseup', () => { mouse.pressionado = false; });
  window.addEventListener('blur', () => {
    teclas.clear();
    mouse.pressionado = false;
  });
  tela.addEventListener('mousedown', (evento) => {
    if (evento.button !== 0) return;
    moverMouse(evento);
    mouse.pressionado = true;
    aoClicar();
  });
}

function iniciar() {
  carregarRecursos();
  registrarControles();
  irParaInicio();

  // lógica em passo fixo, para o jogo ter a mesma velocidade em qualquer monitor
  const passo = 1000 / FPS;
  let anterior = performance.now();
  let acumulado = 0;

  function quadro(agora) {
    acumulado = Math.min(acumulado + agora - anterior, 250);
    anterior = agora;
    while (acumulado >= passo) {
      atualizar();
      acumulado -= passo;
    }
    desenhar();
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}

iniciar();
