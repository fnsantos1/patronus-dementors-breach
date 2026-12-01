// Slow motion ("bullet time") ativo enquanto o jogador desenha um feitico.
//
// O SlowMoClock substitui o THREE.Clock do loop principal: getDelta() devolve o
// tempo de jogo ja escalado, entao tudo que anda por delta (dementadores, magias,
// particulas, projeteis) desacelera junto. O tempo real continua sendo usado para
// a transicao suave do efeito.
//
// Junto da escala de tempo vem o acabamento visual: leve zoom da camera (FOV),
// vinheta azulada nas bordas e dessaturacao da cena.

import * as THREE from 'three';

const MIN_SCALE = 0.2; // velocidade do jogo no fundo do slow motion
const ATTACK = 0.08; // s reais para entrar no slow motion
const RELEASE = 0.25; // s reais para voltar a velocidade normal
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
    this.slowActive = false;
    this.intensity = 0; // 0 = normal, 1 = pico do slow motion
    this.scale = 1;
    this.gameTime = 0;
    this.lastRealDelta = 0;
  }

  start() {
    this.slowActive = true;
  }

  stop() {
    this.slowActive = false;
  }

  get active() {
    return this.intensity > 0;
  }

  _updateIntensity(realDelta) {
    if (this.slowActive) {
      this.intensity = Math.min(1, this.intensity + realDelta / ATTACK);
    } else {
      this.intensity = Math.max(0, this.intensity - realDelta / RELEASE);
    }

    const eased = easeInOut(this.intensity);
    this.scale = THREE.MathUtils.lerp(1, MIN_SCALE, eased);
    this.overlay.style.opacity = eased.toFixed(3);

    const fov = this.baseFov - FOV_ZOOM * eased;
    if (Math.abs(this.camera.fov - fov) > 1e-3) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  // Delta em tempo de jogo (ja com a escala do slow motion).
  getDelta() {
    const realDelta = Math.min(this.inner.getDelta(), 0.1);
    this.lastRealDelta = realDelta;
    this._updateIntensity(realDelta);
    const delta = realDelta * this.scale;
    this.gameTime += delta;
    return delta;
  }

  getRealDelta() {
    return this.lastRealDelta;
  }

  // Tempo de jogo acumulado: usado nas animacoes ciclicas (flutuacao dos Dementadores).
  getElapsedTime() {
    return this.gameTime;
  }
}
