"use strict";
const loca = window.location.hostname;
if (loca === "quiz.mastrowall.com") {
  document.body.style.display = "block";
} else {
  document.body.innerHTML = `
    <div id="blockedMessage">
      <h1>Access Denied</h1>
      <p>This page cannot be viewed from your location.</p>
    </div>
  `;

  const style = document.createElement("style");
  style.textContent = `
    body, html {
      height: 100%;
      margin: 0;
      font-family: sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    #blockedMessage {
      text-align: center;
      padding: 30px 40px;
      background: #fff;
      border: 2px solid #bd0606ff;
      border-radius: 10px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.2);
    }
    #blockedMessage h1 {
      margin: 0 0 10px 0;
      font-size: 28px;
      color: #ffba59;
    }
    #blockedMessage p {
      margin: 0;
      font-size: 16px;
      color: #333;
    }
  `;
  document.head.appendChild(style);
}

function getURLParameter(url, parameter) {
  const urlSearchParams = new URLSearchParams(new URL(url).search);
  return urlSearchParams.get(parameter);
}

function getCurrentURL() {
  return window.location.href;
}

const currentURL = getCurrentURL();
const parameters = {};
const mnurg = "https://script.google.com/macros/s/";
function handleQuizParameters(
  inputURL = window.location.href,
  customParams = {},
  action,
) {
  let parameters = {};

  if (typeof inputURL === "string") {
    const urlSearchParams = new URLSearchParams(new URL(inputURL).search);
    parameters = { ...Object.fromEntries(urlSearchParams.entries()) };
  }

  parameters = { ...parameters, ...customParams };

  const requiredParameters = ["qid", "v"];
  const hasRequiredParameters = requiredParameters.every(
    (param) => param in parameters,
  );

  if (hasRequiredParameters) {
    getIndvQuiz(parameters, action);
  } else {
    getqzdt();
  }
}

