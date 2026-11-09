@echo off
REM ============================================================
REM 姓名：【沈明伟】 | 学号：【24001010108】 |
REM 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
REM 作用：启动本项目后端服务（Node.js + Express，端口 8108）
REM ============================================================
chcp 65001 >nul
title 科技资讯全栈平台 - 后端服务（沈明伟 24001010108）

echo ============================================================
echo   科技资讯全栈平台 - 后端服务启动脚本
echo   姓名：沈明伟    学号：24001010108    端口：8108
echo ============================================================
echo.

REM 切换到脚本所在目录下的 backend
cd /d "%~dp0backend"

REM 校验 node 环境
where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 24 及以上版本。
  pause
  exit /b 1
)

REM 校验依赖是否已安装
if not exist "node_modules" (
  echo [提示] 未发现 node_modules，正在使用 cnpm 安装依赖...
  call cnpm i
  if errorlevel 1 (
    echo [提示] cnpm 安装失败，改用 npm 安装依赖...
    call npm i
  )
)

echo [信息] 正在启动后端服务，请勿关闭本窗口...
echo.
node app.js

echo.
echo [信息] 后端服务已停止。
pause
