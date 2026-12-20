/* ============================================================
   Lunch 表盘工坊 — 本地 APK 工程打包器
   纯浏览器运行，不上传任何文件。
   ============================================================ */

(function (global) {
  'use strict';

  /* ---------- Base32 / Base64（只做编码混淆，不是加密） ---------- */

  const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

  function utf8(str) { return new TextEncoder().encode(String(str)); }

  function base32Encode(bytes) {
    let bits = 0;
    let value = 0;
    let out = '';
    for (let i = 0; i < bytes.length; i++) {
      value = (value << 8) | bytes[i];
      bits += 8;
      while (bits >= 5) {
        out += B32[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) out += B32[(value << (5 - bits)) & 31];
    return out;
  }

  function base64Bytes(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }

  // 明文 -> base32 字符串 -> 再 base64
  function encodeSecret(str) {
    return base64Bytes(utf8(base32Encode(utf8(str))));
  }

  /* ---------- ZIP（store，无压缩） ---------- */

  const CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function zip(files) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;

    files.forEach(function (file) {
      const name = enc.encode(file.name);
      const data = file.data;
      const crc = crc32(data);
      const size = data.length;

      const local = new Uint8Array(30 + name.length);
      const dv = new DataView(local.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true);
      dv.setUint16(10, 0, true);
      dv.setUint16(12, 0x21, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, size, true);
      dv.setUint32(22, size, true);
      dv.setUint16(26, name.length, true);
      dv.setUint16(28, 0, true);
      local.set(name, 30);

      parts.push(local, data);

      const cd = new Uint8Array(46 + name.length);
      const dv2 = new DataView(cd.buffer);
      dv2.setUint32(0, 0x02014b50, true);
      dv2.setUint16(4, 20, true);
      dv2.setUint16(6, 20, true);
      dv2.setUint16(8, 0x0800, true);
      dv2.setUint16(10, 0, true);
      dv2.setUint16(12, 0, true);
      dv2.setUint16(14, 0x21, true);
      dv2.setUint32(16, crc, true);
      dv2.setUint32(20, size, true);
      dv2.setUint32(24, size, true);
      dv2.setUint16(28, name.length, true);
      dv2.setUint32(42, offset, true);
      cd.set(name, 46);
      central.push(cd);

      offset += local.length + size;
    });

    let cdSize = 0;
    central.forEach(function (cd) { cdSize += cd.length; });

    const end = new Uint8Array(22);
    const dv3 = new DataView(end.buffer);
    dv3.setUint32(0, 0x06054b50, true);
    dv3.setUint16(8, files.length, true);
    dv3.setUint16(10, files.length, true);
    dv3.setUint32(12, cdSize, true);
    dv3.setUint32(16, offset, true);

    const total = offset + cdSize + 22;
    const out = new Uint8Array(total);
    let pos = 0;
    parts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    central.forEach(function (cd) { out.set(cd, pos); pos += cd.length; });
    out.set(end, pos);
    return out;
  }

  /* ---------- 工具 ---------- */

  function text(str) { return utf8(str); }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function dataUrlBytes(url) {
    const base64 = String(url).split(',')[1] || '';
    const bin = atob(base64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function facePng(state) {
    const d = global.LunchFace.dims(state);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(d.w));
    canvas.height = Math.max(1, Math.round(d.h));
    const g = canvas.getContext('2d');
    global.LunchFace.draw(g, state, new Date(), 0);
    return dataUrlBytes(canvas.toDataURL('image/png'));
  }

  function placeholder(kind) {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const g = c.getContext('2d');
    g.strokeStyle = '#FFFFFF';
    g.fillStyle = '#FFFFFF';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (kind === 'battery') {
      g.strokeRect(16, 30, 56, 36);
      g.fillRect(74, 42, 7, 12);
      g.fillRect(22, 36, 30, 24);
    } else if (kind === 'charging') {
      g.beginPath();
      g.moveTo(52, 14); g.lineTo(34, 52); g.lineTo(48, 52); g.lineTo(42, 82);
      g.lineTo(64, 44); g.lineTo(50, 44); g.closePath();
      g.fill();
    } else if (kind === 'steps') {
      g.beginPath();
      g.arc(38, 34, 10, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(36, 48); g.lineTo(32, 76); g.moveTo(36, 58); g.lineTo(56, 48);
      g.stroke();
    } else {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 4;
        const r = i % 2 ? 12 : 30;
        g.lineTo(48 + Math.cos(a) * r, 48 + Math.sin(a) * r);
      }
      g.closePath();
      g.fill();
    }
    return dataUrlBytes(c.toDataURL('image/png'));
  }

  /* ---------- 工程模板 ---------- */

  function settingsGradle(pkg) {
    return [
      'pluginManagement {',
      '    repositories {',
      '        google()',
      '        mavenCentral()',
      '        gradlePluginPortal()',
      '    }',
      '}',
      'dependencyResolutionManagement {',
      '    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)',
      '    repositories {',
      '        google()',
      '        mavenCentral()',
      '    }',
      '}',
      'rootProject.name = "' + pkg.split('.').pop() + '"',
      'include(":app")',
      'include(":watchface-dev-utils")',
      ''
    ].join('\n');
  }

  function rootGradle() {
    return [
      'plugins {',
      '    id("com.android.application") version "8.7.0" apply false',
      '    id("com.android.library") version "8.7.0" apply false',
      '}',
      ''
    ].join('\n');
  }

  function gradleProps() {
    return [
      'org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8',
      'android.useAndroidX=true',
      'android.nonTransitiveRClass=true',
      'android.overridePathCheck=true',
      ''
    ].join('\n');
  }

  function appGradle(pkg, versionName, versionCode) {
    return [
      'import java.util.Base64',
      'import java.util.Properties',
      'import java.io.ByteArrayOutputStream',
      '',
      'plugins {',
      '    id("com.android.application")',
      '}',
      '',
      '// Base32 + Base64 解码（构建时在本地还原 keystore 密码）',
      'fun decodeB32(s: String): ByteArray {',
      '    val alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"',
      '    val out = ByteArrayOutputStream()',
      '    var buffer = 0',
      '    var bits = 0',
      '    for (c in s) {',
      '        val v = alphabet.indexOf(c)',
      '        if (v < 0) continue',
      '        buffer = (buffer shl 5) or v',
      '        bits += 5',
      '        if (bits >= 8) {',
      '            bits -= 8',
      '            out.write((buffer shr bits) and 0xFF)',
      '        }',
      '    }',
      '    return out.toByteArray()',
      '}',
      '',
      'fun decodeKey(v: String): String {',
      '    return String(decodeB32(String(Base64.getDecoder().decode(v), Charsets.UTF_8)), Charsets.UTF_8)',
      '}',
      '',
      'val keystorePropsFile = rootProject.file("keystore.properties")',
      'val keystoreProps = Properties().apply {',
      '    if (keystorePropsFile.exists()) keystorePropsFile.inputStream().use { load(it) }',
      '}',
      '',
      'android {',
      '    namespace = "' + pkg + '"',
      '    compileSdk = 34',
      '    buildToolsVersion = "34.0.0"',
      '',
      '    defaultConfig {',
      '        applicationId = "' + pkg + '"',
      '        minSdk = 24',
      '        targetSdk = 33',
      '        versionCode = ' + versionCode,
      '        versionName = "' + versionName.replace(/"/g, '') + '"',
      '    }',
      '',
      '    compileOptions {',
      '        sourceCompatibility = JavaVersion.VERSION_11',
      '        targetCompatibility = JavaVersion.VERSION_11',
      '    }',
      '',
      '    signingConfigs {',
      '        create("release") {',
      '            if (keystorePropsFile.exists()) {',
      '                storeFile = rootProject.file(keystoreProps.getProperty("storeFile"))',
      '                storePassword = decodeKey(keystoreProps.getProperty("storePasswordEnc"))',
      '                keyAlias = decodeKey(keystoreProps.getProperty("keyAliasEnc"))',
      '                keyPassword = decodeKey(keystoreProps.getProperty("keyPasswordEnc"))',
      '            }',
      '        }',
      '    }',
      '',
      '    buildTypes {',
      '        debug {',
      '            // debug 包也用同一把 keystore 签名，保证 sharedUserId 与启动器一致',
      '            if (keystorePropsFile.exists()) {',
      '                signingConfig = signingConfigs.getByName("release")',
      '            }',
      '        }',
      '        release {',
      '            isMinifyEnabled = false',
      '            signingConfig = signingConfigs.getByName("release")',
      '        }',
      '    }',
      '}',
      '',
      'dependencies {',
      '    implementation(project(":watchface-dev-utils"))',
      '    implementation("androidx.constraintlayout:constraintlayout:2.1.4")',
      '}',
      ''
    ].join('\n');
  }

  function libGradle() {
    return [
      'plugins {',
      '    id("com.android.library")',
      '}',
      '',
      'android {',
      '    namespace = "com.dudu.wearlauncher"',
      '    compileSdk = 34',
      '    buildToolsVersion = "34.0.0"',
      '    defaultConfig {',
      '        minSdk = 19',
      '    }',
      '    compileOptions {',
      '        sourceCompatibility = JavaVersion.VERSION_11',
      '        targetCompatibility = JavaVersion.VERSION_11',
      '    }',
      '}',
      ''
    ].join('\n');
  }

  function manifest(pkg, appName, shared) {
    const head = [
      '<?xml version="1.0" encoding="utf-8"?>',
      '<manifest xmlns:android="http://schemas.android.com/apk/res/android"',
      '    xmlns:tools="http://schemas.android.com/tools"'
    ];
    if (shared) head[head.length - 1] += ' android:sharedUserId="com.dudu.wearlauncher"';
    return head.concat([
      '>',
      '',
      '    <application',
      '        android:allowBackup="true"',
      '        android:label="' + appName + '"',
      '        android:supportsRtl="true"',
      '        android:theme="@android:style/Theme.DeviceDefault.NoActionBar.Fullscreen"',
      '        tools:targetApi="31">',
      '        <activity',
      '            android:name=".StubActivity"',
      '            android:exported="true">',
      '            <intent-filter>',
      '                <action android:name="com.dudu.wearlauncher.WATCHFACE" />',
      '                <category android:name="android.intent.category.DEFAULT" />',
      '            </intent-filter>',
      '        </activity>',
      '    </application>',
      '</manifest>',
      ''
    ]).join('\n');
  }

  function stubActivity(pkg) {
    return [
      'package ' + pkg + ';',
      '',
      'import android.app.Activity;',
      '',
      'public class StubActivity extends Activity {',
      '}',
      ''
    ].join('\n');
  }

  function devManifest() {
    return [
      '<manifest xmlns:android="http://schemas.android.com/apk/res/android">',
      '    <uses-sdk android:minSdkVersion="19" />',
      '</manifest>',
      ''
    ].join('\n');
  }

  const WATCH_FACE_JAVA = [
    'package com.dudu.wearlauncher.model;',
    '',
    'import android.content.Context;',
    'import android.util.AttributeSet;',
    'import android.widget.FrameLayout;',
    '',
    'public abstract class WatchFace extends FrameLayout {',
    '',
    '    public WatchFace(Context context) {',
    '        this(context, null);',
    '    }',
    '',
    '    public WatchFace(Context context, AttributeSet attributeSet) {',
    '        this(context, attributeSet, 0);',
    '    }',
    '',
    '    public WatchFace(Context context, AttributeSet attributeSet, int i) {',
    '        super(context, attributeSet, i);',
    '        initView();',
    '    }',
    '',
    '    public void initView() {',
    '    }',
    '',
    '    public void onWatchfaceVisibilityChanged(boolean isVisible) {',
    '    }',
    '',
    '    public void onScreenStateChanged(boolean isScreenOn) {',
    '    }',
    '',
    '    public void updateBattery(int i, int batteryStatus) {',
    '    }',
    '',
    '    public void updateStep(int i) {',
    '    }',
    '',
    '    public void updateTime() {',
    '    }',
    '}',
    ''
  ].join('\n');

  const ILOG_JAVA = [
    'package com.dudu.wearlauncher.utils;',
    '',
    'import android.util.Log;',
    'import com.blankj.utilcode.util.FileIOUtils;',
    'import java.io.File;',
    '',
    'public class ILog {',
    '    public static void v(String msg) { Log.v(getCallerName(), msg); }',
    '    public static void d(String msg) { Log.d(getCallerName(), msg); }',
    '    public static void i(String msg) { Log.i(getCallerName(), msg); }',
    '    public static void w(String msg) { Log.w(getCallerName(), msg); }',
    '    public static void e(String msg) { Log.e(getCallerName(), msg); }',
    '',
    '    public static void writeThrowableToFile(Throwable throwable, File file) {',
    '        FileIOUtils.writeFileFromString(file, throwable.getMessage() + "\\n");',
    '        StackTraceElement[] elements = throwable.getStackTrace();',
    '        StringBuilder sb = new StringBuilder();',
    '        for (StackTraceElement element : elements) {',
    '            sb.append(element);',
    '            sb.append("\\n");',
    '        }',
    '        FileIOUtils.writeFileFromString(file, sb.toString(), true);',
    '    }',
    '',
    '    private static String getCallerName() {',
    '        StackTraceElement st = Thread.currentThread().getStackTrace()[4];',
    '        return st.getClassName() + "." + "[Line:" + st.getLineNumber() + "]";',
    '    }',
    '}',
    ''
  ].join('\n');

  const SCREEN_UTILS_JAVA = [
    'package com.dudu.wearlauncher.utils;',
    '',
    'import android.content.Context;',
    'import android.content.SharedPreferences;',
    'import android.content.res.Configuration;',
    '',
    'public class ScreenUtils {',
    '    public static boolean isRoundScreen(Context context) {',
    '        SharedPreferences sp = context.getSharedPreferences("config", Context.MODE_PRIVATE);',
    '        String screenType = sp.getString("screen_type", "unknown");',
    '        Configuration cfg = new Configuration();',
    '        if (screenType.equals("unknown")) return cfg.isScreenRound();',
    '        return screenType.equals("round");',
    '    }',
    '}',
    ''
  ].join('\n');

  const BUILD_BAT = [
    "@echo off",
    "chcp 65001 >nul",
    "setlocal enabledelayedexpansion",
    "",
    "rem ============================================================",
    "rem  Lunch 表盘 - 一键构建 APK",
    "rem  首次运行会把 JDK 21 和 Android SDK 准备到本目录（.jdk / .android-sdk）",
    "rem  不需要管理员权限，不写入系统环境变量，不打开浏览器，不依赖 Android Studio",
    "rem ============================================================",
    "",
    "rem ========== 可配置项（下载源 / 版本） ==========",
    "rem USE_MIRROR=1 时优先使用下面的镜像地址；镜像地址请填 zip 直链",
    "set \"USE_MIRROR=0\"",
    "set \"JDK_URL=https://aka.ms/download-jdk/microsoft-jdk-21-windows-x64.zip\"",
    "set \"JDK_MIRROR_URL=\"",
    "set \"CMDLINE_URL=https://dl.google.com/android/repository/commandlinetools-win-15859902_latest.zip\"",
    "set \"CMDLINE_MIRROR_URL=\"",
    "set \"REQUIRED_MIN_VERSION=21\"",
    "set \"BUILD_TOOLS_VERSION=34.0.0\"",
    "set \"PLATFORM_VERSION=android-34\"",
    "",
    "rem ========== 内部变量（一般无需修改） ==========",
    "set \"ROOT=%~dp0\"",
    "if \"%ROOT:~-1%\"==\"\\\" set \"ROOT=%ROOT:~0,-1%\"",
    "set \"PS=%SystemRoot%\\System32\\WindowsPowerShell\\v1.0\\powershell.exe\"",
    "set \"LOG=%ROOT%\\.build.log\"",
    "set \"JDK_HOME_DIR=%ROOT%\\.jdk\"",
    "set \"SDK_ROOT=%ROOT%\\.android-sdk\"",
    "set \"SDKMANAGER=%SDK_ROOT%\\cmdline-tools\\latest\\bin\\sdkmanager.bat\"",
    "set \"YES_FILE=%SDK_ROOT%\\yes.txt\"",
    "set \"VER_FILE=%TEMP%\\lunch-java-version.txt\"",
    "set \"SYS_JAVA_HOME=%JAVA_HOME%\"",
    "set \"JAVA_HOME=\"",
    "set \"JAVA_OK=\"",
    "set \"JDK_DIR=\"",
    "set \"NOTICE_SHOWN=\"",
    "cd /d \"%ROOT%\"",
    "",
    "> \"%LOG%\" echo [build] %DATE% %TIME%",
    "echo ============================================================",
    "echo   Lunch 表盘 - 一键构建 APK",
    "echo ============================================================",
    "echo.",
    "",
    "if not exist \"%PS%\" (",
    "  echo [错误] 找不到 Windows PowerShell：%PS%",
    "  echo 请在 Windows 10 / 11 上运行本脚本。",
    "  goto :fail",
    ")",
    "",
    "if not exist \"%ROOT%\\gradlew.bat\" (",
    "  echo [错误] 没有找到 gradlew.bat。",
    "  echo 请先把 ZIP 完整解压到一个文件夹，再双击解压出来的 build.bat。",
    "  echo 不要在压缩包预览窗口里直接运行。",
    "  goto :fail",
    ")",
    "",
    "if \"%USE_MIRROR%\"==\"1\" if not defined JDK_MIRROR_URL (",
    "  echo [错误] USE_MIRROR=1，但脚本顶部的 JDK_MIRROR_URL 为空。",
    "  echo 请填写 JDK 镜像地址，或者把 USE_MIRROR 改回 0。",
    "  goto :fail",
    ")",
    "if \"%USE_MIRROR%\"==\"1\" if not defined CMDLINE_MIRROR_URL (",
    "  echo [错误] USE_MIRROR=1，但脚本顶部的 CMDLINE_MIRROR_URL 为空。",
    "  echo 请填写 Android commandlinetools 镜像地址，或者把 USE_MIRROR 改回 0。",
    "  goto :fail",
    ")",
    "",
    "rem ============================================================",
    "rem 1. 检测 Java",
    "rem ============================================================",
    "echo [1/9] 检测 Java，要求版本 %REQUIRED_MIN_VERSION% 及以上...",
    "",
    "rem 1) 脚本目录下的便携 JDK",
    "if exist \"%JDK_HOME_DIR%\" (",
    "  for /d %%D in (\"%JDK_HOME_DIR%\\jdk-*\") do (",
    "    if exist \"%%D\\bin\\java.exe\" set \"JDK_DIR=%%D\"",
    "  )",
    ")",
    "if defined JDK_DIR (",
    "  call :checkJava \"!JDK_DIR!\\bin\\java.exe\"",
    "  if defined JAVA_MAJOR_NUM if !JAVA_MAJOR_NUM! GEQ %REQUIRED_MIN_VERSION% (",
    "    set \"JAVA_HOME=!JDK_DIR!\"",
    "    set \"PATH=!JDK_DIR!\\bin;!PATH!\"",
    "    set \"JAVA_OK=1\"",
    "    echo [i] 复用便携 JDK：!JDK_DIR!，Java !JAVA_MAJOR!",
    "  )",
    ")",
    "",
    "rem 2) 系统环境变量 / PATH 里的 Java",
    "if not defined JAVA_OK (",
    "  set \"SYS_JAVA=\"",
    "  if defined SYS_JAVA_HOME if exist \"!SYS_JAVA_HOME!\\bin\\java.exe\" set \"SYS_JAVA=!SYS_JAVA_HOME!\\bin\\java.exe\"",
    "  if not defined SYS_JAVA (",
    "    for /f \"delims=\" %%J in ('where java 2^>nul') do if not defined SYS_JAVA set \"SYS_JAVA=%%~J\"",
    "  )",
    "  if defined SYS_JAVA (",
    "    call :checkJava \"!SYS_JAVA!\"",
    "    if defined JAVA_MAJOR_NUM if !JAVA_MAJOR_NUM! GEQ %REQUIRED_MIN_VERSION% (",
    "      for %%F in (\"!SYS_JAVA!\") do set \"SYS_JAVA_BIN=%%~dpF\"",
    "      set \"PATH=!SYS_JAVA_BIN!;!PATH!\"",
    "      for %%H in (\"!SYS_JAVA_BIN!..\") do set \"SYS_JAVA_ROOT=%%~fH\"",
    "      if exist \"!SYS_JAVA_ROOT!\\bin\\java.exe\" set \"JAVA_HOME=!SYS_JAVA_ROOT!\"",
    "      set \"JAVA_OK=1\"",
    "      echo [i] 复用系统 Java：!SYS_JAVA!，Java !JAVA_MAJOR!",
    "    )",
    "  )",
    ")",
    "",
    "rem 3) 已安装 Android Studio 的话，可以复用它自带的 JBR",
    "if not defined JAVA_OK (",
    "  if exist \"%ProgramFiles%\\Android\\Android Studio\\jbr\\bin\\java.exe\" (",
    "    call :checkJava \"%ProgramFiles%\\Android\\Android Studio\\jbr\\bin\\java.exe\"",
    "    if defined JAVA_MAJOR_NUM if !JAVA_MAJOR_NUM! GEQ %REQUIRED_MIN_VERSION% (",
    "      set \"JAVA_HOME=%ProgramFiles%\\Android\\Android Studio\\jbr\"",
    "      set \"PATH=!JAVA_HOME!\\bin;!PATH!\"",
    "      set \"JAVA_OK=1\"",
    "      echo [i] 复用 Android Studio 自带 JDK，Java !JAVA_MAJOR!",
    "    )",
    "  )",
    ")",
    "",
    "rem ============================================================",
    "rem 2/3. 没有合适的 Java：下载并解压 Microsoft OpenJDK 21",
    "rem ============================================================",
    "if not defined JAVA_OK (",
    "  echo [2/9] 未找到 Java %REQUIRED_MIN_VERSION%+，开始下载 Microsoft OpenJDK 21 ZIP...",
    "  call :notice",
    "  if not exist \"%JDK_HOME_DIR%\" mkdir \"%JDK_HOME_DIR%\"",
    "  set \"JDK_ZIP=%JDK_HOME_DIR%\\jdk.zip\"",
    "  del /f /q \"!JDK_ZIP!\" >nul 2>nul",
    "",
    "  set \"JDK_DL_URL=%JDK_URL%\"",
    "  if \"%USE_MIRROR%\"==\"1\" set \"JDK_DL_URL=%JDK_MIRROR_URL%\"",
    "  set \"JDK_DL_OK=\"",
    "  call :tryDownload \"!JDK_DL_URL!\" \"!JDK_ZIP!\"",
    "  if not errorlevel 1 set \"JDK_DL_OK=1\"",
    "  if not defined JDK_DL_OK (",
    "    set \"JDK_ALT_URL=\"",
    "    if \"%USE_MIRROR%\"==\"1\" (",
    "      set \"JDK_ALT_URL=%JDK_URL%\"",
    "    ) else (",
    "      set \"JDK_ALT_URL=%JDK_MIRROR_URL%\"",
    "    )",
    "    if defined JDK_ALT_URL (",
    "      echo [i] 下载失败，尝试备用源...",
    "      call :tryDownload \"!JDK_ALT_URL!\" \"!JDK_ZIP!\"",
    "      if not errorlevel 1 set \"JDK_DL_OK=1\"",
    "    )",
    "  )",
    "  if not defined JDK_DL_OK (",
    "    echo [错误] JDK 下载失败，请检查网络后重试。",
    "    echo 如果访问微软源困难，可把脚本顶部 USE_MIRROR 改为 1，并填写 JDK_MIRROR_URL。",
    "    echo 详细日志：\"%LOG%\"",
    "    goto :fail",
    "  )",
    "",
    "  echo [3/9] 解压 JDK...",
    "  for /d %%D in (\"!JDK_HOME_DIR!\\jdk-*\") do rd /s /q \"%%D\"",
    "  set \"JDK_EXTRACT=!JDK_HOME_DIR!\"",
    "  \"%PS%\" -NoProfile -ExecutionPolicy Bypass -Command \"$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; Add-Type -AssemblyName System.IO.Compression.FileSystem; try { [System.IO.Compression.ZipFile]::ExtractToDirectory($env:JDK_ZIP, $env:JDK_EXTRACT) } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }\" >> \"%LOG%\" 2>&1",
    "  if errorlevel 1 (",
    "    echo [错误] JDK 解压失败，详细日志：%LOG%",
    "    goto :fail",
    "  )",
    "  set \"JDK_DIR=\"",
    "  for /d %%D in (\"!JDK_HOME_DIR!\\jdk-*\") do if exist \"%%D\\bin\\java.exe\" set \"JDK_DIR=%%D\"",
    "  if not defined JDK_DIR (",
    "    echo [错误] JDK 解压完成，但没有找到 jdk-*\\bin\\java.exe。",
    "    echo 请检查下载文件是否完整，删除 .jdk 文件夹后重试。",
    "    goto :fail",
    "  )",
    "  set \"JAVA_HOME=!JDK_DIR!\"",
    "  set \"PATH=!JDK_DIR!\\bin;!PATH!\"",
    "  call :checkJava \"!JDK_DIR!\\bin\\java.exe\"",
    "  if not defined JAVA_MAJOR_NUM (",
    "    echo [错误] 无法识别下载的 Java 版本。",
    "    goto :fail",
    "  )",
    "  if !JAVA_MAJOR_NUM! LSS %REQUIRED_MIN_VERSION% (",
    "    echo [错误] 下载的 Java 版本低于 %REQUIRED_MIN_VERSION%，请删除 .jdk 文件夹后重试。",
    "    goto :fail",
    "  )",
    "  del /f /q \"!JDK_ZIP!\" >nul 2>nul",
    "  set \"JAVA_OK=1\"",
    "  echo [i] JDK 已就绪：Java !JAVA_MAJOR!",
    ")",
    "",
    "rem ============================================================",
    "rem 4/5/6. 检测 / 下载 / 整理 Android SDK 命令行工具",
    "rem ============================================================",
    "echo [4/9] 检测 Android SDK...",
    "if not exist \"%SDKMANAGER%\" (",
    "  echo [i] 未找到便携 SDK，准备下载 Android commandlinetools...",
    "  call :notice",
    "  echo [5/9] 下载 Android SDK 命令行工具...",
    "  if not exist \"%SDK_ROOT%\" mkdir \"%SDK_ROOT%\"",
    "  set \"CT_ZIP=%SDK_ROOT%\\cmdline-tools.zip\"",
    "  set \"CT_TMP=%SDK_ROOT%\\.cmdline-tools.tmp\"",
    "  del /f /q \"!CT_ZIP!\" >nul 2>nul",
    "",
    "  set \"CT_DL_URL=%CMDLINE_URL%\"",
    "  if \"%USE_MIRROR%\"==\"1\" set \"CT_DL_URL=%CMDLINE_MIRROR_URL%\"",
    "  set \"CT_DL_OK=\"",
    "  call :tryDownload \"!CT_DL_URL!\" \"!CT_ZIP!\"",
    "  if not errorlevel 1 set \"CT_DL_OK=1\"",
    "  if not defined CT_DL_OK (",
    "    set \"CT_ALT_URL=\"",
    "    if \"%USE_MIRROR%\"==\"1\" (",
    "      set \"CT_ALT_URL=%CMDLINE_URL%\"",
    "    ) else (",
    "      set \"CT_ALT_URL=%CMDLINE_MIRROR_URL%\"",
    "    )",
    "    if defined CT_ALT_URL (",
    "      echo [i] 下载失败，尝试备用源...",
    "      call :tryDownload \"!CT_ALT_URL!\" \"!CT_ZIP!\"",
    "      if not errorlevel 1 set \"CT_DL_OK=1\"",
    "    )",
    "  )",
    "  if not defined CT_DL_OK (",
    "    echo [错误] Android SDK 工具下载失败，请检查网络后重试。",
    "    echo Google 源不可用时，可把脚本顶部 USE_MIRROR 改为 1，并填写 CMDLINE_MIRROR_URL。",
    "    echo 详细日志：\"%LOG%\"",
    "    goto :fail",
    "  )",
    "",
    "  echo [6/9] 解压并整理 SDK 目录...",
    "  if exist \"!CT_TMP!\" rd /s /q \"!CT_TMP!\"",
    "  mkdir \"!CT_TMP!\"",
    "  set \"CT_EXTRACT=!CT_TMP!\"",
    "  \"%PS%\" -NoProfile -ExecutionPolicy Bypass -Command \"$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; Add-Type -AssemblyName System.IO.Compression.FileSystem; try { [System.IO.Compression.ZipFile]::ExtractToDirectory($env:CT_ZIP, $env:CT_EXTRACT) } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }\" >> \"%LOG%\" 2>&1",
    "  if errorlevel 1 (",
    "    echo [错误] SDK 工具解压失败，详细日志：%LOG%",
    "    goto :fail",
    "  )",
    "  set \"CT_SRC=\"",
    "  if exist \"!CT_TMP!\\cmdline-tools\\bin\\sdkmanager.bat\" set \"CT_SRC=!CT_TMP!\\cmdline-tools\"",
    "  if not defined CT_SRC (",
    "    for /d %%D in (\"!CT_TMP!\\*\") do if exist \"%%D\\bin\\sdkmanager.bat\" set \"CT_SRC=%%D\"",
    "  )",
    "  if not defined CT_SRC (",
    "    echo [错误] SDK 工具包里没有找到 sdkmanager.bat。",
    "    echo 请检查下载文件是否完整，或切换镜像后重试。",
    "    goto :fail",
    "  )",
    "  if exist \"%SDK_ROOT%\\cmdline-tools\\latest\" rd /s /q \"%SDK_ROOT%\\cmdline-tools\\latest\"",
    "  mkdir \"%SDK_ROOT%\\cmdline-tools\\latest\"",
    "  xcopy /e /i /y \"!CT_SRC!\\*\" \"%SDK_ROOT%\\cmdline-tools\\latest\" >nul",
    "  if errorlevel 1 (",
    "    echo [错误] 无法复制 SDK 工具到 cmdline-tools\\latest。",
    "    goto :fail",
    "  )",
    "  rd /s /q \"!CT_TMP!\" >nul 2>nul",
    "  del /f /q \"!CT_ZIP!\" >nul 2>nul",
    "  if not exist \"%SDKMANAGER%\" (",
    "    echo [错误] SDK 工具安装后仍缺少 sdkmanager.bat：",
    "    echo   %SDKMANAGER%",
    "    goto :fail",
    "  )",
    "  echo [i] SDK 工具已就绪。",
    ")",
    "if not exist \"%SDKMANAGER%\" (",
    "  echo [错误] 找不到 sdkmanager.bat：%SDKMANAGER%",
    "  goto :fail",
    ")",
    "",
    "set \"ANDROID_HOME=%SDK_ROOT%\"",
    "set \"ANDROID_SDK_ROOT=%SDK_ROOT%\"",
    "set \"PATH=%SDK_ROOT%\\cmdline-tools\\latest\\bin;%SDK_ROOT%\\platform-tools;%PATH%\"",
    "if exist \"%ROOT%\\local.properties\" (",
    "  copy /y \"%ROOT%\\local.properties\" \"%ROOT%\\local.properties.bak\" >nul 2>nul",
    "  del /f /q \"%ROOT%\\local.properties\" >nul 2>nul",
    ")",
    "echo [i] 使用便携 Android SDK：%SDK_ROOT%",
    "",
    "rem ============================================================",
    "rem 7/8. 许可证 + SDK 组件（已装入则跳过）",
    "rem ============================================================",
    "set \"COMPONENTS_OK=\"",
    "if exist \"%SDK_ROOT%\\platform-tools\\adb.exe\" if exist \"%SDK_ROOT%\\build-tools\\%BUILD_TOOLS_VERSION%\\aapt2.exe\" if exist \"%SDK_ROOT%\\platforms\\%PLATFORM_VERSION%\\android.jar\" set \"COMPONENTS_OK=1\"",
    "if not defined COMPONENTS_OK (",
    "  echo [7/9] 接受 Android SDK 许可证...",
    "  (for /l %%I in (1,1,60) do @echo y) > \"!YES_FILE!\"",
    "  call \"%SDKMANAGER%\" --sdk_root=\"%SDK_ROOT%\" --licenses < \"!YES_FILE!\" >> \"%LOG%\" 2>&1",
    "  if errorlevel 1 (",
    "    echo [错误] 接受 Android SDK 许可证失败。",
    "    echo 请检查网络后重试，详细日志：%LOG%",
    "    goto :fail",
    "  )",
    "",
    "  echo [8/9] 安装 SDK 组件...",
    "  echo        platform-tools / build-tools;%BUILD_TOOLS_VERSION% / platforms;%PLATFORM_VERSION%",
    "  echo        首次安装可能需要几分钟，请耐心等待...",
    "  call \"%SDKMANAGER%\" --sdk_root=\"%SDK_ROOT%\" \"platform-tools\" \"build-tools;%BUILD_TOOLS_VERSION%\" \"platforms;%PLATFORM_VERSION%\" < \"!YES_FILE!\" >> \"%LOG%\" 2>&1",
    "  if errorlevel 1 (",
    "    echo [错误] 安装 Android SDK 组件失败。",
    "    echo 可切换脚本顶部 USE_MIRROR / CMDLINE_MIRROR_URL 后重试；详细日志：%LOG%",
    "    goto :fail",
    "  )",
    "  if not exist \"%SDK_ROOT%\\platform-tools\\adb.exe\" (",
    "    echo [错误] SDK 组件不完整：缺少 platform-tools\\adb.exe",
    "    goto :fail",
    "  )",
    "  if not exist \"%SDK_ROOT%\\build-tools\\%BUILD_TOOLS_VERSION%\\aapt2.exe\" (",
    "    echo [错误] SDK 组件不完整：缺少 build-tools\\%BUILD_TOOLS_VERSION%\\aapt2.exe",
    "    goto :fail",
    "  )",
    "  if not exist \"%SDK_ROOT%\\platforms\\%PLATFORM_VERSION%\\android.jar\" (",
    "    echo [错误] SDK 组件不完整：缺少 platforms\\%PLATFORM_VERSION%\\android.jar",
    "    goto :fail",
    "  )",
    "  del /f /q \"!YES_FILE!\" >nul 2>nul",
    ") else (",
    "  echo [i] SDK 组件已存在，跳过安装。",
    ")",
    "",
    "rem ============================================================",
    "rem 9. Gradle 构建",
    "rem ============================================================",
    "echo [9/9] 开始 Gradle 构建...",
    "echo.",
    "if not exist \"%ROOT%\\gradlew.bat\" (",
    "  echo [错误] 缺少 gradlew.bat，工程不完整，请重新生成 ZIP。",
    "  goto :fail",
    ")",
    "call \"%ROOT%\\gradlew.bat\" assembleDebug --console=plain --no-daemon",
    "if errorlevel 1 (",
    "  echo.",
    "  echo [错误] Gradle 构建失败。",
    "  echo 请检查上面的输出；常见原因是网络无法下载依赖、磁盘空间不足或 SDK 组件损坏。",
    "  echo 环境日志：%LOG%",
    "  goto :fail",
    ")",
    "set \"APK=%ROOT%\\app\\build\\outputs\\apk\\debug\\app-debug.apk\"",
    "if not exist \"%APK%\" (",
    "  echo [错误] 构建结束但没有找到 APK：",
    "  echo   %APK%",
    "  goto :fail",
    ")",
    "echo.",
    "echo ============================================================",
    "echo [完成] APK 已生成：",
    "echo   %APK%",
    "echo ============================================================",
    "if not defined LUNCH_NO_PAUSE if exist \"%APK%\" start \"\" explorer /select,\"%APK%\"",
    "echo.",
    "echo 按任意键关闭窗口...",
    "if not defined LUNCH_NO_PAUSE pause >nul",
    "exit /b 0",
    "",
    "rem ============================================================",
    "rem 子程序",
    "rem ============================================================",
    ":notice",
    "if defined NOTICE_SHOWN exit /b 0",
    "set \"NOTICE_SHOWN=1\"",
    "echo.",
    "echo [提示] 首次构建需要准备环境，约几百 MB，仅首次下载，请保持网络畅通。",
    "echo        下载和解压全程静默，不打开浏览器，也不需要管理员权限或 Android Studio。",
    "echo.",
    "exit /b 0",
    "",
    ":checkJava",
    "set \"JAVA_EXE=%~1\"",
    "set \"JAVA_VER=\"",
    "set \"JAVA_MAJOR=\"",
    "set \"JAVA_MAJOR_NUM=\"",
    "if not exist \"%JAVA_EXE%\" exit /b 0",
    "\"%JAVA_EXE%\" -version > \"%VER_FILE%\" 2>&1",
    "for /f \"tokens=3\" %%V in ('findstr /i /c:\"version\" \"%VER_FILE%\"') do (",
    "  if not defined JAVA_VER set \"JAVA_VER=%%~V\"",
    ")",
    "del /f /q \"%VER_FILE%\" >nul 2>nul",
    "if not defined JAVA_VER exit /b 0",
    "set \"JAVA_VER=!JAVA_VER:\"=!\"",
    "set \"JAVA_VER=!JAVA_VER: =!\"",
    "for /f \"tokens=1 delims=.-_+\" %%A in (\"!JAVA_VER!\") do set \"JAVA_FIRST=%%A\"",
    "if \"!JAVA_FIRST!\"==\"1\" (",
    "  for /f \"tokens=2 delims=.\" %%B in (\"!JAVA_VER!\") do set \"JAVA_MAJOR=%%B\"",
    ") else (",
    "  set \"JAVA_MAJOR=!JAVA_FIRST!\"",
    ")",
    "if defined JAVA_MAJOR set /a \"JAVA_MAJOR_NUM=!JAVA_MAJOR!+0\" >nul 2>&1",
    "exit /b 0",
    "",
    ":tryDownload",
    "set \"DL_URL=%~1\"",
    "set \"DL_OUT=%~2\"",
    "del /f /q \"!DL_OUT!\" >nul 2>nul",
    "\"%PS%\" -NoProfile -ExecutionPolicy Bypass -Command \"$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; try { [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12 } catch {}; $wc = New-Object System.Net.WebClient; $wc.Headers.Add('User-Agent','LunchFaceBuilder/1.0'); try { $wc.DownloadFile($env:DL_URL, $env:DL_OUT) } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }\" >> \"%LOG%\" 2>&1",
    "if errorlevel 1 exit /b 1",
    "set \"DL_SIZE=0\"",
    "for %%A in (\"!DL_OUT!\") do set \"DL_SIZE=%%~zA\"",
    "if !DL_SIZE! LSS 1000000 exit /b 1",
    "exit /b 0",
    "",
    ":fail",
    "echo.",
    "echo ============================================================",
    "echo [构建失败] 请查看上面的中文错误提示。",
    "echo 日志文件：\"%LOG%\"",
    "echo ============================================================",
    "echo.",
    "if not defined LUNCH_NO_PAUSE pause",
    "exit /b 1"
  ].join('\r\n');

  // 兼容旧的中文文件名：一键构建.bat 只是调用 build.bat
  const BUILD_WRAPPER = [
    '@echo off',
    'call "%~dp0build.bat"',
    'exit /b %ERRORLEVEL%',
    ''
  ].join('\r\n');

  /* ---------- 打包 ---------- */

  function build(state, opts) {
    const pkg = opts.pkg;
    const versionName = opts.versionName || '1.0';
    const versionCode = Number(opts.versionCode) || 1;
    const pkgPath = pkg.replace(/\./g, '/');
    const codeFiles = global.LunchCodeGen.files(state);
    const get = function (key) {
      const f = codeFiles.find(function (x) { return x.key === key; });
      return f ? f.content : '';
    };

    const files = [];
    function add(name, data) {
      files.push({ name: name, data: typeof data === 'string' ? text(data) : data });
    }

    add('settings.gradle.kts', settingsGradle(pkg));
    add('build.gradle.kts', rootGradle());
    add('gradle.properties', gradleProps());
    add('app/build.gradle.kts', appGradle(pkg, versionName, versionCode));
    add('app/proguard-rules.pro', '# 默认不混淆\n');
    add('app/src/main/AndroidManifest.xml', manifest(pkg, 'Lunch Face', opts.signing === 'community' && !!global.LUNCH_COMMUNITY));
    add('app/src/main/res/values/strings.xml',
      '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="app_name">Lunch Face</string>\n</resources>\n');
    add('app/src/main/res/xml/watchface_config.xml', get('config'));
    add('app/src/main/res/layout/layout_watchface.xml', get('layout'));
    add('app/src/main/java/' + pkgPath + '/WatchFaceImpl.java', get('java'));
    add('app/src/main/java/' + pkgPath + '/StubActivity.java', stubActivity(pkg));

    const arc = codeFiles.find(function (x) { return x.key === 'arcview'; });
    if (arc) add('app/src/main/java/' + pkgPath + '/ArcTextView.java', arc.content);
    const hand = codeFiles.find(function (x) { return x.key === 'handview'; });
    if (hand) add('app/src/main/java/' + pkgPath + '/HandView.java', hand.content);

    add('app/src/main/res/drawable/preview.png', facePng(state));

    // 布局里引用到的图片（没有原图时用占位图，保证能编译）
    const widgets = state.widgets || [];
    const has = function (type) { return widgets.some(function (w) { return w.type === type; }); };
    if (has('batteryIcon')) {
      add('app/src/main/res/drawable/battery.png', placeholder('battery'));
      add('app/src/main/res/drawable/charging.png', placeholder('charging'));
    }
    if (has('stepsIcon')) add('app/src/main/res/drawable/steps.png', placeholder('steps'));
    if (has('ornament')) add('app/src/main/res/drawable/ornament.png', placeholder('ornament'));
    widgets.forEach(function (w) {
      if (w.type !== 'image' || !w.image) return;
      const name = w.imageName || (w.id + '.png');
      add('app/src/main/res/drawable/' + name.replace(/\.png$/i, '') + '.png', dataUrlBytes(w.image));
    });
    if (state.bg && state.bg.type === 'image' && state.bg.image) {
      add('app/src/main/res/drawable/face_bg.png', dataUrlBytes(state.bg.image));
    }

    // 上传的字体
    Object.keys(state.fonts || {}).forEach(function (id) {
      const f = state.fonts[id];
      if (f && f.data) add('app/src/main/assets/fonts/' + f.name, dataUrlBytes(f.data));
    });

    // keystore + 编码后的密码
    const community = opts.signing === 'community';
    const C = global.LUNCH_COMMUNITY;
    const ks = community && C ? b64ToBytes(C.keystore) : opts.keystore;
    const alias = community && C ? C.alias : (opts.alias || '');
    const storePassword = community && C ? C.storePassword : (opts.storePassword || '');
    const keyPassword = community && C ? C.keyPassword : (opts.keyPassword || '');
    if (ks && ks.length) {
      add('lunch-release.jks', ks);
    }
    add('keystore.properties', [
      'storeFile=lunch-release.jks',
      'storePasswordEnc=' + encodeSecret(storePassword),
      'keyAliasEnc=' + encodeSecret(alias),
      'keyPasswordEnc=' + encodeSecret(keyPassword),
      ''
    ].join('\n'));

    add('watchface-dev-utils/build.gradle.kts', libGradle());
    add('watchface-dev-utils/src/main/AndroidManifest.xml', devManifest());
    add('watchface-dev-utils/src/main/java/com/dudu/wearlauncher/model/WatchFace.java', WATCH_FACE_JAVA);

    const W = global.LUNCH_WRAPPER;
    if (W && W.jar) {
      add('gradle/wrapper/gradle-wrapper.jar', b64ToBytes(W.jar));
      add('gradle/wrapper/gradle-wrapper.properties', W.props);
      add('gradlew', W.sh);
      add('gradlew.bat', W.bat);
    }
    add('build.bat', BUILD_BAT);
    add('一键构建.bat', BUILD_WRAPPER);
    add('README-APK.txt', readme(pkg));

    return zip(files);
  }

  function readme(pkg) {
    return [
      'Lunch 表盘 — 本地 APK 工程',
      '==========================',
      '',
      '这个工程由网页在本地生成，没有上传到任何服务器。',
      '工程是开源的：https://github.com/exefuer/exefuer.github.io',
      '',
      '零、环境（自动准备，只需第一次下载）',
      '  build.bat（旧名字 一键构建.bat 也可以）会自动完成：',
      '  1) 检测 JDK，要求 21 及以上；没有就静默下载 Microsoft OpenJDK 21 到 .jdk 并解压。',
      '  2) 检测便携 Android SDK；没有就下载 commandlinetools 并整理到 .android-sdk，',
      '     再安装 platform-tools / build-tools;34.0.0 / platforms;android-34。',
      '  3) 自动接受 SDK 许可证，然后执行 gradlew.bat assembleDebug。',
      '',
      '  全程不打开浏览器、不申请管理员权限、不需要 Android Studio，',
      '  也不写入系统环境变量（只在当前脚本进程里临时设置 JAVA_HOME / ANDROID_HOME）。',
      '  第一次会下载几百 MB，请保持网络畅通，等待几分钟；之后再构建会直接复用。',
      '',
      '  下载源可在 build.bat 顶部修改：JDK_URL / CMDLINE_URL，',
      '  以及 USE_MIRROR / JDK_MIRROR_URL / CMDLINE_MIRROR_URL 镜像开关。',
      '',
      '一、构建',
      '  双击 build.bat（或 一键构建.bat，它只是调用 build.bat）。',
      '  环境就绪后脚本会执行 gradlew.bat assembleDebug。',
      '  产物在 app/build/outputs/apk/debug/app-debug.apk。',
      '  构建成功后窗口会停住，并自动打开 debug 输出目录、选中 app-debug.apk。',
      '  如果失败，窗口会保留中文错误信息（同时写入 .build.log，方便反馈）。',
      '  一定要先把 ZIP 完整解压，再双击解压后的 build.bat；',
      '  在压缩包预览里直接运行会找不到 gradlew.bat。',
      '  命令行/自动化可以设 LUNCH_NO_PAUSE=1 跳过结束时的暂停。',
      '',
      '  也可以手动构建（需要自己准备好 JAVA_HOME 和 ANDROID_HOME）：',
      '    gradlew.bat assembleDebug      (Windows)',
      '    ./gradlew assembleDebug        (macOS / Linux)',
      '',
      '  提示：本工程的 debug 包也沿用 release 的签名配置，',
      '  所以社区签名的包同样能被 Lunch 启动器识别。',
      '',
      '二、签名',
      '  keystore 在工程根目录：lunch-release.jks',
      '  keystore.properties 里的密码是 Base32 + Base64 编码的，',
      '  app/build.gradle.kts 里 decodeKey() 会在构建时还原。',
      '  注意：这只是编码混淆，不是加密；不要把 keystore.properties / jks 提交到公开仓库。',
      '',
      '  ★ 表盘能不能被 Lunch 启动器识别，关键在 sharedUserId：',
      '    - 用 Lunch 社区签名时，manifest 里带 android:sharedUserId="com.dudu.wearlauncher"，',
      '      和启动器同一个 UID，启动器才能加载表盘。',
      '    - 用自己的 keystore 时不会写 sharedUserId（签名不同会装不上，或启动器不认）。',
      '      如果启动器里看不到表盘，换回社区签名重新打包再装。',
      '',
      '三、包名',
      '  当前包名：' + pkg,
      '  如果和你的工程不一致，回网页改「应用包名」重新生成。',
      ''
    ].join('\n');
  }

  global.LunchApk = {
    build: build,
    encodeSecret: encodeSecret,
    zip: zip
  };

})(window);
