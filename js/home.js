(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const APP_STORE = "https://apps.apple.com/us/app/moonlight-shifts/id6839191693";

  const money = (n, digits = 0) =>
    n.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  /* ---------- header menu ---------- */
  const menuBtn = document.querySelector("[data-menu-btn]");
  const menu = document.querySelector("[data-menu]");
  if (menuBtn && menu) {
    const setOpen = (open) => {
      menuBtn.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
    };
    menuBtn.addEventListener("click", () => {
      setOpen(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
  }

  /* ---------- hero phone: count-up, tilt, live tick ---------- */
  const heroPhone = document.querySelector("[data-hero-phone]");
  const heroTotal = document.querySelector("[data-hero-total]");
  const heroPace = document.querySelector("[data-hero-pace]");
  const heroShift = document.querySelector("[data-hero-shift]");

  const animateValue = (el, to, duration, format) => {
    if (!el) return;
    if (reduceMotion.matches) {
      el.textContent = format(to);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(to * eased);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (heroTotal) {
    animateValue(heroTotal, 11840, 1400, (n) => money(Math.round(n)));
  }
  if (heroPace) {
    requestAnimationFrame(() => {
      heroPace.style.width = "53%";
    });
  }

  if (heroPhone && !reduceMotion.matches) {
    const tilt = (event) => {
      const rect = heroPhone.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroPhone.style.setProperty("--tilt-x", `${(-y * 10).toFixed(2)}deg`);
      heroPhone.style.setProperty("--tilt-y", `${(x * 12).toFixed(2)}deg`);
    };
    const resetTilt = () => {
      heroPhone.style.setProperty("--tilt-x", "0deg");
      heroPhone.style.setProperty("--tilt-y", "0deg");
    };
    heroPhone.addEventListener("pointermove", tilt);
    heroPhone.addEventListener("pointerleave", resetTilt);
  }

  if (heroShift && !reduceMotion.matches) {
    let live = 1600;
    setInterval(() => {
      live += 0.37;
      heroShift.textContent = money(live, 2);
    }, 1800);
  }

  /* ---------- story of a shift ---------- */
  const story = document.querySelector("[data-story]");
  const storyTrack = document.querySelector("[data-story-track]");
  const storyProgress = document.querySelector("[data-story-progress]");
  const storyTimer = document.querySelector("[data-story-timer]");
  const storyEarn = document.querySelector("[data-story-earn]");
  const storyGoal = document.querySelector("[data-story-goal]");
  const storyCopies = [...document.querySelectorAll("[data-story-copy]")];
  const storyScenes = [...document.querySelectorAll("[data-story-scene]")];
  const storySteps = [...document.querySelectorAll("[data-story-step]")];
  const storyNums = [...document.querySelectorAll("[data-story-num]")];
  const storyNowN = document.querySelector("[data-story-now-n]");
  const storyNowH = document.querySelector("[data-story-now-h]");
  const storyNowB = document.querySelector("[data-story-now-b]");
  const supportsTimeline = CSS.supports("animation-timeline: view()");

  const storyState = { step: 1, seconds: 0, ticking: false };

  const setStoryStep = (step) => {
    if (!story) return;
    const next = clamp(step, 1, 6);
    if (storyState.step === next && story.dataset.step === String(next)) return;
    storyState.step = next;
    story.dataset.step = String(next);
    storyCopies.forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.storyCopy) === next);
    });
    storyScenes.forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.storyScene) === next);
    });
    storySteps.forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.storyStep) === next);
    });
    storyNums.forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.storyNum) === next);
    });
    const active = storySteps.find((el) => Number(el.dataset.storyStep) === next);
    if (active && storyNowN && storyNowH && storyNowB) {
      storyNowN.textContent = active.querySelector(".story-n")?.textContent || "";
      storyNowH.textContent = active.querySelector("h3")?.textContent || "";
      const body = active.querySelector("p:not(.hand)");
      storyNowB.textContent = body?.textContent || "";
    }
  };

  const readStoryProgress = () => {
    if (!storyTrack) return 0;
    const rect = storyTrack.getBoundingClientRect();
    const total = Math.max(storyTrack.offsetHeight - window.innerHeight, 1);
    const fallback = clamp(-rect.top / total, 0, 1);
    if (supportsTimeline && !reduceMotion.matches) {
      const raw = getComputedStyle(storyTrack).getPropertyValue("--story-p").trim();
      const parsed = Number.parseFloat(raw);
      if (Number.isFinite(parsed) && parsed > 0) return clamp(parsed, 0, 1);
    }
    return fallback;
  };

  const updateStory = () => {
    if (!storyTrack || reduceMotion.matches) {
      setStoryStep(1);
      return;
    }
    const rect = storyTrack.getBoundingClientRect();
    const total = Math.max(storyTrack.offsetHeight - window.innerHeight, 1);
    const fallback = clamp(-rect.top / total, 0, 1);
    storyTrack.style.setProperty("--story-p", fallback.toFixed(4));
    const p = fallback;
    if (storyProgress) storyProgress.style.width = `${(p * 100).toFixed(2)}%`;
    const step = clamp(Math.floor(p * 6) + 1, 1, 6);
    setStoryStep(p >= 0.999 ? 6 : step);
    if (storyGoal) {
      const goalP = clamp((p - 0.66) / 0.28, 0, 1);
      storyGoal.style.width = `${(38 + goalP * 22).toFixed(1)}%`;
    }
  };

  if (storyTrack) {
    if (reduceMotion.matches) {
      story.dataset.reduced = "true";
      storyScenes.forEach((el) => el.classList.add("is-active"));
      storyCopies.forEach((el) => el.classList.add("is-active"));
    } else {
      updateStory();
      window.addEventListener("scroll", updateStory, { passive: true });
      window.addEventListener("resize", updateStory);
    }
  }

  if (storyTimer && storyEarn && !reduceMotion.matches) {
    setInterval(() => {
      if (storyState.step !== 2) return;
      storyState.seconds = (storyState.seconds + 1) % (12 * 3600);
      const h = Math.floor(storyState.seconds / 3600);
      const m = Math.floor((storyState.seconds % 3600) / 60);
      const s = storyState.seconds % 60;
      storyTimer.textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      const earned = (storyState.seconds / 3600) * 133.33;
      storyEarn.textContent = money(earned, 2);
    }, 1000);
  }

  /* ---------- playground ---------- */
  const play = document.querySelector("[data-play]");
  if (play) {
    const PRESETS = {
      night: {
        label: "Night Call",
        employer: "Mercy General",
        hours: 12,
        structure: "flat",
        flat: 1600,
        rate: 133.33,
        otRate: 180,
        otAfter: 8,
        base: 400,
      },
      icu: {
        label: "ICU",
        employer: "St. Luke’s",
        hours: 12,
        structure: "hourly",
        flat: 1740,
        rate: 145,
        otRate: 190,
        otAfter: 8,
        base: 350,
      },
      ed: {
        label: "ED",
        employer: "County Medical",
        hours: 10,
        structure: "tiered",
        flat: 1680,
        rate: 150,
        otRate: 195,
        otAfter: 8,
        base: 300,
      },
      locums: {
        label: "Weekend Locums",
        employer: "Lakeside",
        hours: 24,
        structure: "base",
        flat: 2800,
        rate: 85,
        otRate: 120,
        otAfter: 12,
        base: 900,
      },
    };

    const STRUCTURES = {
      flat: { label: "Flat fee" },
      hourly: { label: "Hourly" },
      base: { label: "Base + hourly" },
      tiered: { label: "Tiered hourly" },
    };

    const state = {
      preset: "night",
      structure: "flat",
      hours: 12,
      liveHours: 12,
      ticking: false,
      reconciled: false,
      ...PRESETS.night,
    };

    const els = {
      hours: play.querySelector("[data-play-hours]"),
      hoursOut: play.querySelector("[data-play-hours-out]"),
      payout: play.querySelector("[data-play-payout]"),
      rate: play.querySelector("[data-play-rate]"),
      goal: play.querySelector("[data-play-goal]"),
      goalLabel: play.querySelector("[data-play-goal-label]"),
      breakdown: play.querySelector("[data-play-breakdown]"),
      expected: play.querySelector("[data-play-expected]"),
      paid: play.querySelector("[data-play-paid]"),
      short: play.querySelector("[data-play-short]"),
      stamp: play.querySelector("[data-play-stamp]"),
      liveBtn: play.querySelector("[data-play-live]"),
      reconcileBtn: play.querySelector("[data-play-reconcile]"),
      resetBtn: play.querySelector("[data-play-reset]"),
      status: play.querySelector("[data-play-status]"),
      shiftName: play.querySelector("[data-play-name]"),
    };

    const payoutFor = (hours) => {
      if (state.structure === "flat") return state.flat;
      if (state.structure === "hourly") return hours * state.rate;
      if (state.structure === "base") return state.base + hours * state.rate;
      const regular = Math.min(hours, state.otAfter);
      const extra = Math.max(0, hours - state.otAfter);
      return regular * state.rate + extra * state.otRate;
    };

    const breakdownFor = (hours) => {
      if (state.structure === "flat") {
        return `Flat fee ${money(state.flat)} · ${hours.toFixed(1)} hr on the clock`;
      }
      if (state.structure === "hourly") {
        return `${hours.toFixed(1)} hr × ${money(state.rate, 2)}/hr`;
      }
      if (state.structure === "base") {
        return `${money(state.base)} base + ${hours.toFixed(1)} hr × ${money(state.rate, 2)}`;
      }
      const extra = Math.max(0, hours - state.otAfter);
      return `${Math.min(hours, state.otAfter).toFixed(1)} hr × ${money(state.rate, 0)} then ${extra.toFixed(1)} hr × ${money(state.otRate, 0)}`;
    };

    const render = () => {
      const hours = state.ticking ? state.liveHours : state.hours;
      const payout = payoutFor(hours);
      const effective = hours > 0 ? payout / hours : 0;
      const goalNow = 32000 + payout;
      const goalPct = clamp((goalNow / 60000) * 100, 0, 100);

      if (els.hours) els.hours.value = String(state.hours);
      if (els.hoursOut) els.hoursOut.textContent = `${state.hours.toFixed(1)} hr`;
      if (els.payout) els.payout.textContent = money(payout, payout % 1 ? 2 : 0);
      if (els.rate) els.rate.textContent = `${money(effective, 2)}/hr`;
      if (els.goal) els.goal.style.width = `${goalPct.toFixed(1)}%`;
      if (els.goalLabel) {
        els.goalLabel.textContent = `${money(Math.round(goalNow))} of $60,000`;
      }
      if (els.breakdown) els.breakdown.textContent = breakdownFor(hours);
      if (els.shiftName) {
        els.shiftName.textContent = `${PRESETS[state.preset].label} · ${PRESETS[state.preset].employer}`;
      }
      if (els.expected) els.expected.textContent = money(payoutFor(state.hours), 0);
      const expected = payoutFor(state.hours);
      const paid = Math.max(0, expected - 400);
      if (els.paid) els.paid.textContent = money(paid, 0);
      if (els.short) els.short.textContent = "−$400";

      play.dataset.reconciled = state.reconciled ? "true" : "false";
      if (els.stamp) els.stamp.hidden = !state.reconciled;
      if (els.status) {
        els.status.textContent = state.reconciled
          ? `Short pay caught: expected ${money(expected, 0)}, paycheck ${money(paid, 0)}.`
          : breakdownFor(hours);
      }

      play.querySelectorAll("[data-preset]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.preset === state.preset));
      });
      play.querySelectorAll("[data-structure]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.structure === state.structure));
      });
    };

    const applyPreset = (key) => {
      const preset = PRESETS[key];
      state.preset = key;
      state.structure = preset.structure;
      state.hours = preset.hours;
      state.liveHours = preset.hours;
      state.flat = preset.flat;
      state.rate = preset.rate;
      state.otRate = preset.otRate;
      state.otAfter = preset.otAfter;
      state.base = preset.base;
      state.ticking = false;
      state.reconciled = false;
      render();
    };

    play.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });

    play.querySelectorAll("[data-structure]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.structure = btn.dataset.structure;
        state.ticking = false;
        state.reconciled = false;
        render();
      });
    });

    if (els.hours) {
      els.hours.addEventListener("input", () => {
        state.hours = Number(els.hours.value);
        state.liveHours = state.hours;
        state.ticking = false;
        state.reconciled = false;
        render();
      });
    }

    let liveTimer = 0;
    const stopLive = () => {
      state.ticking = false;
      if (liveTimer) cancelAnimationFrame(liveTimer);
      liveTimer = 0;
      if (els.liveBtn) els.liveBtn.textContent = "Run live earnings";
    };

    if (els.liveBtn) {
      els.liveBtn.addEventListener("click", () => {
        if (state.ticking) {
          stopLive();
          state.liveHours = state.hours;
          render();
          return;
        }
        state.reconciled = false;
        if (reduceMotion.matches) {
          state.liveHours = state.hours;
          render();
          return;
        }
        state.ticking = true;
        state.liveHours = 0;
        els.liveBtn.textContent = "Stop ticker";
        const start = performance.now();
        const duration = 2400;
        const step = (now) => {
          if (!state.ticking) return;
          const t = clamp((now - start) / duration, 0, 1);
          state.liveHours = state.hours * t;
          render();
          if (t < 1) {
            liveTimer = requestAnimationFrame(step);
          } else {
            stopLive();
            state.liveHours = state.hours;
            render();
          }
        };
        liveTimer = requestAnimationFrame(step);
      });
    }

    if (els.reconcileBtn) {
      els.reconcileBtn.addEventListener("click", () => {
        stopLive();
        state.liveHours = state.hours;
        state.reconciled = true;
        render();
        if (els.stamp && !reduceMotion.matches) {
          els.stamp.classList.remove("is-stamping");
          void els.stamp.offsetWidth;
          els.stamp.classList.add("is-stamping");
        }
      });
    }

    if (els.resetBtn) {
      els.resetBtn.addEventListener("click", () => {
        stopLive();
        applyPreset("night");
        if (els.stamp) els.stamp.classList.remove("is-stamping");
      });
    }

    render();
  }

  /* ---------- feature tabs ---------- */
  const tabs = [...document.querySelectorAll("[data-feature-tab]")];
  const panels = [...document.querySelectorAll("[data-feature-panel]")];
  const setFeature = (id) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.featureTab === id;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.featurePanel !== id;
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setFeature(tab.dataset.featureTab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const dir = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(index + dir + tabs.length) % tabs.length];
      next.focus();
      setFeature(next.dataset.featureTab);
    });
  });

  /* ---------- pricing toggle ---------- */
  const billing = document.querySelector("[data-billing]");
  if (billing) {
    const setBilling = (period) => {
      billing.dataset.billing = period;
      billing.querySelectorAll("[data-period]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.period === period));
      });
      document.querySelectorAll("[data-price-monthly]").forEach((el) => {
        el.hidden = period !== "monthly";
      });
      document.querySelectorAll("[data-price-yearly]").forEach((el) => {
        el.hidden = period !== "yearly";
      });
    };
    billing.querySelectorAll("[data-period]").forEach((btn) => {
      btn.addEventListener("click", () => setBilling(btn.dataset.period));
    });
    setBilling("yearly");
  }

  /* keep App Store links honest if a placeholder slipped through */
  document.querySelectorAll("[data-app-store]").forEach((link) => {
    link.setAttribute("href", APP_STORE);
  });
})();
