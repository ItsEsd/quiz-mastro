"use strict";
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
  action
) {
  let parameters = {};

  if (typeof inputURL === "string") {
    const urlSearchParams = new URLSearchParams(new URL(inputURL).search);
    parameters = { ...Object.fromEntries(urlSearchParams.entries()) };
  }

  parameters = { ...parameters, ...customParams };

  const requiredParameters = ["qid", "v"];
  const hasRequiredParameters = requiredParameters.every(
    (param) => param in parameters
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
    true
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
          decodeURIComponent(escape(window.atob(firstRecord.QZdata)))
        );
        const questions = JSON.parse(
          decodeURIComponent(escape(window.atob(firstRecord.QSdata)))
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
              document.getElementById(
                "qzlnkfnc"
              ).innerHTML = `<span id="clsinf" onclick='$("#infolnkcp").hide();'>&times;</span>`;
            });
          }

          indvhead.appendChild(questionDiv);

          const optionsDiv = document.createElement("div");
          const options = questions[currentQuestion - 1].options;
          for (const option in options) {
            const optionButton = document.createElement("button");
            optionButton.textContent = options[option];
            optionButton.classList.add("option-button");

            if (
              selectedButtonInfo &&
              selectedButtonInfo.button.textContent === options[option]
            ) {
              optionButton.style.cssText = selectedButtonInfo.css;
              optionButton.classList.add("selected");
            }

            optionButton.addEventListener("click", () =>
              handleOptionClick(option)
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
            button.classList.remove("selected")
          );
          event.target.classList.add("selected");

          selectedButtonInfo = {
            button: event.target,
            css: event.target.style.cssText,
          };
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

          const resultMessage = `You got ${correctCount} out of ${questions.length} questions correct.`;
          alert(resultMessage);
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
              <input type="text" id="quizPassword" autocomplete="off" placeholder="Quiz Pass"/></label>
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
              document.getElementById(
                "qzlnkfnc"
              ).innerHTML = `<span id="clsinf" onclick='$("#infolnkcp").hide();'>&times;</span>`;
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

        // document
        //   .querySelector(".submit-button")
        //   .addEventListener("click", submitQuiz);
      }
    } else if (xhr.readyState === 4 && xhr.status !== 200) {
      alert("Error: Unable to fetch data");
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
  document.getElementById(
    "prevcont"
  ).innerHTML = `<h3 style="margin: 20% auto">Loading...</h3>`;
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
          (c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)
        )
        .join("")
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

  renderQuizList(quizData);
}
function formatReadableDate(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;

  const day = d.getDate();
  const weekday = d.toLocaleString("en-US", { weekday: "long" });
  const month = d.toLocaleString("en-US", { month: "long" });
  const year = d.getFullYear();

  return `${weekday} ${day}, ${month}, ${year}`;
}

// function renderQuizList(data) {
//   const divElement = document.getElementById("prevcont");
//   divElement.innerHTML = "";
//   let ttlquiz = 0;
//   data.forEach((qz) => {
//     const qzData = qz._parsed;
//     ttlquiz++;
//     console.log(qzData);
//     const qzstElement = document.createElement("div");
//     qzstElement.className = "qzaldt";
//     qzstElement.style.background =
//       qz.QState === "Private" ? "#cacacab3" : generateRandomColor(125, 150);

//     qzstElement.innerHTML = `
//       <div>
//         <p class="qztt">${
//           qzData.quizTitle
//         }<span class="spntkqz" onclick="event.stopPropagation();window.open('https://quiz.mastrowall.com?qid=${
//       qz.QId
//     }&v=${
//       qz.QPass
//     }')"><svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-box-arrow-in-up-right" viewBox="0 0 16 16"> <path fill-rule="evenodd" d="M6.364 13.5a.5.5 0 0 0 .5.5H13.5a1.5 1.5 0 0 0 1.5-1.5v-10A1.5 1.5 0 0 0 13.5 1h-10A1.5 1.5 0 0 0 2 2.5v6.636a.5.5 0 1 0 1 0V2.5a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5H6.864a.5.5 0 0 0-.5.5"/> <path fill-rule="evenodd" d="M11 5.5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793l-8.147 8.146a.5.5 0 0 0 .708.708L10 6.707V10.5a.5.5 0 0 0 1 0z"/> </svg></span></p>
//         <p class="qzid" style="display:none;">${qz.QId}</p>
//         <p class="qzps" style="display:none;">${qz.QPass}</p>
//         <p class="qzst">${qz.QState}</p>
//         <p class="qzdt">📅 ${formatReadableDate(qzData.creationDate)}</p>
//       </div>
//     `;

