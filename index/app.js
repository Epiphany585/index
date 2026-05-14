const express = require("express"); //引入 Express 框架：Node.js 最常用的Web服务框架，用于搭建 HTTP 接口服务
const axios = require("axios"); //引入 Axios：HTTP请求库，用于向Coze/工作流发送API请求
const cors = require("cors"); //引入 CORS 中间件：解决跨域问题，允许前端页面调用本后端接口（浏览器默认只允许网页访问与它自己同一个源）
const app = express(); //创建 Express 应用实例：所有接口、中间件都基于这个实例定义
const PORT = 3000; //定义服务端口：本后端服务启动在3000端口

const WORKFLOW_CONFIG = {
  API_URL: "https://jvx4z4pd57.coze.site/stream_run", //扣子工作流的流式调用接口地址
  //工作流令牌
  API_TOKEN:
    "eyJhbGciOiJSUzI1NiIsImtpZCI6IjBkYzU5M2IxLTNmYWUtNGM2NC1hYTJhLTc3MzgzMjQ0MzM2MSJ9.eyJpc3MiOiJodHRwczovL2FwaS5jb3plLmNuIiwiYXVkIjpbInBVNWlMR0tMWUpaYjZSZHJ2NWt6MEJ4V2xnMXFONFBzIl0sImV4cCI6ODIxMDI2Njg3Njc5OSwiaWF0IjoxNzc3ODExOTk1LCJzdWIiOiJzcGlmZmU6Ly9hcGkuY296ZS5jbi93b3JrbG9hZF9pZGVudGl0eS9pZDo3NjM1MzM4MjU5NzQ0MTYxODA3Iiwic3JjIjoiaW5ib3VuZF9hdXRoX2FjY2Vzc190b2tlbl9pZDo3NjM1NjQ0MzgwNTM5MjU2ODQyIn0.YT7jTCPdEbmeVtAFwghn2wwajcu9Ua4r6yweodhFQv0hEQvNAjyD4t_DnSAEJHThYk7LrZpnPdI4txPqpEPkwgMWG9OtXqWguxjFRJpuTtudqxhcjgcOcgDD3TU24EQVB6URwLuVW6yxNpE8kQh-PBnIQLrYhSS-3bh_pHTFY2Pd0X5_P3OKUK6vJSZlSGvF5TbfVFqfZVSyii9vZSI75rZhdQFTynPSNy8jw5F5--jf1P3hrPtYvaUtm3biC37W1hZLd6510hxQCSYNQFLzrRS8_QhN9GarVaDyeQkFUUwaL9gvRzASUr5n-0cCo-tpgmPbvV_aEgxUCVOzkE2EKw",
};

const COZE_CONFIG = {
  PAT: "pat_wbbi7vYIspScCTcaOjKsRG5s0IYJC4kepGwSLxJQNlE558T2z2LL66Xj48rLw4bp", //个人访问令牌
  DEFAULT_BOT_ID: "7603606201439764489", //默认使用的智能体ID（前端不传 ID 时，默认用这个）
};

const AVAILABLE_AGENTS = [
  {
    id: "WORKFLOW_RUN",
    name: "班主任智能体",
    description: "五智能体协同，完整深度学习全流程",
    voice_id: "7426720361733144585",
    isWorkflow: true,
  },
  {
    id: "7603606201439764489",
    name: "杜甫智能体",
    description: "擅长杜甫诗词创作与赏析",
    voice_id: "7468518920446656550",
  },
  {
    id: "7604811990863249446",
    name: "历史学家智能体",
    description: "精通历史知识与分析",
    voice_id: "7468512265151725595",
  },
  {
    id: "7617692627475644452",
    name: "协作智能体",
    description: "擅长团队协作与任务拆解",
    voice_id: "7426720361733144585",
  },
  {
    id: "7609563929899712527",
    name: "跨学科智能体",
    description: "融合多学科知识进行综合解答",
    voice_id: "7426725529589661723",
  },
  {
    id: "7617689743337717787",
    name: "诗境图生智能体",
    description: "根据诗句生成图像，描绘诗意",
    voice_id: "7426720361733193737",
  },
  {
    id: "7623423031314530340",
    name: "苏轼智能体",
    description: "擅长苏轼诗词创作与赏析",
    voice_id: "7468518920446656550",
  },
];

