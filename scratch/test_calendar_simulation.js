const fs = require('fs');

// Simulate DOM
class MockClassList {
  constructor() { this.classes = new Set(); }
  add(...c) { c.forEach(x => this.classes.add(x)); }
  remove(...c) { c.forEach(x => this.classes.delete(x)); }
  contains(c) { return this.classes.has(c); }
  get length() { return this.classes.size; }
  toString() { return Array.from(this.classes).join(' '); }
}

class MockElement {
  constructor(tag, id = '') {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.classList = new MockClassList();
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.attributes = {};
    this.eventListeners = {};
    this.value = '';
    this.dataset = {};
  }
  setAttribute(k, v) { this.attributes[k] = v; }
  getAttribute(k) { return this.attributes[k] || null; }
  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
  }
  removeChild(child) {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      this.children.splice(idx, 1);
      child.parentNode = null;
    }
  }
  addEventListener(event, fn, capture = false) {
    if (!this.eventListeners[event]) this.eventListeners[event] = [];
    this.eventListeners[event].push({ fn, capture });
  }
  removeEventListener(event, fn, capture = false) {
    if (this.eventListeners[event]) {
      this.eventListeners[event] = this.eventListeners[event].filter(l => l.fn !== fn);
    }
  }
  dispatchEvent(ev) {
    const list = this.eventListeners[ev.type] || [];
    list.forEach(l => l.fn(ev));
    if (this.parentNode && ev.bubbles) this.parentNode.dispatchEvent(ev);
  }
  contains(target) {
    if (target === this) return true;
    for (let c of this.children) {
      if (c.contains(target)) return true;
    }
    return false;
  }
  getBoundingClientRect() {
    return { top: 200, bottom: 236, left: 100, right: 136, width: 36, height: 36 };
  }
}

console.log('Mock DOM initialized');