handleQuizParameters();
function getIndvQuiz(parameters, action) {
  const xhr = new XMLHttpRequest();
  const mqurl =
    mnurg +
    "AKfycbyvClzLuZi9-TPGNaAzw6rAPIhSKg3TahZ8rUaUSI1imbDZnLpNmmnudrYGfb_ehwnB/exec";
  const queryString = Object.entries(parameters)
    .map(([key, value]) => `${key}=${value}`)
    .join("&");

  xhr.open(
    "GET",
    mqurl + "?callback=ctrlres&" + queryString + "&action=rdqz",
    true,
  );

  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
      const responseData = xhr.responseText;

      const regex = /ctrlres\((.*?)\)/;
      const match = responseData.match(regex);

      if (match) {
        const jsonData = match[1];
        const parsedData = JSON.parse(jsonData);
        const firstRecord = parsedData.records[0];
        const QId = firstRecord.QId;
        const QPass = firstRecord.QPass;
        const quizData = JSON.parse(
          decodeURIComponent(escape(window.atob(firstRecord.QZdata))),
        );
        const questions = JSON.parse(
          decodeURIComponent(escape(window.atob(firstRecord.QSdata))),
        );
        const USER = firstRecord.USER;
        const QState = firstRecord.QState;
        let currentQuestion = 1;

        const userAnswers = [];
        let selectedButtonInfo = null;

        function createQuiz() {
          const normalhead = document.getElementById("normalhead");
          const indvhead = document.getElementById("indvhead");
          indvhead.innerHTML = "";

          const quizInfoDiv = document.createElement("div");
          const quizAnsDiv = document.createElement("div");
          quizInfoDiv.innerHTML = `<p>${quizData.quizTitle}<span>${quizData.quizId} | Date: ${quizData.creationDate}</span></p>`;

          quizInfoDiv.classList.add("qzinfo");
          quizAnsDiv.classList.add("qzansw");
          indvhead.appendChild(quizInfoDiv);
          normalhead.style.display = "none";

          indvhead.style.display = "block";
          const questionDiv = document.createElement("div");
          questionDiv.innerHTML = `<p><span style='font-size:16px;'>Question: <span class="qsnumb">${currentQuestion}</span></span></p><div class='questionstcon'>${
            questions[currentQuestion - 1].questionStatement
          }</div>`;
          const correctAnswer = questions[currentQuestion - 1].answer;
          const qzansrop = questions[currentQuestion - 1].options;
          quizAnsDiv.innerHTML = `
              <div>
                <span class='qdanswrd' style='display:none;'>
                  Answer: <span>${qzansrop[correctAnswer]}</span>
                </span>
                <button class='show-answer-btn'>Show Answer</button>
                <button class='hide-answer-btn' style='display:none;'>Hide</button>
                ${
                  action === "main"
                    ? `<button class="backqzbtn">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="#000000">
                          <path d="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z"/>
                        </svg>
                      </button>`
                    : ""
                }
              </div>
            `;

          const backBtn = quizAnsDiv.querySelector(".backqzbtn");
          if (backBtn) {
            backBtn.addEventListener("click", function () {
              document.getElementById("normalhead").style.display = "block";
              document.getElementById("indvhead").style.display = "none";
              document.getElementById("prevcont").style.display = "block";
              document.getElementById("shwlkemd").style.display = "none";
              document.getElementById("qzlnkfnc").innerHTML =
                `<span id="clsinf" onclick='$("#infolnkcp").hide();'>&times;</span>`;
            });
          }

          indvhead.appendChild(questionDiv);

          const optionsDiv = document.createElement("div");
          const options = questions[currentQuestion - 1].options;

          for (const option in options) {
            const optionButton = document.createElement("button");
            optionButton.textContent = options[option];
            optionButton.classList.add("option-button");

            if (userAnswers[currentQuestion - 1] === option) {
              optionButton.classList.add("selected");
            }

            optionButton.addEventListener("click", () =>
              handleOptionClick(option),
            );
            optionsDiv.appendChild(optionButton);
          }

          optionsDiv.classList.add("optndv");
          indvhead.appendChild(optionsDiv);

          indvhead.appendChild(quizAnsDiv);

          const showAnswerButton = quizAnsDiv.querySelector(".show-answer-btn");
          const hideAnswerButton = quizAnsDiv.querySelector(".hide-answer-btn");
          const answerElement = quizAnsDiv.querySelector(".qdanswrd");

          showAnswerButton.addEventListener("click", function () {
            answerElement.style.display = "inline-block";
            showAnswerButton.style.display = "none";
            hideAnswerButton.style.display = "inline-block";
          });

          hideAnswerButton.addEventListener("click", function () {
            answerElement.style.display = "none";
            showAnswerButton.style.display = "inline-block";
            hideAnswerButton.style.display = "none";
          });

          document.getElementById("prevcont").style.display = "none";
          const navButtonsDiv = document.createElement("div");
          navButtonsDiv.className = "navbtndiv";

          const prevButton = document.createElement("button");
          const nextButton = document.createElement("button");
          const submitButton = document.createElement("button");

          prevButton.textContent = "<< Previous";
          nextButton.textContent = "Next >>";
          submitButton.textContent = "Submit";

          prevButton.classList.add("nav-button");
          nextButton.classList.add("nav-button");
          submitButton.classList.add("submit-button");

          prevButton.addEventListener("click", () => navigateQuestion(-1));
          nextButton.addEventListener("click", () => navigateQuestion(1));
          submitButton.addEventListener("click", () => submitQuiz());

          navButtonsDiv.appendChild(prevButton);
          navButtonsDiv.appendChild(nextButton);
          navButtonsDiv.appendChild(submitButton);

          indvhead.appendChild(navButtonsDiv);
        }

        function handleOptionClick(selectedOption) {
          userAnswers[currentQuestion - 1] = selectedOption;

          const optionButtons = document.querySelectorAll(".option-button");
          optionButtons.forEach((button) =>
            button.classList.remove("selected"),
          );

          const clickedBtn = [...optionButtons].find(
            (btn) =>
              btn.textContent ===
              questions[currentQuestion - 1].options[selectedOption],
          );
          if (clickedBtn) clickedBtn.classList.add("selected");
        }

        function navigateQuestion(direction) {
          if (selectedButtonInfo) {
            const optionButtons = document.querySelectorAll(".option-button");
            optionButtons.forEach((button) => {
              if (
                button.textContent === selectedButtonInfo.button.textContent
              ) {
                selectedButtonInfo.css = button.style.cssText;
              }
            });
          }

          currentQuestion += direction;

          if (currentQuestion < 1) {
            currentQuestion = 1;
          } else if (currentQuestion > questions.length) {
            currentQuestion = questions.length;
          }
          createQuiz();
        }

        function submitQuiz() {
          let correctCount = 0;

          for (let i = 0; i < questions.length; i++) {
            const userAnswer = userAnswers[i];
            const correctAnswer = questions[i].answer;

            if (userAnswer === correctAnswer) {
              correctCount++;
            }
          }

          const resultMessage = `<p>You got <b>${correctCount}</b> out of <b>${questions.length}</b> questions <b>correct</b>.</p>`;
          showNotification(resultMessage);
        }

        if (QState === "Private") {
          const old = document.getElementById("passDiv");
          if (old) old.remove();
          document.getElementById("indvhead").style.filter = "blur(6px)";
          document.getElementById("indvhead").style.pointerEvents = "none";
          var passDiv = document.createElement("div");
          passDiv.id = "passDiv";
          passDiv.innerHTML = `
              <div><label for="quizPassword">Enter Quiz Pass:
              <input type="text" id="quizPassword" autocomplete="off" placeholder="Quiz Pass"/></label><p id="notifyincrt" style="display:none">Incorrect pass. Try again.</p>
              <button onclick="checkPassword('${QPass}')" class="pvtqzps">Go</button>
              <button onclick="closePasswordDiv()" class="pvtqzcls">Close</button></div>
              `;
          document.body.appendChild(passDiv);
          var functielem = document.createElement("div");
          functielem.innerHTML = `<div id="prvtfunct">
          ${
            action === "main"
              ? `<button class="backqzbtnnw">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="#fff">
                          <path d="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z"/>
                        </svg>
                      </button>`
              : ""
          }
                      
                      <button onclick='document.getElementById("passDiv").style.display="flex";'>🔏 Quiz Pass</button></div>`;
          document.body.append(functielem);

          const backBtnnw = document.querySelector(".backqzbtnnw");
          if (backBtnnw) {
            backBtnnw.addEventListener("click", function () {
              document.getElementById("normalhead").style.display = "block";
              document.getElementById("indvhead").style.display = "none";
              document.getElementById("prevcont").style.display = "block";
              document.getElementById("shwlkemd").style.display = "none";
              document.getElementById("prvtfunct").style.display = "none";
              document.getElementById("qzlnkfnc").innerHTML =
                `<span id="clsinf" onclick='$("#infolnkcp").hide();'>&times;</span>`;
            });
          }
        } else {
          document.getElementById("indvhead").style.filter = "blur(0px)";
          document.getElementById("indvhead").style.pointerEvents = "auto";
        }

        createQuiz();
        loadingDiv.style.display = "none";
        var lnkelm = document.createElement("div");
        var emdelm = document.createElement("div");
        lnkelm.id = "lnkelm";
        emdelm.id = "emdelm";
        var qzlnk = "https://quiz.mastrowall.com?qid=" + QId + "&v=" + QPass;
        var emdfrm = `<iframe src='${qzlnk}' style='width:100%;height:500px;' frameborder='0' allowfullscreen></iframe>`;
        lnkelm.innerHTML = `<p><span>Quiz link:</span> <input id="lnkInput" value="${qzlnk}" onclick="copyToClipboard('lnkInput')" readonly/></p>`;
        emdelm.innerHTML = `<p><span>Embed:</span> <input id="emdInput" value="${emdfrm}" onclick="copyToClipboard('emdInput')" readonly/></p>`;
        document.getElementById("qzlnkfnc").appendChild(lnkelm);
        document.getElementById("qzlnkfnc").appendChild(emdelm);
        document.getElementById("shwlkemd").style.display = "block";

        window.copyToClipboard = function (inputId) {
          var inputElement = document.getElementById(inputId);
          inputElement.select();
          document.execCommand("copy");

          var notification = document.createElement("div");
          notification.className = "notification";
          notification.textContent = "Copied to clipboard!";
          document.body.appendChild(notification);

          setTimeout(function () {
            document.body.removeChild(notification);
          }, 2000);
        };
      }
    } else if (xhr.readyState === 4 && xhr.status !== 200) {
      showNotification("<p>Error: Unable to fetch data</p>");
    }
  };

  xhr.send();
}

