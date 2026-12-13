/* ============================================================
   Lunch 表盘工坊 — project file generator (free canvas)
   ============================================================ */

(function (global) {
  'use strict';

  const PKG = 'com.dudu.watchface.mine';
  const BUILD = '49';

  // 用户在网页里填的应用包名；不合法就退回默认值
  function pkgOf(state) {
    const raw = String((state && state.pkg) || '').trim();
    if (/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/.test(raw)) return raw;
    return PKG;
  }

  function escXml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function color(c) {
    return String(c || '#FFFFFF').toUpperCase();
  }

  function androidColor(c) {
    const u = color(c);
    if (u === '#FFFFFF') return '@android:color/white';
    if (u === '#000000') return '@android:color/black';
    return u;
  }

  function sampleText(w, state) {
    if (!global.LunchFace) return '';
    return global.LunchFace.textOf(w, state, new Date(2026, 11, 5, 12, 0, 0));
  }

  function camel(id) {
    return id.replace(/_([a-z0-9])/g, function (m, c) { return c.toUpperCase(); });
  }

  function fontList(state) {
    const fonts = state.fonts || {};
    const map = {};
    (state.widgets || []).forEach(function (w) {
      if (!w.fontId || !fonts[w.fontId]) return;
      if (!map[w.fontId]) {
        map[w.fontId] = { id: w.fontId, name: fonts[w.fontId].name, widgets: [] };
      }
      map[w.fontId].widgets.push(w);
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  function bgColor(state) {
    return color((state.bg && state.bg.color) || '#000000');
  }

  /* ---------- background drawable ---------- */

  function gradientDrawable(state) {
    const a = Math.round(((state.bg.angle || 135) / 45)) * 45 % 360;
    const angle = (360 - a) % 360;
    return [
      '<?xml version="1.0" encoding="utf-8"?>',
      '<!-- 由 Lunch 表盘工坊生成 · face_bg.xml · build ' + BUILD + ' -->',
      '<shape xmlns:android="http://schemas.android.com/apk/res/android">',
      '    <gradient',
      '        android:angle="' + angle + '"',
      '        android:endColor="' + color(state.bg.color2) + '"',
      '        android:startColor="' + bgColor(state) + '"',
      '        android:type="linear" />',
      '</shape>',
      ''
    ].join('\n');
  }

  /* ---------- widget xml ---------- */

  function widgetLines(w, state) {
    // 未知/已下线的控件类型直接跳过，避免退化成 TextView
    const known = ['time', 'battery', 'steps', 'date', 'week', 'text',
      'line', 'batteryIcon', 'stepsIcon', 'ornament', 'image', 'arc', 'hand'].indexOf(w.type) >= 0;
    if (!known) return [];

    const colorValue = androidColor(w.color || state.fg);
    const x = Math.round(w.x);
    const y = Math.round(w.y);
    const L = [];

    const align = w.align || '';
    const alignH = align.indexOf('h') >= 0;
    const alignV = align.indexOf('v') >= 0;

    // ConstraintLayout：四边都挂约束（Android Studio 里能看到四个锚点/绳子）
    // 未居中的轴：bias=0 + start/top margin 定位，end/bottom 只做锚定，不影响位置
    // 居中的轴：bias=0.5，两端约束
    const margins = [];
    if (!alignH) margins.push('    android:layout_marginStart="' + x + 'dp"');
    if (!alignV) margins.push('    android:layout_marginTop="' + y + 'dp"');

    const constraints = [];
    constraints.push('    app:layout_constraintStart_toStartOf="parent"');
    constraints.push('    app:layout_constraintEnd_toEndOf="parent"');
    constraints.push('    app:layout_constraintHorizontal_bias="' + (alignH ? '0.5' : '0') + '"');
    constraints.push('    app:layout_constraintTop_toTopOf="parent"');
    constraints.push('    app:layout_constraintBottom_toBottomOf="parent"');
    constraints.push('    app:layout_constraintVertical_bias="' + (alignV ? '0.5' : '0') + '"');

    if (w.type === 'line') {
      L.push('<View');
      L.push('    android:id="@+id/' + w.id + '"');
      L.push('    android:layout_width="' + Math.max(1, Math.round(w.length)) + 'dp"');
      L.push('    android:layout_height="' + Math.max(1, Math.round(w.size)) + 'dp"');
      L.push.apply(L, margins);
      L.push.apply(L, constraints);
      L.push('    android:background="' + colorValue + '" />');
      return L;
    }

    if (w.type === 'hand') {
      const len = Math.max(8, Math.round(Number(w.length) || 80));
      const box = len * 2;
      const pivotX = x + 14;   // 编辑器里指针的选中框是 28×28，中心即轴心
      const pivotY = y + 14;
      const hm = [];
      if (!alignH) hm.push('    android:layout_marginStart="' + Math.max(0, pivotX - len) + 'dp"');
      if (!alignV) hm.push('    android:layout_marginTop="' + Math.max(0, pivotY - len) + 'dp"');
      L.push('<' + pkgOf(state) + '.HandView');
      L.push('    android:id="@+id/' + w.id + '"');
      L.push('    android:layout_width="' + box + 'dp"');
      L.push('    android:layout_height="' + box + 'dp"');
      L.push.apply(L, hm);
      L.push.apply(L, constraints);
      L.push('    android:contentDescription="@null" />');
      return L;
    }

    if (w.type === 'image') {
      const src = '@drawable/' + (w.imageName ? w.imageName.replace(/\.png$/i, '') : w.id);
      if (!w.image) {
        L.push('<!-- 还没有上传图片：把 ' + (w.imageName || (w.id + '.png')) + ' 放进 res/drawable/ -->');
      }
      L.push('<ImageView');
      L.push('    android:id="@+id/' + w.id + '"');
      L.push('    android:layout_width="' + Math.round(w.size) + 'dp"');
      L.push('    android:layout_height="' + Math.round(w.size) + 'dp"');
      L.push.apply(L, margins);
      L.push.apply(L, constraints);
      L.push('    android:scaleType="fitCenter"');
      L.push('    android:contentDescription="@null"');
      L.push('    android:src="' + src + '" />');
      return L;
    }

    if (w.type === 'batteryIcon' || w.type === 'stepsIcon' || w.type === 'ornament') {
      const src = w.type === 'batteryIcon' ? 'battery' : w.type === 'stepsIcon' ? 'steps' : 'ornament';
      L.push('<ImageView');
      L.push('    android:id="@+id/' + w.id + '"');
      L.push('    android:layout_width="' + Math.round(w.size) + 'dp"');
      L.push('    android:layout_height="' + Math.round(w.size) + 'dp"');
      L.push.apply(L, margins);
      L.push.apply(L, constraints);
      L.push('    android:contentDescription="@null"');
      L.push('    android:src="@drawable/' + src + '" />');
      return L;
    }

    // 画布里字号就是设计尺寸（px=dp），Android 端直接用同样的 sp，
    // 不再乘 0.74 的经验系数（之前会把文字整体缩小约 26%）
    const textSize = Math.max(1, Math.round(w.size));
    const spacing = (!w.tracking) ? 0 : w.tracking / w.size;

    if (w.type === 'arc') {
      L.push('<' + pkgOf(state) + '.ArcTextView');
      L.push('    android:id="@+id/' + w.id + '"');
      L.push('    android:layout_width="wrap_content"');
      L.push('    android:layout_height="wrap_content"');
      L.push.apply(L, margins);
      L.push.apply(L, constraints);
      L.push('    android:includeFontPadding="false"');
      if (spacing > 0) L.push('    android:letterSpacing="' + spacing.toFixed(3) + '"');
      L.push('    android:text="' + escXml(sampleText(w, state)) + '"');
      L.push('    android:textColor="' + colorValue + '"');
      L.push('    android:textSize="' + textSize + 'sp" />');
      return L;
    }

    L.push('<TextView');
    L.push('    android:id="@+id/' + w.id + '"');
    L.push('    android:layout_width="wrap_content"');
    L.push('    android:layout_height="wrap_content"');
    L.push.apply(L, margins);
    L.push.apply(L, constraints);
    L.push('    android:includeFontPadding="false"');
    if (spacing > 0) L.push('    android:letterSpacing="' + spacing.toFixed(3) + '"');
    L.push('    android:text="' + escXml(sampleText(w, state)) + '"');
    L.push('    android:textColor="' + colorValue + '"');
    L.push('    android:textSize="' + textSize + 'sp" />');

    return L;
  }

  /* ---------- layout ---------- */

  function layout(state) {
    const bg = state.bg || { type: 'solid' };
    const bgAttr = (bg.type === 'gradient' || bg.type === 'image')
      ? '@drawable/face_bg'
      : bgColor(state);

    const lines = [
      '<?xml version="1.0" encoding="utf-8"?>',
      '<!-- 由 Lunch 表盘工坊生成 · layout_watchface.xml · build ' + BUILD + ' -->',
      '<!-- 需要依赖：implementation("androidx.constraintlayout:constraintlayout:2.1.4") -->',
      '<!-- ConstraintLayout：' + (state.canvas ? state.canvas.w + ' × ' + state.canvas.h : '320 × 320') + ' 画布；四边都有约束，未居中的轴 bias=0 用 margin 定位，居中的轴 bias=0.5 -->',
      '<!-- 坐标是按浏览器渲染估算的，字体/系统渲染有差异，在 Android Studio 里可能错位几 dp，请对照预览微调 margin / textSize -->',
      state.widgets.some(function (w) { return w.type === 'arc'; })
        ? '<!-- 包名：' + pkgOf(state) + '（来自网页里的「应用包名」；手改时要同步改 ArcTextView 前缀） -->'
        : null,
      bg.type === 'image' ? '<!-- 背景图：把图片保存为 res/drawable/face_bg.png -->' : null,
      '<androidx.constraintlayout.widget.ConstraintLayout',
      '    xmlns:android="http://schemas.android.com/apk/res/android"',
      '    xmlns:app="http://schemas.android.com/apk/res-auto"',
      '    android:layout_width="match_parent"',
      '    android:layout_height="match_parent"',
      '    android:background="' + bgAttr + '">',
      ''
    ].filter(function (l) { return l !== null; });

    state.widgets.forEach(function (w) {
      widgetLines(w, state).forEach(function (line) {
        lines.push('    ' + line);
      });
      lines.push('');
    });

    lines.push('</androidx.constraintlayout.widget.ConstraintLayout>');
    lines.push('');
    return lines.join('\n');
  }

  /* ---------- java ---------- */

  function java(state) {
    const widgets = state.widgets || [];
    const texts = widgets.filter(function (w) {
      return ['time', 'battery', 'steps', 'date', 'week', 'text'].indexOf(w.type) >= 0;
    });
    const images = widgets.filter(function (w) {
      return ['batteryIcon', 'stepsIcon', 'ornament'].indexOf(w.type) >= 0;
    });
    const customImages = widgets.filter(function (w) { return w.type === 'image'; });
    const arcs = widgets.filter(function (w) { return w.type === 'arc'; });
    const arcTime = arcs.filter(function (w) { return w.isTime; });
    const hands = widgets.filter(function (w) { return w.type === 'hand'; });
    const secondHands = hands.filter(function (w) { return w.variant === 'second'; });

    const timeWidgets = texts.filter(function (w) { return w.type === 'time'; });
    const batteryWidgets = texts.filter(function (w) { return w.type === 'battery'; });
    const stepWidgets = texts.filter(function (w) { return w.type === 'steps'; });
    const dateWidgets = texts.filter(function (w) { return w.type === 'date'; });
    const weekWidgets = texts.filter(function (w) { return w.type === 'week'; });
    const batteryIcons = images.filter(function (w) { return w.type === 'batteryIcon'; });

    const fields = [];
    texts.forEach(function (w) { fields.push('    private TextView ' + camel(w.id) + ';'); });
    images.forEach(function (w) { fields.push('    private ImageView ' + camel(w.id) + ';'); });
    customImages.forEach(function (w) { fields.push('    private ImageView ' + camel(w.id) + ';'); });
    arcs.forEach(function (w) { fields.push('    private ArcTextView ' + camel(w.id) + ';'); });
    hands.forEach(function (w) { fields.push('    private HandView ' + camel(w.id) + ';'); });

    const finds = [];
    texts.forEach(function (w) { finds.push('        ' + camel(w.id) + ' = findViewById(R.id.' + w.id + ');'); });
    images.forEach(function (w) { finds.push('        ' + camel(w.id) + ' = findViewById(R.id.' + w.id + ');'); });
    customImages.forEach(function (w) { finds.push('        ' + camel(w.id) + ' = findViewById(R.id.' + w.id + ');'); });
    arcs.forEach(function (w) {
      finds.push('        ' + camel(w.id) + ' = findViewById(R.id.' + w.id + ');');
      finds.push('        ' + camel(w.id) + '.setArc(' + Math.round(w.radius || 120) + 'f, ' + (w.dir !== 'down') + ');');
    });
    hands.forEach(function (w) {
      finds.push('        ' + camel(w.id) + ' = findViewById(R.id.' + w.id + ');');
      finds.push('        ' + camel(w.id) + '.setHand(' + Math.round(w.length) + 'f, ' + Math.round(w.thick) + 'f, "' + color(w.color || state.fg) + '");');
    });
    batteryIcons.forEach(function (w) {
      finds.push('        ' + camel(w.id) + '.setImageResource(R.drawable.battery);');
    });

    const timeSets = [];
    if (timeWidgets.length || arcTime.length) {
      timeSets.push('        String hourText = pad(hour);');
      timeSets.push('        String minuteText = pad(cal.get(Calendar.MINUTE));');
      if (state.showSeconds) {
        timeSets.push('        String secondText = pad(cal.get(Calendar.SECOND)); // updateTime 每分钟一次，显示秒需自己用 Handler 每秒调用');
        timeWidgets.forEach(function (w) {
          timeSets.push('        ' + camel(w.id) + '.setText(hourText + ":" + minuteText + ":" + secondText);');
        });
        arcTime.forEach(function (w) {
          timeSets.push('        ' + camel(w.id) + '.setText(hourText + ":" + minuteText + ":" + secondText);');
        });
      } else {
        timeWidgets.forEach(function (w) {
          timeSets.push('        ' + camel(w.id) + '.setText(hourText + ":" + minuteText);');
        });
        arcTime.forEach(function (w) {
          timeSets.push('        ' + camel(w.id) + '.setText(hourText + ":" + minuteText);');
        });
      }
    }
    if (dateWidgets.length) {
      timeSets.push('        String dateText = pad(cal.get(Calendar.MONTH) + 1) + "-" + pad(cal.get(Calendar.DAY_OF_MONTH));');
      dateWidgets.forEach(function (w) { timeSets.push('        ' + camel(w.id) + '.setText(dateText);'); });
    }
    if (weekWidgets.length) {
      timeSets.push('        String weekText = WEEK[cal.get(Calendar.DAY_OF_WEEK) - 1];');
      weekWidgets.forEach(function (w) { timeSets.push('        ' + camel(w.id) + '.setText(weekText);'); });
    }

    if (hands.length) {
      timeSets.push('        int hour12 = cal.get(Calendar.HOUR_OF_DAY) % 12;');
      timeSets.push('        int minuteVal = cal.get(Calendar.MINUTE);');
      timeSets.push('        int secondVal = cal.get(Calendar.SECOND);');
      hands.forEach(function (w) {
        const name = camel(w.id);
        // 加 null 判断：有框架会在 initView 之前就调 updateTime
        if (w.variant === 'hour') {
          timeSets.push('        if (' + name + ' != null) ' + name + '.setRotation(hour12 * 30f + minuteVal * 0.5f);');
        } else if (w.variant === 'second') {
          timeSets.push('        if (' + name + ' != null) ' + name + '.setRotation(secondVal * 6f);');
        } else {
          timeSets.push('        if (' + name + ' != null) ' + name + '.setRotation(minuteVal * 6f + secondVal * 0.1f);');
        }
      });
    }

    const hourDecl = state.hour24
      ? ['        int hour = cal.get(Calendar.HOUR_OF_DAY);']
      : ['        int hour = cal.get(Calendar.HOUR);', '        if (hour == 0) hour = 12;'];

    const batteryLines = [];
    if (batteryWidgets.length || batteryIcons.length) {
      batteryLines.push('');
      batteryLines.push('    @Override');
      batteryLines.push('    public void updateBattery(int level, int status) {');
      batteryWidgets.forEach(function (w) {
        batteryLines.push('        ' + camel(w.id) + '.setText(level + "%");');
      });
      if (batteryIcons.length) {
        batteryLines.push('        boolean charging = status == BatteryManager.BATTERY_STATUS_CHARGING;');
        batteryIcons.forEach(function (w) {
          batteryLines.push('        ' + camel(w.id) + '.setImageResource(charging ? R.drawable.charging : R.drawable.battery);');
        });
      }
      batteryLines.push('    }');
    }
    const batteryMethod = batteryLines.join('\n');

    const stepMethod = stepWidgets.length ? [
      '',
      '    @Override',
      '    public void updateStep(int step) {',
      stepWidgets.map(function (w) {
        return '        ' + camel(w.id) + '.setText(String.valueOf(step));';
      }).join('\n'),
      '    }'
    ].join('\n') : '';

    const needBatteryManager = batteryWidgets.length > 0 || batteryIcons.length > 0;
    const needImageView = images.length > 0 || customImages.length > 0;
    const fonts = fontList(state);
    const needTypeface = fonts.length > 0;

    const imports = [
      'import android.content.Context;',
      needTypeface ? 'import android.graphics.Typeface;' : null,
      needBatteryManager ? 'import android.os.BatteryManager;' : null,
      secondHands.length ? 'import android.os.Handler;' : null,
      secondHands.length ? 'import android.os.Looper;' : null,
      'import android.view.LayoutInflater;',
      needImageView ? 'import android.widget.ImageView;' : null,
      'import android.widget.TextView;',
      '',
      'import com.dudu.wearlauncher.model.WatchFace;',
      '',
      'import java.util.Calendar;'
    ].filter(function (l) { return l !== null; }).join('\n');

    const body = [
      'package ' + pkgOf(state) + ';',
      '',
      imports,
      '',
      '/**',
      ' * ' + (state.name || '未命名表盘') + ' — 由 Lunch 表盘工坊生成（build ' + BUILD + '）。',
      ' *',
      ' * 包名：' + pkgOf(state) + '（来自网页里的「应用包名」，改包名请回网页改）',
      ' *',
      ' * 布局：res/layout/layout_watchface.xml',
      ' */',
      'public class WatchFaceImpl extends WatchFace {',
      '',
      '    private static final String[] WEEK =',
      '            {"SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"};',
      ''
    ];

    if (fields.length) {
      body.push(fields.join('\n'));
      body.push('');
    }

    if (secondHands.length) {
      body.push('    // 注意：WatchFace 的构造函数里就会调用 initView()，那时字段初始化还没执行，');
      body.push('    // 所以 Handler 不能写成字段初始化，必须在 initView 里创建');
      body.push('    private Handler handHandler;');
      body.push('    private Runnable handTick;');
      body.push('    private boolean handTickerStarted;');
      body.push('');
    }

    body.push('    public WatchFaceImpl(Context context) {');
    body.push('        super(context);');
    body.push('    }');
    body.push('');
    body.push('    @Override');
    body.push('    public void initView() {');
    body.push('        LayoutInflater.from(getContext()).inflate(R.layout.layout_watchface, this);');
    if (finds.length) body.push(finds.join('\n'));
    fonts.forEach(function (font) {
      font.widgets.forEach(function (w) {
        body.push('        applyFont(' + camel(w.id) + ', "fonts/' + font.name + '");');
      });
    });
    if (secondHands.length) {
      body.push('        if (!handTickerStarted) {');
      body.push('            handTickerStarted = true;');
      body.push('            handHandler = new Handler(Looper.getMainLooper());');
      body.push('            handTick = new Runnable() {');
      body.push('                @Override');
      body.push('                public void run() {');
      body.push('                    updateTime();');
      body.push('                    handHandler.postDelayed(this, 1000);');
      body.push('                }');
      body.push('            };');
      body.push('            handHandler.post(handTick);');
      body.push('        }');
    }
    body.push('    }');

    if (timeWidgets.length || arcTime.length || dateWidgets.length || weekWidgets.length || hands.length) {
      body.push('');
      body.push('    @Override');
      body.push('    public void updateTime() {');
      body.push('        Calendar cal = Calendar.getInstance();');
      if (timeWidgets.length || arcTime.length) body.push(hourDecl.join('\n'));
      body.push(timeSets.join('\n'));
      body.push('    }');
    }

    if (batteryMethod) body.push(batteryMethod);
    if (stepMethod) body.push(stepMethod);

    if (secondHands.length) {
      body.push('');
      body.push('    @Override');
      body.push('    protected void onDetachedFromWindow() {');
      body.push('        if (handHandler != null && handTick != null) {');
      body.push('            handHandler.removeCallbacks(handTick);');
      body.push('        }');
      body.push('        super.onDetachedFromWindow();');
      body.push('    }');
    }

    if (needTypeface) {
      body.push('');
      body.push('    /** 字体文件需要自己放进 assets/fonts/；没放时会回退系统字体 */');
      body.push('    private void applyFont(TextView view, String assetPath) {');
      body.push('        try {');
      body.push('            Typeface tf = Typeface.createFromAsset(getContext().getAssets(), assetPath);');
      body.push('            view.setTypeface(tf);');
      body.push('        } catch (Exception ignored) {');
      body.push('            // 字体缺省时保持系统字体');
      body.push('        }');
      body.push('    }');
    }

    body.push('');
    body.push('    private static String pad(int value) {');
    body.push('        return value < 10 ? "0" + value : String.valueOf(value);');
    body.push('    }');
    body.push('}');
    body.push('');

    return body.join('\n');
  }

  /* ---------- config ---------- */

  function config(state) {
    return [
      '<?xml version="1.0" encoding="utf-8"?>',
      '<!-- 由 Lunch 表盘工坊生成 · build ' + BUILD + ' -->',
      '<!-- 包名来自网页里的「应用包名」 -->',
      '<config',
      '    preview="@drawable/preview"',
      '    name="' + escXml(state.name || '未命名表盘') + '"',
      '    watchface="' + pkgOf(state) + '.WatchFaceImpl"',
      '    settings_activity=""',
      '/>',
      ''
    ].join('\n');
  }

  /* ---------- assets guide ---------- */

  function assets(state) {
    const widgets = state.widgets || [];
    const bg = state.bg || { type: 'solid' };

    const usedFonts = [];
    Object.keys(state.fonts || {}).forEach(function (id) {
      const used = widgets.filter(function (w) { return w.fontId === id; });
      if (used.length) usedFonts.push({ name: state.fonts[id].name, widgets: used });
    });

    const iconOf = function (type) {
      return widgets.filter(function (w) { return w.type === type; })[0];
    };
    const batteryIcon = iconOf('batteryIcon');
    const stepsIcon = iconOf('stepsIcon');
    const ornament = iconOf('ornament');

    const names = {
      time: '时间', battery: '电量', steps: '步数', date: '日期', week: '星期',
      text: '文本', batteryIcon: '电量图标', stepsIcon: '步数图标', ornament: '装饰', line: '分割线'
    };

    const L = [];
    const add = function (s) { L.push(s); };

    add('素材与字体说明');
    add('================');
    add('');
    add('导出的文件只有布局 / 配置 / Java，字体和图片需要你自己补进工程。');
    add('');

    add('一、字体');
    add('--------');
    if (usedFonts.length) {
      add('这份设计里上传并使用的字体：');
      usedFonts.forEach(function (f) {
        add('  · ' + f.name);
        f.widgets.forEach(function (w) {
          add('      用在 ' + w.id + '（' + (names[w.type] || w.type) + '）');
        });
      });
      add('');
      add('字体文件不会自动打包，需要自己放：');
      add('  app/src/main/assets/fonts/  ← 把上面的 .ttf / .otf 文件放进去');
      add('');
      add('代码里这样引用（生成的 WatchFaceImpl 已经写好 applyFont，可直接用）：');
      add('  Typeface tf = Typeface.createFromAsset(getContext().getAssets(), "fonts/' + usedFonts[0].name + '");');
      add('  tvTime1.setTypeface(tf);');
      add('');
      add('  · 文件名必须和上面一致；改了名字就同步改 applyFont 调用里的路径。');
      add('  · 没放字体文件时会 catch 住并回退系统字体，不会崩溃。');
      add('  · XML 里的 textSize 现在按设计尺寸 1:1 输出（设计 40px → 40sp）；换成自定义字体后如果字宽不同，可以再微调 1~2sp。');
    } else {
      add('这份设计没有使用上传字体，文字用系统默认字体，不需要放字体文件。');
      add('想用其它字体：在画布上选中文字控件 → 字体 → 上传字体。');
    }
    add('');

    add('二、图片');
    add('--------');
    const imgs = [];
    if (batteryIcon) imgs.push(['battery.png', '电量图标', batteryIcon.size]);
    if (batteryIcon) imgs.push(['charging.png', '充电图标', batteryIcon.size]);
    if (stepsIcon) imgs.push(['steps.png', '步数图标', stepsIcon.size]);
    if (ornament) imgs.push(['ornament.png', '装饰图', ornament.size]);
    (state.widgets || []).forEach(function (w) {
      if (w.type === 'image') {
        imgs.push([w.imageName || (w.id + '.png'), '图片', w.size]);
      }
    });
    imgs.push(['preview.png', '表盘预览图', Math.max(state.canvas.w, state.canvas.h)]);
    if (bg.type === 'image') imgs.push(['face_bg.png', '背景图', Math.max(state.canvas.w, state.canvas.h)]);

    if (imgs.length) {
      add('布局 / 配置里引用到的 drawable：');
      imgs.forEach(function (item) {
        const px = Math.round(item[2] * 3);
        add('  ' + item[0].padEnd(14) + item[1] + '   建议 ' + Math.round(item[2]) + 'dp（3x 约 ' + px + '×' + px + 'px）');
      });
    }
    add('');
    add('放文件：');
    add('  app/src/main/res/drawable/xxx.png');
    add('  （文件名必须全小写，不能有中文、空格、短横线，只能用下划线）');
    add('');
    add('引用方式：');
    add('  · 布局里写的是 @drawable/battery 这种名字，换图保持同名即可；');
    add('    想换名字就去 layout_watchface.xml 里改 @drawable/xxx。');
    add('  · 代码里用 R.drawable.battery 引用。');
    add('  · preview.png 可以直接用本页「下载 PNG」导出的图，改个名就行。');
    add('  · 自定义图片按控件 id 命名（如 iv_image_1.png），布局里对应 @drawable/iv_image_1。');
    if (bg.type === 'image') {
      add('  · face_bg.png 只在「图片背景」时使用；导出面板里的「下载裁切图」会直接生成按画布裁切好的版本。');
    }
    if (bg.type === 'gradient') {
      add('  · 渐变背景已经生成了 res/drawable/face_bg.xml，不用图片。');
    }
    add('');

    add('三、检查清单');
    add('------------');
    add('[ ] 包名改成自己的（WatchFaceImpl.java + watchface_config.xml）');
    add('    当前包名：' + pkgOf(state) + (pkgOf(state) === PKG ? '（默认值，建议回网页改成自己的）' : '（来自网页里的「应用包名」）'));
    if (usedFonts.length) add('[ ] 放好字体文件到 app/src/main/assets/fonts/');
    if (imgs.length) add('[ ] 放好上面列出的图片到 res/drawable/');
    add('[ ] 编译安装，在 Lunch 里长按表盘 → 添加表盘');
    add('');

    return L.join('\n');
  }

  /* ---------- guide ---------- */

  function guide(state) {
    const widgets = state.widgets || [];
    const has = function (type) {
      return widgets.some(function (w) { return w.type === type; });
    };
    const usedFonts = fontList(state);
    const bg = state.bg || { type: 'solid' };

    const res = [
      '   res/drawable/preview.png     表盘预览图（导出 PNG 改名即可）'
    ];
    if (bg.type === 'gradient') res.push('   res/drawable/face_bg.xml     渐变背景（本页生成）');
    if (bg.type === 'image') res.push('   res/drawable/face_bg.png     背景图（自己放进去）');
    if (has('battery') || has('batteryIcon')) res.push('   res/drawable/battery.png     电量图标');
    if (has('batteryIcon')) res.push('   res/drawable/charging.png    充电图标');
    if (has('stepsIcon')) res.push('   res/drawable/steps.png       步数图标');
    if (has('ornament')) res.push('   res/drawable/ornament.png    装饰图');
    widgets.forEach(function (w) {
      if (w.type === 'image') {
        res.push('   res/drawable/' + (w.imageName || (w.id + '.png')) + '     图片');
      }
    });

    return [
      'Lunch 表盘接入步骤',
      '==================',
      '',
      '0. 包名：' + pkgOf(state),
      '',
      '   这个包名来自网页左侧的「应用包名」，生成的三处都会跟着用它：',
      '',
      '   a) WatchFaceImpl.java / ArcTextView.java 的 package',
      '   b) res/xml/watchface_config.xml 的 watchface="' + pkgOf(state) + '.WatchFaceImpl"',
      widgets.some(function (w) { return w.type === 'arc'; })
        ? '   c) layout_watchface.xml 里 ArcTextView 的全限定类名'
        : null,
      '',
      '   如果和你的工程包名不一致，回网页改「应用包名」重新导出即可。',
      '',
      '1. 新建 Android 应用工程（包名用你自己的）',
      '',
      '2. app/build.gradle.kts 引入表盘库：',
      '',
      '   dependencies {',
      '       implementation(files("./libs/watchface-dev-utils.aar"))',
      '       implementation("com.blankj:utilcodex:1.31.1")',
      '   }',
      '',
      '3. AndroidManifest.xml 注册占位 Activity（启动器靠它发现表盘）：',
      '',
      '   <activity android:name=".StubActivity" android:exported="true">',
      '       <intent-filter>',
      '           <action android:name="com.dudu.wearlauncher.WATCHFACE" />',
      '           <category android:name="android.intent.category.DEFAULT" />',
      '       </intent-filter>',
      '   </activity>',
      '',
      '4. 放入本页生成的文件：',
      '',
      '   res/xml/watchface_config.xml',
      '   res/layout/layout_watchface.xml',
      bg.type === 'gradient' ? '   res/drawable/face_bg.xml' : null,
      '   java/' + pkgOf(state).replace(/\./g, '/') + '/WatchFaceImpl.java',
      widgets.some(function (w) { return w.type === 'arc'; }) ? '   java/' + pkgOf(state).replace(/\./g, '/') + '/ArcTextView.java（弧形文字用）' : null,
      widgets.some(function (w) { return w.type === 'hand'; }) ? '   java/' + pkgOf(state).replace(/\./g, '/') + '/HandView.java（指针用）' : null,
      (widgets.some(function (w) { return w.type === 'arc' || w.type === 'hand'; }))
        ? '   注意：ArcTextView.java / HandView.java 必须和 WatchFaceImpl.java 一起复制，漏了会让布局 inflate 失败、表盘黑屏。'
        : null,
      widgets.some(function (w) { return w.type === 'arc'; }) ? '' : null,
      widgets.some(function (w) { return w.type === 'arc'; }) ? '   弧形文字说明：Android Studio 的布局预览会把 ArcTextView 显示成普通文字，' : null,
      widgets.some(function (w) { return w.type === 'arc'; }) ? '   真机上才是弧形。如果预览里是空白占位，先 Build → Make Project 再刷新预览。' : null,
      '',
      '5. 准备图片与字体资源（不会自动带上，需要自己放）：',
      '',
      res.join('\n'),
      usedFonts.length ? usedFonts.map(function (f) {
        return '   app/src/main/assets/fonts/' + f.name + '   自定义字体（' + f.widgets.length + ' 个控件使用）';
      }).join('\n') : null,
      '',
      '   图片放到 res/drawable/，文件名全小写；',
      '   字体放到 assets/fonts/，代码里用 Typeface.createFromAsset 引用（生成代码已写好 applyFont）。',
      '   详细说明见「素材说明」标签。',
      '',
      '6. 编译安装后打开 Lunch：长按表盘 → 添加表盘 → 选择「' + (state.name || '未命名表盘') + '」。',
      '',
      '布局说明',
      '--------',
      '· 根布局是 androidx.constraintlayout.widget.ConstraintLayout。',
      '· 画布 ' + (state.canvas ? state.canvas.w + ' × ' + state.canvas.h : '320 × 320') + ' dp，每个控件四边都挂了 parent 约束。',
      '· 未居中的轴：bias=0 + layout_marginStart/Top 定位，对应画布 X/Y（右侧/下侧的约束只做锚定）。',
      '· 居中的轴：bias=0.5，两端约束，换分辨率依然对称。',
      '· 坐标和字号是按浏览器渲染估算的，Android Studio 里可能会错位几 dp，',
      '  请在布局预览里对照微调 margin / textSize，再编译。',
      '· 需要保证工程里引入了 ConstraintLayout 依赖：',
      '  implementation("androidx.constraintlayout:constraintlayout:2.1.4")',
      '· 上传的字体只用于网页预览，不会打进导出工程。',
      '  字体文件要自己放进 assets/fonts/，生成代码里的 applyFont 会在初始化时设置它。',
      '· 当前共 ' + widgets.length + ' 个控件。',
      ''
    ].filter(function (l) { return l !== null; }).join('\n');
  }

  /* ---------- files ---------- */

  /* ---------- arc text view ---------- */

  function arcView(state) {
    return [
      'package ' + pkgOf(state) + ';',
      '',
      'import android.content.Context;',
      'import android.content.res.ColorStateList;',
      'import android.graphics.Canvas;',
      'import android.graphics.Paint;',
      'import android.graphics.Path;',
      'import android.graphics.RectF;',
      'import android.util.AttributeSet;',
      'import android.widget.TextView;',
      '',
      '/**',
      ' * 弧形文字：把文字沿一段圆弧绘制。',
      ' * setArc(radiusDp, arcUp) —— radiusDp 是圆弧半径（dp），arcUp=true 上弧，false 下弧。',
      ' */',
      'public class ArcTextView extends TextView {',
      '',
      '    private float radiusDp = 120f;',
      '    private boolean arcUp = true;',
      '',
      '    public ArcTextView(Context context) {',
      '        super(context);',
      '    }',
      '',
      '    public ArcTextView(Context context, AttributeSet attrs) {',
      '        super(context, attrs);',
      '    }',
      '',
      '    public void setArc(float radiusDp, boolean arcUp) {',
      '        this.radiusDp = radiusDp;',
      '        this.arcUp = arcUp;',
      '        requestLayout();',
      '        invalidate();',
      '    }',
      '',
      '    @Override',
      '    protected void onDraw(Canvas canvas) {',
      '        // Android Studio 的布局预览里直接画普通文字，方便摆位置；',
      '        // 真机上才会走下面的圆弧绘制',
      '        if (isInEditMode()) {',
      '            super.onDraw(canvas);',
      '            return;',
      '        }',
      '        CharSequence cs = getText();',
      '        if (cs == null || cs.length() == 0) {',
      '            return;',
      '        }',
      '        String text = cs.toString();',
      '        Paint paint = getPaint();',
      '        paint.setTextSize(getTextSize());',
      '        paint.setTypeface(getTypeface());',
      '        // TextView 的文字颜色是 ColorStateList，默认在 super.onDraw 里才解析；',
      '        // 我们绕过了 super.onDraw，这里自己取一次，避免画成黑色',
      '        ColorStateList colors = getTextColors();',
      '        if (colors != null) {',
      '            paint.setColor(colors.getColorForState(getDrawableState(), 0xFFFFFFFF));',
      '        }',
      '        paint.setTextAlign(Paint.Align.LEFT);',
      '',
      '        float radius = Math.max(24f, radiusDp * getResources().getDisplayMetrics().density);',
      '        float cx = getWidth() / 2f;',
      '        float cy = getHeight() / 2f;',
      '        float centerY = arcUp ? (cy + radius) : (cy - radius);',
      '        float textWidth = paint.measureText(text);',
      '        float sweep = (float) Math.toDegrees(textWidth / radius);',
      '',
      '        Path path = new Path();',
      '        RectF oval = new RectF(cx - radius, centerY - radius, cx + radius, centerY + radius);',
      '        if (arcUp) {',
      '            path.addArc(oval, 270f - sweep / 2f, sweep);',
      '        } else {',
      '            path.addArc(oval, 90f + sweep / 2f, -sweep);',
      '        }',
      '        // 往下挪一点，避免文字上半截被 View 边界裁掉',
      '        try {',
      '            canvas.save();',
      '            canvas.translate(0f, getTextSize() * 0.18f);',
      '            canvas.drawTextOnPath(text, path, 0f, 0f, paint);',
      '            canvas.restore();',
      '        } catch (Exception e) {',
      '            // 极少数预览环境不支持 drawTextOnPath，退回普通文字',
      '            super.onDraw(canvas);',
      '        }',
      '    }',
      '}',
      ''
    ].join('\n');
  }

  /* ---------- hand view ---------- */

  function handView(state) {
    return [
      'package ' + pkgOf(state) + ';',
      '',
      'import android.content.Context;',
      'import android.graphics.Canvas;',
      'import android.graphics.Color;',
      'import android.graphics.Paint;',
      'import android.util.AttributeSet;',
      'import android.view.View;',
      '',
      '/**',
      ' * 指针：画一根从中心指向 12 点的指针。',
      ' * setHand(长度dp, 粗细dp, 颜色) 之后，用 View.setRotation(角度) 让它转起来。',
      ' * View 的边长是 2×长度，所以旋转时指针始终在 View 范围内。',
      ' */',
      'public class HandView extends View {',
      '',
      '    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);',
      '    private float lengthDp = 80f;',
      '    private float thicknessDp = 4f;',
      '    private int handColor = Color.WHITE;',
      '',
      '    public HandView(Context context) {',
      '        super(context);',
      '    }',
      '',
      '    public HandView(Context context, AttributeSet attrs) {',
      '        super(context, attrs);',
      '    }',
      '',
      '    public void setHand(float lengthDp, float thicknessDp, String colorHex) {',
      '        this.lengthDp = lengthDp;',
      '        this.thicknessDp = thicknessDp;',
      '        try {',
      '            this.handColor = Color.parseColor(colorHex);',
      '        } catch (Exception ignored) {',
      '            // 颜色写错时保持白色',
      '        }',
      '        invalidate();',
      '    }',
      '',
      '    @Override',
      '    protected void onDraw(Canvas canvas) {',
      '        float density = getResources().getDisplayMetrics().density;',
      '        float len = lengthDp * density;',
      '        float thick = Math.max(1f, thicknessDp * density);',
      '        float cx = getWidth() / 2f;',
      '        float cy = getHeight() / 2f;',
      '',
      '        paint.setColor(handColor);',
      '        paint.setStrokeWidth(thick);',
      '        paint.setStrokeCap(Paint.Cap.ROUND);',
      '        paint.setStyle(Paint.Style.STROKE);',
      '        // 多出 16% 作为指针尾部',
      '        canvas.drawLine(cx, cy + len * 0.16f, cx, cy - len, paint);',
      '        paint.setStyle(Paint.Style.FILL);',
      '        canvas.drawCircle(cx, cy, thick * 0.6f, paint);',
      '    }',
      '}',
      ''
    ].join('\n');
  }

  /* ---------- files ---------- */

  function files(state) {
    const list = [
      {
        key: 'config', label: 'watchface_config.xml', file: 'watchface_config.xml', lang: 'xml',
        path: 'res/xml/watchface_config.xml', content: config(state)
      },
      {
        key: 'layout', label: 'layout_watchface.xml', file: 'layout_watchface.xml', lang: 'xml',
        path: 'res/layout/layout_watchface.xml', content: layout(state)
      },
      {
        key: 'java', label: 'WatchFaceImpl.java', file: 'WatchFaceImpl.java', lang: 'java',
        path: 'java/' + pkgOf(state).replace(/\./g, '/') + '/WatchFaceImpl.java', content: java(state)
      }
    ];

    if (state.bg && state.bg.type === 'gradient') {
      list.push({
        key: 'bg', label: 'face_bg.xml', file: 'face_bg.xml', lang: 'xml',
        path: 'res/drawable/face_bg.xml', content: gradientDrawable(state)
      });
    }

    if ((state.widgets || []).some(function (w) { return w.type === 'arc'; })) {
      list.push({
        key: 'arcview', label: 'ArcTextView.java', file: 'ArcTextView.java', lang: 'java',
        path: 'java/' + pkgOf(state).replace(/\./g, '/') + '/ArcTextView.java', content: arcView(state)
      });
    }

    if ((state.widgets || []).some(function (w) { return w.type === 'hand'; })) {
      list.push({
        key: 'handview', label: 'HandView.java', file: 'HandView.java', lang: 'java',
        path: 'java/' + pkgOf(state).replace(/\./g, '/') + '/HandView.java', content: handView(state)
      });
    }

    list.push({
      key: 'assets', label: '素材说明', file: 'README-assets.txt', lang: 'text',
      path: 'README-assets.txt', content: assets(state)
    });

    list.push({
      key: 'guide', label: '接入步骤', file: 'README.txt', lang: 'text',
      path: 'README.txt', content: guide(state)
    });

    return list;
  }

  global.LunchCodeGen = { files: files, version: BUILD };

})(window);
