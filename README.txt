1. 启动数据库 (Docker)
打开 Windows 上的 Docker Desktop，确保它显示为绿色运行状态。
在项目根目录（有 docker-compose.yml 的地方）打开 PowerShell 或 Git Bash，运行：
docker-compose up -d
输入 docker ps 确认 mern-mongo 和 mern-redis 都在运行。
2. 安装依赖并启动后端 (Server)
进入 server 目录：
cd server
npm install
npm run dev
注意：如果 Windows 提示防火墙拦截，请点击“允许访问”。
3. 启动异步进程 (Worker)
另外开一个终端窗口，进入 server 目录：
node worker.js
4. 安装依赖并启动前端 (Client)
再开一个终端窗口，进入 client 目录：
npm install
npm run dev
四、 可能遇到的 Windows 特有坑（避坑指南）
端口冲突 (5000/5001):
Windows 有时也会占用 5000 端口。如果你在 Mac 上改成了 5001，在 Windows 上通常可以直接使用。
Localhost 连接问题:
如果网页打不开，尝试在 App.jsx 和 server/index.js 中把 localhost 换成 127.0.0.1。
脚本运行策略错误:
如果在运行 npm run dev 时报错“因为在此系统上禁止运行脚本”，请以管理员身份打开 PowerShell，输入：
code
Powershell
set-ExecutionPolicy RemoteSigned
然后输入 Y 回车。
MongoDB 数据丢失:
因为 Docker 的 Volume（数据卷）在 Windows 和 Mac 上存储位置不同。迁移后，你之前在 Mac 上存的测试数据会“消失”，你需要在 Windows 上重新注册和记账。