app.use(express.json());
//express.json()：Express 内置的中间件，用于自动解析传入请求的JSO 格式的请求体
//app.use() 是Express 中用来注册中间件的方法。中间件可以理解为“在处理请求之前或之后执行的一段通用代码”
//app.use() 是用来挂载通用处理函数（中间件）的
app.use(
  cors({
    origin: [
      //只有列出的源发起的请求才会被允许。其他源会被浏览器拦截
      "http://127.0.0.1:5500",
      "http://localhost:5500",
      "http://localhost:3000",
    ],
    methods: ["GET", "POST", "OPTIONS"], //只允许这三种请求方法。OPTIONS 是浏览器在发送跨域请求前可能先发送的预检请求
    allowedHeaders: ["Content-Type"], //前端请求只允许携带 Content-Type 这个头部
  }),
);

app.post("/api/coze-stream-chat", async (req, res) => {
  //每当有一个 POST 请求发送到 http://localhost:3000/api/coze-stream-chat 这个地址时，Express 就会自动调用这个函数，并且自动为它准备好两个参数req、res
  console.log("\n[后端] 收到请求");
  console.log("[DEBUG] 请求体:", req.body);

  try {
    const botId = req.body.bot_id || COZE_CONFIG.DEFAULT_BOT_ID;
    const agent = AVAILABLE_AGENTS.find((a) => a.id === botId); //从AVAILABLE_AGENTS找到id=botid的agent
    if (!agent) {
      console.error(`[ERROR] 未知Bot ID: ${botId}`); //如果没有找到对应ID的智能体，说明前端传的 bot_id 是无效的
      return res.status(400).json({
        //设置 HTTP 状态码为 400 Bad Request，表示客户端请求有错误（传了不存在的 ID）
        error: true,
        message: `未知的智能体ID: ${botId}`,
        available_agents: AVAILABLE_AGENTS,
      });
    }

    if (agent.isWorkflow) {
      //如果是自定义工作流智能体
      console.log(`[DEBUG] 调用扣子流式工作流: ${agent.name}`);

      res.writeHead(200, {
        "Content-Type": "text/event-stream", //SSE固定类型
        "Cache-Control": "no-cache", //禁止缓存
        Connection: "keep-alive", //长连接
        "Access-Control-Allow-Origin": "*", //跨域
        "X-Accel-Buffering": "no", //禁用 Nginx 缓冲
      });

      let isStreamEnded = false;

      try {
        const workflowBody = {
          //构造工作流请求体
          current_stage: "", //当前对话阶段（空字符串表示从头开始）
          dialog_count: 0, //对话轮次计数（0 表示新对话
          conversation_history: [], //历史对话数组（空数组表示没有历史）。你可以根据需要扩展，把之前的对话记录传进去，让工作流有上下文记忆
          user_input: req.body.message, //用户刚刚发送的消息内容，取自前端请求的 req.body.message
          last_response: "", //上一次的回复（空字符串，表示没有上一次）
        };
        console.log(`[DEBUG] 工作流请求体:`, workflowBody);

        const workflowResponse = await axios({
          //使用 axios 库向工作流 API 发起一个 POST 请求,返回axios请求成功后的响应对象
          method: "POST",
          url: WORKFLOW_CONFIG.API_URL,
          headers: {
            Authorization: `Bearer ${WORKFLOW_CONFIG.API_TOKEN}`, //身份认证，使用 Bearer Token 方案，值是工作流API的访问令牌
            "Content-Type": "application/json",
          },
          data: workflowBody, //请求体数据，是一个 JavaScript 对象
          responseType: "stream", //告诉 axios 希望把响应体当作流来处理
          timeout: 60000, //请求超时时间,如果工作流 API 在 60 秒内没有完成响应（包括流式传输过程中长时间无数据），axios 会报错并终止请求
        });

        console.log(`[DEBUG] 流式接口连接成功，开始转发数据`);

        workflowResponse.data.on("data", (chunk) => {
          //事件监听方法，可读流会触发 data、end、error 等事件
          if (!isStreamEnded) {
            console.log(`[DEBUG] 收到流数据:`, chunk.toString());
            res.write(chunk); //将收到的数据块原样写入 HTTP 响应（即发送给前端浏览器）
          }
        });

        workflowResponse.data.on("end", () => {
          if (!isStreamEnded) {
            console.log(`[DEBUG] 工作流流结束`);
            isStreamEnded = true;
            res.end(); //关闭后端与前端的 HTTP 连接
          }
        });

        workflowResponse.data.on("error", (error) => {
          if (!isStreamEnded) {
            console.error(`[ERROR] 工作流流错误:`, error.message);
            isStreamEnded = true;
            res.write(
              `data: ${JSON.stringify({ error: true, message: "流错误" })}\n\n`,
            ); //发送一个符合 SSE 格式的错误事件，前端收到后可以解析 JSON 并显示“流错误”提示
            res.end();
          }
        });

        req.on("close", () => {
          console.log(`[DEBUG] 前端断开连接，销毁流`);
          workflowResponse.data.destroy();
        });
      } catch (error) {
        console.error(`[ERROR] 工作流调用失败:`, error.message);
        if (error.response) {
          console.error(`[ERROR] 扣子API响应状态码:`, error.response.status);
          console.error(`[ERROR] 扣子API响应数据:`, error.response.data);
        }
        if (error.code === "ECONNABORTED") {
          console.error(`[ERROR] 请求超时（60秒无响应）`);
        }

        if (!isStreamEnded) {
          const errorMsg =
            error.response?.data?.detail ||
            error.message ||
            "请求超时，扣子API无响应"; //构造 errorMsg：优先使用 error.response?.data?.detail（假设工作流 API 的错误结构），否则用 error.message，最后用默认字符串
          res.write(
            `data: ${JSON.stringify({ type: "answer", content: `工作流调用失败：${errorMsg}` })}\n\n`,
          );
          res.write("data: [DONE]\n\n");
          res.end();
          isStreamEnded = true;
        }
      }
    } else {
      //普通 Coze 智能体
      console.log(`[DEBUG] 调用普通Bot: ${agent.name}`);
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
        "X-Accel-Buffering": "no",
      });

      const cozeResponse = await axios({
        //调用 Coze 官方流式对话接口
        method: "POST",
        url: "https://api.coze.cn/v3/chat",
        data: {
          bot_id: botId,
          stream: true,
          user_id: `user_${Date.now()}`,
          additional_messages: [
            {
              role: "user",
              type: "question",
              content_type: "text",
              content: req.body.message,
            }, //对话消息列表。这里只包含用户最新的一条消息（角色为 user，类型为 question，内容为文本）
          ],
        },
        headers: {
          Authorization: `Bearer ${COZE_CONFIG.PAT}`, //Bearer Token 认证
          "Content-Type": "application/json", //告诉 Coze API 请求体是 JSON 格式
        },
        responseType: "stream", //让 axios 返回一个可读流
        timeout: 30000,
      });

      cozeResponse.data.on("data", (chunk) => res.write(chunk)); // 转发 Coze 流数据给前端
      cozeResponse.data.on("end", () => {
        // 流结束
        console.log(`[DEBUG] Bot流结束`);
        res.end();
      });
      cozeResponse.data.on("error", (error) => {
        // 流错误
        console.error(`[ERROR] Bot流错误:`, error.message);
        res.write(
          `data: ${JSON.stringify({ error: true, message: "流错误" })}\n\n`,
        );
        res.end();
      });
      req.on("close", () => cozeResponse.data.destroy());
    }
  } catch (error) {
    console.error(
      `[ERROR] 整体请求失败:`,
      error.response?.data || error.message,
    );
    if (!res.headersSent) {
      //还没有发任何东西给前端（一开始就出错了，比如前端传的数据格式不对、或者网络突然断了）
      res.status(500).json({
        error: true,
        message: `请求失败: ${error.message}`,
        details: error.response?.data || null,
      });
    } else {
      res.write(
        `data: ${JSON.stringify({ error: true, message: "请求失败" })}\n\n`, //一个类型为 error 的 SSE 事件，知道流异常结束了
      );
      res.end();
    }
  }
});

