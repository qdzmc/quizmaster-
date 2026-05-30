# QuizMaster 考评通 - 二次开发与移动端适配技术指南

欢迎使用 **QuizMaster 考试编排、线上报名与证书生成管理系统** (v2.5)。本指南旨在帮助研发团队深入了解系统架构、响应式与移动端设计选型、全局状态流转逻辑，以及如何安全地接入真实后端（如 Node.js, Spring Boot, Firebase, SQL 等）。

---

## 📂 项目文件目录速览

```text
├── package.json               # 依赖申明与基础运行脚本
├── vite.config.ts             # Vite 构建配置文件
├── components.json            # Tailwind / UI 组件样式定义配置文件
├── src/
│   ├── main.tsx               # 框架根挂载入口
│   ├── App.tsx                # 考评系统单页主控引擎（业务逻辑、全局调度、表单渲染合一）
│   ├── types.ts               # 考务核心数据模型标准化定义（Exam, Student, Room等）
│   └── index.css              # 全局样式，包含高保真“免冠照”、“证书”的特定打印与字体配置
└── DEVELOPMENT_GUIDE.md       # 本二次开发与技术对接指南
```

---

## 📱 移动端与多端响应式（Mobile-First）设计指南

本系统在前端逻辑上严格遵循 **Tailwind CSS 的 Mobile-First（手机优先）响应式设计准则**。主要适配和防爆版策略包括：

