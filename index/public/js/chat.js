/*AI 辅助生成:豆包智能体,2025-02-05*/
const chatMessages = document.getElementById("chatMessages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const statusDiv = document.getElementById("status");
const agentSelector = document.getElementById("agentSelector");

let currentBotId;
let currentAgentName;
let currentVoiceId;

const isClassTeacherPage = window.location.pathname.includes("index2.html");
if (isClassTeacherPage) {
  currentBotId = "WORKFLOW_RUN";
  currentAgentName = "班主任智能体";
  currentVoiceId = "7426720361733144585";
} else {
  currentBotId = "7603606201439764489";
  currentAgentName = "杜甫智能体";
  currentVoiceId = "7468518920446656550";
}

let currentAudio = null;
let isAudioPlaying = false;
let currentSpeakBtn = null;
let isAudioLoading = false;

const agentAvatarMap = {
  WORKFLOW_RUN: "agents/banzhuren.png",
  "7603606201439764489": "agents/dufu.png",
  "7604811990863249446": "agents/historian.png",
  "7617692627475644452": "agents/cooperation.png",
  "7609563929899712527": "agents/interdisciplinary.png",
  "7617689743337717787": "agents/poetic.png",
  "7623423031314530340": "agents/sushi.jpg",
};

function getAvatarUrl(botId) {
  return agentAvatarMap[botId];
}

function updateStatus(text, type = "info") {
  const colors = {
    info: "linear-gradient(135deg, #fff8e6 0%, #fff2d6 100%)",
    success: "linear-gradient(135deg, #f6ffed 0%, #f0ffe6 100%)",
    error: "linear-gradient(135deg, #fff1f0 0%, #ffe6e5 100%)",
  };
  const borderColors = {
    info: "#ffe7ba",
    success: "#b7eb8f",
    error: "#ffccc7",
  };
  const textColors = { info: "#d48806", success: "#52c41a", error: "#ff4d4f" };
  statusDiv.textContent = text;
  statusDiv.style.background = colors[type] || colors.info;
  statusDiv.style.borderColor = borderColors[type] || borderColors.info;
  statusDiv.style.color = textColors[type] || textColors.info;
}

function addMessage(text, isUser = false, agentName = null, avatarUrl = null) {
  const container = document.createElement("div");
  if (!isUser && avatarUrl) {
    container.className = "message-row bot-row";
    const avatarDiv = document.createElement("div");
    avatarDiv.className = "avatar";
    avatarDiv.style.backgroundImage = `url('${avatarUrl}')`;
    container.appendChild(avatarDiv);
    const msgDiv = document.createElement("div");
    msgDiv.className = "message bot-message";
    if (agentName) {
      const header = document.createElement("div");
      header.className = "message-header";
      header.textContent = agentName;
      msgDiv.appendChild(header);
    }
    const contentDiv = document.createElement("div");
    contentDiv.textContent = text;
    msgDiv.appendChild(contentDiv);
    container.appendChild(msgDiv);
  } else if (!isUser && !avatarUrl) {
    container.className = "message bot-message";
    if (agentName) {
      const header = document.createElement("div");
      header.className = "message-header";
      header.textContent = agentName;
      container.appendChild(header);
    }
    const contentDiv = document.createElement("div");
    contentDiv.textContent = text;
    container.appendChild(contentDiv);
  } else {
    container.className = "message-row user-row";
    const msgDiv = document.createElement("div");
    msgDiv.className = "message user-message";
    msgDiv.textContent = text;
    container.appendChild(msgDiv);
  }
  chatMessages.appendChild(container);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function initAgentSelector() {
  const agentButtons = agentSelector.querySelectorAll(".agent-btn");
  agentButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      stopAudio();
      agentButtons.forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      currentBotId = this.getAttribute("data-bot-id");
      currentAgentName = this.getAttribute("data-agent-name");
      currentVoiceId = this.getAttribute("data-voice-id");
      addMessage(`已切换到${currentAgentName}`, false, "系统提示");
      userInput.focus();
    });
  });
}

function stopAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    try {
      URL.revokeObjectURL(currentAudio.src);
    } catch (e) {}
    currentAudio = null;
  }
  isAudioPlaying = false;
  isAudioLoading = false;
  if (currentSpeakBtn) {
    currentSpeakBtn.disabled = false;
    currentSpeakBtn.textContent = "🔊 朗读";
    currentSpeakBtn.style.background =
      "linear-gradient(135deg, #4f6df5 0%, #3a56e5 100%)";
    currentSpeakBtn.style.cursor = "pointer";
  }
  currentSpeakBtn = null;
}

