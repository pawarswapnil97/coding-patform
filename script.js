/* ==========================================================================
   CODING PRACTICE PLATFORM - CORE SCRIPT
   Pure vanilla JS. No frameworks, no backend, no external libraries.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------
     DOM REFERENCES
     ------------------------------------------------------------------ */
  const body = document.body;
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  const languageSelect = document.getElementById("languageSelect");
  const editorFilename = document.getElementById("editorFilename");
  const codeEditor = document.getElementById("codeEditor");
  const lineNumbers = document.getElementById("lineNumbers");

  const runBtn = document.getElementById("runBtn");
  const clearBtn = document.getElementById("clearBtn");
  const copyBtn = document.getElementById("copyBtn");
  const downloadBtn = document.getElementById("downloadBtn");
  const resetBtn = document.getElementById("resetBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  const editorPanel = document.getElementById("editorPanel");
  const outputPanel = document.getElementById("outputPanel");
  const workspace = document.getElementById("workspace");
  const resizer = document.getElementById("resizer");

  const statLines = document.getElementById("statLines");
  const statWords = document.getElementById("statWords");
  const statChars = document.getElementById("statChars");
  const statCursor = document.getElementById("statCursor");
  const statLanguage = document.getElementById("statLanguage");

  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  const outputBox = document.getElementById("outputBox");
  const outputStatus = document.getElementById("outputStatus");
  const consoleBox = document.getElementById("consoleBox");

  const timeComplexityValue = document.getElementById("timeComplexityValue");
  const timeComplexityReason = document.getElementById("timeComplexityReason");
  const spaceComplexityValue = document.getElementById("spaceComplexityValue");
  const spaceComplexityReason = document.getElementById("spaceComplexityReason");

  const metricExecTime = document.getElementById("metricExecTime");
  const metricMemory = document.getElementById("metricMemory");
  const metricStatus = document.getElementById("metricStatus");
  const metricQuality = document.getElementById("metricQuality");
  const metricWarnings = document.getElementById("metricWarnings");
  const metricSuggestions = document.getElementById("metricSuggestions");

  const loadingOverlay = document.getElementById("loadingOverlay");
  const loadingText = document.getElementById("loadingText");
  const toastContainer = document.getElementById("toastContainer");

  /* ------------------------------------------------------------------
     LANGUAGE TEMPLATES
     ------------------------------------------------------------------ */
  const TEMPLATES = {
    java:
      'public class Main {\n' +
      '    public static void main(String[] args) {\n' +
      '        System.out.println("Hello World");\n' +
      '    }\n' +
      '}\n',
    python:
      'print("Hello World")\n',
    javascript:
      'console.log("Hello World");\n',
    mysql:
      'SELECT * FROM users;\n'
  };

  const FILENAMES = {
    java: "Main.java",
    python: "solution.py",
    javascript: "Solution.js",
    mysql: "query.sql"
  };

  const DEMO_OUTPUT = {
    java: "Hello World",
    python: "Hello World",
    javascript: "Hello World",
    mysql: "5 rows returned."
  };

  const COMPLEXITY_INFO = {
    java: { time: "O(n)", timeReason: "Single loop over the input array to locate the target pair.", space: "O(n)", spaceReason: "A HashMap is used to store visited values for constant-time lookups." },
    python: { time: "O(n)", timeReason: "Single pass through the list using a dictionary for lookups.", space: "O(n)", spaceReason: "A dictionary grows linearly with the number of elements stored." },
    javascript: { time: "O(n)", timeReason: "Single loop over the array using a Map for constant-time lookups.", space: "O(n)", spaceReason: "A Map is used to store previously seen values." },
    mysql: { time: "O(n)", timeReason: "Full table scan across all rows to evaluate the query.", space: "O(1)", spaceReason: "Query execution uses constant additional memory beyond the result set." }
  };

  const SUGGESTIONS = {
    java: ["Use StringBuilder for string concatenation", "Avoid unnecessary nested loops", "Improve variable naming for readability", "Consider using enhanced for-loops"],
    python: ["Use list comprehensions where possible", "Avoid repeated function calls inside loops", "Use built-in functions like sum() and map()", "Improve variable naming for readability"],
    javascript: ["Use const/let instead of var", "Avoid unnecessary loops with array methods", "Cache array length in loops", "Improve variable naming for readability"],
    mysql: ["Add an index on frequently filtered columns", "Avoid SELECT * — specify needed columns", "Use LIMIT to reduce result set size", "Consider query caching for repeated reads"]
  };

  const WARNINGS = {
    java: ["Unused import detected", "Variable 'temp' declared but never used"],
    python: ["Line 4: unused variable 'result'", "Consider adding type hints"],
    javascript: ["Missing semicolon on line 2", "Unused variable detected"],
    mysql: ["Query does not use an index", "SELECT * may return more data than needed"]
  };

  /* ------------------------------------------------------------------
     STATE
     ------------------------------------------------------------------ */
  let currentLanguage = languageSelect.value;

  /* ------------------------------------------------------------------
     TOAST NOTIFICATIONS
     ------------------------------------------------------------------ */
  function showToast(message, type) {
    type = type || "info";
    const toast = document.createElement("div");
    toast.className = "toast " + type;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(function () {
      toast.classList.add("leaving");
      setTimeout(function () {
        toast.remove();
      }, 250);
    }, 2600);
  }

  /* ------------------------------------------------------------------
     LINE NUMBERS + STATS
     ------------------------------------------------------------------ */
  function updateLineNumbers() {
    const lineCount = codeEditor.value.split("\n").length;
    let numbers = "";
    for (let i = 1; i <= lineCount; i++) {
      numbers += i + "\n";
    }
    lineNumbers.textContent = numbers.trim();
  }

  function updateStats() {
    const text = codeEditor.value;
    const lines = text.split("\n").length;
    const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
    const chars = text.length;

    statLines.textContent = "Lines: " + lines;
    statWords.textContent = "Words: " + words;
    statChars.textContent = "Characters: " + chars;
  }

  function updateCursorPosition() {
    const text = codeEditor.value;
    const pos = codeEditor.selectionStart;
    const upToCursor = text.substring(0, pos);
    const lines = upToCursor.split("\n");
    const line = lines.length;
    const col = lines[lines.length - 1].length + 1;
    statCursor.textContent = "Ln " + line + ", Col " + col;
  }

  function syncScroll() {
    lineNumbers.scrollTop = codeEditor.scrollTop;
  }

  /* ------------------------------------------------------------------
     LANGUAGE HANDLING
     ------------------------------------------------------------------ */
  function loadLanguage(lang) {
    currentLanguage = lang;
    codeEditor.value = TEMPLATES[lang];
    editorFilename.textContent = FILENAMES[lang];
    statLanguage.textContent = lang.charAt(0).toUpperCase() + lang.slice(1);
    languageSelect.value = lang;

    updateLineNumbers();
    updateStats();
    updateCursorPosition();
    resetOutputPanels();

    // sync active sidebar language highlight
    document.querySelectorAll(".sidebar-item[data-lang]").forEach(function (item) {
      item.classList.toggle("active", item.getAttribute("data-lang") === lang);
    });
  }

  function resetOutputPanels() {
    outputBox.innerHTML = '<p class="placeholder-text">Click "Run" to execute your code and see the output here.</p>';
    outputStatus.textContent = "Idle";
    outputStatus.className = "pane-status";

    consoleBox.innerHTML = '<p class="placeholder-text">Console output will appear here after running your code.</p>';

    timeComplexityValue.textContent = "--";
    timeComplexityReason.textContent = "Run your code to generate a complexity estimate.";
    spaceComplexityValue.textContent = "--";
    spaceComplexityReason.textContent = "Run your code to generate a complexity estimate.";

    metricExecTime.textContent = "--";
    metricMemory.textContent = "--";
    metricStatus.textContent = "--";
    metricQuality.textContent = "--";
    metricWarnings.innerHTML = "<li>Run code to check for warnings</li>";
    metricSuggestions.innerHTML = "<li>Run code to get suggestions</li>";
  }

  languageSelect.addEventListener("change", function () {
    loadLanguage(languageSelect.value);
    showToast("Loaded " + languageSelect.value.toUpperCase() + " template", "info");
  });

  document.querySelectorAll(".sidebar-item[data-lang]").forEach(function (item) {
    item.addEventListener("click", function (e) {
      e.preventDefault();
      const lang = item.getAttribute("data-lang");
      loadLanguage(lang);
      showToast("Loaded " + lang.toUpperCase() + " template", "info");
    });
  });

  /* ------------------------------------------------------------------
     RUN / FAKE EXECUTION
     ------------------------------------------------------------------ */
  function runCode() {
    if (runBtn.classList.contains("running")) return;

    runBtn.classList.add("running");
    loadingOverlay.classList.add("visible");
    loadingText.textContent = "Compiling and executing...";
    outputStatus.textContent = "Running";
    outputStatus.className = "pane-status running";

    // reset console with a typing-style sequence
    consoleBox.innerHTML = "";
    const logSteps = ["Compiling...", "Compilation Successful", "Running...", "Execution Complete."];
    logSteps.forEach(function (step, index) {
      setTimeout(function () {
        const line = document.createElement("span");
        line.className = "log-line" + (step.indexOf("Successful") !== -1 || step.indexOf("Complete") !== -1 ? " success" : "");
        line.textContent = "> " + step;
        consoleBox.appendChild(line);
      }, index * 450);
    });

    setTimeout(function () {
      loadingOverlay.classList.remove("visible");
      runBtn.classList.remove("running");

      // Output tab
      outputBox.innerHTML = '<span class="result-line">' + DEMO_OUTPUT[currentLanguage] + "</span>";
      outputStatus.textContent = "Success";
      outputStatus.className = "pane-status success";

      // Time / Space complexity
      const info = COMPLEXITY_INFO[currentLanguage];
      timeComplexityValue.textContent = info.time;
      timeComplexityReason.textContent = info.timeReason;
      spaceComplexityValue.textContent = info.space;
      spaceComplexityReason.textContent = info.spaceReason;

      // Analysis tab - randomized but realistic fake metrics
      const execTime = (Math.random() * 40 + 5).toFixed(0) + " ms";
      const memory = (Math.random() * 20 + 18).toFixed(1) + " MB";
      const qualityOptions = ["Excellent", "Good", "Average"];
      const quality = qualityOptions[Math.floor(Math.random() * qualityOptions.length)];

      metricExecTime.textContent = execTime;
      metricMemory.textContent = memory;
      metricStatus.textContent = "Success";
      metricQuality.textContent = quality;

      metricWarnings.innerHTML = "";
      WARNINGS[currentLanguage].forEach(function (w) {
        const li = document.createElement("li");
        li.textContent = w;
        metricWarnings.appendChild(li);
      });

      metricSuggestions.innerHTML = "";
      SUGGESTIONS[currentLanguage].forEach(function (s) {
        const li = document.createElement("li");
        li.textContent = s;
        metricSuggestions.appendChild(li);
      });

      showToast("Execution completed successfully", "success");
    }, 2000);
  }

  runBtn.addEventListener("click", runCode);

  /* ------------------------------------------------------------------
     CLEAR / COPY / DOWNLOAD / RESET
     ------------------------------------------------------------------ */
  clearBtn.addEventListener("click", function () {
    codeEditor.value = "";
    updateLineNumbers();
    updateStats();
    updateCursorPosition();
    codeEditor.focus();
    showToast("Editor cleared", "info");
  });

  copyBtn.addEventListener("click", function () {
    copyCodeToClipboard();
  });

  function copyCodeToClipboard() {
    const code = codeEditor.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () {
        showToast("Code copied to clipboard", "success");
      }).catch(function () {
        fallbackCopy(code);
      });
    } else {
      fallbackCopy(code);
    }
  }

  function fallbackCopy(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      showToast("Code copied to clipboard", "success");
    } catch (err) {
      showToast("Unable to copy code", "error");
    }
    document.body.removeChild(temp);
  }

  downloadBtn.addEventListener("click", function () {
    downloadCode();
  });

  function downloadCode() {
    const code = codeEditor.value;
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "code_" + currentLanguage + ".txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Code downloaded as .txt", "success");
  }

  resetBtn.addEventListener("click", function () {
    loadLanguage(currentLanguage);
    showToast("Editor reset to default template", "info");
  });

  /* ------------------------------------------------------------------
     FULLSCREEN EDITOR
     ------------------------------------------------------------------ */
  fullscreenBtn.addEventListener("click", function () {
    editorPanel.classList.toggle("fullscreen");
    if (editorPanel.classList.contains("fullscreen")) {
      showToast("Fullscreen mode enabled (Esc to exit)", "info");
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && editorPanel.classList.contains("fullscreen")) {
      editorPanel.classList.remove("fullscreen");
    }
  });

  /* ------------------------------------------------------------------
     TABS
     ------------------------------------------------------------------ */
  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const target = btn.getAttribute("data-tab");

      tabButtons.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");

      tabPanes.forEach(function (pane) {
        pane.classList.toggle("active", pane.id === "tab-" + target);
      });
    });
  });

  /* ------------------------------------------------------------------
     THEME TOGGLE
     ------------------------------------------------------------------ */
  function setTheme(theme) {
    body.setAttribute("data-theme", theme);
    themeIcon.innerHTML = theme === "dark"
      ? '<path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" fill="currentColor"/>'
      : '<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
    localStorage.setItem("cpp-theme", theme);
  }

  themeToggle.addEventListener("click", function () {
    const current = body.getAttribute("data-theme");
    setTheme(current === "dark" ? "light" : "dark");
    showToast("Switched to " + (current === "dark" ? "light" : "dark") + " theme", "info");
  });

  /* ------------------------------------------------------------------
     SIDEBAR TOGGLE (desktop collapse / mobile drawer)
     ------------------------------------------------------------------ */
  function isMobileLayout() {
    return window.innerWidth <= 1024;
  }

  sidebarToggle.addEventListener("click", function () {
    if (isMobileLayout()) {
      sidebar.classList.toggle("mobile-open");
    } else {
      sidebar.classList.toggle("collapsed");
    }
  });

  document.addEventListener("click", function (e) {
    if (isMobileLayout() && sidebar.classList.contains("mobile-open")) {
      if (!sidebar.contains(e.target) && e.target !== sidebarToggle && !sidebarToggle.contains(e.target)) {
        sidebar.classList.remove("mobile-open");
      }
    }
  });

  window.addEventListener("resize", function () {
    if (!isMobileLayout()) {
      sidebar.classList.remove("mobile-open");
    }
  });

  /* ------------------------------------------------------------------
     RESIZABLE PANELS (drag divider between editor and output)
     ------------------------------------------------------------------ */
  let isDragging = false;

  resizer.addEventListener("mousedown", function () {
    isDragging = true;
    resizer.classList.add("dragging");
    document.body.style.userSelect = "none";
  });

  document.addEventListener("mousemove", function (e) {
    if (!isDragging) return;
    const rect = workspace.getBoundingClientRect();
    let editorWidthPct = ((e.clientX - rect.left) / rect.width) * 100;

    editorWidthPct = Math.max(30, Math.min(80, editorWidthPct));
    const outputWidthPct = 100 - editorWidthPct;

    editorPanel.style.flexBasis = editorWidthPct + "%";
    outputPanel.style.flexBasis = outputWidthPct + "%";
  });

  document.addEventListener("mouseup", function () {
    if (isDragging) {
      isDragging = false;
      resizer.classList.remove("dragging");
      document.body.style.userSelect = "";
    }
  });

  /* ------------------------------------------------------------------
     EDITOR EVENTS
     ------------------------------------------------------------------ */
  codeEditor.addEventListener("input", function () {
    updateLineNumbers();
    updateStats();
    updateCursorPosition();
  });

  codeEditor.addEventListener("scroll", syncScroll);
  codeEditor.addEventListener("keyup", updateCursorPosition);
  codeEditor.addEventListener("click", updateCursorPosition);

  // Tab key inserts spaces instead of moving focus
  codeEditor.addEventListener("keydown", function (e) {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = codeEditor.selectionStart;
      const end = codeEditor.selectionEnd;
      codeEditor.value = codeEditor.value.substring(0, start) + "    " + codeEditor.value.substring(end);
      codeEditor.selectionStart = codeEditor.selectionEnd = start + 4;
      updateLineNumbers();
      updateStats();
    }
  });

  /* ------------------------------------------------------------------
     KEYBOARD SHORTCUTS
     ------------------------------------------------------------------ */
  document.addEventListener("keydown", function (e) {
    const ctrlOrCmd = e.ctrlKey || e.metaKey;

    if (ctrlOrCmd && e.key === "Enter") {
      e.preventDefault();
      runCode();
    } else if (ctrlOrCmd && (e.key === "l" || e.key === "L") && !e.shiftKey) {
      e.preventDefault();
      clearBtn.click();
    } else if (ctrlOrCmd && (e.key === "d" || e.key === "D") && !e.shiftKey) {
      e.preventDefault();
      downloadCode();
    } else if (ctrlOrCmd && e.shiftKey && (e.key === "c" || e.key === "C")) {
      e.preventDefault();
      copyCodeToClipboard();
    }
  });

  /* ------------------------------------------------------------------
     INIT
     ------------------------------------------------------------------ */
  function init() {
    const savedTheme = localStorage.getItem("cpp-theme") || "dark";
    setTheme(savedTheme);

    loadLanguage(currentLanguage);

    if (isMobileLayout()) {
      sidebar.classList.remove("collapsed");
    }
  }

  init();
})();