document.addEventListener("DOMContentLoaded", function () {
  const createButton = document.getElementById("crtqz");
  const mainContainer = document.getElementById("maincon");

  createButton.addEventListener("click", function () {
    const iframeContainer = document.createElement("div");
    iframeContainer.style.width = "100%";
    iframeContainer.style.height = "98vh";
    iframeContainer.style.position = "fixed";
    iframeContainer.style.top = "0";
    iframeContainer.style.left = "0";
    iframeContainer.style.zIndex = "9999";
    iframeContainer.id = "iframeContainer";
    const iframe = document.createElement("iframe");
    iframe.src = "https://mastrowall.com/quiz-editor";
    iframe.style.width = "100%";
    iframe.style.height = "95.5vh";
    iframe.style.border = "none";

    const closeButton = document.createElement("button");
    closeButton.textContent = "Reset and Close";
    closeButton.style.position = "fixed";
    closeButton.style.top = "97.5vh";
    closeButton.style.left = "50%";
    closeButton.style.transform = "translate(-50%, -50%)";
    closeButton.style.width = "100%";
    closeButton.style.maxWidth = "1101px";
    closeButton.style.cursor = "pointer";
    closeButton.style.padding = "10px";
    closeButton.style.zIndex = "9999";
    closeButton.style.border = "0px";
    closeButton.id = "closeButtonfrm";
    iframeContainer.appendChild(iframe);
    iframeContainer.appendChild(closeButton);
    mainContainer.appendChild(iframeContainer);
    closeButton.addEventListener("click", function () {
      mainContainer.removeChild(iframeContainer);
    });
  });
});
function getqzdt() {
  document.getElementById("prevcont").innerHTML =
    `<h3 style="margin: 20% auto">Loading...</h3>`;
  var murlg = "https://script.google.com/macros/s/";
  var curlg =
    murlg +
    "AKfycbzNkKo6CdqsSEGIRwGKdO-FniZj_1rPcutypYi4jzLSD8QZ_1g0uZb9zbwvOZmicf71/exec" +
    "?callback=ctrlqzadt&domain=mastrowall.com&action=rdqzdt";

  var request = jQuery.ajax({
    crossDomain: true,
    url: curlg,
    method: "GET",
    dataType: "jsonp",
  });
}

