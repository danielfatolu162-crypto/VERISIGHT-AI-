/* =========================================================
   VeriSight AI : support.js
   Help & Support page: FAQ accordion, search (with highlights),
   topic filters, and the contact form.
   (User, theme, sidebar and menus live in app-shell.js)

   BACKEND LATER: look for "TODO (backend)". Sending the contact
   form is the only part that needs your server.
   ========================================================= */

(() => {
    "use strict";

    const { $, el, showToast, getUser, prefersReducedMotion } = window.VeriSight;
    const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    /* =====================================================
       1. SETTINGS
       ===================================================== */

    const MESSAGES_KEY = "verisight_support_messages"; // demo: messages are kept in this browser
    const MESSAGE_MIN = 10;
    const MESSAGE_MAX = 1000;
    const RESEND_WAIT_SECONDS = 10; // stops accidental double sends
    const CATEGORIES = ["gettingStarted", "scanning", "billing", "privacy"];

    /* =====================================================
       2. SMALL HELPERS
       ===================================================== */

    function scrollToSection(id) {
        const target = document.getElementById(id);
        if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }

    const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    /* =====================================================
       3. FAQ
       ===================================================== */

    const state = { category: "all", query: "" };

    const items = $$(".faq-item");
    const tabs = $$(".faq-tab");
    const heroInput = $("#faqSearch");
    const topInput = $("#searchInput");

    function setupFaqItems() {
        items.forEach((item, index) => {
            const button = $(".faq-question", item);
            const answer = $(".faq-answer", item);
            const label = $("span", button);
            const paragraph = $("p", answer);

            // Keep the original text so highlights can be redrawn
            item.dataset.q = label.textContent;
            item.dataset.a = paragraph.textContent;

            button.id = `faq-q-${index}`;
            answer.id = `faq-a-${index}`;
            button.setAttribute("aria-expanded", "false");
            button.setAttribute("aria-controls", answer.id);
            answer.setAttribute("role", "region");
            answer.setAttribute("aria-labelledby", button.id);

            button.addEventListener("click", () => toggle(item));
        });
    }

    // Opens one answer and closes the others
    function toggle(item, forceOpen) {
        const open = forceOpen !== undefined ? forceOpen : !item.classList.contains("open");

        items.forEach((other) => {
            const isThis = other === item;
            const shouldOpen = isThis && open;
            other.classList.toggle("open", shouldOpen);
            $(".faq-question", other).setAttribute("aria-expanded", String(shouldOpen));
        });
    }

    const queryWords = () => state.query.toLowerCase().split(/\s+/).filter(Boolean);

    function matchesQuery(item) {
        const words = queryWords();
        if (!words.length) return true;
        const text = `${item.dataset.q} ${item.dataset.a}`.toLowerCase();
        return words.every((word) => text.includes(word));
    }

    // Writes text into a node, wrapping the searched words in <mark>
    function highlight(node, text) {
        const words = queryWords();
        if (!words.length) {
            node.textContent = text;
            return;
        }

        const pattern = new RegExp(`(${words.sort((a, b) => b.length - a.length).map(escapeRegex).join("|")})`, "gi");
        node.replaceChildren(
            ...text.split(pattern).filter(Boolean).map((part, index) => {
                if (index % 2 === 1) {
                    const mark = document.createElement("mark");
                    mark.textContent = part;
                    return mark;
                }
                return document.createTextNode(part);
            })
        );
    }

    function renderFaq() {
        let shown = 0;

        items.forEach((item) => {
            const inCategory = state.category === "all" || item.dataset.category === state.category;
            const visible = inCategory && matchesQuery(item);
            item.hidden = !visible;
            if (visible) shown++;

            highlight($(".faq-question span", item), item.dataset.q);
            highlight($(".faq-answer p", item), item.dataset.a);
        });

        // Every tab shows how many questions it has for the current search
        tabs.forEach((tab) => {
            const category = tab.dataset.category;
            const count = items.filter((item) =>
                (category === "all" || item.dataset.category === category) && matchesQuery(item)
            ).length;

            $(".count", tab).textContent = String(count);
            tab.classList.toggle("active", category === state.category);
            tab.setAttribute("aria-pressed", String(category === state.category));
        });

        $("#noResults").hidden = shown > 0;
        $("#faqSummary").textContent = state.query.trim()
            ? `${shown} ${shown === 1 ? "result" : "results"} for "${state.query.trim()}"`
            : "";
    }

    function setCategory(category) {
        state.category = category;
        renderFaq();
    }

    // The hero search box and the top bar search share one value
    function setQuery(value, source) {
        state.query = value;
        [heroInput, topInput].forEach((input) => {
            if (input !== source && input.value !== value) input.value = value;
        });
        renderFaq();
    }

    function setupSearch() {
        heroInput.addEventListener("input", () => setQuery(heroInput.value, heroInput));
        topInput.addEventListener("input", () => setQuery(topInput.value, topInput));

        heroInput.addEventListener("keydown", (event) => {
            if (event.key === "Escape") setQuery("", null);
        });

        // Search button / Enter: jump to the answers and open the first one
        $("#heroSearchForm").addEventListener("submit", (event) => {
            event.preventDefault();
            scrollToSection("faq");
            const first = items.find((item) => !item.hidden);
            if (first && state.query.trim()) toggle(first, true);
        });

        // Quick search words
        $$(".chip[data-search]").forEach((chip) =>
            chip.addEventListener("click", () => {
                state.category = "all";
                setQuery(chip.dataset.search, null);
                scrollToSection("faq");
                const first = items.find((item) => !item.hidden);
                if (first) toggle(first, true);
            })
        );
    }

    function setupTopics() {
        tabs.forEach((tab) => tab.addEventListener("click", () => setCategory(tab.dataset.category)));

        // Topic cards and guide links open that part of the FAQ
        $$("a[data-category]").forEach((link) =>
            link.addEventListener("click", (event) => {
                event.preventDefault();
                state.query = "";
                heroInput.value = "";
                topInput.value = "";
                setCategory(link.dataset.category);
                scrollToSection("faq");
            })
        );

        // No results: take them to the contact form with a head start
        $("#askTeamBtn").addEventListener("click", () => {
            const question = state.query.trim();
            $("#supportSubject").value = "Other";
            if (question && !$("#supportMessage").value.trim()) {
                $("#supportMessage").value = `I couldn't find an answer about: "${question}"`;
                updateCount();
            }
            scrollToSection("contact");
            setTimeout(() => $("#supportMessage").focus({ preventScroll: true }), 400);
        });
    }

    /* =====================================================
       4. CONTACT FORM
       ===================================================== */

    const form = $("#supportForm");
    const fields = {
        name: $("#supportName"),
        email: $("#supportEmail"),
        subject: $("#supportSubject"),
        message: $("#supportMessage")
    };
    const ids = { name: "supportName", email: "supportEmail", subject: "supportSubject", message: "supportMessage" };

    function setFieldError(key, message) {
        const note = $(`.field-error[data-for="${ids[key]}"]`);
        if (note) note.textContent = message || "";
        fields[key].classList.toggle("has-error", Boolean(message));
        fields[key].setAttribute("aria-invalid", message ? "true" : "false");
    }

    function updateCount() {
        const length = fields.message.value.length;
        const counter = $("#msgCount");
        counter.textContent = `${length.toLocaleString()} / ${MESSAGE_MAX.toLocaleString()}`;
        counter.classList.toggle("is-near", length >= MESSAGE_MAX * 0.9);
    }

    function validate() {
        const values = {
            name: fields.name.value.trim(),
            email: fields.email.value.trim(),
            subject: fields.subject.value,
            message: fields.message.value.trim()
        };
        const problems = {};

        if (values.name.length < 2) problems.name = "Enter your name.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) problems.email = "Enter a valid email address, like you@example.com.";
        if (!values.subject) problems.subject = "Choose a topic.";
        if (values.message.length < MESSAGE_MIN) problems.message = `Tell us a bit more (at least ${MESSAGE_MIN} characters).`;

        Object.keys(fields).forEach((key) => setFieldError(key, problems[key] || ""));
        const firstBad = Object.keys(fields).find((key) => problems[key]);
        if (firstBad) fields[firstBad].focus();

        return { ok: !firstBad, values };
    }

    // Demo: keep the message on this device
    function saveMessage(values) {
        try {
            const list = JSON.parse(localStorage.getItem(MESSAGES_KEY));
            const messages = Array.isArray(list) ? list : [];
            messages.unshift({ id: Date.now().toString(36), ...values, createdAt: new Date().toISOString() });
            localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages.slice(0, 20)));
        } catch (error) { /* storage blocked: the message just isn't kept */ }
    }

    let lastSentAt = 0;

    async function submit(event) {
        event.preventDefault();

        const status = $("#formStatus");
        status.textContent = "";

        // Spam bots fill the hidden field. Pretend it worked and send nothing.
        const botFilled = $("#supportWebsite").value.trim() !== "";

        const { ok, values } = validate();
        if (!ok) return;

        const waited = (Date.now() - lastSentAt) / 1000;
        if (lastSentAt && waited < RESEND_WAIT_SECONDS) {
            status.textContent = "Please wait a few seconds before sending another message.";
            return;
        }

        const button = $("#sendBtn");
        button.disabled = true;
        button.classList.add("is-loading");

        // TODO (backend): send it to your server, which emails your support team, for example:
        //   await fetch("/api/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
        await sleep(1200);
        if (!botFilled) saveMessage(values);
        lastSentAt = Date.now();

        button.disabled = false;
        button.classList.remove("is-loading");

        $("#sentTo").textContent = values.email;
        form.hidden = true;
        $("#sentPanel").hidden = false;
        $("#sentPanel").focus();
    }

    function setupForm() {
        // Start with the name and email already filled in
        const user = getUser();
        if (!fields.name.value) fields.name.value = user.fullName || "";
        if (!fields.email.value) fields.email.value = user.email || "";

        updateCount();
        fields.message.addEventListener("input", updateCount);

        Object.keys(fields).forEach((key) => {
            fields[key].addEventListener("input", () => setFieldError(key, ""));
            fields[key].addEventListener("change", () => setFieldError(key, ""));
        });

        form.addEventListener("submit", submit);

        $("#sendAnother").addEventListener("click", () => {
            fields.subject.value = "";
            fields.message.value = "";
            updateCount();
            $("#supportWebsite").value = "";
            $("#sentPanel").hidden = true;
            form.hidden = false;
            fields.subject.focus();
        });
    }

    /* =====================================================
       5. START
       ===================================================== */

    document.addEventListener("DOMContentLoaded", () => {
        setupFaqItems();
        setupSearch();
        setupTopics();
        setupForm();

        // Links like support.html#billing or support.html?q=password
        const params = new URLSearchParams(window.location.search);
        const hash = window.location.hash.slice(1);
        const category = CATEGORIES.includes(hash) ? hash : params.get("category");

        if (CATEGORIES.includes(category)) state.category = category;

        const query = (params.get("q") || "").slice(0, 100);
        if (query) {
            state.query = query;
            heroInput.value = query;
            topInput.value = query;
        }

        renderFaq();

        if (CATEGORIES.includes(category) || query) setTimeout(() => scrollToSection("faq"), 60);

        $("#footYear").textContent = String(new Date().getFullYear());
    });
})();