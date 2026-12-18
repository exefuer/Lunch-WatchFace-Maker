# Lunch 表盘工坊

![预览](preview.png)

一个跑在浏览器里的 Lunch 表盘编辑器，操作逻辑参考 Figma：默认是一张空表盘，左侧组件栏把控件拖进画布，选中后右侧改坐标、字号、字体、颜色，最后导出 PNG 或可直接编译的 Android 布局。

界面按 Material Design 3 基线主题搭建：紫色 primary、surface 容器层级、Roboto 字体、
4/8/12/28 的圆角体系，按钮分 filled / tonal / outlined / text，开关和分段按钮都用 M3 规格。

参考项目：[dudu-cyan/Lunch](https://github.com/dudu-cyan/Lunch)

## 打开

直接双击 `index.html`，无需构建、无需联网、没有第三方依赖。

首次打开会弹出使用说明（四步流程），关掉后不再自动显示；右上角「怎么用」可以随时再打开。

地址栏小彩蛋：`#round` 进入圆形预览，`#export` 直接打开导出面板。

## 怎么用

1. **加控件**：从左侧把「时间 / 电量 / 步数 / 日期 / 星期 / 文本 / 弧形文字 / 时针 / 分针 / 秒针 / 电量图标 / 步数图标 / 装饰 / 图片 / 分割线」拖到画布上，或直接点击组件（默认放在画布中心）。
2. **摆位置**：拖动控件移动，靠近画布中线会自动吸附并显示参考线；选中后用方向键 1px 微调（`Shift` + 方向键 10px）。
3. **绳子**：选中控件后，框四边的蓝色圆点是「结」——点一下就从那条边垂直拉一条绳子到画布边缘，标出这条边的边距（如 70 / 87）；绳子会自动绑在这个结上，控件移动、居中、改尺寸时跟着走；再点一次圆点或双击绳子可以删除。
4. **改属性**：右侧面板可以改 X / Y、字号、字距、颜色、层级；图标类可以改尺寸，分割线可以改长度和粗细。
5. **弧形文字**：可以切换「上弧 / 下弧」、调「弧度半径」控制弯曲程度；勾选「显示时间」后直接显示实时时间，否则用自定义内容。导出成自定义控件 `ArcTextView`。
6. **指针**：「时针 / 分针 / 秒针」默认在表盘中心，右侧可调长度、粗细、颜色。指针绕自身中心旋转，按当前时间实时转动；导出成自定义控件 `HandView`，秒针在 Java 里会自动每秒刷新。
7. **字体**：选中文字控件 → 字体 → 上传 `.ttf / .otf / .woff`，立即在画布上预览。字体只用于预览，不会打进导出工程——需要自己把字体文件放进 `app/src/main/assets/fonts/`（生成代码里的 `applyFont` 会引用它）。
8. **表盘尺寸**：没选中控件时，右侧面板可以在 320 / 360 / 390 / 454 / 466 之间切换，也可以自定义 W / H。
9. **对称布局**：选中控件后点「水平居中 / 垂直居中」，画布两侧会出现双向尺寸线（间距相等），导出的 XML 用两端约束 + `bias="0.5"` 定位，换分辨率也保持对称。
10. **背景**：纯色、线性渐变（双色 + 角度）、图片（自动压缩后存在浏览器里）。
11. **快捷键**：`Delete` 删除、`Ctrl+D` 复制、`Ctrl+Z` 撤销、`Ctrl+Shift+Z` 重做、`Esc` 取消选择。
12. **导出**：`下载 PNG` 按画布尺寸 ×3 出图；`导出工程` 出 `watchface_config.xml`、`layout_watchface.xml`、`WatchFaceImpl.java`、渐变背景 drawable 和接入步骤。
13. **打包 APK**：右上角「打包 APK」→ 选择 keystore、填别名和密码 → 生成完整 Gradle 工程 `.zip`（内置 `build.bat` 和兼容旧名字的 `一键构建.bat`；含签名配置、`watchface-dev-utils` 模块和素材）。密码按 Base32 + Base64 编码写进工程，构建时在本地解码；网页不上传任何文件。静态网页不能直接编译 APK，但解压工程后双击 `build.bat` 即可：脚本会先检测 Java（要求 21+），没有就静默下载 Microsoft OpenJDK 21 到 `.jdk`；再静默下载 Android commandlinetools（整理成 `.android-sdk\cmdline-tools\latest`）、自动接受许可证并安装 `platform-tools`、`build-tools;34.0.0`、`platforms;android-34`；最后调用 `gradlew.bat assembleDebug` 输出 `app/build/outputs/apk/debug/app-debug.apk`。全程不打开浏览器、不需要管理员权限、不改系统环境变量、不需要 Android Studio；首次约几百 MB，之后复用 `.jdk` 和 `.android-sdk`。下载源和国内镜像开关（`USE_MIRROR` / `JDK_MIRROR_URL` / `CMDLINE_MIRROR_URL`）放在 `build.bat` 顶部。
14. **主题 × 昼夜**：右上角分成两个独立控件——「Material / Miuix」主题（Miuix 来自 https://bmbxwbh.github.io/miuix-console/ 的 HyperOS 设计令牌）和「白天 / 黑夜」太阳月亮开关。两者自由组合（2 主题 × 2 模式），选择保存在本地。主题只作用于编辑界面，不影响表盘本身。
15. **启动器识别**：表盘必须和 Lunch 启动器共享 UID 才能被识别，所以打包默认用「Lunch 社区签名」（开源仓库里的公共 keystore，manifest 里带 `android:sharedUserId`）。用自己的 keystore 时不会写 sharedUserId，可能装得上但启动器看不到；遇到这种情况换回社区签名重新打包。

## 应用包名

没选中控件时，右侧「应用包名」可以填自己的包名（如 `com.example.watchface`）。导出的
`WatchFaceImpl.java` / `ArcTextView.java` 的 package、`watchface_config.xml` 的 watchface 属性、
布局里 ArcTextView 的全限定类名都会自动用它，不用再手改。

## 坐标 → XML

画布尺寸可调（默认 320 × 320），1 画布像素 = 1dp。控件导出成 **ConstraintLayout** 里的子 View：

```xml
<androidx.constraintlayout.widget.ConstraintLayout
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <!-- 未居中：constraint + margin 定位 -->
    <TextView
        android:id="@+id/tv_battery_1"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginStart="26dp"
        android:layout_marginTop="24dp"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent"
        android:text="86%" />

    <!-- 居中：两端约束 + bias -->
    <TextView
        android:id="@+id/tv_time_1"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintHorizontal_bias="0.5"
        app:layout_constraintTop_toTopOf="parent"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintVertical_bias="0.5"
        android:text="12:00" />
</androidx.constraintlayout.widget.ConstraintLayout>
```

- 居中的轴 → 两端约束 + `bias="0.5"`，不生成 margin，换分辨率依然对称
- 未居中的轴 → `constraintStart/Top` + `marginStart/Top`，对应右侧面板的 X / Y
- 工程里需要 `implementation("androidx.constraintlayout:constraintlayout:2.1.4")`

## 字体与图片

- **字体**：在右侧面板上传 `.ttf / .otf / .woff` 后立即预览。字体只在浏览器里用，不会被打包；
  导出后把字体文件放进 `app/src/main/assets/fonts/`，生成的 Java 会调用
  `applyFont(tvTime1, "fonts/xxx.ttf")`（内部是 `Typeface.createFromAsset`）。
  没放字体文件时会回退系统字体，不会崩溃。
- **图片**：`preview.png`、`battery.png`、`steps.png` 等需要自己放进 `res/drawable/`，文件名全小写；
  导出面板的「素材说明」标签会按当前设计列出全部需要的文件。
- **图片组件**：在右侧面板上传 PNG（保留透明通道，最大 512px），画布立即预览；
  导出成 `ImageView`，图片按控件 id 命名（如 `iv_image_1.png`）放进 `res/drawable/`。
- **背景图**：用图片背景时，导出面板会多一条提示，点「下载裁切图」即可得到按画布比例 cover 裁切、
  3 倍分辨率的 `face_bg.png`，直接放进 `res/drawable/` 就能用。

## 目录

```
index.html        页面结构
css/style.css     界面样式
js/face.js        画布渲染（字体、图标、装饰、背景）
js/codegen.js     导出 XML / Java / 步骤
js/app.js         状态、拖拽、属性面板、历史记录、导出 PNG
```

## 和 Lunch 表盘的关系

Lunch 的表盘是一个 Android View（`WatchFace extends FrameLayout`）：启动器扫描 `com.dudu.wearlauncher.WATCHFACE` 的 intent-filter，读取 `res/xml/watchface_config.xml`，再反射实例化 `WatchFaceImpl`。导出的文件结构与仓库里的 `watchface-example` 一致，替换包名后即可编译。

> 导出前记得把包名 `com.dudu.watchface.mine` 改成自己工程的包名，并同步修改 `watchface_config.xml` 的 `watchface` 属性，否则 Lunch 找不到表盘。