$("#rfshqzdt").click(function () {
  getqzdt();
});

function generateRandomColor(minBrightness = 70, maxBrightness = 200) {
  const getRandomComponent = () => Math.floor(Math.random() * 256);
  let red, green, blue, brightness;
  do {
    red = getRandomComponent();
    green = getRandomComponent();
    blue = getRandomComponent();
    brightness = (299 * red + 587 * green + 114 * blue) / 1000;
  } while (brightness < minBrightness || brightness > maxBrightness);
  const randomColor = `rgba(${red},${green},${blue},0.8)`;
  return randomColor;
}

function safeDecodeQZdata(qz) {
  try {
    const decoded = decodeURIComponent(
      Array.prototype.map
        .call(
          atob(qz.QZdata),
          (c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2),
        )
        .join(""),
    );
    return JSON.parse(decoded);
  } catch (err) {
    console.warn("Invalid QZdata for QId:", qz.QId, "→ skipped.");
    return null;
  }
}

let quizData = [];

function ctrlqzadt(e) {
  quizData = e.records
    .map((qz) => {
      const parsed = safeDecodeQZdata(qz);
      if (!parsed) return null;
      qz._parsed = parsed;
      return qz;
    })
    .filter(Boolean);
  quizData = quizData.reverse();
  renderQuizList(quizData);
}
// function formatReadableDate(dateStr) {
//   const d = new Date(dateStr);
//   if (isNaN(d.getTime())) return dateStr;

//   const day = d.getDate();
//   const weekday = d.toLocaleString("en-US", { weekday: "long" });
//   const month = d.toLocaleString("en-US", { month: "long" });
//   const year = d.getFullYear();

//   return `${weekday} ${day}, ${month}, ${year}`;
// }

function formatReadableDate(dateStr) {
  const parts = dateStr.split("/");
  if (parts.length !== 3) return dateStr;

  const [day, month, year] = parts.map(Number);

  const d = new Date(year, month - 1, day);

  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return dateStr;
  }

  const weekday = d.toLocaleString("en-US", { weekday: "long" });
  const monthName = d.toLocaleString("en-US", { month: "long" });

  return `${weekday} ${day}, ${monthName}, ${year}`;
}

