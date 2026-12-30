// The one background behind the whole scroll: clean black, or another surface from satin.js. It moves with the page.
import * as THREE from 'three';
import { renderer, mouse, isTouch, win } from './stage.js';
import { screenFluid } from './fluid.js';
import { Satin, BLACK, LOOK } from './satin.js';
import { story, walk } from './story.js';
import { Cloth } from './cloth.js'; import { along, held } from './sideways.js';
const from = LOOK.opening, to = LOOK.pages, KEYS = ['sheen', 'body', 'push', 'calm'];

export class PagesView {
  constructor() { this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(BLACK); this.camera = new THREE.PerspectiveCamera(30, 1, 1, 10); this.lean = new THREE.Vector2(); this.satin = new Satin(this.scene, from); this.cloth = new Cloth(this.scene); this.still = this.satin.U.uLook.value.z === 0; }
  resize() { this.cloth.resize(this.camera); }
  update(dt, time = 0) {
    screenFluid.step(); if (!isTouch) this.lean.lerp(mouse.gl, .03);
    const k = Math.min(1, story.y / win.h), L = this.satin.U.uLook.value; L.fromArray(KEYS.map((n) => from[n] + (to[n] - from[n]) * k)); if (this.still) L.z = 0; // quiet behind the opening, fuller below it
    this.satin.update(time, (story.y - held(story.y) * .8) * -.3 + this.lean.y * 22 * k, this.lean.x * .04 + along(story.y) * .3, walk()); // it turns with the companies as they go sideways
    this.cloth.update(dt, time);
  }
  render(target) { renderer.setRenderTarget(target); renderer.render(this.scene, this.camera); }
}