app.post("/api/text-to-speech", async (req, res) => {
  console.log("\n[后端] 收到语音合成请求");
  try {
    const { text, bot_id } = req.body;
    if (!text || text.trim() === "") {
      return res
        .status(400)
        .json({ error: true, message: "待合成的文本不能为空" });
    }
    if (!bot_id) {
      return res
        .status(400)
        .json({ error: true, message: "请指定智能体ID(bot_id)" });
    }
    const agent = AVAILABLE_AGENTS.find((a) => a.id === bot_id);
    if (!agent) {
      return res.status(400).json({
        error: true,
        message: `未知的智能体ID: ${bot_id}`,
        available_agents: AVAILABLE_AGENTS.map((a) => ({
          id: a.id,
          name: a.name,
        })), //如果智能体不存在，返回 400 错误，同时返回可用的智能体列表（只包含 id 和 name），
      });
    }
    const voice_id = agent.voice_id;
    console.log(`[DEBUG] 合成文本长度: ${text.length}，音色ID: ${voice_id}`);

    const cozeResponse = await axios({
      // 调用 Coze 官方语音合成 API
      method: "POST",
      url: "https://api.coze.cn/v1/audio/speech",
      headers: {
        Authorization: `Bearer ${COZE_CONFIG.PAT}`,
        "Content-Type": "application/json",
      },
      data: { input: text, voice_id: voice_id, response_format: "mp3" }, // 返回格式：MP3
      responseType: "stream",
      timeout: 60000,
    });

    //指定服务器返回给浏览器的数据是一个音频文件
    res.setHeader("Content-Type", "audio/mpeg"); //告诉浏览器响应体的 MIME 类型（媒体类型）是 audio/mpeg，也就是 MP3 音频
    res.setHeader("Content-Disposition", "inline; filename=speech.mp3"); //指示浏览器如何展示响应内容，并提供一个建议的文件名
    //将可读流的数据自动传输到可写流，数据会从上游源源不断地流入 HTTP 响应中，发送给前端
    cozeResponse.data.pipe(res); //管道流：直接把 Coze 的音频流转发给前端（节省内存）
    cozeResponse.data.on("end", () => console.log(`[DEBUG] 语音合成流结束`));
    cozeResponse.data.on("error", (err) =>
      console.error(`[ERROR] 语音合成错误:`, err.message),
    );
  } catch (error) {
    console.error(`[ERROR] 语音合成失败:`, error.message);
    res
      .status(500)
      .json({ error: true, message: `语音合成失败: ${error.message}` });
  }
});