function renderQuizList(data) {
  const divElement = document.getElementById("prevcont");
  divElement.innerHTML = "";
  let ttlquiz = 0;

  data.forEach((qz) => {
    const qzData = qz._parsed;
    ttlquiz++;

    const qzstElement = document.createElement("div");
    qzstElement.className = "qzaldt";
    qzstElement.style.background =
      qz.QState === "Private" ? "#cacacab3" : generateRandomColor(125, 150);

    qzstElement.innerHTML = `
      <div>
        <p class="qztt">
          ${qzData.quizTitle}
          <span class="spntkqz">
            <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-box-arrow-in-up-right" viewBox="0 0 16 16">
              <path fill-rule="evenodd" d="M6.364 13.5a.5.5 0 0 0 .5.5H13.5a1.5 1.5 0 0 0 1.5-1.5v-10A1.5 1.5 0 0 0 13.5 1h-10A1.5 1.5 0 0 0 2 2.5v6.636a.5.5 0 1 0 1 0V2.5a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5H6.864a.5.5 0 0 0-.5.5"/>
              <path fill-rule="evenodd" d="M11 5.5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793l-8.147 8.146a.5.5 0 0 0 .708.708L10 6.707V10.5a.5.5 0 0 0 1 0z"/>
            </svg>
          </span>
        </p>
        <p class="qzst">${
          qz.USER
        } <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="#282828"><path d="M360-240ZM40-160v-112q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q32 0 64.5 3.5T489-425q-13 17-22.5 35.5T451-351q-23-5-45.5-7t-45.5-2q-56 0-111 13.5T140-306q-9 5-14.5 14t-5.5 20v32h323q4 22 11 42t18 38H40Zm320-320q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm400-160q0 66-47 113t-113 47q-11 0-28-2.5t-28-5.5q27-32 41.5-71t14.5-81q0-42-14.5-81T544-792q14-5 28-6.5t28-1.5q66 0 113 47t47 113Zm-400 80q33 0 56.5-23.5T440-640q0-33-23.5-56.5T360-720q-33 0-56.5 23.5T280-640q0 33 23.5 56.5T360-560Zm0-80Zm320 440q34 0 56.5-20t23.5-60q1-34-22.5-57T680-360q-34 0-57 23t-23 57q0 34 23 57t57 23Zm0 80q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 23-5.5 43.5T818-198L920-96l-56 56-102-102q-18 11-38.5 16.5T680-120Z"/></svg> ${
          qz.QState
        }</p>
        <p class="qzdt"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"  fill="#282828"><path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Zm280 240q-17 0-28.5-11.5T440-440q0-17 11.5-28.5T480-480q17 0 28.5 11.5T520-440q0 17-11.5 28.5T480-400Zm-160 0q-17 0-28.5-11.5T280-440q0-17 11.5-28.5T320-480q17 0 28.5 11.5T360-440q0 17-11.5 28.5T320-400Zm320 0q-17 0-28.5-11.5T600-440q0-17 11.5-28.5T640-480q17 0 28.5 11.5T680-440q0 17-11.5 28.5T640-400ZM480-240q-17 0-28.5-11.5T440-280q0-17 11.5-28.5T480-320q17 0 28.5 11.5T520-280q0 17-11.5 28.5T480-240Zm-160 0q-17 0-28.5-11.5T280-280q0-17 11.5-28.5T320-320q17 0 28.5 11.5T360-280q0 17-11.5 28.5T320-240Zm320 0q-17 0-28.5-11.5T600-280q0-17 11.5-28.5T640-320q17 0 28.5 11.5T680-280q0 17-11.5 28.5T640-240Z"/></svg> ${formatReadableDate(
          qzData.creationDate,
        )}</p>
      </div>
    `;

    const svgSpan = qzstElement.querySelector(".spntkqz");
    svgSpan.addEventListener("click", (e) => {
      e.stopPropagation();
      window.open(`https://quiz.mastrowall.com?qid=${qz.QId}&v=${qz.QPass}`);
    });

    qzstElement.addEventListener("click", () => {
      loadingDiv.style.display = "flex";
      handleQuizParameters(null, { qid: qz.QId, v: qz.QPass }, "main");
    });

    divElement.appendChild(qzstElement);
  });

  document.getElementById("ttlquiz").textContent = `(${ttlquiz})`;

  const refreshBtn = document.createElement("button");
  refreshBtn.id = "rfshqzdt";
  refreshBtn.textContent = "Refresh";
  refreshBtn.addEventListener("click", getqzdt);
  divElement.appendChild(refreshBtn);

  divElement.scrollTo({ top: 0, behavior: "smooth" });
}

