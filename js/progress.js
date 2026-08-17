/* =========================================================
   progress.js — localStorage-backed progress tracking
   ========================================================= */

window.App = window.App || {};

(function () {
  var KEY = "cdea_progress_v1";

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (e) {
      return defaultState();
    }
  }

  function defaultState() {
    return {
      completedTopics: {},   // id -> true
      completedLabs: {},
      completedProjects: {},
      completedInterview: {},
      recentlyViewed: [],    // [{id, title, route, ts}]
      streak: { count: 0, lastDate: null },
      xp: 0
    };
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  var state = load();

  function bumpStreak() {
    var today = todayStr();
    if (state.streak.lastDate === today) return;
    var y = new Date();
    y.setDate(y.getDate() - 1);
    var yesterday = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
    if (state.streak.lastDate === yesterday) {
      state.streak.count += 1;
    } else {
      state.streak.count = 1;
    }
    state.streak.lastDate = today;
  }

  App.progress = {
    state: state,

    isTopicComplete: function (id) { return !!state.completedTopics[id]; },
    isLabComplete: function (id) { return !!state.completedLabs[id]; },
    isProjectComplete: function (id) { return !!state.completedProjects[id]; },
    isInterviewComplete: function (id) { return !!state.completedInterview[id]; },

    toggleTopic: function (id) {
      state.completedTopics[id] = !state.completedTopics[id];
      if (state.completedTopics[id]) { state.xp += 10; bumpStreak(); }
      save(state);
    },
    toggleLab: function (id) {
      state.completedLabs[id] = !state.completedLabs[id];
      if (state.completedLabs[id]) { state.xp += 25; bumpStreak(); }
      save(state);
    },
    toggleProject: function (id) {
      state.completedProjects[id] = !state.completedProjects[id];
      if (state.completedProjects[id]) { state.xp += 60; bumpStreak(); }
      save(state);
    },
    toggleInterview: function (id) {
      state.completedInterview[id] = !state.completedInterview[id];
      if (state.completedInterview[id]) { state.xp += 5; bumpStreak(); }
      save(state);
    },

    recordView: function (id, title, route) {
      state.recentlyViewed = state.recentlyViewed.filter(function (r) { return r.id !== id; });
      state.recentlyViewed.unshift({ id: id, title: title, route: route, ts: Date.now() });
      state.recentlyViewed = state.recentlyViewed.slice(0, 8);
      save(state);
    },

    getStreak: function () { return state.streak.count; },
    getXp: function () { return state.xp; },

    /** domain % complete, given all topic ids tagged with that domain */
    domainPercent: function (allTopicIds) {
      if (!allTopicIds.length) return 0;
      var done = allTopicIds.filter(function (id) { return state.completedTopics[id]; }).length;
      return Math.round((done / allTopicIds.length) * 100);
    },

    countCompleted: function (allTopicIds) {
      return allTopicIds.filter(function (id) { return state.completedTopics[id]; }).length;
    },

    reset: function () {
      state = defaultState();
      save(state);
      App.progress.state = state;
    }
  };
})();