app.get("/api/voices", async (req, res) => {
  //// GET 接口：获取 Coze 平台所有可用音色
  try {
    const cozeResponse = await axios({
      //调用 Coze 音色接口
      method: "GET",
      url: "https://api.coze.cn/v1/audio/voices",
      headers: { Authorization: `Bearer ${COZE_CONFIG.PAT}` },
      timeout: 10000,
    });
    res.json({
      //返回数据给前端
      success: true,
      data: cozeResponse.data,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: true, message: `获取音色列表失败: ${error.message}` });
  }
});

app.get("/api/agents", (req, res) => {
  //GET 接口：返回本地配置的所有可用智能体
  res.json({
    success: true,
    data: AVAILABLE_AGENTS,
    timestamp: new Date().toISOString(),
  });
});

app.get("/test-config", (req, res) => {
  //测试接口：检查密钥/配置是否正常
  res.json({
    pat_valid: COZE_CONFIG.PAT ? "已配置" : "未配置",
    workflow_configured: !!WORKFLOW_CONFIG.API_TOKEN,
    default_bot_id: COZE_CONFIG.DEFAULT_BOT_ID,
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  //健康检查：验证服务是否正常运行
  res.json({
    status: "healthy",
    service: "Coze & Workflow Chat Server",
    version: "1.0.0",
  });
});

app.use((req, res) => {
  res.status(404).json({ error: true, message: "接口不存在" });
});

app.listen(PORT, () => {
  console.log(`后端服务已启动: http://localhost:${PORT}`);
  console.log(`已配置流式工作流: ${WORKFLOW_CONFIG.API_URL}`);
});
