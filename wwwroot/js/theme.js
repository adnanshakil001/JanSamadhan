/**
 * JanSamadhan - theme control
 * First-party, dependency-free, and deliberately tiny. It changes colour only:
 * no GSAP, no view transitions, no reload, and no backend state.
 */
(function () {
    "use strict";

    var KEY = "js-theme";
    var root = document.documentElement;
    var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    var explicitChoice = false;

    function storedTheme() {
        try {
            var value = window.localStorage.getItem(KEY);
            return value === "light" || value === "dark" ? value : null;
        } catch (error) {
            return null;
        }
    }

    function systemTheme() {
        return media && media.matches ? "dark" : "light";
    }

    function currentTheme() {
        var theme = root.dataset.theme;
        return theme === "dark" || theme === "light" ? theme : systemTheme();
    }

    function updateMeta(theme) {
        var color = theme === "dark" ? "#171512" : "#F5F0E6";
        var metas = document.querySelectorAll('meta[name="theme-color"]');
        for (var i = 0; i < metas.length; i++) {
            metas[i].setAttribute("content", color);
        }
    }

    function updateControls(theme) {
        var dark = theme === "dark";
        var label = dark ? "Switch to light theme" : "Switch to dark theme";
        var buttons = document.querySelectorAll("[data-theme-toggle]");

        for (var i = 0; i < buttons.length; i++) {
            var button = buttons[i];
            button.hidden = false;
            button.setAttribute("aria-pressed", dark ? "true" : "false");
            button.setAttribute("aria-label", label);
            button.setAttribute("title", label);
        }
    }

    function apply(theme) {
        root.dataset.theme = theme;
        root.style.colorScheme = theme;
        updateMeta(theme);
        updateControls(theme);
    }

    function persist(theme) {
        try {
            window.localStorage.setItem(KEY, theme);
        } catch (error) {
            /* Storage can be blocked; the in-memory choice still works. */
        }
    }

    function toggle() {
        var next = currentTheme() === "dark" ? "light" : "dark";
        explicitChoice = true;
        persist(next);
        apply(next);
    }

    function init() {
        explicitChoice = storedTheme() !== null;
        apply(storedTheme() || systemTheme());

        var buttons = document.querySelectorAll("[data-theme-toggle]");
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener("click", toggle);
        }

        if (media) {
            var onSystemChange = function () {
                if (!explicitChoice && storedTheme() === null) {
                    apply(systemTheme());
                }
            };

            if (typeof media.addEventListener === "function") {
                media.addEventListener("change", onSystemChange);
            } else if (typeof media.addListener === "function") {
                media.addListener(onSystemChange);
            }
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();