// function safeParseDate(dateStr) {
//   const d = new Date(dateStr);
//   return isNaN(d.getTime()) ? null : d;
// }

function applyQuizFilters() {
  const searchVal = document
    .getElementById("searchQuiz")
    .value.trim()
    .toLowerCase();
  let sortVal = document.getElementById("sortDate").value;

  let filtered = quizData.filter((qz) => {
    const qzData = qz._parsed;

    // search in title, user, or state
    const inTitle = qzData.quizTitle?.toLowerCase().includes(searchVal);
    const inState = qz.QState?.toLowerCase().includes(searchVal);

    return !searchVal || inTitle || inState;
  });

  // ✅ default to "newest" if no sort option selected
  if (!sortVal) sortVal = "newest";

  // if (sortVal === "newest") {
  //   filtered.sort((a, b) => {
  //     const da = safeParseDate(a._parsed.creationDate);
  //     const db = safeParseDate(b._parsed.creationDate);
  //     return (db || 0) - (da || 0);
  //   });
  // } else if (sortVal === "oldest") {
  //   filtered.sort((a, b) => {
  //     const da = safeParseDate(a._parsed.creationDate);
  //     const db = safeParseDate(b._parsed.creationDate);
  //     return (da || 0) - (db || 0);
  //   });
  // } else if (sortVal === "random") {
  //   for (let i = filtered.length - 1; i > 0; i--) {
  //     const j = Math.floor(Math.random() * (i + 1));
  //     [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
  //   }
  // }

  function safeParseDate(dateStr) {
    if (!dateStr) return null;

    const parts = dateStr.split("/");
    if (parts.length !== 3) return null;

    const [day, month, year] = parts.map(Number);

    const d = new Date(year, month - 1, day);

    // Validate the date
    if (
      d.getFullYear() !== year ||
      d.getMonth() !== month - 1 ||
      d.getDate() !== day
    ) {
      return null;
    }

    return d;
  }

  if (sortVal === "newest") {
    filtered.sort((a, b) => {
      const da = safeParseDate(a._parsed.creationDate);
      const db = safeParseDate(b._parsed.creationDate);

      return (db?.getTime() ?? 0) - (da?.getTime() ?? 0);
    });
  } else if (sortVal === "oldest") {
    filtered.sort((a, b) => {
      const da = safeParseDate(a._parsed.creationDate);
      const db = safeParseDate(b._parsed.creationDate);

      return (da?.getTime() ?? 0) - (db?.getTime() ?? 0);
    });
  } else if (sortVal === "random") {
    for (let i = filtered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
    }
  }

  renderQuizList(filtered);

  const divElement = document.getElementById("prevcont");
  divElement.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", () => {
  document
    .getElementById("searchQuiz")
    .addEventListener("input", applyQuizFilters);
  document
    .getElementById("sortDate")
    .addEventListener("change", applyQuizFilters);
});

document.addEventListener("DOMContentLoaded", () => {
  document
    .getElementById("searchQuiz")
    .addEventListener("input", applyQuizFilters);
  document
    .getElementById("sortDate")
    .addEventListener("change", applyQuizFilters);
});

function checkPassword(correctPassword) {
  var enteredPassword = document.getElementById("quizPassword").value;
  if (enteredPassword === atob(correctPassword)) {
    document.getElementById("passDiv").remove();
    document.getElementById("prvtfunct").remove();
    document.getElementById("indvhead").style.filter = "blur(0px)";
    document.getElementById("indvhead").style.pointerEvents = "auto";
    document.getElementById("prvtfunct").style.display = "none";
  } else {
    document.getElementById("notifyincrt").style.display = "block";
    setTimeout(function () {
      document.getElementById("notifyincrt").style.display = "none";
    }, 3000);
  }
}

function closePasswordDiv() {
  document.getElementById("passDiv").style.display = "none";
}

$("#shwlkemd").click(function () {
  $("#infolnkcp").toggle();
});

const loadingDiv = document.querySelector(".loadingcn");

loadingDiv.addEventListener("click", () => {
  loadingDiv.style.display = "none";
});

function showNotification(message) {
  const overlay = document.getElementById("notifOverlay");
  const msgDiv = document.getElementById("notifMessage");

  msgDiv.innerHTML = message;
  overlay.style.display = "block";
}

function closeNotification() {
  document.getElementById("notifOverlay").style.display = "none";
}
