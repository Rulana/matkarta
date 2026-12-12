/* Shared by the app and the trainers on the same GitHub Pages origin. */
(() => {
  'use strict';
  const prefix = 'matkarta.skills.';
  const currentKey = prefix + 'current';

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Practice also works without storage. */ }
  }

  function profile(name) {
    return name.trim().replace(/\s+/g, ' ').normalize('NFC').toLocaleLowerCase('ru');
  }

  function skillKey(learner, lesson) {
    // Храним результат по прежнему ключу навыка, даже после обмена уроков 4 и 5.
    const skill = lesson === 4 ? 5 : lesson === 5 ? 4 : lesson;
    return prefix + JSON.stringify([learner, skill]);
  }

  window.MatKartaProgress = {
    begin(name) {
      write(currentKey, profile(name));
    },
    complete(name, lesson) {
      write(skillKey(profile(name), lesson), '1');
    },
    current() { return read(currentKey); },
    mastered(learner, lesson) {
      return Boolean(learner) && read(skillKey(learner, lesson)) === '1';
    },
    isProgressKey(key) { return key === null || key.startsWith(prefix); }
  };
})();