async function sendMessage() {
  stopAudio();
  const message = userInput.value.trim();
  if (!message) return;
  addMessage(message, true);
  userInput.value = "";
  sendBtn.disabled = true;
  userInput.disabled = true;
  updateStatus("正在连接服务器...");

  const avatarUrl = getAvatarUrl(currentBotId);
  const botRow = document.createElement("div");
  botRow.className = "message-row bot-row";
  const avatarDiv = document.createElement("div");
  avatarDiv.className = "avatar";
  avatarDiv.style.backgroundImage = `url('${avatarUrl}')`;
  botRow.appendChild(avatarDiv);
  const msgDiv = document.createElement("div");
  msgDiv.className = "message bot-message";
  const header = document.createElement("div");
  header.className = "message-header";
  header.textContent = currentAgentName;
  msgDiv.appendChild(header);
  const content = document.createElement("div");
  content.className = "typing";
  msgDiv.appendChild(content);

  const btnContainer = document.createElement("div");
  btnContainer.style.marginTop = "12px";
  btnContainer.style.display = "none";
  const speakBtn = document.createElement("button");
  speakBtn.textContent = "🔊 朗读";
  speakBtn.style.padding = "8px 16px";
  speakBtn.style.fontSize = "14px";
  speakBtn.style.border = "none";
  speakBtn.style.borderRadius = "8px";
  speakBtn.style.background =
    "linear-gradient(135deg, #4f6df5 0%, #3a56e5 100%)";
  speakBtn.style.color = "white";
  speakBtn.style.cursor = "pointer";
  speakBtn.style.boxShadow = "0 2px 8px rgba(79, 109, 245, 0.2)";
  speakBtn.style.transition = "all 0.2s ease";
  speakBtn.addEventListener("mouseenter", () => {
    if (!isAudioPlaying && !isAudioLoading) {
      speakBtn.style.transform = "translateY(-2px)";
      speakBtn.style.boxShadow = "0 4px 12px rgba(79, 109, 245, 0.3)";
    }
  });
  speakBtn.addEventListener("mouseleave", () => {
    if (!isAudioPlaying && !isAudioLoading) {
      speakBtn.style.transform = "translateY(0)";
      speakBtn.style.boxShadow = "0 2px 8px rgba(79, 109, 245, 0.2)";
    }
  });
  speakBtn.addEventListener("click", async () => {
    if (isAudioPlaying) {
      stopAudio();
      return;
    }
    if (isAudioLoading) {
      alert("音频正在加载中，请稍候");
      return;
    }
    if (!fullText) {
      alert("暂无可朗读的内容");
      return;
    }
    currentSpeakBtn = speakBtn;
    isAudioLoading = true;
    try {
      speakBtn.disabled = true;
      speakBtn.textContent = "🔄 加载中...";
      speakBtn.style.background = "#cbd5e0";
      speakBtn.style.cursor = "not-allowed";
      const response = await fetch("http://localhost:3000/api/text-to-speech", {
        //向后端通过 fetch 发送一个 POST 请求
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: fullText, bot_id: currentBotId }),
      });
      if (!response.ok) {
        const errData = await response
          .json()
          .catch(() => ({ message: "未知错误" }));
        throw new Error(
          errData.message || `请求失败（状态码：${response.status}）`,
        );
      }
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      currentAudio = new Audio(audioUrl);
      isAudioPlaying = true;
      isAudioLoading = false;
      speakBtn.textContent = "停止";
      speakBtn.style.background = "#ff4d4f";
      speakBtn.disabled = false;
      speakBtn.style.cursor = "pointer";
      await currentAudio.play();
      currentAudio.onended = () => {
        stopAudio();
      };
      currentAudio.onerror = (err) => {
        console.error("音频播放错误:", err);
        stopAudio();
        alert("音频播放失败，请重试");
      };
    } catch (error) {
      console.error("朗读失败:", error);
      isAudioPlaying = false;
      isAudioLoading = false;
      currentAudio = null;
      speakBtn.disabled = false;
      speakBtn.textContent = "朗读";
      speakBtn.style.background =
        "linear-gradient(135deg, #4f6df5 0%, #3a56e5 100%)";
      speakBtn.style.cursor = "pointer";
      alert(`朗读失败: ${error.message}`);
    }
  });
  btnContainer.appendChild(speakBtn);
  msgDiv.appendChild(btnContainer);
  botRow.appendChild(msgDiv);
  chatMessages.appendChild(botRow);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  let contentDiv = content;
  let fullText = "";
  try {
    const response = await fetch("http://localhost:3000/api/coze-stream-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, bot_id: currentBotId }),
    });
    if (!response.ok) throw new Error(`HTTP错误: ${response.status}`);
    if (!response.body) throw new Error("无法读取响应流");
    updateStatus("正在接收回复...", "success");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let currentEvent = null;
    let dataLines = [];
    const processEvent = () => {
      if (dataLines.length === 0) return;
      const jsonStr = dataLines.join("");
      dataLines = [];
      try {
        const data = JSON.parse(jsonStr);

        if (
          currentEvent === "conversation.message.delta" &&
          data.type === "answer" &&
          data.content
        ) {
          fullText += data.content;
          contentDiv.textContent = fullText;
        }
        if (data.type === "workflow_end" && data.output?.last_response) {
          fullText = data.output.last_response;
          contentDiv.textContent = fullText;
        }
      } catch (e) {
        console.warn("JSON解析失败(可忽略):", jsonStr);
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (line.startsWith("event:")) {
          processEvent();
          currentEvent = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          const dataStr = line.slice(5).trim();
          if (dataStr) dataLines.push(dataStr);
        } else if (line === "") {
          processEvent();
        }
      }
    }
    processEvent();
    contentDiv.classList.remove("typing");
    btnContainer.style.display = "block";
    updateStatus("就绪 - 可以继续对话", "success");
  } catch (error) {
    console.error("请求失败:", error);
    contentDiv.textContent = `错误: ${error.message}`;
    contentDiv.classList.remove("typing");
    btnContainer.style.display = "block";
    updateStatus(`连接错误: ${error.message}`, "error");
    addMessage(`请求失败: ${error.message}`, false, "系统错误");
  } finally {
    sendBtn.disabled = false;
    userInput.disabled = false;
    userInput.focus();
  }
}

function init() {
  initAgentSelector();
  const welcomeAvatar = getAvatarUrl(currentBotId);
  addMessage(
    "少陵野老杜子美，在此有礼了。君是欲论诗，还是听我讲述那些风雨山河间的旧事？",
    false,
    currentAgentName,
    welcomeAvatar,
  );
  userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter" && !sendBtn.disabled) sendMessage();
  });
  userInput.focus();
  updateStatus("系统就绪 - 请选择智能体并开始对话");
}

window.addEventListener("beforeunload", stopAudio);
window.addEventListener("load", init);