//     qzstElement.addEventListener("click", () => {
//       console.log("clicked");
//       handleQuizParameters({ qid: qz.QId, v: qz.QPass });
//     });
//     divElement.appendChild(qzstElement);
//   });
//   document.getElementById("ttlquiz").textContent = "(" + ttlquiz + ")";
//   divElement.innerHTML += `<button id="rfshqzdt" onclick="getqzdt()">Refresh</button>`;
// }
function renderQuizList(data) {
  const divElement = document.getElementById("prevcont");
  divElement.innerHTML = ""; // Clear previous content
  let ttlquiz = 0;

  data.forEach((qz) => {
    const qzData = qz._parsed;
    ttlquiz++;

    const qzstElement = document.createElement("div");
    qzstElement.className = "qzaldt";
    qzstElement.style.background =
      qz.QState === "Private" ? "#cacacab3" : generateRandomColor(125, 150);

    // Inner HTML for quiz content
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
        <p class="qzst">${qz.QState}</p>
        <p class="qzdt">📅 ${formatReadableDate(qzData.creationDate)}</p>
      </div>
    `;

    // Prevent parent click when clicking the SVG
    const svgSpan = qzstElement.querySelector(".spntkqz");
    svgSpan.addEventListener("click", (e) => {
      e.stopPropagation();
      window.open(`https://quiz.mastrowall.com?qid=${qz.QId}&v=${qz.QPass}`);
    });

    // Click handler for quiz div
    qzstElement.addEventListener("click", () => {
      loadingDiv.style.display = "flex";
      handleQuizParameters(null, { qid: qz.QId, v: qz.QPass }, "main");
    });

    divElement.appendChild(qzstElement);
  });

  // Update total quiz count
  document.getElementById("ttlquiz").textContent = `(${ttlquiz})`;

  // Add refresh button without breaking existing divs
  const refreshBtn = document.createElement("button");
  refreshBtn.id = "rfshqzdt";
  refreshBtn.textContent = "Refresh";
  refreshBtn.addEventListener("click", getqzdt);
  divElement.appendChild(refreshBtn);

  // Scroll smoothly to top of prevcont
  divElement.scrollTo({ top: 0, behavior: "smooth" });
}

function safeParseDate(dateStr) {
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

function applyQuizFilters() {
  const searchVal = document.getElementById("searchQuiz").value.toLowerCase();
  const sortVal = document.getElementById("sortDate").value;

  let filtered = quizData.filter((qz) => {
    const qzData = qz._parsed;
    return qzData.quizTitle.toLowerCase().includes(searchVal);
  });

  if (sortVal === "newest") {
    filtered.sort((a, b) => {
      const da = safeParseDate(a._parsed.creationDate);
      const db = safeParseDate(b._parsed.creationDate);
      if (!da || !db) return 0;
      return db - da;
    });
  } else if (sortVal === "oldest") {
    filtered.sort((a, b) => {
      const da = safeParseDate(a._parsed.creationDate);
      const db = safeParseDate(b._parsed.creationDate);
      if (!da || !db) return 0;
      return da - db;
    });
  }

  renderQuizList(filtered);
  const divElement = document.getElementById("prevcont");
  divElement.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

// ✅ Attach events once DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  document
    .getElementById("searchQuiz")
    .addEventListener("input", applyQuizFilters);
  document
    .getElementById("sortDate")
    .addEventListener("change", applyQuizFilters);
});

// ✅ Ensure events are attached once DOM is ready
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
  console.log(enteredPassword, correctPassword);
  if (enteredPassword === atob(correctPassword)) {
    document.getElementById("passDiv").remove();
    document.getElementById("prvtfunct").remove();
    document.getElementById("indvhead").style.filter = "blur(0px)";
    document.getElementById("indvhead").style.pointerEvents = "auto";
    document.getElementById("prvtfunct").style.display = "none";
  } else {
    alert("Incorrect password. Try again.");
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
