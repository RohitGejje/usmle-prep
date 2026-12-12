// Jest setup for jsdom environment
// Configure jsdom for exam interface testing
global.ResizeObserver = require('resize-observer/dist/ResizeObserver').polyfill
global.IntersectionObserver = require('intersection-observer/intersection-observer').native
