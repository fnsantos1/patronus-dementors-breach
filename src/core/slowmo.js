// Slow motion ("bullet time") disparado ao soltar um feitico.
//
// O SlowMoClock substitui o THREE.Clock do loop principal: getDelta() devolve o
// tempo de jogo ja escalado, entao tudo que anda por delta (dementadores, magias,
// particulas, projeteis) desacelera junto. O tempo real continua sendo usado para
// a curva do efeito, que assim tem sempre a mesma duracao na tela.
//
// Junto da escala de tempo vem o acabamento visual: leve zoom da camera (FOV),
// vinheta azulada nas bordas e dessaturacao da cena.

import * as THREE from 'three';

const MIN_SCALE = 0.2; // velocidade do jogo no fundo do slow motion
const ATTACK = 0.08; // s reais para entrar no slow motion
const HOLD = 0.45; // s reais segurando o tempo lento
const RELEASE = 0.6; // s reais para voltar a velocidade normal
const FOV_ZOOM = 7; // graus de FOV a menos no pico do efeito

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function createOverlay() {
  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'fixed',
    inset: '0',
    pointerEvents: 'none',
    opacity: '0',
    background:
      'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(10,25,60,0.55) 80%, rgba(2,6,18,0.9) 100%)',
    backdropFilter: 'saturate(0.35) contrast(1.15) brightness(0.95)',
    webkitBackdropFilter: 'saturate(0.35) contrast(1.15) brightness(0.95)',
  });
  // Primeiro no DOM e sem z-index: fica acima do canvas e abaixo do HUD/telas.
  document.body.prepend(el);
  return el;
}

export class SlowMoClock {
  constructor(camera) {
    this.camera = camera;
    this.baseFov = camera.fov;
    this.inner = new THREE.Clock();
    this.overlay = createOverlay();
    this.timer = Infinity; // tempo real desde o ultimo disparo
    this.intensity = 0; // 0 = normal, 1 = pico do slow motion
    this.scale = 1;
    this.gameTime = 0;
  }

  // Chamado a cada feitico solto. Se ja estiver em slow motion, reinicia a
  // curva a partir do pico sem dar "tranco" na velocidade.
  trigger() {
    this.timer = this.intensity >= 1 ? ATTACK : this.intensity * ATTACK;
  }

  get active() {
    return this.intensity > 0;
  }

  _updateIntensity(realDelta) {
    this.timer += realDelta;
    const t = this.timer;
    if (t < ATTACK) {
      this.intensity = t / ATTACK;
    } else if (t < ATTACK + HOLD) {
      this.intensity = 1;
    } else if (t < ATTACK + HOLD + RELEASE) {
      this.intensity = 1 - easeInOut((t - ATTACK - HOLD) / RELEASE);
    } else {
      this.intensity = 0;
    }

    this.scale = THREE.MathUtils.lerp(1, MIN_SCALE, this.intensity);
    this.overlay.style.opacity = this.intensity.toFixed(3);

    const fov = this.baseFov - FOV_ZOOM * this.intensity;
    if (Math.abs(this.camera.fov - fov) > 1e-3) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  // Delta em tempo de jogo (ja com a escala do slow motion).
  getDelta() {
    const realDelta = Math.min(this.inner.getDelta(), 0.1);
    this._updateIntensity(realDelta);
    const delta = realDelta * this.scale;
    this.gameTime += delta;
    return delta;
  }

  // Tempo de jogo acumulado: usado nas animacoes ciclicas (flutuacao dos Dementadores).
  getElapsedTime() {
    return this.gameTime;
  }
}
