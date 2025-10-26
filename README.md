# Snake Web 贪吃蛇游戏

## 项目简介
Snake Web 是基于 React + TypeScript + Vite 的网页版贪吃蛇游戏，实现了响应式布局、难度及音效设置、移动端触控与虚拟按键等功能，便于在浏览器中体验经典玩法。

## 快速开始
```bash
git clone <your-repo>
cd snake-web
npm install
npm run dev
```

## 功能特性
- 游戏循环、碰撞检测与随机食物生成
- 难度（轻松/标准/狂热）与障碍物支持
- 本地存储最高分，实时分数显示
- 移动端触控滑动与虚拟按键，桌面键鼠输入
- 音效开关（需替换 `public/assets/sounds` 中音效文件）

## 项目结构
```
src/
  main.tsx
  modules/
    app/App.tsx
    game/
      GameContext.tsx
      GameCanvas.tsx
      hooks...
    control/
    layout/
    score/
    settings/
  styles/
```

## 测试
```bash
npm run test
```

## 部署
```bash
npm run build
npm run preview
```