1. **栅格系统弹性降级 (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`)**：
   - 考务看板、信息录入和证书生成配置均默认在手机端降级为单列布局 (`grid-cols-1`)，防止表单项产生横向滚动或文字重叠挤压。
   - 自适应边距：在小屏幕上采用简洁的 `p-4` 和 `gap-4`，中等及大屏幕上拓展为更为宽松大气的 `md:p-8` 和 `gap-6`。

2. **考务数据展示的交互转变**：
   - 在手机端，横向的长表格 (`<table>`) 易被挤压。系统对移动端做了特殊自适应卡片展示，利用 Flex 布局纵向平铺。
   - 实时的 1 寸标准免冠证件照预览与**物理对齐裁剪拨轮**，在移动端优化了触摸交互。水平、垂直位移由滑块阻尼系数控制，拖拽区域宽大，极易手指微调。

3. **双因子校验仿真（可爱且实用的虚拟邮箱组件）**：
   - 移动端专门设计了浮动的抽屉式极速测试验证框与信箱状态条，并支持 **一键自动填入**，极大降低了在移动端沙箱环境下往返复制验证码的用户操作成本。

4. **安全可操作的移动端打印态 (`@media print`)**：
   - 利用 CSS 媒体查询在打印状态下强制隐藏非必要的操作区 (`.no-print` 类名)。
   - 在移动端/微信 H5 内置浏览器中，支持隐藏侧边栏，保留高保真渲染图。用户可以通过长按图片保存，并在移动端进行微信/支付宝无线投屏无线打印或导出 PDF。

---

## ⚙️ 核心数据模型与状态流转

系统的所有核心数据结构均在 `/src/types.ts` 中维护。以下是二次开发时必须遵守的定义：

### 1. 核心模型 (`/src/types.ts`)
* **`Student` (考生档案实体)**:
  ```typescript
  export interface Student {
    id: string;      // 考籍卡号 & 唯一主键
    name: string;    // 姓名
    gender: 'male' | 'female';
    grade: string;   // 年级选择 (例如 "2023级")
    class: string;   // 自选专业及班级代号
    phone: string;   // 考生随身手机号
    avatar: string;  // 标准证件照 base64 二进制流编码（已自动剪裁并轻量化压缩）
    // 裁剪微调记录状态
    cropX?: number;
    cropY?: number;
    zoom?: number;
    rotate?: number;
  }
  ```
* **`Exam` (考试考场编排对象)**: 包含科目分值、考试时间，及配套的合格/结业证书文本模板及印章定位数据。
* **`Registration` (报考绑定对象)**: 关联 `studentId` 和 `examId`，以及考生在对应考评科目中的实际得分。

### 2. 全局本地持久化 (`localStorage`)
为了给审核及体验者提供平滑无阻的完整持久化闭环，系统在无需任何复杂公有云配置的情况下，设计了一套极速离线持久化协议。
* 状态自流转：任何考生报名、考务增加、成绩登载、人脸证件照对齐参数等动作，均会自动触发向 `localStorage` 保存序列化快照。
* 二次开发对接时，只需要将以下逻辑一键替换为向您自己服务器的 API 接口发送请求即可：
  ```typescript
  // 查找 App.tsx 中的触发同步代码位置：
  const triggerSave = (
    nextExams: Exam[],
    nextStudents: Student[],
    nextRooms: ExamRoom[],
    nextRegistrations: Registration[],
    activeId: string
  ) => {
    // 原始离线代码:
    localStorage.setItem('exam_reg_exams', JSON.stringify(nextExams));
    // 二次开发替换示例:
    // axios.post('/api/save-exam-center', { nextExams, nextStudents, ... })
  };
  ```

---

## 🚀 研发团队二次开发：如何完美接入真实后台

如果您计划将本系统改造为真实的生产端 “智慧教务考评平台” 或 “学校统考准考证服务”，请按照下方建议 4 步走：

### 第一步：拆分服务端 API 请求
1. 建议在 `/src` 目录下新建 `api.ts` 专门通过 `axios` 或原生 `fetch` 与您的真实后台 (Node, Java, PHP, Go等) 通讯。
2. 剥离本地 `localStorage`，将前端登录后的账户、报名的考试直接托管自云端：
   ```typescript
   export const loginAsStudent = async (studentId: string) => {
     return fetch(`/api/students/login?id=${studentId}`).then(res => res.json());
   };
   ```

### 第二步：由真实服务器端发信取代 2FA 仿真信箱
在目前的 UI 渲染中，系统自带一个极具交互感、极度逼真的“教育邮箱中继仿真控制台”；
1. 当研发将代码迁移至真实后端发布后，只需在 `triggerSendEmailVerifyCode` 函数中删除随即下发 4 位数的模拟状态。
2. 发起真实后端的通知通道：
   ```typescript
   // App.tsx
   const triggerSendEmailVerifyCode = () => {
     // 替换为真实的发信后台:
     axios.post('/api/sms/send-auth', { email: regEmail }).then(() => {
       alert('真实校验验证码已下发至您的邮箱，请注意查收！');
     });
   };
   ```

### 第三步：由服务器端生成 PDF 代替浏览器原生打印（可选）
虽然目前系统采用了尖端的前端 Canvas + HTML CSS 准考证/合格证书的渲染框架，但您也可以在二次开发中，利用前端打包好的 `Student` 数据及裁剪坐标（`cropX`, `cropY`, `zoom`, `rotate`），在后端通过 Java (iText / PDFBox) 或 Node.js (Puppeteer) 重新绘制高清准考证并提供一键导出为矢量 PDF 下载，彻底保障防伪系数。

---

## 🎨 视觉美学设计基调

本系统彻底重组了常见的生硬布局，采用更具人文温度的 UI 艺术设计规范：
* **经典帝国黄 (Classic Theme)**：金质双外框、尊荣典雅，适用于结业证书。
* **极简科学蓝 (Modern Theme)**：科技感冷色边缘，适用于高新技术、数字证书。
* **中式瑞祥正红 (Chinese Theme)**：朱砂红印、回形边框，常用于国内行业工种考核。
* **奢华黑金风 (Charcoal Theme)**：哑光墨黑衬底、烫金字体，呈现尊享学术品味。
* **防伪浮雕水印 (Watermark)**：支持自定义平铺文本和极光级别的微量半透明占比微调，确保复印无效，在极低对比度下仍可追溯纸张原貌。
