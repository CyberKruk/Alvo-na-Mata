// Testa as regras da partida sem navegador: node --test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function carregarJogo() {
  const nada = () => {};
  const contexto = {
    document: { getElementById: () => ({ getContext: () => ({}), addEventListener: nada }) },
    window: { addEventListener: nada },
    Image: class {},
    Audio: class { play() {} pause() {} },
    performance: { now: () => 0 },
    requestAnimationFrame: nada,
    Math,
  };
  vm.createContext(contexto);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/jogo.js'), 'utf8'), contexto);
  return (codigo) => vm.runInContext(codigo, contexto);
}

test('16 abates em cada fase levam até a vitória', () => {
  const jogo = carregarJogo();
  jogo('novoJogo()');
  for (const fase of [0, 1, 2]) {
    assert.strictEqual(jogo('estado.fase'), fase);
    jogo('estado.tela = "jogando"; estado.abates = 16; atualizar()');
  }
  assert.strictEqual(jogo('estado.tela'), 'vitoria');
});

test('javali encostado tira vida até o fim de jogo', () => {
  const jogo = carregarJogo();
  jogo('novoJogo(); estado.tela = "jogando"');
  for (let i = 0; i < 100; i++) {
    jogo('estado.javalis = [{ x: estado.heroi.x, y: estado.heroi.y, espera: 0, idade: 0, queda: null }]; atualizar()');
  }
  assert.strictEqual(jogo('estado.tela'), 'derrota');
});

test('um tiro abate o javali', () => {
  const jogo = carregarJogo();
  jogo('novoJogo(); estado.tela = "jogando"; estado.tempo = 1');
  jogo('estado.javalis = [{ x: 100, y: 56, espera: 0, idade: 0, queda: null }]');
  jogo('mouse.x = 900; mouse.y = 248; mouse.pressionado = true');
  for (let i = 0; i < 10; i++) jogo('atualizar()');
  assert.strictEqual(jogo('estado.abates'), 1);
});
