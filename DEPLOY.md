# iPhone 安装教程（小白版）

按照下面的步骤操作，大约 5 分钟就能把应用装到你的 iPhone 主屏幕上。

---

## 第一步：创建 GitHub 仓库

1. 在电脑浏览器打开 https://github.com 并登录
2. 点击右上角 **+** → **New repository**
3. 填写：
   - Repository name：`cr-assistant`（可以随便取，但要记住）
   - 选择 **Public**（公开，免费）
   - 勾选 **Add a README file**
4. 点击 **Create repository**

---

## 第二步：上传文件

1. 进入刚创建的仓库页面
2. 点击 **Add file** → **Upload files**
3. 打开本项目的 `mobile` 文件夹
4. **全选里面的所有文件和文件夹**（包括 `.github`、`assets`、`css`、`js`、`index.html`、`manifest.webmanifest`、`sw.js` 等）
   - 注意：`.github` 是隐藏文件夹，Windows 资源管理器中需在"查看"里勾选"隐藏的项目"才能看到
5. 拖到 GitHub 的上传页面
6. 点击底部 **Commit changes**

> 提示：`serve.py` 可以不上传，它只是本地调试用的。

---

## 第三步：启用 GitHub Pages

1. 在仓库页面点击 **Settings**（顶部菜单最右边）
2. 左侧菜单点击 **Pages**
3. 在 **Build and deployment** 下：
   - Source 选择 **GitHub Actions**
4. 完成！GitHub 会自动部署你的应用

等待 1-2 分钟，刷新 Pages 页面，顶部会出现绿色提示，类似：

```
Your site is live at https://你的用户名.github.io/cr-assistant/
```

**把这个网址复制下来。**

---

## 第四步：在 iPhone 上安装

1. 用 iPhone 打开 **Safari** 浏览器（必须用 Safari，不能用微信或 Chrome）
2. 访问刚才复制的网址
3. 页面打开后，点击浏览器底部的 **分享按钮**（方框向上箭头图标）
4. 在弹出的菜单中找到并点击 **添加到主屏幕**
5. 名称可以改成"CR助手"，点击右上角**添加**

现在回到 iPhone 主屏幕，你会看到一个新的 APP 图标！点击它就能全屏使用，和原生 APP 一模一样。

---

## 第五步：开始使用

1. 打开 APP，点击"开始使用"
2. 允许摄像头权限
3. 点击右上角齿轮图标进入设置
4. 点击"重新校准屏幕"，依次点击电脑屏幕上游戏画面的四个角
5. 在"我的卡组"中选择你使用的 8 张卡牌
6. 在"卡牌模板"中上传你从游戏截图中裁剪的手牌图片（文件名用卡牌名，如 `骑士.png`）
7. 返回主界面，进入对战，绿色圆圈会标记推荐出牌位置

---

## 常见问题

**Q: 打开网址显示 404？**
A: 等待 2 分钟让 GitHub 部署完成，或检查仓库 Settings → Pages 是否显示绿色的 "Your site is live"。

**Q: iPhone 提示无法连接摄像头？**
A: 必须用 Safari 打开，且网址必须是 https（GitHub Pages 默认就是 https）。在 设置 → Safari → 相机 中确认允许。

**Q: 添加到主屏幕后图标是空白的？**
A: 删除主屏幕图标，在 Safari 中重新打开网页，再次"添加到主屏幕"。

**Q: 以后我改了代码怎么更新？**
A: 重新上传修改过的文件到 GitHub，Actions 会自动部署，iPhone 上刷新页面即可（PWA 会在后台自动更新）。

**Q: 卡牌模板怎么制作？**
A: 在电脑上截取游戏底部手牌区域，用画图工具把每张牌单独裁剪成正方形 PNG，文件名与卡牌名一致（如 `巨人.png`、`火球.png`），通过设置页面上传即可。

---

## 文件更新后如何同步到手机

PWA 会自动检测更新。如果手机上没看到最新版本：
1. 在 Safari 中打开网址
2. 下拉刷新页面
3. 关闭后台 APP 后重新打开
