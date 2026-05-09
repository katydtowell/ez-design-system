// ════════════════════════════════════════════════════════════════════════
// EZFacility Design System — Figma Component Generator  v1.3
// ════════════════════════════════════════════════════════════════════════
//
// BEFORE RUNNING:
//   1. Import the three variable collections from ezfacility-figma-variables.zip
//      (IMPORT-INSTRUCTIONS.txt explains how). Collections must be named exactly:
//        "Color & Surface"   "Numeric"   "Effects"
//   2. Fira Sans must be available in Figma (Regular, Medium, SemiBold, Bold).
//   3. Open Plugin Console: Menu → Plugins → Development → Open Console
//   4. Paste this entire script and press Enter / click Run.
//
// The script creates a page "EZF Components", builds every component as a
// proper Figma ComponentSet, binds colors to your imported variables, and
// also creates all Text Styles and Effect Styles automatically.
// ════════════════════════════════════════════════════════════════════════

(async function EZFComponentGenerator() {
  'use strict';

  // ── Fonts ──────────────────────────────────────────────────────────────
  const F = {
    reg:  { family: 'Fira Sans', style: 'Regular'  },
    med:  { family: 'Fira Sans', style: 'Medium'   },
    semi: { family: 'Fira Sans', style: 'SemiBold' },
    bold: { family: 'Fira Sans', style: 'Bold'     },
  };
  await Promise.all(Object.values(F).map(f => figma.loadFontAsync(f)));

  // ── Hex fallback palette ───────────────────────────────────────────────
  const HEX = {
    primary:      '#00C28A', primaryHov: '#00B07C',
    danger:       '#D41840', dangerOn:   '#F06B6B',
    warning:      '#C9A300', warningFill:'#FFCE00',
    info:         '#00BCC2',
    ink:          '#0A0E0F', white:      '#FFFFFF',
    canvas:       '#0A0E0F', card:       '#182023',
    secondary:    '#29373D', tertiary:   '#3E535B',
    neutral:      '#597179', muted:      '#A1BDC6',
    textPri:      '#DFE9EC', textSec:    '#A1BDC6', textTer: '#6E8B94',
    textPriLt:    '#182023', textSecLt:  '#3E535B', textTerLt:'#506771',
    borderDef:    '#1F2A2D', borderDefLt:'#E2E8EA',
  };

  // ── Variable lookup ────────────────────────────────────────────────────
  const allVars = await figma.variables.getLocalVariablesAsync();
  const VAR = {};
  for (const v of allVars) VAR[v.name] = v;

  // ── Create / refresh Numeric variables (spacing · radius · fontSize) ──
  // We create these in the script rather than relying on import so that
  // scopes are always correct and bindings always work.
  {
    const NUMERIC_DEFS = [
      { name:'spacing/0',     value:0   },
      { name:'spacing/1',     value:4   },
      { name:'spacing/2',     value:8   },
      { name:'spacing/3',     value:12  },
      { name:'spacing/4',     value:16  },
      { name:'spacing/5',     value:20  },
      { name:'spacing/6',     value:24  },
      { name:'spacing/8',     value:32  },
      { name:'spacing/10',    value:40  },
      { name:'spacing/12',    value:48  },
      { name:'spacing/16',    value:64  },
      { name:'radius/xs',     value:2   },
      { name:'radius/sm',     value:4   },
      { name:'radius/md',     value:6   },
      { name:'radius/lg',     value:8   },
      { name:'radius/xl',     value:10  },
      { name:'radius/2xl',    value:16  },
      { name:'radius/pill',   value:999 },
      { name:'fontSize/2xs',  value:9   },
      { name:'fontSize/micro',value:10  },
      { name:'fontSize/xs',   value:11  },
      { name:'fontSize/sm',   value:12  },
      { name:'fontSize/base', value:13  },
      { name:'fontSize/md',   value:14  },
      { name:'fontSize/lg',   value:15  },
      { name:'fontSize/xl',   value:18  },
      { name:'fontSize/2xl',  value:22  },
    ];
    const allColls = await figma.variables.getLocalVariableCollectionsAsync();
    let numColl = allColls.find(c => c.name === 'Numeric');
    if (!numColl) {
      numColl = figma.variables.createVariableCollection('Numeric');
      console.log('✅ Created "Numeric" variable collection');
    }
    const modeId = numColl.defaultModeId;
    const freshVars = await figma.variables.getLocalVariablesAsync();
    for (const def of NUMERIC_DEFS) {
      let v = freshVars.find(ev => ev.name === def.name && ev.variableCollectionId === numColl.id);
      if (!v) v = figma.variables.createVariable(def.name, numColl, 'FLOAT');
      v.scopes = ['ALL_SCOPES'];
      v.setValueForMode(modeId, def.value);
      VAR[def.name] = v;
    }
    console.log(`✅ Numeric variables ready: ${NUMERIC_DEFS.length} variables with ALL_SCOPES`);
  }

  if (allVars.length === 0) {
    console.warn('⚠️  No variables found. Components will use hex fallbacks.');
    console.warn('   Import the EZFacility variable collections first for full binding.');
  } else {
    console.log(`✅ Found ${allVars.length} variables. First few names:`);
    allVars.slice(0, 8).forEach(v => console.log(`   "${v.name}"`));
  }

  // ── Create Text Styles ────────────────────────────────────────────────
  const TEXT_STYLE_DEFS = [
    { name:'Heading/2XL',  style:'Bold',     size:22, lh:120, ls:-0.5 },
    { name:'Heading/XL',   style:'Bold',     size:18, lh:120, ls:-0.5 },
    { name:'Heading/LG',   style:'SemiBold', size:15, lh:120, ls: 0   },
    { name:'Heading/MD',   style:'SemiBold', size:14, lh:120, ls: 0   },
    { name:'Heading/SM',   style:'SemiBold', size:13, lh:120, ls: 0   },
    { name:'Body/LG',      style:'Regular',  size:15, lh:150, ls: 0   },
    { name:'Body/MD',      style:'Regular',  size:13, lh:150, ls: 0   },
    { name:'Body/SM',      style:'Regular',  size:12, lh:150, ls: 0   },
    { name:'Label/LG',     style:'Medium',   size:13, lh:100, ls: 0   },
    { name:'Label/MD',     style:'Medium',   size:12, lh:100, ls: 0   },
    { name:'Label/SM',     style:'Medium',   size:11, lh:100, ls: 0   },
    { name:'Label/XS',     style:'Medium',   size:10, lh:100, ls: 0   },
    { name:'Caption',      style:'Regular',  size:11, lh:150, ls: 0   },
    { name:'Micro',        style:'Regular',  size: 9, lh:150, ls: 0   },
    { name:'Eyebrow',      style:'SemiBold', size:11, lh:100, ls: 1.5 },
    { name:'Stat/Value',   style:'Bold',     size:28, lh:100, ls:-0.5 },
  ];
  {
    const existing = await figma.getLocalTextStylesAsync();
    for (const def of TEXT_STYLE_DEFS) {
      const ts = existing.find(s => s.name === def.name) || figma.createTextStyle();
      ts.name = def.name;
      ts.fontName = { family: 'Fira Sans', style: def.style };
      ts.fontSize = def.size;
      ts.lineHeight    = { unit:'PERCENT', value: def.lh };
      ts.letterSpacing = { unit:'PIXELS',  value: def.ls };
    }
  }
  console.log(`✅ Text styles created/updated: ${TEXT_STYLE_DEFS.length}`);

  // Build text-style ID lookup so component builders can apply styles by name
  const _allTStyles = await figma.getLocalTextStylesAsync();
  const TSTYLE = {};
  for (const s of _allTStyles) TSTYLE[s.name] = s.id;

  // ── Create Effect Styles ──────────────────────────────────────────────
  const EFFECT_STYLE_DEFS = [
    { name:'Shadow/SM', y:1,  blur:3,  spread: 0,  a:0.30 },
    { name:'Shadow/MD', y:4,  blur:12, spread: 0,  a:0.35 },
    { name:'Shadow/LG', y:8,  blur:24, spread:-4,  a:0.45 },
  ];
  {
    const existing = await figma.getLocalEffectStylesAsync();
    for (const def of EFFECT_STYLE_DEFS) {
      const es = existing.find(s => s.name === def.name) || figma.createEffectStyle();
      es.name = def.name;
      es.effects = [{
        type:'DROP_SHADOW',
        color:{ r:0, g:0, b:0, a: def.a },
        offset:{ x:0, y: def.y },
        radius: def.blur,
        spread: def.spread,
        visible:true,
        blendMode:'NORMAL',
      }];
    }
  }
  console.log(`✅ Effect styles created/updated: ${EFFECT_STYLE_DEFS.length}`);

  // ── Colour helpers ──────────────────────────────────────────────────────
  function hexRgb(h) {
    return { r:parseInt(h.slice(1,3),16)/255, g:parseInt(h.slice(3,5),16)/255, b:parseInt(h.slice(5,7),16)/255 };
  }
  function solid(hex, op=1) {
    return [{ type:'SOLID', color:hexRgb(hex), opacity:op }];
  }
  function solidRgba(r,g,b,a) {
    return [{ type:'SOLID', color:{r,g,b}, opacity:a }];
  }
  // Returns fills bound to a variable; falls back to hex if variable not found
  function cv(varName, fallback='#000000', op=1) {
    const v = VAR[varName];
    if (!v) return solid(fallback, op);
    const base = { type:'SOLID', color:{r:0,g:0,b:0}, opacity:op };
    return [figma.variables.setBoundVariableForPaint(base, 'color', v)];
  }
  const noFill = () => [];

  // ── Numeric variable helpers (spacing · radius · fontSize) ────────────
  // Token steps and their Figma variable names (from the "Numeric" collection)
  const SP_STEPS  = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64];
  const SP_NAMES  = ['spacing/0','spacing/1','spacing/2','spacing/3','spacing/4',
                     'spacing/5','spacing/6','spacing/8','spacing/10','spacing/12','spacing/16'];
  const RAD_STEPS = [2, 4, 6, 8, 10, 16, 999];
  const RAD_NAMES = ['radius/xs','radius/sm','radius/md','radius/lg','radius/xl','radius/2xl','radius/pill'];
  const FS_STEPS  = [9, 10, 11, 12, 13, 14, 15, 18, 22];
  const FS_NAMES  = ['fontSize/2xs','fontSize/micro','fontSize/xs','fontSize/sm',
                     'fontSize/base','fontSize/md','fontSize/lg','fontSize/xl','fontSize/2xl'];

  // Snaps a raw value to the nearest token step (prefers rounding UP).
  // Returns { value, varName } — varName is null when value is 0 with no 0-token.
  function snapVal(v, steps, names) {
    const exact = steps.indexOf(v);
    if (exact !== -1) return { value: steps[exact], varName: names[exact] };
    if (v === 0) return { value: 0, varName: null };          // 0 with no token
    if (v >= 900) return { value: 999, varName: 'radius/pill' }; // pill/full-round shortcut
    const upIdx = steps.findIndex(s => s > v);
    if (upIdx !== -1) return { value: steps[upIdx], varName: names[upIdx] };
    return { value: steps[steps.length - 1], varName: names[names.length - 1] };
  }

  // Sets a numeric layout property and binds the matching Figma variable when available.
  function bindNum(node, prop, rawVal, steps, names) {
    const { value, varName } = snapVal(rawVal, steps, names);
    node[prop] = value;
    if (varName && VAR[varName]) {
      try { node.setBoundVariable(prop, VAR[varName]); }
      catch (e) { console.warn(`⚠️  bindNum: could not bind "${varName}" to .${prop}:`, e.message); }
    }
  }
  const bindSp  = (n, p, v) => bindNum(n, p, v, SP_STEPS,  SP_NAMES);
  const bindRad = (n, p, v) => bindNum(n, p, v, RAD_STEPS, RAD_NAMES);
  const bindFs  = (n, p, v) => bindNum(n, p, v, FS_STEPS,  FS_NAMES);

  // ── Frame / Component builder ──────────────────────────────────────────
  // IMPORTANT sizing rule:
  //   For HORIZONTAL layout: primary axis = width, counter axis = height
  //   For VERTICAL layout:   primary axis = height, counter axis = width
  // To get a VERTICAL frame with fixed WIDTH + auto HEIGHT: pAxis:'AUTO', cAxis:'FIXED', w:N
  // To get a HORIZONTAL frame with auto WIDTH + fixed HEIGHT: pAxis:'AUTO', cAxis:'FIXED', h:N
  function makeFrame(opts={}, asComponent=false) {
    const n = asComponent ? figma.createComponent() : figma.createFrame();
    const {
      name='Frame', dir='HORIZONTAL', w=null, h=null,
      pl=0, pr=0, pt=0, pb=0, gap=0, radius=0,
      fills=[], strokes=[], strokeW=1, strokeAlign='INSIDE',
      pAxis='AUTO', cAxis='AUTO',
      pAlign='MIN',
      clip=false, opacity=1,
    } = opts;
    // VERTICAL frames default to left-align (MIN) on the counter (horizontal) axis.
    // HORIZONTAL frames default to center-align (CENTER) on the counter (vertical) axis.
    // Either can be overridden by passing an explicit cAlign in opts.
    const cAlign = opts.cAlign !== undefined ? opts.cAlign : (dir === 'VERTICAL' ? 'MIN' : 'CENTER');

    n.name       = name;
    n.layoutMode = dir;               // layoutMode FIRST always

    // Set raw numeric values first so resize() and sizing modes work correctly
    const _spSnap = (v) => snapVal(v, SP_STEPS, SP_NAMES).value;
    const _radSnap = (v) => v > 0 ? snapVal(v, RAD_STEPS, RAD_NAMES).value : 0;
    n.paddingLeft   = _spSnap(pl);
    n.paddingRight  = _spSnap(pr);
    n.paddingTop    = _spSnap(pt);
    n.paddingBottom = _spSnap(pb);
    n.itemSpacing   = _spSnap(gap);
    n.cornerRadius  = _radSnap(radius);

    n.fills  = fills;
    if (strokes.length) {
      n.strokes = strokes; n.strokeWeight = strokeW; n.strokeAlign = strokeAlign;
    }
    n.clipsContent = clip;
    n.opacity = opacity;

    // resize() temporarily forces FIXED on both axes;
    // set sizing modes AFTER so they override it correctly
    if (w !== null && h !== null) n.resize(w, h);
    else if (w !== null)          n.resize(w, Math.max(n.height, 1));
    else if (h !== null)          n.resize(Math.max(n.width,  1), h);

    n.primaryAxisSizingMode = pAxis;
    n.counterAxisSizingMode = cAxis;
    n.primaryAxisAlignItems  = pAlign;
    n.counterAxisAlignItems  = cAlign;

    // Bind spacing/radius variables LAST — after all structural operations
    // so nothing resets the variable binding before it can stick
    bindSp(n, 'paddingLeft',   pl);
    bindSp(n, 'paddingRight',  pr);
    bindSp(n, 'paddingTop',    pt);
    bindSp(n, 'paddingBottom', pb);
    bindSp(n, 'itemSpacing',   gap);
    if (radius > 0) bindRad(n, 'cornerRadius', radius);

    return n;
  }
  const frame = (opts) => makeFrame(opts, false);
  const comp  = (opts) => makeFrame(opts, true);

  // ── Async text-style queue ────────────────────────────────────────────
  // Collect {node, id} pairs during component building; flush with
  // setTextStyleIdAsync at the very end, before zoom-to-fit.
  const _tsQueue = [];

  // ── Text helpers ───────────────────────────────────────────────────────
  // txt: auto-sizes to content (single-line labels, headings, short strings)
  // styleName: optional shared text style name (e.g. 'Eyebrow', 'Heading/SM', 'Body/MD').
  // When provided the style drives font/size/spacing — fills still apply individually.
  function txt(chars, font=F.reg, size=13, fills=solid(HEX.textPri), letterSpacing=0, styleName=null) {
    const n = figma.createText();
    n.fontName = font;                // font must be set before assigning characters
    n.characters = String(chars);
    if (styleName && TSTYLE[styleName]) {
      _tsQueue.push({ node: n, id: TSTYLE[styleName], fills }); // fills restored after style
    } else {
      bindFs(n, 'fontSize', size);
      if (letterSpacing) n.letterSpacing = { unit:'PIXELS', value:letterSpacing };
    }
    n.fills = fills;
    n.textAutoResize = 'WIDTH_AND_HEIGHT';
    return n;
  }
  // wrapTxt: fills parent width and wraps (body copy, descriptions, messages).
  // Parent must be an auto-layout frame; text stretches on the counter axis.
  function wrapTxt(chars, font=F.reg, size=13, fills=solid(HEX.textPri), styleName=null) {
    const n = figma.createText();
    n.fontName = font;
    n.characters = String(chars);     // set while WIDTH_AND_HEIGHT (default)
    if (styleName && TSTYLE[styleName]) {
      _tsQueue.push({ node: n, id: TSTYLE[styleName], fills }); // fills restored after style
    } else {
      bindFs(n, 'fontSize', size);
    }
    n.fills = fills;
    n.textAutoResize = 'HEIGHT';      // wraps at parent-constrained width
    n.layoutAlign = 'STRETCH';        // fills counter axis of parent
    return n;
  }

  // ── Shape helpers ──────────────────────────────────────────────────────
  function rect(w, h, fills=[], radius=0) {
    const n = figma.createRectangle();
    n.resize(w, h); n.fills = fills;
    if (radius > 0) bindRad(n, 'cornerRadius', radius); else n.cornerRadius = 0;
    return n;
  }
  function ellipse(d, fills=[]) {
    const n = figma.createEllipse();
    n.resize(d, d); n.fills = fills;
    return n;
  }
  // Creates an icon node from the icon pack (24×24 source paths, scaled to `size`).
  // Uses createNodeFromSvg so the SVG parser handles path syntax; then applies
  // fills recursively so variable-bound paints work on every vector child.
  // strokeW > 0 adds an OUTSIDE stroke of that weight in the same colour as fills,
  // giving a thicker visual weight without changing the path geometry.
  function makeIconNode(name, size, fills, strokeW=0) {
    const paths = ICON_PATHS[name];
    if (!paths) return rect(size, size, fills);
    const svgStr = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
      + paths.map(d => `<path fill="#000000" d="${d}"/>`).join('') + '</svg>';
    const n = figma.createNodeFromSvg(svgStr);
    n.resize(size, size);
    if ('clipsContent' in n) n.clipsContent = false; // never clip icon overflow
    function applyFills(node) {
      if (node.type === 'VECTOR') {
        node.fills = fills;
        if (strokeW > 0) {
          node.strokes      = fills;        // same variable-bound paint as fill
          node.strokeWeight = strokeW;
          node.strokeAlign  = 'OUTSIDE';
        } else {
          node.strokes = [];
        }
      }
      if ('children' in node) node.children.forEach(applyFills);
    }
    applyFills(n);
    return n;
  }

  // ── Icon path data (Streamline Light, 24×24 viewBox) ─────────────────
  const ICON_PATHS = {
  "Search": ['M 23.5,24 c-0.134,0 -0.259 -0.052 -0.354 -0.146 l-9.004 -9.004 C 12.582,16.238,10.588,17,8.5,17 C 3.813,17,0,13.187,0,8.5 C 0,3.813,3.813,0,8.5,0 C 13.187,0,17,3.813,17,8.5 c 0,2.088 -0.762,4.082 -2.151,5.642 l 9.004,9.004 C 23.948,23.241,24,23.366,24,23.5 s-0.052,0.259 -0.146,0.354 S 23.634,24,23.5,24 z M 8.5,1 C 4.365,1,1,4.365,1,8.5 S 4.365,16,8.5,16 S 16,12.635,16,8.5 S 12.635,1,8.5,1 z'],
  "Add": ['M 12,23.5 c-0.276,0 -0.5 -0.224 -0.5 -0.5 V 12.5 H 1 c-0.276,0 -0.5 -0.224 -0.5 -0.5 c 0 -0.276,0.224 -0.5,0.5 -0.5 h 10.5 V 1 c 0 -0.276,0.224 -0.5,0.5 -0.5 c 0.276,0,0.5,0.224,0.5,0.5 v 10.5 H 23 c 0.276,0,0.5,0.224,0.5,0.5 c 0,0.276 -0.224,0.5 -0.5,0.5 H 12.5 V 23 C 12.5,23.276,12.276,23.5,12,23.5 z'],
  "Close": ['M 23.5,23.999 c-0.134,0 -0.259 -0.052 -0.354 -0.146 L 12,12.706 L 0.854,23.853 c-0.094,0.094 -0.22,0.146 -0.354,0.146 s-0.259 -0.052 -0.354 -0.146 c-0.195 -0.195 -0.195 -0.512,0 -0.707 l 11.146 -11.146 L 0.147,0.853 c-0.195 -0.195 -0.195 -0.512,0 -0.707 C 0.241,0.051,0.367 -0.001,0.5 -0.001 s 0.259,0.052,0.354,0.146 L 12,11.292 L 23.147,0.146 c 0.094 -0.094,0.22 -0.146,0.354 -0.146 s 0.259,0.052,0.354,0.146 c 0.195,0.195,0.195,0.512,0,0.707 L 12.707,11.999 l 11.146,11.146 c 0.195,0.195,0.195,0.512,0,0.707 C 23.759,23.947,23.634,23.999,23.5,23.999 z'],
  "Check": ['M 7.001 23.999 c -0.132 0 -0.261 -0.053 -0.354 -0.147 l -6.5 -6.5 c -0.195 -0.195 -0.195 -0.512 0 -0.707 c 0.094 -0.094 0.22 -0.146 0.354 -0.146 s 0.259 0.052 0.354 0.146 l 6.083 6.083 L 23.094 0.208 c 0.094 -0.13 0.246 -0.208 0.406 -0.208 c 0.105 0 0.206 0.032 0.291 0.094 c 0.109 0.078 0.18 0.193 0.202 0.325 c 0.022 0.132 -0.009 0.264 -0.087 0.373 l -16.5 23 c -0.086 0.119 -0.219 0.195 -0.365 0.207 C 7.035 23.998 7.008 23.999 7.001 23.999 z'],
  "Edit": ['M 0.507,24 c-0.132,0 -0.26 -0.053 -0.354 -0.146 c-0.135 -0.135 -0.181 -0.331 -0.121 -0.511 l 2.121 -6.364 c 0.005 -0.014,0.014 -0.034,0.021 -0.047 c 0.02 -0.047,0.05 -0.093,0.087 -0.133 c 0.003 -0.003,0.006 -0.007,0.009 -0.01 L 18.033,1.025 c 0.661 -0.639,1.524 -0.989,2.433 -0.989 l 0.065,0.001 c 0.935,0.016,1.807,0.396,2.457,1.068 c 1.317,1.364,1.317,3.5,0,4.863 l-0.698,0.698 c-0.005,0.006 -0.01,0.011 -0.015,0.016 l-15.05,15.05 c-0.01,0.01 -0.021,0.019 -0.033,0.028 c-0.035,0.029 -0.072,0.052 -0.112,0.071 c-0.001,0 -0.003,0.001 -0.005,0.002 c-0.012,0.007 -0.03,0.016 -0.054,0.023 l-6.356,2.118 C 0.615,23.991,0.562,24,0.507,24 z M 1.298,22.709 l 4.648 -1.549 l-3.099 -3.099 L 1.298,22.709 z M 6.872,20.672 L 21.215,6.329 l-3.536 -3.536 L 3.336,17.136 L 6.872,20.672 z M 21.921,5.621 l 0.354 -0.354 c 0.936 -0.969,0.934 -2.494 -0.006 -3.467 c-0.464 -0.48 -1.087 -0.751 -1.755 -0.763 l-0.045,0 c-0.65,0 -1.267,0.249 -1.736,0.702 l-0.347,0.347 L 21.921,5.621 z'],
  "Trash": ['M 4.5,24 C 3.673,24,3,23.327,3,22.5 V 4 H 0.5 C 0.224,4,0,3.776,0,3.5 S 0.224,3,0.5,3 H 7 V 1.5 C 7,0.673,7.673,0,8.5,0 h 7 C 16.327,0,17,0.673,17,1.5 V 3 h 6.5 C 23.776,3,24,3.224,24,3.5 S 23.776,4,23.5,4 H 21 v 18.5 c 0,0.827 -0.673,1.5 -1.5,1.5 H 4.5 z M 4,22.5 C 4,22.776,4.224,23,4.5,23 h 15 c 0.276,0,0.5 -0.224,0.5 -0.5 V 4 H 4 V 22.5 z M 16,3 V 1.5 C 16,1.224,15.776,1,15.5,1 h-7 C 8.224,1,8,1.224,8,1.5 V 3 H 16 z', 'M 7.5,19.5 C 7.224,19.5,7,19.276,7,19 V 7 c 0 -0.276,0.224 -0.5,0.5 -0.5 S 8,6.724,8,7 v 12 C 8,19.276,7.776,19.5,7.5,19.5 z', 'M 12,19.5 c-0.276,0 -0.5 -0.224 -0.5 -0.5 V 7 c 0 -0.276,0.224 -0.5,0.5 -0.5 c 0.276,0,0.5,0.224,0.5,0.5 v 12 C 12.5,19.276,12.276,19.5,12,19.5 z', 'M 16.5,19.5 c-0.276,0 -0.5 -0.224 -0.5 -0.5 V 7 c 0 -0.276,0.224 -0.5,0.5 -0.5 S 17,6.724,17,7 v 12 C 17,19.276,16.776,19.5,16.5,19.5 z'],
  "Menu": ['M 3,7.5 C 2.724,7.5,2.5,7.276,2.5,7 S 2.724,6.5,3,6.5 h 18 c 0.276,0,0.5,0.224,0.5,0.5 S 21.276,7.5,21,7.5 H 3 z', 'M 3,12.5 c-0.276,0 -0.5 -0.224 -0.5 -0.5 c 0 -0.276,0.224 -0.5,0.5 -0.5 h 18 c 0.276,0,0.5,0.224,0.5,0.5 c 0,0.276 -0.224,0.5 -0.5,0.5 H 3 z', 'M 3,17.5 c-0.276,0 -0.5 -0.224 -0.5 -0.5 s 0.224 -0.5,0.5 -0.5 h 18 c 0.276,0,0.5,0.224,0.5,0.5 s-0.224,0.5 -0.5,0.5 H 3 z'],
  "Calendar": ['M 1.5,24.001 c-0.827,0 -1.5 -0.673 -1.5 -1.5 v-19 c 0 -0.827,0.673 -1.5,1.5 -1.5 H 5 v-1.5 c 0 -0.276,0.224 -0.5,0.5 -0.5 S 6,0.225,6,0.501 v 1.5 h 12 v-1.5 c 0 -0.276,0.224 -0.5,0.5 -0.5 s 0.5,0.224,0.5,0.5 v 1.5 h 3.5 c 0.827,0,1.5,0.673,1.5,1.5 v 19 c 0,0.827 -0.673,1.5 -1.5,1.5 H 1.5 z M 1,22.501 c 0,0.276,0.224,0.5,0.5,0.5 h 21 c 0.276,0,0.5 -0.224,0.5 -0.5 v-14.5 H 1 V 22.501 z M 23,7.001 v-3.5 c 0 -0.276 -0.224 -0.5 -0.5 -0.5 H 19 v 2.5 c 0,0.276 -0.224,0.5 -0.5,0.5 S 18,5.777,18,5.501 v-2.5 H 6 v 2.5 c 0,0.276 -0.224,0.5 -0.5,0.5 S 5,5.777,5,5.501 v-2.5 H 1.5 c-0.276,0 -0.5,0.224 -0.5,0.5 v 3.5 H 23 z'],
  "Bell": ['M 12,24 c-1.738,0 -3.216 -1.3 -3.461 -3 H 0.5 C 0.224,21,0,20.776,0,20.5 S 0.224,20,0.5,20 C 1.879,20,3,18.878,3,17.5 V 11 c 0.001 -3.63,2.247 -6.959,5.602 -8.326 c 0.339 -1.362,1.437 -2.378,2.833 -2.605 c 0.187 -0.03,0.376 -0.046,0.564 -0.046 c 1.602,0,3.008,1.107,3.394,2.651 C 18.749,4.041,20.996,7.37,21,11 v 6.5 c 0,1.378,1.122,2.5,2.5,2.5 c 0.276,0,0.5,0.224,0.5,0.5 S 23.776,21,23.5,21 h-8.039 C 15.216,22.7,13.738,24,12,24 z M 9.552,21 c 0.235,1.141,1.261,2,2.448,2 s 2.213 -0.859,2.448 -2 H 9.552 z M 21.051,20 C 20.383,19.348,20,18.456,20,17.5 V 11 c-0.004 -3.323 -2.099 -6.333 -5.215 -7.49 c-0.168 -0.062 -0.291 -0.211 -0.32 -0.388 c-0.198 -1.216 -1.236 -2.099 -2.468 -2.099 c-0.134,0 -0.269,0.011 -0.402,0.032 C 10.534,1.229,9.704,2.059,9.53,3.121 C 9.502,3.299,9.379,3.447,9.211,3.51 C 6.095,4.667,4.001,7.677,4,11 v 6.5 c 0,0.956 -0.383,1.848 -1.051,2.5 H 21.051 z'],
  "Settings": ['M 11.5,24 c-0.827,0 -1.5 -0.673 -1.5 -1.5 v-1.848 c-0.796 -0.188 -1.575 -0.456 -2.318 -0.799 l-1.339,1.34 c-0.283,0.283 -0.66,0.439 -1.061,0.439 s-0.778 -0.156 -1.061 -0.439 L 2.803,19.78 c-0.585 -0.585 -0.585 -1.537 -0.001 -2.122 l 1.34 -1.34 c-0.342 -0.743 -0.61 -1.521 -0.799 -2.318 H 1.5 c-0.827,0 -1.5 -0.673 -1.5 -1.5 v-1 c 0 -0.827,0.673 -1.5,1.5 -1.5 h 1.848 c 0.188 -0.797,0.457 -1.574,0.799 -2.318 l-1.34 -1.339 c-0.585 -0.585 -0.585 -1.536,0 -2.121 l 1.415 -1.415 C 4.504,2.526,4.881,2.37,5.282,2.37 S 6.06,2.526,6.343,2.808 l 1.339,1.337 C 8.425,3.803,9.203,3.535,10,3.347 V 1.5 C 10,0.673,10.673,0,11.5,0 h 1 C 13.327,0,14,0.673,14,1.5 v 1.849 c 0.797,0.188,1.574,0.456,2.317,0.799 l 1.34 -1.339 c 0.283 -0.283,0.66 -0.438,1.061 -0.438 c 0.401,0,0.778,0.156,1.061,0.438 l 1.417,1.414 c 0.585,0.585,0.585,1.537,0,2.121 l-1.339,1.338 c 0.343,0.744,0.611,1.522,0.799,2.318 H 22.5 c 0.827,0,1.5,0.673,1.5,1.5 v 1 c 0,0.827 -0.673,1.5 -1.5,1.5 h-1.844 c-0.189,0.798 -0.458,1.578 -0.802,2.323 l 1.339,1.34 c 0.585,0.585,0.585,1.536,0,2.121 l-1.414,1.414 c-0.283,0.283 -0.659,0.439 -1.061,0.439 s-0.778 -0.156 -1.061 -0.439 l-1.341 -1.339 c-0.742,0.342 -1.52,0.61 -2.317,0.799 V 22.5 c 0,0.827 -0.673,1.5 -1.5,1.5 H 11.5 z M 7.578,18.75 c 0.077,0,0.153,0.018,0.222,0.052 c 0.887,0.44,1.828,0.762,2.798,0.958 C 10.831,19.806,11,20.013,11,20.25 v 2.25 c 0,0.276,0.224,0.5,0.5,0.5 h 1 c 0.276,0,0.5 -0.224,0.5 -0.5 v-2.245 c 0 -0.237,0.169 -0.444,0.401 -0.49 c 0.969 -0.195,1.91 -0.517,2.796 -0.958 c 0.069 -0.034,0.146 -0.052,0.222 -0.052 c 0.133,0,0.259,0.052,0.353,0.146 l 1.592,1.589 c 0.094,0.094,0.22,0.146,0.354,0.146 s 0.259 -0.052,0.354 -0.146 l 1.414 -1.414 c 0.094 -0.094,0.146 -0.22,0.146 -0.353 c 0 -0.134 -0.052 -0.259 -0.146 -0.354 l-1.589 -1.59 c-0.152 -0.152 -0.19 -0.384 -0.094 -0.576 c 0.442 -0.887,0.765 -1.83,0.961 -2.802 C 19.811,13.168,20.017,13,20.254,13 H 22.5 c 0.276,0,0.5 -0.224,0.5 -0.5 v-1 c 0 -0.276 -0.224 -0.5 -0.5 -0.5 h-2.247 c-0.237,0 -0.444 -0.169 -0.49 -0.401 c-0.195 -0.97 -0.517 -1.911 -0.958 -2.798 c-0.096 -0.192 -0.058 -0.424,0.094 -0.576 l 1.589 -1.588 c 0.195 -0.195,0.195 -0.512,0 -0.707 l-1.417 -1.414 c-0.095 -0.094 -0.22 -0.146 -0.354 -0.146 c-0.134,0 -0.259,0.052 -0.353,0.146 l-1.59,1.589 c-0.094,0.094 -0.219,0.146 -0.353,0.146 c-0.077,0 -0.154 -0.018 -0.223 -0.052 c-0.885 -0.44 -1.826 -0.762 -2.796 -0.958 C 13.169,4.194,13,3.988,13,3.751 V 1.5 C 13,1.224,12.776,1,12.5,1 h-1 C 11.224,1,11,1.224,11,1.5 v 2.249 c 0,0.237 -0.169,0.443 -0.401,0.49 c-0.97,0.195 -1.911,0.517 -2.797,0.958 C 7.733,5.231,7.656,5.249,7.579,5.249 c-0.133,0 -0.259 -0.052 -0.353 -0.146 l-1.59 -1.587 C 5.541,3.422,5.416,3.37,5.282,3.37 S 5.023,3.421,4.928,3.516 L 3.514,4.931 c-0.195,0.195 -0.195,0.512,0,0.707 l 1.59,1.589 c 0.152,0.152,0.19,0.384,0.094,0.576 C 4.758,8.689,4.436,9.63,4.24,10.6 c-0.047,0.232 -0.253,0.401 -0.49,0.401 H 1.5 c-0.276,0 -0.5,0.224 -0.5,0.5 v 1 c 0,0.276,0.224,0.5,0.5,0.5 h 2.246 c 0.237,0,0.443,0.169,0.49,0.401 c 0.196,0.97,0.518,1.912,0.958,2.798 c 0.096,0.192,0.058,0.424 -0.094,0.576 l-1.59,1.59 c-0.195,0.195 -0.195,0.512,0,0.707 l 1.418,1.414 c 0.094,0.094,0.22,0.146,0.354,0.146 c 0.134,0,0.259 -0.052,0.354 -0.146 l 1.589 -1.59 C 7.319,18.802,7.444,18.75,7.578,18.75 z', 'M 12,17.001 c-2.757,0 -5 -2.243 -5 -5 c 0 -2.757,2.243 -5,5 -5 c 2.757,0,5,2.243,5,5 C 17,14.758,14.757,17.001,12,17.001 z M 12,8.001 c-2.206,0 -4,1.794 -4,4 s 1.794,4,4,4 s 4 -1.794,4 -4 S 14.206,8.001,12,8.001 z'],
  "User": ['M 10,24 c-0.258,0 -0.477 -0.201 -0.498 -0.458 L 9.04,18 H 7 c-0.276,0 -0.5 -0.224 -0.5 -0.5 V 14 c 0 -3.033,2.467 -5.5,5.5 -5.5 s 5.5,2.467,5.5,5.5 v 3.5 c 0,0.276 -0.224,0.5 -0.5,0.5 h-2.04 l-0.462,5.542 C 14.477,23.799,14.258,24,14,24 H 10 z M 13.54,23 l 0.462 -5.542 C 14.023,17.201,14.242,17,14.5,17 h 2 v-3 c 0 -2.481 -2.019 -4.5 -4.5 -4.5 c-2.481,0 -4.5,2.019 -4.5,4.5 v 3 h 2 c 0.258,0,0.477,0.201,0.498,0.458 L 10.46,23 H 13.54 z', 'M 12,8 C 9.794,8,8,6.206,8,4 s 1.794 -4,4 -4 s 4,1.794,4,4 S 14.206,8,12,8 z M 12,1 c-1.654,0 -3,1.346 -3,3 s 1.346,3,3,3 c 1.654,0,3 -1.346,3 -3 S 13.654,1,12,1 z'],
  "Users": ['M 22.501,24.001 c-0.17,0 -0.327 -0.085 -0.42 -0.228 c-0.901 -1.386 -2.429 -2.213 -4.089 -2.213 c-0.94,0 -1.854,0.271 -2.645,0.785 c-0.574,0.373 -1.055,0.854 -1.428,1.428 C 13.827,23.915,13.67,24,13.5,24 c-0.097,0 -0.191 -0.028 -0.272 -0.081 c-0.231 -0.151 -0.297 -0.461 -0.147 -0.692 c 0.45 -0.692,1.03 -1.272,1.722 -1.722 c 0.952 -0.619,2.055 -0.946,3.188 -0.946 c 2,0,3.843,0.998,4.928,2.668 c 0.15,0.231,0.084,0.541 -0.147,0.692 C 22.692,23.973,22.598,24.001,22.501,24.001 L 22.501,24.001 z', 'M 10.5,24.001 c-0.17,0 -0.327 -0.085 -0.42 -0.228 c-0.901 -1.386 -2.429 -2.213 -4.089 -2.213 c-0.94,0 -1.854,0.271 -2.644,0.785 c-0.575,0.374 -1.055,0.854 -1.429,1.428 C 1.827,23.915,1.67,24,1.5,24 c-0.097,0 -0.191 -0.028 -0.272 -0.081 c-0.231 -0.151 -0.297 -0.461 -0.147 -0.692 c 0.45 -0.692,1.029 -1.271,1.722 -1.722 c 0.952 -0.619,2.055 -0.946,3.188 -0.946 c 2,0,3.842,0.997,4.928,2.668 c 0.15,0.231,0.084,0.541 -0.146,0.692 C 10.691,23.973,10.597,24.001,10.5,24.001 C 10.501,24.001,10.501,24.001,10.5,24.001 z', 'M 16.5,11.5 c-0.17,0 -0.327 -0.085 -0.419 -0.227 c-0.708 -1.09 -1.799 -1.839 -3.071 -2.109 c-0.337 -0.071 -0.68 -0.108 -1.021 -0.108 c-0.935,0 -1.849,0.272 -2.642,0.788 c-0.574,0.373 -1.055,0.854 -1.428,1.428 C 7.827,11.415,7.67,11.5,7.5,11.5 c-0.097,0 -0.191 -0.028 -0.272 -0.081 c-0.112 -0.073 -0.189 -0.185 -0.217 -0.316 c-0.028 -0.131 -0.003 -0.264,0.07 -0.376 c 0.45 -0.692,1.029 -1.272,1.722 -1.722 c 0.956 -0.621,2.057 -0.95,3.186 -0.95 c 0.41,0,0.824,0.044,1.229,0.13 c 1.533,0.325,2.848,1.228,3.702,2.542 c 0.073,0.112,0.097,0.246,0.07,0.376 c-0.028,0.131 -0.105,0.243 -0.217,0.315 C 16.692,11.472,16.597,11.5,16.5,11.5 z', 'M 12.05,7.5 C 9.982,7.5,8.3,5.818,8.3,3.75 c 0 -0.646,0.171 -1.286,0.493 -1.852 C 8.809,1.865,8.827,1.84,8.84,1.822 C 9.51,0.702,10.743,0,12.05,0 c 1.862,0,3.458,1.392,3.711,3.238 c 0.002,0.009,0.007,0.03,0.009,0.056 C 15.79,3.465,15.8,3.61,15.8,3.75 C 15.8,5.818,14.118,7.5,12.05,7.5 z M 9.425,2.936 C 9.342,3.2,9.3,3.473,9.3,3.75 c 0,1.516,1.234,2.75,2.75,2.75 c 1.427,0,2.604 -1.093,2.738 -2.487 c-0.537,0.157 -1.091,0.237 -1.652,0.237 C 11.779,4.25,10.476,3.786,9.425,2.936 z M 9.908,2.029 c 0.89,0.778,2.053,1.221,3.225,1.221 c 0.527,0,1.05 -0.087,1.56 -0.26 C 14.358,1.825,13.279,1,12.05,1 C 11.215,1,10.429,1.381,9.908,2.029 z', 'M 6.05,20 c-2.068,0 -3.75 -1.682 -3.75 -3.75 c 0 -0.646,0.171 -1.287,0.494 -1.852 c 0.015 -0.033,0.033 -0.058,0.044 -0.074 C 3.509,13.202,4.742,12.5,6.05,12.5 c 1.863,0,3.458,1.393,3.711,3.24 c 0.002,0.01,0.006,0.029,0.008,0.055 C 9.79,15.964,9.8,16.109,9.8,16.25 C 9.8,18.318,8.118,20,6.05,20 z M 3.427,15.43 C 3.343,15.696,3.3,15.971,3.3,16.25 C 3.3,17.767,4.534,19,6.05,19 c 1.428,0,2.605 -1.094,2.738 -2.488 c-0.532,0.155 -1.082,0.233 -1.639,0.233 C 5.787,16.746,4.479,16.281,3.427,15.43 z M 3.906,14.531 c 0.893,0.783,2.035,1.212,3.24,1.212 c 0.53,0,1.05 -0.084,1.547 -0.251 C 8.359,14.326,7.28,13.5,6.05,13.5 C 5.214,13.5,4.427,13.882,3.906,14.531 z', 'M 18.05,20 c-2.068,0 -3.75 -1.682 -3.75 -3.75 c 0 -0.646,0.171 -1.287,0.494 -1.853 c 0.015 -0.032,0.032 -0.056,0.044 -0.073 c 0.672 -1.123,1.905 -1.824,3.212 -1.824 c 1.864,0,3.459,1.393,3.712,3.241 c 0.002,0.009,0.006,0.028,0.008,0.052 c 0.021,0.171,0.031,0.316,0.031,0.457 C 21.8,18.318,20.118,20,18.05,20 z M 15.427,15.43 c-0.084,0.266 -0.127,0.541 -0.127,0.82 c 0,1.516,1.234,2.75,2.75,2.75 c 1.428,0,2.605 -1.094,2.738 -2.488 c-0.532,0.155 -1.083,0.233 -1.639,0.233 C 17.787,16.746,16.479,16.281,15.427,15.43 z M 15.906,14.531 c 0.893,0.783,2.035,1.212,3.24,1.212 c 0.53,0,1.05 -0.084,1.547 -0.251 C 20.359,14.326,19.28,13.5,18.05,13.5 C 17.214,13.5,16.427,13.882,15.906,14.531 z'],
  "Chart": ['M 0.441,20 c-0.276,0 -0.5 -0.224 -0.5 -0.5 s 0.224 -0.5,0.5 -0.5 h 0.5 v-4 c 0 -0.552,0.449 -1,1 -1 h 2 c 0.551,0,1,0.448,1,1 v 4 h 2 v-9 c 0 -0.551,0.449 -1,1 -1 h 2 c 0.551,0,1,0.449,1,1 v 9 h 2 v-7 c 0 -0.551,0.448 -1,1 -1 h 2 c 0.552,0,1,0.449,1,1 v 7 h 2 V 5 c 0 -0.551,0.448 -1,1 -1 h 2 c 0.552,0,1,0.449,1,1 v 14 h 0.5 c 0.276,0,0.5,0.224,0.5,0.5 s-0.224,0.5 -0.5,0.5 H 0.441 z M 21.941,19 V 5 h-2 l 0,14 H 21.941 z M 15.941,19 v-7 h-2 l 0,7 H 15.941 z M 9.941,19 v-9 h-2 l 0,9 H 9.941 z M 3.941,19 v-4 h-2 l 0,4 H 3.941 z'],
  "Dollar": ['M 11.504,24.033 c-0.276,0 -0.5 -0.224 -0.5 -0.5 v-2.5 H 8 c-0.276,0 -0.5 -0.224 -0.5 -0.5 s 0.224 -0.5,0.5 -0.5 h 4.292 c 1.82 -0.057,3.262 -1.593,3.208 -3.425 c 0.015 -1.295 -0.671 -2.478 -1.789 -3.099 l-3.892 -2.067 c-1.453 -0.8 -2.34 -2.323 -2.319 -3.975 c-0.07 -2.368,1.812 -4.362,4.197 -4.433 l 1.307,0 V 0.467 c 0 -0.276,0.224 -0.5,0.5 -0.5 s 0.5,0.224,0.5,0.5 v 2.566 H 16 c 0.276,0,0.5,0.224,0.5,0.5 s-0.224,0.5 -0.5,0.5 h-4.288 C 9.89,4.088,8.446,5.625,8.5,7.458 c-0.016,1.3,0.672,2.485,1.795,3.104 l 3.893,2.069 c 1.446,0.802,2.33,2.322,2.312,3.968 c 0.07,2.366 -1.81,4.36 -4.192,4.434 h-0.304 v 2.5 C 12.004,23.809,11.78,24.033,11.504,24.033 z'],
  "ChevronDown": ['M 12,19.5 C 11.868,19.5 11.744,19.448 11.646,19.354 L 0.146,7.854 C -0.049,7.659 -0.049,7.341 0.146,7.146 C 0.341,6.951 0.659,6.951 0.854,7.146 L 12,18.293 L 23.146,7.146 C 23.341,6.951 23.659,6.951 23.854,7.146 C 24.049,7.341 24.049,7.659 23.854,7.854 L 12.354,19.354 C 12.256,19.448 12.132,19.5 12,19.5 Z'],
  "ChevronUp":   ['M 12,4.5 C 12.132,4.5 12.256,4.552 12.354,4.646 L 23.854,16.146 C 24.049,16.341 24.049,16.659 23.854,16.854 C 23.659,17.049 23.341,17.049 23.146,16.854 L 12,5.707 L 0.854,16.854 C 0.659,17.049 0.341,17.049 0.146,16.854 C -0.049,16.659 -0.049,16.341 0.146,16.146 L 11.646,4.646 C 11.744,4.552 11.868,4.5 12,4.5 Z'],
  "Email": ['M 2,20 c-1.103,0 -2 -0.897 -2 -2 V 6 c 0 -1.103,0.897 -2,2 -2 h 20 c 1.103,0,2,0.897,2,2 v 12 c 0,1.103 -0.897,2 -2,2 H 2 z M 2,5 C 1.449,5,1,5.449,1,6 v 12 c 0,0.552,0.449,1,1,1 h 20 c 0.552,0,1 -0.448,1 -1 V 6 c 0 -0.551 -0.448 -1 -1 -1 H 2 z', 'M 12,14.5 c-0.096,0 -0.19 -0.028 -0.271 -0.08 l-8.501 -5.5 C 3.116,8.847,3.039,8.735,3.011,8.605 S 3.008,8.34,3.08,8.228 C 3.173,8.085,3.33,8,3.5,8 c 0.096,0,0.19,0.028,0.271,0.08 L 12,13.404 l 8.229 -5.324 C 20.309,8.028,20.403,8,20.5,8 c 0.17,0,0.327,0.085,0.42,0.228 c 0.073,0.113,0.097,0.246,0.069,0.377 c-0.028,0.131 -0.105,0.242 -0.217,0.315 l-8.5,5.5 C 12.19,14.472,12.096,14.5,12,14.5 z', 'M 3.5,16.5 c-0.179,0 -0.346 -0.097 -0.434 -0.252 c-0.137 -0.239 -0.053 -0.545,0.186 -0.682 l 3.5 -2 C 6.827,13.523,6.913,13.5,7,13.5 c 0.179,0,0.346,0.096,0.434,0.252 c 0.137,0.239,0.053,0.545 -0.186,0.682 l-3.5,2 C 3.673,16.477,3.587,16.5,3.5,16.5 z', 'M 20.5,16.5 c-0.087,0 -0.173 -0.023 -0.248 -0.066 l-3.5 -2 c-0.116 -0.066 -0.199 -0.174 -0.234 -0.302 c-0.035 -0.129 -0.018 -0.264,0.048 -0.38 C 16.655,13.596,16.821,13.5,17,13.5 c 0.087,0,0.173,0.023,0.249,0.066 l 3.499,2 c 0.116,0.066,0.199,0.174,0.234,0.302 c 0.035,0.129,0.018,0.264 -0.048,0.38 C 20.845,16.403,20.679,16.5,20.5,16.5 z'],
  "Clock": ['M 11.999,24.001c -6.617,0 -12 -5.383 -12 -12c 0 -6.617,5.383 -12,12 -12c 6.617,0,12,5.383,12,12 C 23.999,18.618,18.616,24.001,11.999,24.001z M 11.999,1.001c -6.065,0 -11,4.935 -11,11s 4.935,11,11,11s 11 -4.935,11 -11 S 18.064,1.001,11.999,1.001z', 'M 18,18.001c -0.125,0 -0.245 -0.047 -0.338 -0.131l -6 -5.5c -0.103 -0.094 -0.162 -0.229 -0.162 -0.369v -5.5c 0 -0.276,0.224 -0.5,0.5 -0.5 c 0.276,0,0.5,0.224,0.5,0.5v 5.28l 5.838,5.351c 0.098,0.09,0.156,0.213,0.162,0.347c 0.006,0.133 -0.041,0.261 -0.131,0.36 C 18.274,17.942,18.14,18.001,18,18.001z'],
  "Info": ['M 12,23.501 c-6.341,0 -11.5 -5.159 -11.5 -11.5 s 5.159 -11.5,11.5 -11.5 s 11.5,5.159,11.5,11.5 S 18.341,23.501,12,23.501 z M 12,1.501 c-5.79,0 -10.5,4.71 -10.5,10.5 c 0,5.79,4.71,10.5,10.5,10.5 c 5.79,0,10.5 -4.71,10.5 -10.5 C 22.5,6.211,17.79,1.501,12,1.501 z', 'M 13,17.505 c-0.827,0 -1.5 -0.673 -1.5 -1.5 v-6.5 H 10 c-0.276,0 -0.5 -0.224 -0.5 -0.5 s 0.224 -0.5,0.5 -0.5 h 1.5 c 0.551,0,1,0.449,1,1 v 6.5 c 0,0.276,0.224,0.5,0.5,0.5 h 1.5 c 0.276,0,0.5,0.224,0.5,0.5 s-0.224,0.5 -0.5,0.5 H 13 z', 'M 11.745,7.5 c-0.414,0 -0.75 -0.336 -0.75 -0.75 S 11.331,6,11.745,6 s 0.75,0.336,0.75,0.75 S 12.159,7.5,11.745,7.5 z'],
  "Warning": ['M 22.089,23.983 c-0.042,0 -0.085 -0.002 -0.127 -0.008 H 2.03 c-0.041,0.005 -0.082,0.007 -0.123,0.007 c-0.528,0 -0.973 -0.377 -1.057 -0.897 c-0.043 -0.265,0.014 -0.534,0.161 -0.758 l 10.091 -20.18 c 0.291 -0.583,0.722 -0.645,0.894 -0.645 c 0.214,0,0.614,0.084,0.894,0.645 l 10.091,20.181 c 0.311,0.473,0.192,1.122 -0.269,1.454 C 22.529,23.913,22.314,23.983,22.089,23.983 z M 1.891,22.805 c-0.012,0.023 -0.025,0.046 -0.041,0.067 c-0.012,0.017 -0.016,0.034 -0.013,0.052 c 0.006,0.036,0.038,0.058,0.066,0.058 c 0.039 -0.006,0.066 -0.008,0.093 -0.008 h 20 c 0.027,0,0.054,0.002,0.081,0.007 c 0.003,0,0.005,0,0.008,0 c 0.02,0,0.031 -0.004,0.042 -0.012 c 0.031 -0.022,0.038 -0.065,0.016 -0.096 c-0.015 -0.02 -0.029 -0.043 -0.041 -0.067 L 11.996,2.594 h 0 L 1.891,22.805 z', 'M 11.996,17.479 c-0.276,0 -0.5 -0.224 -0.5 -0.5 v-7 c 0 -0.276,0.224 -0.5,0.5 -0.5 c 0.276,0,0.5,0.224,0.5,0.5 v 7 C 12.496,17.255,12.272,17.479,11.996,17.479 z', 'M 12.01,19.979 c-0.412 -0.001 -0.747 -0.319 -0.763 -0.725 c-0.004 -0.207,0.069 -0.398,0.207 -0.543 c 0.138 -0.145,0.324 -0.228,0.524 -0.231 c 0.424,0.008,0.753,0.327,0.768,0.726 c 0.004,0.207 -0.069,0.398 -0.207,0.543 c-0.138,0.145 -0.324,0.227 -0.524,0.231 C 12.014,19.979,12.012,19.979,12.01,19.979 C 12.01,19.979,12.01,19.979,12.01,19.979 z'],
  "Lock": ['M 12 19.5 c -0.276 0 -0.5 -0.224 -0.5 -0.5 v -2.586 c -0.59 -0.209 -1 -0.774 -1 -1.414 c 0 -0.827 0.673 -1.5 1.5 -1.5 s 1.5 0.673 1.5 1.5 c 0 0.64 -0.41 1.205 -1 1.414 V 19 C 12.5 19.276 12.276 19.5 12 19.5 z M 12 14.5 c -0.276 0 -0.5 0.224 -0.5 0.5 s 0.224 0.5 0.5 0.5 c 0.276 0 0.5 -0.224 0.5 -0.5 S 12.276 14.5 12 14.5 z', 'M 4.5 24 C 3.673 24 3 23.327 3 22.5 v -12 C 3 9.673 3.673 9 4.5 9 H 6 V 6 c 0 -3.308 2.692 -6 6 -6 c 3.308 0 6 2.692 6 6 v 3 h 1.5 c 0.827 0 1.5 0.673 1.5 1.5 v 12 c 0 0.827 -0.673 1.5 -1.5 1.5 H 4.5 z M 4.5 10 C 4.224 10 4 10.224 4 10.5 v 12 C 4 22.776 4.224 23 4.5 23 h 15 c 0.276 0 0.5 -0.224 0.5 -0.5 v -12 c 0 -0.276 -0.224 -0.5 -0.5 -0.5 H 4.5 z M 17 9 V 6 c 0 -2.757 -2.243 -5 -5 -5 C 9.243 1 7 3.243 7 6 v 3 H 17 z'],
  "Star": ['M 18.527,23.247 c-0.215,0 -0.419 -0.067 -0.592 -0.193 l-5.934 -4.354 l-5.937,4.354 c-0.175,0.125 -0.376,0.191 -0.586,0.191 c-0.054,0 -0.109 -0.005 -0.164 -0.014 c-0.263 -0.043 -0.494 -0.187 -0.65 -0.404 c-0.185 -0.258 -0.237 -0.591 -0.138 -0.893 l 2.393 -7.188 l-5.711 -4.734 c-0.207 -0.177 -0.331 -0.42 -0.352 -0.686 S 0.918,8.8,1.092,8.597 c 0.19 -0.222,0.467 -0.35,0.76 -0.35 h 6.795 l 2.415 -6.843 c 0.149 -0.397,0.526 -0.657,0.94 -0.657 c 0.12,0,0.238,0.021,0.351,0.064 c 0.27,0.102,0.482,0.314,0.584,0.584 l 2.417,6.852 h 6.794 c 0.552,0,1,0.449,1,1 c 0,0.293 -0.128,0.57 -0.35,0.76 l-5.715,4.739 l 2.392,7.186 c 0.173,0.523 -0.111,1.09 -0.634,1.265 C 18.739,23.23,18.634,23.247,18.527,23.247 z M 7.82,14.194 c 0.158,0.13,0.22,0.349,0.155,0.543 l-2.5,7.51 l 6.23 -4.571 c 0.086 -0.063,0.188 -0.097,0.296 -0.097 s 0.209,0.033,0.296,0.097 l 6.23,4.571 l-2.5 -7.51 c-0.064 -0.194 -0.002 -0.412,0.156 -0.543 l 5.973 -4.952 l-7.154,0.005 c-0.211,0 -0.401 -0.134 -0.471 -0.333 l-2.531 -7.176 L 9.472,8.914 c-0.07,0.199 -0.26,0.333 -0.471,0.333 H 1.852 L 7.82,14.194 z'],
  "Phone": ['M 18.525,23.493 c-0.782,0 -1.539 -0.227 -2.187 -0.656 c-6.05 -4.02 -11.155 -9.125 -15.175 -15.174 C 0.124,6.096,0.335,3.995,1.666,2.667 L 3.01,1.321 c 0.531 -0.531,1.237 -0.823,1.989 -0.823 c 0.752,0,1.458,0.292,1.989,0.823 l 2.454,2.451 c 1.095,1.097,1.095,2.881,0.001,3.978 L 8.946,8.248 c 2.058,2.459,4.346,4.748,6.805,6.807 l 0.496 -0.496 c 0.537 -0.534,1.241 -0.824,1.989 -0.824 c 0.752,0,1.458,0.293,1.989,0.824 l 2.454,2.454 c 1.096,1.097,1.095,2.881 -0.001,3.977 l-1.345,1.346 C 20.586,23.082,19.589,23.493,18.525,23.493 z M 4.999,1.498 c-0.485,0 -0.94,0.188 -1.282,0.53 L 2.373,3.374 C 1.378,4.367,1.22,5.938,1.997,7.109 c 3.945,5.938,8.956,10.949,14.894,14.894 c 0.484,0.321,1.049,0.49,1.635,0.49 c 0.796,0,1.543 -0.307,2.102 -0.865 l 1.345 -1.345 c 0.707 -0.707,0.707 -1.856,0.001 -2.563 c 0,0 -2.454 -2.454 -2.454 -2.454 c-0.342 -0.342 -0.797 -0.531 -1.281 -0.531 c-0.484,0 -0.939,0.188 -1.281,0.53 l-0.819,0.819 c-0.094,0.094 -0.22,0.146 -0.354,0.146 c-0.115,0 -0.228 -0.04 -0.317 -0.114 c-2.76 -2.271 -5.31 -4.822 -7.581 -7.583 c-0.164 -0.2 -0.15 -0.488,0.032 -0.671 l 0.818 -0.82 c 0.706 -0.707,0.706 -1.858,0 -2.565 L 6.282,2.028 C 5.94,1.686,5.484,1.498,4.999,1.498 z'],
  "Filter": ['M 10.988 24 c -0.827 0 -1.5 -0.673 -1.5 -1.5 v -9.743 L 1.779 2.399 C 1.586 2.142 1.48 1.823 1.48 1.5 c 0 -0.827 0.673 -1.5 1.5 -1.5 h 18.019 c 0.323 0 0.642 0.106 0.9 0.3 c 0.661 0.496 0.796 1.438 0.301 2.099 l -7.712 10.356 V 21 c 0 0.469 -0.224 0.918 -0.6 1.2 l -2 1.5 C 11.63 23.894 11.31 24 10.988 24 z M 2.98 1 c -0.276 0 -0.5 0.224 -0.5 0.5 c 0 0.108 0.036 0.214 0.1 0.3 l 7.809 10.493 c 0.064 0.085 0.099 0.191 0.099 0.298 V 22.5 c 0 0.276 0.224 0.5 0.5 0.5 c 0.108 0 0.214 -0.035 0.3 -0.1 l 2 -1.5 c 0.125 -0.094 0.2 -0.244 0.2 -0.4 v -8.41 c 0 -0.107 0.035 -0.213 0.099 -0.299 L 21.399 1.8 c 0.165 -0.22 0.12 -0.535 -0.1 -0.7 c -0.086 -0.064 -0.192 -0.1 -0.3 -0.1 H 2.98 z'],
  "Chat": ['M 1.5,23.5 c-0.122,0 -0.24 -0.044 -0.331 -0.125 c-0.161 -0.142 -0.213 -0.37 -0.131 -0.567 l 2.256 -5.413 C 1.253,15.682,0.055,13.184,0,10.51 C 0,4.988,5.383,0.5,12,0.5 c 6.617,0,12,4.486,12,10 c 0,5.514 -5.383,10 -12,10 c-1.38,0 -2.749 -0.202 -4.068 -0.599 l-6.183,3.533 C 1.673,23.477,1.587,23.5,1.5,23.5 z M 12,1.5 c-6.065,0 -11,4.037 -11,9 c 0.051,2.499,1.219,4.813,3.205,6.345 c 0.179,0.138,0.243,0.38,0.156,0.588 l-1.836,4.405 l 5.098 -2.913 c 0.075 -0.043,0.161 -0.066,0.248 -0.066 c 0.051,0,0.102,0.008,0.151,0.023 C 9.31,19.292,10.648,19.5,12,19.5 c 6.065,0,11 -4.037,11 -9 S 18.065,1.5,12,1.5 z'],
  "Upload": ['M 12 24 c -0.276 0 -0.5 -0.224 -0.5 -0.5 V 8.31 l -3.11 3.887 C 8.295 12.316 8.153 12.385 8 12.385 c -0.113 0 -0.224 -0.039 -0.312 -0.11 c -0.104 -0.083 -0.17 -0.202 -0.184 -0.335 s 0.023 -0.263 0.107 -0.368 l 4 -5 c 0.01 -0.012 0.021 -0.024 0.034 -0.035 C 11.738 6.441 11.867 6.385 12 6.385 c 0.133 0 0.262 0.056 0.356 0.153 c 0.012 0.011 0.024 0.022 0.033 0.034 l 4.001 5.001 c 0.172 0.215 0.137 0.53 -0.078 0.703 c -0.089 0.071 -0.199 0.11 -0.312 0.11 c -0.153 0 -0.295 -0.068 -0.391 -0.187 L 12.5 8.31 V 23.5 C 12.5 23.776 12.276 24 12 24 z', 'M 14.5 17 c -0.276 0 -0.5 -0.224 -0.5 -0.5 s 0.224 -0.5 0.5 -0.5 H 19 c 0.276 0 0.5 -0.224 0.5 -0.5 v -14 C 19.5 1.224 19.276 1 19 1 H 5 C 4.724 1 4.5 1.224 4.5 1.5 v 14 C 4.5 15.776 4.724 16 5 16 h 4.5 c 0.276 0 0.5 0.224 0.5 0.5 S 9.776 17 9.5 17 H 5 c -0.827 0 -1.5 -0.673 -1.5 -1.5 v -14 C 3.5 0.673 4.173 0 5 0 h 14 c 0.827 0 1.5 0.673 1.5 1.5 v 14 c 0 0.827 -0.673 1.5 -1.5 1.5 H 14.5 z'],
  "Download": ['M 12 17.615 c -0.07 0 -0.14 -0.015 -0.207 -0.046 c -0.017 -0.008 -0.049 -0.028 -0.064 -0.04 c -0.015 -0.009 -0.05 -0.031 -0.085 -0.067 c -0.014 -0.012 -0.026 -0.025 -0.036 -0.037 L 7.61 12.427 c -0.083 -0.104 -0.121 -0.235 -0.107 -0.368 c 0.015 -0.133 0.08 -0.252 0.185 -0.335 C 7.776 11.654 7.887 11.615 8 11.615 c 0.153 0 0.295 0.068 0.391 0.188 L 11.5 15.69 V 0.5 C 11.5 0.224 11.724 0 12 0 c 0.276 0 0.5 0.224 0.5 0.5 v 15.19 l 3.109 -3.887 c 0.096 -0.12 0.239 -0.188 0.391 -0.188 c 0.113 0 0.223 0.039 0.312 0.109 c 0.216 0.172 0.25 0.488 0.079 0.703 l -4 5 c -0.01 0.012 -0.022 0.025 -0.035 0.036 c -0.035 0.035 -0.071 0.059 -0.096 0.074 c 0.001 0 -0.021 0.018 -0.055 0.033 C 12.14 17.6 12.07 17.615 12 17.615 z', 'M 5 24 c -0.827 0 -1.5 -0.673 -1.5 -1.5 v -14 C 3.5 7.673 4.173 7 5 7 h 4.5 C 9.776 7 10 7.224 10 7.5 S 9.776 8 9.5 8 H 5 C 4.724 8 4.5 8.224 4.5 8.5 v 14 C 4.5 22.776 4.724 23 5 23 h 14 c 0.276 0 0.5 -0.224 0.5 -0.5 v -14 C 19.5 8.224 19.276 8 19 8 h -4.5 C 14.224 8 14 7.776 14 7.5 S 14.224 7 14.5 7 H 19 c 0.827 0 1.5 0.673 1.5 1.5 v 14 c 0 0.827 -0.673 1.5 -1.5 1.5 H 5 z'],
  "File": ['M 3.5,24 C 2.673,24,2,23.327,2,22.5 v-21 C 2,0.673,2.673,0,3.5,0 h 13.293 c 0.401,0,0.777,0.156,1.061,0.439 l 3.707,3.707 C 21.844,4.43,22,4.807,22,5.207 V 22.5 c 0,0.827 -0.673,1.5 -1.5,1.5 H 3.5 z M 3.5,1 C 3.224,1,3,1.224,3,1.5 v 21 C 3,22.776,3.224,23,3.5,23 h 17 c 0.276,0,0.5 -0.224,0.5 -0.5 V 5.207 c 0 -0.133 -0.052 -0.259 -0.146 -0.354 l-3.707 -3.707 C 17.053,1.053,16.925,1,16.793,1 H 3.5 z', 'M 6,7.5 C 5.724,7.5,5.5,7.276,5.5,7 S 5.724,6.5,6,6.5 h 7 c 0.276,0,0.5,0.224,0.5,0.5 S 13.276,7.5,13,7.5 H 6 z', 'M 6,10.5 c-0.276,0 -0.5 -0.224 -0.5 -0.5 S 5.724,9.5,6,9.5 h 12 c 0.276,0,0.5,0.224,0.5,0.5 s-0.224,0.5 -0.5,0.5 H 6 z', 'M 6,13.5 c-0.276,0 -0.5 -0.224 -0.5 -0.5 s 0.224 -0.5,0.5 -0.5 h 12 c 0.276,0,0.5,0.224,0.5,0.5 s-0.224,0.5 -0.5,0.5 H 6 z', 'M 6,16.5 c-0.276,0 -0.5 -0.224 -0.5 -0.5 s 0.224 -0.5,0.5 -0.5 h 12 c 0.276,0,0.5,0.224,0.5,0.5 s-0.224,0.5 -0.5,0.5 H 6 z', 'M 6,19.5 c-0.276,0 -0.5 -0.224 -0.5 -0.5 s 0.224 -0.5,0.5 -0.5 h 12 c 0.276,0,0.5,0.224,0.5,0.5 s-0.224,0.5 -0.5,0.5 H 6 z'],
  "Tag": ['M 15.015 23.793 c -0.397 0 -0.771 -0.153 -1.053 -0.431 L 0.861 10.262 c -0.513 -0.57 -0.813 -1.289 -0.854 -2.034 L 0 1.708 c 0 -0.828 0.673 -1.5 1.5 -1.5 h 6.492 c 0.766 0.04 1.487 0.337 2.042 0.835 L 23.853 14.87 c 0.195 0.195 0.195 0.512 0 0.707 l -7.778 7.777 C 15.792 23.637 15.416 23.793 15.015 23.793 z M 1.5 1.207 c -0.276 0 -0.5 0.224 -0.5 0.5 L 1.007 8.2 c 0.028 0.496 0.234 0.989 0.58 1.374 l 13.068 13.067 c 0.101 0.1 0.226 0.152 0.36 0.152 c 0.134 0 0.259 -0.052 0.353 -0.146 l 7.425 -7.424 L 9.346 1.768 c -0.368 -0.33 -0.859 -0.532 -1.374 -0.561 L 1.5 1.207 z', 'M 5.5 8.207 c -1.379 0 -2.5 -1.121 -2.5 -2.5 s 1.121 -2.5 2.5 -2.5 S 8 4.329 8 5.707 S 6.878 8.207 5.5 8.207 z M 5.5 4.207 c -0.827 0 -1.5 0.673 -1.5 1.5 s 0.673 1.5 1.5 1.5 S 7 6.534 7 5.707 S 6.327 4.207 5.5 4.207 z'],
  "Home": ['M 15,23.5 c-0.552,0 -1 -0.448 -1 -1 v-4 c 0 -1.103 -0.897 -2 -2 -2 s-2,0.897 -2,2 v 4 c 0,0.552 -0.449,1 -1,1 H 4.5 C 3.673,23.5,3,22.827,3,22 v-9 c 0 -0.276,0.224 -0.5,0.5 -0.5 S 4,12.724,4,13 v 9 c 0,0.276,0.224,0.5,0.5,0.5 H 9 v-4 c 0 -1.654,1.346 -3,3 -3 c 1.654,0,3,1.346,3,3 v 4 h 4.5 c 0.276,0,0.5 -0.224,0.5 -0.5 v-8.5 c 0 -0.276,0.224 -0.5,0.5 -0.5 s 0.5,0.224,0.5,0.5 V 22 c 0,0.827 -0.673,1.5 -1.5,1.5 H 15 z', 'M 23.5,13 c-0.134,0 -0.259 -0.052 -0.354 -0.146 L 12,1.707 L 0.854,12.854 C 0.759,12.948,0.634,13,0.5,13 s-0.259 -0.052 -0.354 -0.146 c-0.195 -0.195 -0.195 -0.512,0 -0.707 l 11.5 -11.5 C 11.741,0.552,11.867,0.5,12,0.5 s 0.259,0.052,0.354,0.146 l 11.5,11.5 c 0.195,0.195,0.195,0.512,0,0.707 C 23.759,12.948,23.634,13,23.5,13 z', 'M 19.5,6 C 19.225,6,19,5.776,19,5.5 v-3 h-3 c-0.276,0 -0.5 -0.224 -0.5 -0.5 s 0.224 -0.5,0.5 -0.5 h 3 c 0.552,0,1,0.449,1,1 v 3 C 20,5.776,19.776,6,19.5,6 z'],
  "Chevron Right": ['M 5.649,24c -0.143,0 -0.279 -0.061 -0.374 -0.168c -0.183 -0.207 -0.163 -0.524,0.043 -0.706L 17.893,12L 5.318,0.875C 5.111,0.692,5.092,0.375,5.274,0.169C 5.37,0.062,5.506,0,5.649,0c 0.122,0,0.24,0.045,0.331,0.125l 12.576,11.126c 0.029,0.026,0.056,0.052,0.081,0.08c 0.369,0.416,0.332,1.051 -0.08,1.416L 5.98,23.875C 5.888,23.956,5.771,24,5.649,24z'],
  "Chevron Left":  ['M 18.401,24c -0.122,0 -0.24 -0.044 -0.331 -0.125L 5.495,12.748c -0.03 -0.027 -0.058 -0.055 -0.084 -0.084c -0.366 -0.413 -0.329 -1.047,0.083 -1.412L 18.069,0.125C 18.161,0.044,18.279,0,18.401,0c 0.143,0,0.28,0.062,0.375,0.169c 0.182,0.206,0.163,0.523 -0.043,0.705L 6.157,12l 12.575,11.125c 0.206,0.183,0.226,0.5,0.043,0.706C 18.68,23.939,18.544,24,18.401,24z'],
  "Chevron Up":    ['M 0.535,18.873c -0.122,0 -0.239 -0.044 -0.331 -0.125c -0.207 -0.183 -0.226 -0.5 -0.044 -0.706L 11.286,5.469c 0.026 -0.03,0.055 -0.059,0.086 -0.086c 0.183 -0.162,0.418 -0.251,0.662 -0.251c 0.287,0,0.56,0.123,0.75,0.337L 23.91,18.042c 0.183,0.207,0.163,0.523 -0.043,0.706c -0.092,0.081 -0.209,0.125 -0.331,0.125c 0,0,0,0,0,0c -0.143,0 -0.279 -0.061 -0.374 -0.168L 12.035,6.131L 0.91,18.705C 0.815,18.812,0.678,18.873,0.535,18.873z'],
  "Chevron Down":  ['M 12.04,18.867c -0.286,0 -0.559 -0.123 -0.749 -0.336L 0.167,5.957C -0.016,5.751,0.003,5.434,0.21,5.252c 0.092 -0.081,0.209 -0.126,0.331 -0.126c 0.143,0,0.28,0.062,0.375,0.169l 11.125,12.573L 23.167,5.295c 0.095 -0.107,0.231 -0.169,0.375 -0.169c 0.122,0,0.24,0.045,0.331,0.125c 0.207,0.183,0.226,0.5,0.043,0.706L 12.79,18.531c -0.026,0.03 -0.054,0.057 -0.083,0.083C 12.521,18.778,12.285,18.867,12.04,18.867z'],
  "Add Circle": ['M 12,23.5C 5.659,23.5,0.5,18.341,0.5,12S 5.659,0.5,12,0.5S 23.5,5.659,23.5,12S 18.341,23.5,12,23.5z M 12,1.5 C 6.21,1.5,1.5,6.21,1.5,12c 0,5.79,4.71,10.5,10.5,10.5c 5.79,0,10.5 -4.71,10.5 -10.5C 22.5,6.21,17.79,1.5,12,1.5z', 'M 12,18.5c -0.276,0 -0.5 -0.224 -0.5 -0.5v -5.5H 6c -0.276,0 -0.5 -0.224 -0.5 -0.5c 0 -0.276,0.224 -0.5,0.5 -0.5h 5.5V 6 c 0 -0.276,0.224 -0.5,0.5 -0.5c 0.276,0,0.5,0.224,0.5,0.5v 5.5H 18c 0.276,0,0.5,0.224,0.5,0.5c 0,0.276 -0.224,0.5 -0.5,0.5h -5.5V 18 C 12.5,18.276,12.276,18.5,12,18.5z'],
  "Help": ['M 12,15.988c -0.276,0 -0.5 -0.224 -0.5 -0.5v -1.113c 0.009 -0.713,0.52 -1.328,1.215 -1.466c 1.471 -0.325,2.541 -1.662,2.539 -3.177 c -0.001 -0.869 -0.341 -1.685 -0.956 -2.298c -0.614 -0.612 -1.429 -0.949 -2.296 -0.949c -0.874,0.001 -1.69,0.341 -2.303,0.956 S 8.749,8.873,8.75,9.741c 0,0.276 -0.224,0.5 -0.499,0.501c -0.276,0 -0.5 -0.224 -0.501 -0.499C 7.748,8.607,8.189,7.538,8.991,6.734 c 0.802 -0.804,1.869 -1.248,3.005 -1.25c 1.14,0,2.206,0.441,3.008,1.241c 0.804,0.802,1.248,1.869,1.25,3.005 c 0.003,1.981 -1.399,3.73 -3.334,4.158c -0.242,0.048 -0.417,0.255 -0.42,0.493v 1.107C 12.5,15.764,12.276,15.988,12,15.988z', 'M 12,24.001c -6.617,0 -12 -5.383 -12 -12c 0 -6.617,5.383 -12,12 -12c 6.617,0,12,5.383,12,12C 24,18.618,18.617,24.001,12,24.001z M 12,1.001c -6.065,0 -11,4.935 -11,11s 4.935,11,11,11s 11 -4.935,11 -11S 18.065,1.001,12,1.001z'],
  "Delete": ['M 12,24C 5.383,24,0,18.617,0,12C 0,5.383,5.383,0,12,0c 6.617,0,12,5.383,12,12C 24,18.617,18.617,24,12,24z M 12,1 C 5.935,1,1,5.935,1,12s 4.935,11,11,11s 11 -4.935,11 -11S 18.065,1,12,1z', 'M 17,17.5c -0.134,0 -0.259 -0.052 -0.354 -0.146L 12,12.707l -4.646,4.646C 7.259,17.448,7.134,17.5,7,17.5 s -0.259 -0.052 -0.354 -0.146S 6.5,17.134,6.5,17s 0.052 -0.259,0.146 -0.354L 11.293,12L 6.646,7.354C 6.552,7.259,6.5,7.134,6.5,7 s 0.052 -0.259,0.146 -0.354S 6.866,6.5,7,6.5s 0.259,0.052,0.354,0.146L 12,11.293l 4.646 -4.646C 16.741,6.552,16.866,6.5,17,6.5 s 0.259,0.052,0.354,0.146S 17.5,6.866,17.5,7s -0.052,0.259 -0.146,0.354L 12.707,12l 4.646,4.646C 17.448,16.741,17.5,16.866,17.5,17 s -0.052,0.259 -0.146,0.354S 17.134,17.5,17,17.5z'],
  "Check Circle": ['M 11,16.999c -0.113,0 -0.224 -0.039 -0.312 -0.109l -5 -4c -0.215 -0.173 -0.25 -0.488 -0.078 -0.703 C 5.705,12.067,5.848,11.999,6,11.999c 0.113,0,0.224,0.039,0.312,0.109l 4.594,3.675l 6.692 -9.081C 17.691,6.575,17.841,6.499,18,6.499 c 0.108,0,0.21,0.034,0.297,0.098c 0.107,0.079,0.177,0.195,0.198,0.327s -0.013,0.264 -0.092,0.372l -7,9.5 c -0.08,0.109 -0.203,0.182 -0.338,0.199C 11.044,16.998,11.022,16.999,11,16.999z', 'M 12,23.999c -6.617,0 -12 -5.383 -12 -12c 0 -6.617,5.383 -12,12 -12c 6.617,0,12,5.383,12,12C 24,18.616,18.617,23.999,12,23.999z M 12,0.999c -6.065,0 -11,4.935 -11,11s 4.935,11,11,11s 11 -4.935,11 -11S 18.065,0.999,12,0.999z'],
  "Refresh": ['M 11.998,22.013c -1.444,0 -2.847 -0.307 -4.17 -0.912c -0.121 -0.055 -0.214 -0.155 -0.261 -0.28 c -0.047 -0.125 -0.042 -0.261,0.014 -0.383c 0.081 -0.177,0.26 -0.292,0.455 -0.292c 0.072,0,0.142,0.015,0.208,0.045 c 1.191,0.545,2.453,0.821,3.752,0.821c 0,0,0,0,0.001,0c 2.506,0,4.92 -1.064,6.624 -2.92c 3.355 -3.656,3.11 -9.361 -0.546 -12.716 c -1.665 -1.528 -3.822 -2.369 -6.072 -2.369c -0.133,0 -0.266,0.003 -0.4,0.009c -2.402,0.103 -4.62,1.135 -6.245,2.907 c -3.057,3.331 -3.141,8.408 -0.292,11.834v -3.25c 0 -0.276,0.224 -0.5,0.5 -0.5s 0.5,0.224,0.5,0.5v 4.5c 0,0.019 -0.005,0.052 -0.01,0.074 c -0.004,0.03 -0.01,0.067 -0.026,0.109c -0.014,0.036 -0.031,0.061 -0.041,0.074c -0.008,0.016 -0.024,0.048 -0.055,0.081 c -0.012,0.013 -0.028,0.027 -0.044,0.038c -0.009,0.007 -0.018,0.014 -0.025,0.018c -0.017,0.014 -0.054,0.044 -0.106,0.066 c -0.009,0.004 -0.019,0.007 -0.029,0.01c -0.05,0.017 -0.097,0.026 -0.144,0.028c -0.007,0.001 -0.015,0.001 -0.022,0.001h -4 c -0.276,0 -0.5 -0.224 -0.5 -0.5s 0.224 -0.5,0.5 -0.5h 2.825C 1.13,14.7,1.193,8.983,4.622,5.246c 1.806 -1.968,4.27 -3.115,6.939 -3.229 c 0.148 -0.006,0.295 -0.01,0.442 -0.01c 2.502,0,4.899,0.935,6.748,2.632c 1.965,1.803,3.11,4.268,3.225,6.939 c 0.115,2.672 -0.815,5.225 -2.618,7.19C 17.465,20.83,14.783,22.013,11.998,22.013L 11.998,22.013z'],
  "Subtract Circle": ['M 12,23.5C 5.659,23.5,0.5,18.341,0.5,12S 5.659,0.5,12,0.5S 23.5,5.659,23.5,12S 18.341,23.5,12,23.5z M 12,1.5 C 6.21,1.5,1.5,6.21,1.5,12c 0,5.79,4.71,10.5,10.5,10.5c 5.79,0,10.5 -4.71,10.5 -10.5C 22.5,6.21,17.79,1.5,12,1.5z', 'M 6,12.5c -0.276,0 -0.5 -0.224 -0.5 -0.5c 0 -0.276,0.224 -0.5,0.5 -0.5h 12c 0.276,0,0.5,0.224,0.5,0.5c 0,0.276 -0.224,0.5 -0.5,0.5H 6z'],
  "ID Card": ['M 7.88,18c -1.792,0 -3.25 -1.458 -3.25 -3.25s 1.458 -3.25,3.25 -3.25s 3.25,1.458,3.25,3.25S 9.672,18,7.88,18z M 7.88,12.5 c -1.241,0 -2.25,1.009 -2.25,2.25S 6.639,17,7.88,17s 2.25 -1.009,2.25 -2.25S 9.121,12.5,7.88,12.5z', 'M 1.5,23C 0.673,23,0,22.327,0,21.5v -15C 0,5.673,0.673,5,1.5,5H 9V 4c 0 -1.654,1.346 -3,3 -3c 1.654,0,3,1.346,3,3v 1h 7.5 C 23.327,5,24,5.673,24,6.5v 15c 0,0.827 -0.673,1.5 -1.5,1.5H 1.5z M 22.5,22c 0.276,0,0.5 -0.224,0.5 -0.5V 10H 1v 11.5 C 1,21.776,1.224,22,1.5,22h 1.492c 0.429 -2.119,2.188 -3.739,4.346 -3.974c 0.181 -0.02,0.364 -0.03,0.545 -0.03 c 2.355,0,4.417,1.707,4.882,4.004H 22.5z M 11.742,22c -0.446 -1.758 -2.023 -3.004 -3.857 -3.004c -0.145,0 -0.292,0.008 -0.438,0.024 C 5.798,19.2,4.427,20.407,4.016,22H 11.742z M 23,9V 6.5C 23,6.224,22.776,6,22.5,6H 15v 1c 0,0.551 -0.448,1 -1,1h -4C 9.449,8,9,7.551,9,7V 6 H 1.5C 1.224,6,1,6.224,1,6.5V 9H 23z M 12,2c -1.103,0 -2,0.897 -2,2v 3h 4V 4C 14,2.897,13.103,2,12,2z', 'M 15,15c -0.276,0 -0.5 -0.224 -0.5 -0.5S 14.724,14,15,14h 6c 0.276,0,0.5,0.224,0.5,0.5S 21.276,15,21,15H 15z', 'M 15,18c -0.276,0 -0.5 -0.224 -0.5 -0.5S 14.724,17,15,17h 3.5c 0.276,0,0.5,0.224,0.5,0.5S 18.776,18,18.5,18H 15z'],
  "Clock 2": ['M 12.002,12.501c -0.276,0 -0.5 -0.224 -0.5 -0.5v -5.5c 0 -0.276,0.224 -0.5,0.5 -0.5c 0.276,0,0.5,0.224,0.5,0.5v 5h 3 c 0.276,0,0.5,0.224,0.5,0.5c 0,0.276 -0.224,0.5 -0.5,0.5H 12.002z', 'M 4.5,24.001c -2.481,0 -4.5 -2.019 -4.5 -4.5v -15c 0 -2.481,2.019 -4.5,4.5 -4.5h 15c 2.481,0,4.5,2.019,4.5,4.5v 15 c 0,2.481 -2.019,4.5 -4.5,4.5H 4.5z M 4.5,1.001c -1.93,0 -3.5,1.57 -3.5,3.5v 15c 0,1.93,1.57,3.5,3.5,3.5h 15c 1.93,0,3.5 -1.57,3.5 -3.5v -15 c 0 -1.93 -1.57 -3.5 -3.5 -3.5H 4.5z', 'M 12,21.001c -4.963,0 -9 -4.037 -9 -9s 4.037 -9,9 -9s 9,4.037,9,9S 16.963,21.001,12,21.001z M 12,4.001c -4.411,0 -8,3.589 -8,8 c 0,4.411,3.589,8,8,8c 4.411,0,8 -3.589,8 -8C 20,7.59,16.411,4.001,12,4.001z'],
  "Link": ['M 15.5,16.5 c-1.378,0 -2.5 -1.122 -2.5 -2.5 c 0 -0.276,0.224 -0.5,0.5 -0.5 S 14,13.724,14,14 c 0,0.827,0.673,1.5,1.5,1.5 h 5 c 1.375 -0.004,2.496 -1.126,2.5 -2.501 V 11 c-0.004 -1.374 -1.126 -2.496 -2.501 -2.5 H 15.5 C 14.673,8.5,14,9.173,14,10 c 0,0.276 -0.224,0.5 -0.5,0.5 S 13,10.276,13,10 c 0 -1.379,1.122 -2.5,2.5 -2.5 h 5 c 1.925,0.006,3.494,1.575,3.5,3.499 V 13 c-0.005,1.925 -1.574,3.495 -3.499,3.5 C 20.501,16.5,15.5,16.5,15.5,16.5 z', 'M 3.5,16.5 c-1.925 -0.005 -3.495 -1.574 -3.5 -3.499 V 11 c 0.006 -1.925,1.575 -3.494,3.499 -3.5 H 8.5 C 9.879,7.5,11,8.621,11,10 c 0,0.276 -0.224,0.5 -0.5,0.5 S 10,10.276,10,10 c 0 -0.827 -0.673 -1.5 -1.5 -1.5 h-5 C 2.126,8.504,1.004,9.626,1,11.001 V 13 c 0.004,1.375,1.126,2.496,2.501,2.5 H 8.5 c 0.827,0,1.5 -0.673,1.5 -1.5 c 0 -0.276,0.224 -0.5,0.5 -0.5 S 11,13.724,11,14 c 0,1.378 -1.121,2.5 -2.5,2.5 H 3.5 z', 'M 6.5,12.499 c-0.276,0 -0.5 -0.224 -0.5 -0.5 c 0 -0.276,0.224 -0.5,0.5 -0.5 h 11 c 0.276,0,0.5,0.224,0.5,0.5 c 0,0.276 -0.224,0.5 -0.5,0.5 H 6.5 z'],
  };

  // ── Icon renderer (Streamline Light SVG paths → Figma vector) ────────
  function makeIcon(iconName, sizePx, fills) {
    // Build a full SVG string and let Figma parse it — much more robust than
    // manually constructing vectorPaths, which is strict about path formatting.
    const paths = ICON_PATHS[iconName] || ICON_PATHS['Close'];
    const pathEls = paths.map(d => `<path d="${d}"/>`).join('');
    const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${pathEls}</svg>`;
    const node = figma.createNodeFromSvg(svgStr);
    node.name = iconName;
    node.clipsContent = false; // outside stroke must not be clipped
    if (sizePx !== 24) node.resize(sizePx, sizePx);
    // Apply fill + a matching outside stroke to fatten the expanded-stroke
    // paths to ~1.5px visual weight (the originals are ~1px filled shapes).
    function applyFills(n) {
      if (n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION') {
        n.fills        = fills;
        n.strokes      = fills;          // same colour as fill
        n.strokeWeight = 0.5;            // 0.5px outside → ~1.5px total weight
        n.strokeAlign  = 'OUTSIDE';
        n.strokeJoin   = 'ROUND';
      }
      if ('children' in n) n.children.forEach(applyFills);
    }
    applyFills(node);
    return node;
  }

  // Create an instance of an Icon component variant, sized and coloured as needed
  // Embeds an icon as a direct SVG node (not a component instance).
  // createInstance() fails in published-library files when prior runs have
  // deleted previously-published components. makeIcon() is always safe.
  function iconInst(iconName, sizePx, fills) {
    return makeIcon(iconName, sizePx, fills || cv('text/primary', HEX.textPri));
  }

  // ── Canvas layout state ────────────────────────────────────────────────
  let CX=100, CY=100;
  const iconCompMap = {}; // populated in Icons section; used by iconInst() everywhere
  const COL_W=1600, SECTION_GAP_V=120, COMP_GAP=32;

  // ── Page setup ────────────────────────────────────────────────────────
  let page = figma.root.children.find(p => p.name === 'EZF Components');
  if (!page) { page = figma.createPage(); page.name = 'EZF Components'; }
  await figma.setCurrentPageAsync(page);
  for (const n of [...page.children]) n.remove();


  // ── Variant layout helper ─────────────────────────────────────────────
  // Stacks variant components vertically before combineAsVariants.
  function spreadVariants(variants, gapX=24) {
    let y = 0;
    for (const v of variants) {
      v.x = 0;
      v.y = y;
      y += (v.height || 40) + gapX;
    }
  }

  // Wraps combineAsVariants and disables content clipping so variants are
  // never obscured even when variable-bound padding makes them taller.
  function mkSet(variants, page) {
    const s = figma.combineAsVariants(variants, page);
    s.clipsContent = false;
    return s;
  }

  // ── Section header ────────────────────────────────────────────────────
  function sectionHeader(title) {
    const label = txt(title.toUpperCase(), F.semi, 11, solid(HEX.neutral), 1.5, 'Eyebrow');
    label.x = CX; label.y = CY;
    page.appendChild(label);
    CY += 28;
    const div = rect(COL_W, 1, solidRgba(0.25,0.44,0.49,0.25));
    div.x = CX; div.y = CY;
    page.appendChild(div);
    CY += 20;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  ICONS  ██████████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  // Uses "Icon/Name" group naming instead of combineAsVariants — avoids
  // Figma's published-library guard which fires when variant names from a
  // prior run were published and then deleted by the cleanup step.
  sectionHeader('Icons');
  {
    const COLS = 10, CELL = 40; // 24px icon + 16px breathing room
    const iconNames = Object.keys(ICON_PATHS);
    iconNames.forEach((iconName, i) => {
      const paths = ICON_PATHS[iconName];
      const c = figma.createComponent();
      c.name = `Icon/${iconName}`;   // panel group: "Icon" > "Search" etc.
      c.resize(24, 24);
      c.fills = [];
      c.layoutMode = 'NONE';
      c.clipsContent = false;

      const pathEls = paths.map(d => `<path d="${d}"/>`).join('');
      const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${pathEls}</svg>`;
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.name = 'glyph';
      svgNode.clipsContent = false;
      svgNode.resize(24, 24);
      const iconPaint = cv('text/primary', HEX.textPri);
      svgNode.findAll(n => n.type === 'VECTOR').forEach(v => {
        v.fills        = iconPaint;
        v.strokes      = iconPaint;
        v.strokeWeight = 0.5;
        v.strokeAlign  = 'OUTSIDE';
        v.strokeJoin   = 'ROUND';
      });
      c.appendChild(svgNode);

      // Place in a grid directly on the page — no combineAsVariants, no instances
      c.x = CX + (i % COLS) * CELL;
      c.y = CY + Math.floor(i / COLS) * CELL;
      page.appendChild(c);

      iconCompMap[iconName] = c;
    });

    const rows = Math.ceil(iconNames.length / COLS);
    CY += rows * CELL + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  BUTTONS  ████████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Buttons');
  {
    const specs = [
      { type:'Primary',   bg: cv('color/primary',HEX.primary),           fg: cv('color/ink',HEX.ink),      border:null },
      { type:'Secondary', bg: solidRgba(0.631,0.741,0.776,0.08),         fg: cv('text/primary',HEX.textPri),border: solidRgba(0.631,0.741,0.776,0.2) },
      { type:'Ghost',     bg: noFill(),                                   fg: cv('text/muted',HEX.muted),   border:null },
      { type:'Danger',    bg: cv('color/danger',HEX.danger),              fg: solid(HEX.white),             border:null },
    ];
    const sizes = [
      { size:'SM', pl:12, pr:12, pt:6,  pb:6,  h:28, font:F.semi, fsize:12, lsName:'Label/MD' },
      { size:'MD', pl:16, pr:16, pt:8,  pb:8,  h:32, font:F.semi, fsize:13, lsName:'Label/LG' },
      { size:'LG', pl:24, pr:24, pt:10, pb:10, h:40, font:F.semi, fsize:14, lsName:'Label/LG' },
    ];
    // darken = alpha of black overlay layered on top of the base fill.
    // Ghost buttons have no base fill so the overlay becomes the only fill.
    const states = [
      { state:'Default',  darken: 0,    op: 1   },
      { state:'Hover',    darken: 0.08, op: 1   },
      { state:'Active',   darken: 0.16, op: 1   },
      { state:'Disabled', darken: 0,    op: 0.4 },
    ];

    let rowX = CX;
    let btnMaxH = 0;
    for (const sz of sizes) {
      const variants = [];
      for (const sp of specs) {
        for (const st of states) {
          // Layer a dark overlay for interactive states
          const overlay = st.darken > 0 ? solidRgba(0,0,0,st.darken)[0] : null;
          const stateFills = overlay
            ? (sp.bg.length ? [...sp.bg, overlay] : [overlay])
            : sp.bg;

          const c = comp({
            name:`Type=${sp.type}, Size=${sz.size}, State=${st.state}`,
            dir:'HORIZONTAL', pl:sz.pl, pr:sz.pr, pt:sz.pt, pb:sz.pb,
            gap:6, radius:6,
            fills:stateFills,
            strokes: sp.border || [],
            strokeW:1, pAxis:'AUTO', cAxis:'FIXED',
            pAlign:'CENTER', cAlign:'CENTER',
            h:sz.h, opacity:st.op,
          });
          c.appendChild(txt(sp.type, sz.font, sz.fsize, sp.fg, 0, sz.lsName));
          variants.push(c);
        }
      }
      spreadVariants(variants);
      const set = mkSet(variants, page);
      set.name = `Button/${sz.size}`;
      set.x = rowX; set.y = CY;
      rowX += set.width + COMP_GAP;
      btnMaxH = Math.max(btnMaxH, set.height);
    }

    // ── Icon Buttons (Size × Type × Icon) ──
    const ibtnSizes = [
      { size:'SM',      d:28, r:5 },
      { size:'MD',      d:32, r:6 },
      { size:'Default', d:38, r:6 },
      { size:'LG',      d:44, r:7 },
    ];
    const ibtnTypes = [
      { type:'Ghost',    fills:noFill(),                            fg:cv('text/muted',HEX.muted),    border:[] },
      { type:'Primary',  fills:cv('color/primary',HEX.primary),    fg:cv('color/ink',HEX.ink),       border:[] },
      { type:'Secondary',fills:solidRgba(0.631,0.741,0.776,0.08),  fg:cv('text/primary',HEX.textPri),border:solidRgba(0.631,0.741,0.776,0.2) },
      { type:'Danger',   fills:cv('color/danger',HEX.danger),      fg:solid(HEX.white),              border:[] },
    ];
    // All 30 icons from the EZFacility icon pack as button variants
    const ibtnIcons = Object.keys(ICON_PATHS);

    const ibtnVariants = [];
    for (const sz of ibtnSizes) {
      for (const tp of ibtnTypes) {
        for (const icon of ibtnIcons) {
          const c = comp({
            name:`Size=${sz.size}, Type=${tp.type}, Icon=${icon}`,
            dir:'HORIZONTAL', pAxis:'FIXED', cAxis:'FIXED',
            pAlign:'CENTER', cAlign:'CENTER', radius:sz.r,
            fills:tp.fills, strokes:tp.border, strokeW:1,
            w:sz.d, h:sz.d,
          });
          // Icon component instance — swappable nested component
          const icoSize = Math.round(sz.d * 0.5);
          const ico = iconInst(icon, icoSize, tp.fg);
          c.appendChild(ico);
          ibtnVariants.push(c);
        }
      }
    }
    spreadVariants(ibtnVariants);
    const ibtnSet = mkSet(ibtnVariants, page);
    ibtnSet.name = 'Icon Button';
    ibtnSet.x = rowX; ibtnSet.y = CY;
    btnMaxH = Math.max(btnMaxH, ibtnSet.height);

    CY += btnMaxH + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  BADGES  █████████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Badges');
  {
    const badgeSpecs = [
      { type:'Active',    bg:solidRgba(0,0.761,0.541,0.15),      fg:cv('color/primary',HEX.primary) },
      { type:'Inactive',  bg:solidRgba(0.431,0.545,0.580,0.15),  fg:solid('#8AA5AF') },
      { type:'Pending',   bg:solidRgba(1,0.808,0,0.15),          fg:cv('color/warning',HEX.warning) },
      { type:'Cancelled', bg:solidRgba(0.831,0.094,0.251,0.15),  fg:cv('color/danger-on',HEX.dangerOn) },
      { type:'Info',      bg:solidRgba(0,0.737,0.761,0.15),      fg:cv('color/info',HEX.info) },
    ];
    const badgeVariants = [];
    for (const sp of badgeSpecs) {
      const c = comp({
        name:`Type=${sp.type}`,
        dir:'HORIZONTAL', pl:8, pr:8, pt:3, pb:3,
        radius:10, fills:sp.bg,
        pAxis:'AUTO', cAxis:'AUTO', pAlign:'CENTER', cAlign:'CENTER',
      });
      c.appendChild(txt(sp.type, F.semi, 11, sp.fg, 0, 'Label/SM'));
      badgeVariants.push(c);
    }
    spreadVariants(badgeVariants);
    const badgeSet = mkSet(badgeVariants, page);
    badgeSet.name = 'Badge';
    badgeSet.x = CX; badgeSet.y = CY;
    CY += badgeSet.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  FORM ELEMENTS  ██████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Form Elements');
  {
    const inputStates = [
      { state:'Default',  border:solidRgba(0.631,0.741,0.776,0.2), bw:1,   op:1    },
      { state:'Focus',    border:cv('color/primary',HEX.primary),  bw:1,   op:1    },
      { state:'Error',    border:cv('color/danger',HEX.danger),    bw:1.5, op:1    },
      { state:'Disabled', border:solidRgba(0.631,0.741,0.776,0.2), bw:1,  op:0.45 },
    ];

    // Text Input
    const inputVariants = [];
    for (const st of inputStates) {
      const c = comp({
        name:`State=${st.state}`, dir:'HORIZONTAL',
        pl:12, pr:12, pt:0, pb:0, gap:8, radius:6, h:38,
        fills:solidRgba(0.631,0.741,0.776,0.05),
        strokes:st.border, strokeW:st.bw,
        pAxis:'FIXED', cAxis:'FIXED', cAlign:'CENTER',
        w:240, opacity:st.op,
      });
      c.appendChild(txt('Placeholder text', F.reg, 13, cv('text/muted',HEX.textTer), 0, 'Body/MD'));
      inputVariants.push(c);
    }
    spreadVariants(inputVariants);
    const inputSet = mkSet(inputVariants, page);
    inputSet.name = 'Input / Text';
    inputSet.x = CX; inputSet.y = CY;
    let rowX = CX + inputSet.width + COMP_GAP;

    // Textarea
    const taVariants = [];
    for (const st of inputStates.slice(0,3)) {
      const c = comp({
        name:`State=${st.state}`, dir:'VERTICAL',
        pl:12, pr:12, pt:10, pb:10, radius:6,
        fills:solidRgba(0.631,0.741,0.776,0.05),
        strokes:st.border, strokeW:1,
        pAxis:'FIXED', cAxis:'FIXED', w:240, h:100,
      });
      c.appendChild(txt('Placeholder text', F.reg, 13, cv('text/muted',HEX.textTer), 0, 'Body/MD'));
      taVariants.push(c);
    }
    spreadVariants(taVariants);
    const taSet = mkSet(taVariants, page);
    taSet.name = 'Input / Textarea';
    taSet.x = rowX; taSet.y = CY;
    rowX += taSet.width + COMP_GAP;

    // Checkbox
    const cbVariants = [];
    for (const checked of [false, true]) {
      for (const disabled of [false, true]) {
        const c = comp({
          name:`Checked=${checked}, Disabled=${disabled}`,
          dir:'HORIZONTAL', gap:8, pAxis:'AUTO', cAxis:'AUTO',
          cAlign:'CENTER', fills:noFill(), opacity:disabled ? 0.4 : 1,
        });
        const box = frame({
          w:16, h:16, radius:3, pAxis:'FIXED', cAxis:'FIXED',
          pAlign:'CENTER', cAlign:'CENTER',
          fills: checked ? cv('color/primary',HEX.primary) : noFill(),
          strokes: checked ? [] : solidRgba(0.631,0.741,0.776,0.3),
          strokeW:1.5,
        });
        if (checked) {
          const ckNode = makeIconNode('Check', 10, cv('color/ink', HEX.ink), 0.5);
          ckNode.name = 'checkmark';
          ckNode.x = 3; ckNode.y = 3;
          box.appendChild(ckNode);
        }
        c.appendChild(box);
        c.appendChild(txt('Label', F.reg, 13, cv('text/primary',HEX.textPri), 0, 'Body/MD'));
        cbVariants.push(c);
      }
    }
    spreadVariants(cbVariants);
    const cbSet = mkSet(cbVariants, page);
    cbSet.name = 'Checkbox';
    cbSet.cornerRadius = 0;
    cbSet.clipsContent = false;
    cbSet.x = rowX; cbSet.y = CY;
    rowX += cbSet.width + COMP_GAP;

    // Radio
    const rdVariants = [];
    for (const selected of [false, true]) {
      const c = comp({
        name:`Selected=${selected}`,
        dir:'HORIZONTAL', gap:8, pAxis:'AUTO', cAxis:'AUTO',
        cAlign:'CENTER', fills:noFill(),
      });
      const circle = frame({
        w:16, h:16, radius:9999, pAxis:'FIXED', cAxis:'FIXED',
        pAlign:'CENTER', cAlign:'CENTER', fills:noFill(),
        strokes: selected ? cv('color/primary',HEX.primary) : solidRgba(0.631,0.741,0.776,0.3),
        strokeW:1.5,
      });
      if (selected) circle.appendChild(ellipse(8, cv('color/primary',HEX.primary)));
      c.appendChild(circle);
      c.appendChild(txt('Label', F.reg, 13, cv('text/primary',HEX.textPri), 0, 'Body/MD'));
      rdVariants.push(c);
    }
    spreadVariants(rdVariants);
    const rdSet = mkSet(rdVariants, page);
    rdSet.name = 'Radio';
    rdSet.x = rowX; rdSet.y = CY;
    rowX += rdSet.width + COMP_GAP;

    // Toggle
    const togVariants = [];
    for (const on of [false, true]) {
      const c = comp({
        name:`On=${on}`,
        dir:'HORIZONTAL', gap:10, pAxis:'AUTO', cAxis:'AUTO',
        cAlign:'CENTER', fills:noFill(),
      });
      const track = frame({
        w:36, h:20, radius:10, pAxis:'FIXED', cAxis:'FIXED',
        fills: on ? cv('color/primary',HEX.primary) : solidRgba(0.631,0.741,0.776,0.18),
      });
      const thumb = ellipse(16, on ? solid(HEX.white) : solid('#6E8B94'));
      thumb.x = on ? 18 : 2; thumb.y = 2;
      track.appendChild(thumb);
      c.appendChild(track);
      c.appendChild(txt(on?'On':'Off', F.reg, 13, cv('text/primary',HEX.textPri), 0, 'Body/MD'));
      togVariants.push(c);
    }
    spreadVariants(togVariants);
    const togSet = mkSet(togVariants, page);
    togSet.name = 'Toggle';
    togSet.x = rowX; togSet.y = CY;

    const formMaxH = Math.max(
      inputSet.height, taSet.height, cbSet.height, rdSet.height, togSet.height
    );
    CY += formMaxH + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  TABS  ███████████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Tabs');
  {
    const tabVariants = [];
    for (const active of [false, true]) {
      const c = comp({
        name:`Active=${active}`,
        dir:'HORIZONTAL', pl:16, pr:16, pt:10, pb:10,
        pAxis:'AUTO', cAxis:'FIXED', h:40, cAlign:'CENTER',
        fills:noFill(),
      });
      c.appendChild(txt('Tab Label', active?F.semi:F.med, 13,
        active ? cv('color/primary',HEX.primary) : cv('text/muted',HEX.muted), 0, 'Label/LG'));
      // Active indicator bar at bottom (separate rect below)
      if (active) {
        const bar = rect(0, 2, cv('color/primary',HEX.primary));
        bar.layoutAlign = 'STRETCH';
        c.appendChild(bar);
      }
      tabVariants.push(c);
    }
    spreadVariants(tabVariants);
    const tabSet = mkSet(tabVariants, page);
    tabSet.name = 'Tab Item';
    tabSet.x = CX; tabSet.y = CY;

    // Example tab bar
    const tabBar = frame({
      name:'Tab Bar (Example)', dir:'HORIZONTAL',
      pAxis:'AUTO', cAxis:'AUTO',
      strokes:solidRgba(0.631,0.741,0.776,0.15),
      strokeW:1, strokeAlign:'OUTSIDE', fills:noFill(),
    });
    ['Overview','Analytics','Reports','Settings'].forEach((lbl,i) => {
      const item = frame({
        dir:'HORIZONTAL', pl:16, pr:16, pt:10, pb:10,
        pAxis:'AUTO', cAxis:'FIXED', h:40, cAlign:'CENTER', fills:noFill(),
      });
      item.appendChild(txt(lbl, i===0?F.semi:F.med, 13,
        i===0 ? cv('color/primary',HEX.primary) : cv('text/muted',HEX.muted), 0, 'Label/LG'));
      tabBar.appendChild(item);
    });
    tabBar.x = CX + tabSet.width + COMP_GAP;
    tabBar.y = CY;
    page.appendChild(tabBar);

    CY += Math.max(tabSet.height, tabBar.height) + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  NAVIGATION  █████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Navigation');
  {
    // Top nav
    const topNav = comp({
      name:'Top Nav', dir:'HORIZONTAL',
      pl:12, pr:12, pt:0, pb:0, gap:10,
      pAxis:'FIXED', cAxis:'FIXED', w:960, h:44, cAlign:'CENTER',
      fills:cv('surface/card',HEX.card),
      strokes:solidRgba(0.631,0.741,0.776,0.1), strokeW:1, strokeAlign:'OUTSIDE',
    });
    topNav.appendChild(txt('EZFacility', F.bold, 16, cv('color/primary',HEX.primary), 0, 'Heading/XL'));
    const navSpacer = frame({ dir:'HORIZONTAL', pAxis:'AUTO', cAxis:'AUTO', fills:noFill() });
    navSpacer.layoutGrow = 1;
    topNav.appendChild(navSpacer);
    topNav.appendChild(ellipse(30, cv('color/primary',HEX.primary)));
    topNav.x = CX; topNav.y = CY;
    page.appendChild(topNav);
    let rowX = CX + topNav.width + COMP_GAP;

    // Side nav item
    const navItemVariants = [];
    for (const active of [false, true]) {
      const c = comp({
        name:`Active=${active}`,
        dir:'VERTICAL', pl:4, pr:4, pt:10, pb:10, gap:3,
        // VERTICAL: pAxis=height(AUTO), cAxis=width(FIXED)
        pAxis:'AUTO', cAxis:'FIXED', w:68, cAlign:'CENTER', pAlign:'CENTER',
        fills: active ? solidRgba(0,0.761,0.541,0.1) : noFill(),
        strokes: active ? cv('color/primary',HEX.primary) : [],
        strokeW:3, strokeAlign:'INSIDE',
      });
      c.appendChild(rect(18,18, active ? cv('color/primary',HEX.primary) : cv('text/muted',HEX.muted), 3));
      c.appendChild(txt('Label', F.med, 9,
        active ? cv('color/primary',HEX.primary) : cv('text/muted',HEX.muted), 0, 'Label/XS'));
      navItemVariants.push(c);
    }
    spreadVariants(navItemVariants);
    const navSet = mkSet(navItemVariants, page);
    navSet.name = 'Side Nav Item';
    navSet.x = rowX; navSet.y = CY;

    CY += Math.max(topNav.height, navSet.height) + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  CARDS  ██████████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Cards');
  {
    // Basic card — VERTICAL: pAxis=height(AUTO), cAxis=width(FIXED)
    const basicCard = comp({
      name:'Card / Base', dir:'VERTICAL',
      pl:24, pr:24, pt:24, pb:24, gap:16,
      pAxis:'AUTO', cAxis:'FIXED', w:320, radius:10,
      fills:cv('surface/card',HEX.card),
      strokes:solidRgba(0.631,0.741,0.776,0.1), strokeW:1,
    });
    basicCard.appendChild(txt('CARD TITLE', F.semi, 11, cv('text/muted',HEX.muted), 1.5, 'Eyebrow'));
    basicCard.appendChild(wrapTxt(
      'Card content goes here. This surface is used for primary content areas throughout the product.',
      F.reg, 13, cv('text/primary',HEX.textPri), 'Body/MD'));
    basicCard.x = CX; basicCard.y = CY;
    page.appendChild(basicCard);

    // Stat card
    const statCard = comp({
      name:'Card / Stat', dir:'VERTICAL',
      pl:20, pr:20, pt:20, pb:20, gap:6,
      pAxis:'AUTO', cAxis:'FIXED', w:220, radius:10,
      fills:cv('surface/card',HEX.card),
      strokes:solidRgba(0.631,0.741,0.776,0.12), strokeW:1,
    });
    statCard.appendChild(txt('TOTAL MEMBERS', F.semi, 11, cv('text/muted',HEX.muted), 1.5, 'Eyebrow'));
    statCard.appendChild(txt('2,847', F.bold, 28, cv('text/primary',HEX.textPri), 0, 'Stat/Value'));
    statCard.appendChild(txt('↑ 12.4% this month', F.med, 12, cv('color/primary',HEX.primary), 0, 'Body/SM'));
    statCard.x = CX + 320 + COMP_GAP; statCard.y = CY;
    page.appendChild(statCard);

    CY += Math.max(basicCard.height, statCard.height) + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  DIALOG  █████████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Dialogs');
  {
    // Dialog outer: VERTICAL with fixed width, auto height
    const dialog = comp({
      name:'Dialog', dir:'VERTICAL',
      pAxis:'AUTO', cAxis:'FIXED', w:460, radius:16, clip:true,
      fills:cv('surface/card',HEX.card),
    });

    // Header: HORIZONTAL with fixed width, auto height
    const hdr = frame({
      dir:'HORIZONTAL', pl:24, pr:24, pt:20, pb:20,
      pAxis:'FIXED', cAxis:'AUTO', w:460, cAlign:'CENTER',
      strokes:solidRgba(0.631,0.741,0.776,0.1), strokeW:1, strokeAlign:'OUTSIDE',
      fills:noFill(), pAlign:'SPACE_BETWEEN',
    });
    hdr.appendChild(txt('Dialog Title', F.bold, 18, cv('text/primary',HEX.textPri), 0, 'Heading/XL'));
    const closeBtn = frame({
      dir:'HORIZONTAL', w:32, h:32, radius:8,
      pAxis:'FIXED', cAxis:'FIXED', pAlign:'CENTER', cAlign:'CENTER', fills:noFill(),
    });
    closeBtn.appendChild(txt('✕', F.reg, 14, cv('text/muted',HEX.muted)));
    hdr.appendChild(closeBtn);
    dialog.appendChild(hdr);

    // Body: VERTICAL with fixed width, auto height
    const body = frame({
      dir:'VERTICAL', pl:24, pr:24, pt:24, pb:24, gap:16,
      pAxis:'AUTO', cAxis:'FIXED', w:460, fills:noFill(),
    });
    body.appendChild(wrapTxt(
      'This dialog communicates important information and asks the user to confirm an action.',
      F.reg, 13, cv('text/primary',HEX.textPri), 'Body/MD'));
    dialog.appendChild(body);

    // Footer: HORIZONTAL with fixed width, auto height
    const ftr = frame({
      dir:'HORIZONTAL', pl:24, pr:24, pt:16, pb:16, gap:8,
      pAxis:'FIXED', cAxis:'AUTO', w:460, pAlign:'MAX', cAlign:'CENTER',
      strokes:solidRgba(0.631,0.741,0.776,0.1), strokeW:1, strokeAlign:'OUTSIDE',
      fills:noFill(),
    });
    const cancelBtn = frame({
      dir:'HORIZONTAL', pl:16, pr:16, pt:8, pb:8, radius:6,
      pAxis:'AUTO', cAxis:'FIXED', h:32, pAlign:'CENTER', cAlign:'CENTER',
      fills:solidRgba(0.631,0.741,0.776,0.08),
    });
    cancelBtn.appendChild(txt('Cancel', F.semi, 13, cv('text/primary',HEX.textPri), 0, 'Label/LG'));
    const confirmBtn = frame({
      dir:'HORIZONTAL', pl:16, pr:16, pt:8, pb:8, radius:6,
      pAxis:'AUTO', cAxis:'FIXED', h:32, pAlign:'CENTER', cAlign:'CENTER',
      fills:cv('color/primary',HEX.primary),
    });
    confirmBtn.appendChild(txt('Confirm', F.semi, 13, cv('color/ink',HEX.ink), 0, 'Label/LG'));
    ftr.appendChild(cancelBtn); ftr.appendChild(confirmBtn);
    dialog.appendChild(ftr);

    dialog.x = CX; dialog.y = CY;
    page.appendChild(dialog);
    CY += dialog.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  ALERTS & TOASTS  ████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Alerts & Toasts');
  {
    const alertTypes = [
      { type:'Success', bg:solidRgba(0,0.761,0.541,0.1),    border:solidRgba(0,0.761,0.541,0.25),    accent:cv('color/primary',HEX.primary) },
      { type:'Error',   bg:solidRgba(0.831,0.094,0.251,0.1),border:solidRgba(0.831,0.094,0.251,0.25),accent:cv('color/danger',HEX.danger)   },
      { type:'Warning', bg:solidRgba(1,0.808,0,0.1),         border:solidRgba(1,0.808,0,0.25),         accent:solid(HEX.warningFill)          },
      { type:'Info',    bg:solidRgba(0,0.737,0.761,0.1),     border:solidRgba(0,0.737,0.761,0.25),     accent:cv('color/info',HEX.info)       },
    ];

    const alertVariants = [], toastVariants = [];
    for (const sp of alertTypes) {
      // ── Alert: left accent border only, tinted background, no dot ──
      const a = comp({
        name:`Type=${sp.type}`, dir:'HORIZONTAL',
        pl:16, pr:16, pt:14, pb:14, gap:12, radius:8,
        pAxis:'FIXED', cAxis:'AUTO', w:400,
        fills:sp.bg,
        strokes:sp.accent, strokeW:3, strokeAlign:'INSIDE',
      });
      // Override uniform stroke → left-side only
      a.strokeTopWeight    = 0;
      a.strokeRightWeight  = 0;
      a.strokeBottomWeight = 0;
      a.strokeLeftWeight   = 3;

      // Dot indicator + content
      a.appendChild(ellipse(8, sp.accent));
      const content = frame({ dir:'VERTICAL', gap:4, pAxis:'AUTO', cAxis:'AUTO', fills:noFill() });
      content.layoutGrow = 1;
      content.appendChild(txt(sp.type, F.semi, 13, cv('text/primary',HEX.textPri), 0, 'Heading/SM'));
      content.appendChild(wrapTxt(
        `This is a ${sp.type.toLowerCase()} alert. Review the details before continuing.`,
        F.reg, 12, cv('text/muted',HEX.muted), 'Body/SM'));
      a.appendChild(content);
      alertVariants.push(a);

      // ── Toast: card surface, subtle full border, no dot, close button ──
      const t = comp({
        name:`Type=${sp.type}`, dir:'HORIZONTAL',
        pl:16, pr:12, pt:14, pb:14, gap:12, radius:8,
        pAxis:'FIXED', cAxis:'AUTO', w:360,
        fills:cv('surface/card',HEX.card),
        strokes:sp.accent, strokeW:3, strokeAlign:'INSIDE',
        cAlign:'CENTER',
      });
      // Type-coloured accent bar (left border only)
      t.strokeTopWeight    = 0;
      t.strokeRightWeight  = 0;
      t.strokeBottomWeight = 0;
      t.strokeLeftWeight   = 3;

      const tContent = frame({ dir:'VERTICAL', gap:3, pAxis:'AUTO', cAxis:'AUTO', fills:noFill() });
      tContent.layoutGrow = 1;
      tContent.appendChild(txt(sp.type, F.semi, 13, cv('text/primary',HEX.textPri), 0, 'Heading/SM'));
      tContent.appendChild(wrapTxt(
        `${sp.type} — your action was completed.`,
        F.reg, 12, cv('text/muted',HEX.muted), 'Body/SM'));
      t.appendChild(tContent);

      // Close button
      const tClose = frame({
        w:24, h:24, radius:4, pAxis:'FIXED', cAxis:'FIXED',
        pAlign:'CENTER', cAlign:'CENTER', fills:noFill(),
      });
      tClose.appendChild(txt('✕', F.reg, 11, cv('text/muted',HEX.muted)));
      t.appendChild(tClose);
      toastVariants.push(t);
    }

    spreadVariants(alertVariants);
    const alertSet = mkSet(alertVariants, page);
    alertSet.name = 'Alert'; alertSet.x = CX; alertSet.y = CY;

    spreadVariants(toastVariants);
    const toastSet = mkSet(toastVariants, page);
    toastSet.name = 'Toast';
    toastSet.x = CX + alertSet.width + COMP_GAP; toastSet.y = CY;

    CY += alertSet.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  TABLE  ██████████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Table');
  {
    const COL_WIDTHS = [32,160,180,120,90,32];

    function tableRow(isHeader, rowData, isSelected=false, isHovered=false) {
      const name = isHeader ? 'Table / Header Row'
        : isSelected ? 'Table / Row / Selected'
        : isHovered  ? 'Table / Row / Hover'
        : 'Table / Row / Default';
      const rowFrame = comp({
        name, dir:'HORIZONTAL', pl:16, pr:16, pt:0, pb:0,
        gap:8, pAxis:'FIXED', cAxis:'FIXED',
        w:680, h: isHeader ? 38 : 44,
        fills: isHeader    ? cv('surface/secondary',HEX.secondary)
              : isSelected  ? solidRgba(0,0.761,0.541,0.06)
              : isHovered   ? solidRgba(0.631,0.741,0.776,0.05)
              : cv('surface/card',HEX.card),
        strokes: isSelected
          ? cv('color/primary',HEX.primary)
          : solidRgba(0.631,0.741,0.776,0.07),
        strokeW: isSelected ? 2 : 1, strokeAlign:'OUTSIDE',
        cAlign:'CENTER',
      });
      COL_WIDTHS.forEach((cw,i) => {
        const cell = frame({
          dir:'HORIZONTAL', pAxis:'FIXED', cAxis:'FIXED',
          w:cw, h:isHeader?18:20, fills:noFill(), cAlign:'CENTER',
        });
        if (rowData[i]) {
          cell.appendChild(txt(rowData[i],
            isHeader ? F.bold : F.reg,
            isHeader ? 11 : 13,
            isHeader ? cv('text/muted',HEX.muted)
              : i===1 ? cv('color/primary',HEX.primary) : cv('text/primary',HEX.textPri),
            isHeader ? 0.5 : 0,
            isHeader ? 'Eyebrow' : 'Body/MD'));
        }
        rowFrame.appendChild(cell);
      });
      return rowFrame;
    }

    const headerRow = tableRow(true, ['','NAME','EMAIL','ROLE','STATUS','']);
    headerRow.x = CX; headerRow.y = CY;
    page.appendChild(headerRow);
    CY += headerRow.height;

    [
      { data:['','Alex Johnson','alex@ezfacility.com','Admin','Active',''],  s:false, h:false },
      { data:['','Jordan Lee',  'jordan@ezfacility.com','Member','Pending',''], s:true, h:false },
      { data:['','Sam Rivera',  'sam@ezfacility.com','Viewer','Inactive',''], s:false, h:true  },
    ].forEach(row => {
      const r = tableRow(false, row.data, row.s, row.h);
      r.x = CX; r.y = CY;
      page.appendChild(r);
      CY += r.height;
    });
    CY += SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  ACCORDION  ██████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Accordion');
  {
    const accVariants = [];
    for (const open of [false, true]) {
      // VERTICAL: pAxis=height(AUTO), cAxis=width(FIXED)
      const c = comp({
        name:`Open=${open}`, dir:'VERTICAL',
        pAxis:'AUTO', cAxis:'FIXED', w:480,
        radius:8, clip:true, fills:noFill(),
        strokes:solidRgba(0.631,0.741,0.776,0.12), strokeW:1,
      });

      // Header row — HORIZONTAL, fixed width, auto height
      // Label gets layoutGrow=1 so it fills space; chevron icon stays right-aligned.
      const hdr = frame({
        dir:'HORIZONTAL', pl:16, pr:16, pt:14, pb:14,
        pAxis:'FIXED', cAxis:'AUTO', w:480,
        pAlign:'MIN', cAlign:'CENTER',
        fills:solidRgba(0.631,0.741,0.776,0.03),
      });
      const accLabel = txt('Accordion Item', F.semi, 13, cv('text/primary',HEX.textPri), 0, 'Heading/SM');
      accLabel.layoutGrow = 1;
      hdr.appendChild(accLabel);
      hdr.appendChild(makeIconNode(open ? 'ChevronUp' : 'ChevronDown', 12, cv('text/muted', HEX.muted), 0.5));
      c.appendChild(hdr);

      if (open) {
        // Body — VERTICAL, fixed width, auto height
        const body = frame({
          dir:'VERTICAL', pl:16, pr:16, pt:12, pb:16,
          pAxis:'AUTO', cAxis:'FIXED', w:480, fills:noFill(),
          strokes:solidRgba(0.631,0.741,0.776,0.08), strokeW:1, strokeAlign:'OUTSIDE',
        });
        body.appendChild(wrapTxt(
          'This is the expanded content area. It can contain any information relevant to the accordion item.',
          F.reg, 13, cv('text/muted',HEX.muted), 'Body/MD'));
        c.appendChild(body);
      }
      accVariants.push(c);
    }
    spreadVariants(accVariants);
    const accSet = mkSet(accVariants, page);
    accSet.name = 'Accordion';
    accSet.x = CX; accSet.y = CY;
    CY += accSet.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  DROPDOWN MENU  ██████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Dropdown Menu');
  {
    const menu = comp({
      name:'Dropdown Menu', dir:'VERTICAL',
      pl:4, pr:4, pt:4, pb:4, gap:2, radius:8,
      pAxis:'AUTO', cAxis:'AUTO',            // auto-size to content
      pAlign:'MIN', cAlign:'MIN',            // left-align items
      fills:cv('surface/card',HEX.card),
      strokes:solidRgba(0.631,0.741,0.776,0.15), strokeW:1,
    });

    const menuItems = [
      { label:'Edit',      icon:true,  danger:false },
      { label:'Duplicate', icon:true,  danger:false },
      { label:'Move to…',  icon:true,  danger:false },
      { label:null,        icon:false, danger:false }, // separator
      { label:'Delete',    icon:true,  danger:true  },
    ];

    for (const mi of menuItems) {
      if (!mi.label) {
        menu.appendChild(rect(172, 1, solidRgba(0.631,0.741,0.776,0.1)));
        continue;
      }
      const item = frame({
        dir:'HORIZONTAL', pl:12, pr:12, pt:8, pb:8, gap:10, radius:6,
        pAxis:'AUTO', cAxis:'AUTO', cAlign:'CENTER',
        pAlign:'MIN',              // left-aligned
        fills:noFill(),
      });
      if (mi.icon) {
        item.appendChild(rect(14, 14,
          mi.danger ? cv('color/danger-on',HEX.dangerOn) : cv('text/muted',HEX.muted), 2));
      }
      item.appendChild(txt(mi.label, F.reg, 13,
        mi.danger ? cv('color/danger-on',HEX.dangerOn) : cv('text/primary',HEX.textPri), 0, 'Body/MD'));
      menu.appendChild(item);
    }

    menu.x = CX; menu.y = CY;
    page.appendChild(menu);
    CY += menu.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  PAGINATION  █████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Pagination');
  {
    const pgnVariants = [];
    for (const state of ['Default','Active','Disabled']) {
      const c = comp({
        name:`State=${state}`, dir:'HORIZONTAL',
        pAxis:'FIXED', cAxis:'FIXED', w:32, h:32, radius:6,
        pAlign:'CENTER', cAlign:'CENTER',
        fills: state==='Active' ? cv('color/primary',HEX.primary) : noFill(),
        strokes: state!=='Active' ? solidRgba(0.631,0.741,0.776,0.15) : [],
        strokeW:1, opacity: state==='Disabled' ? 0.4 : 1,
      });
      c.appendChild(txt('1', F.med, 13,
        state==='Active' ? cv('color/ink',HEX.ink) : cv('text/primary',HEX.textPri), 0, 'Label/LG'));
      pgnVariants.push(c);
    }
    spreadVariants(pgnVariants);
    const pgnSet = mkSet(pgnVariants, page);
    pgnSet.name = 'Pagination Button';
    pgnSet.x = CX; pgnSet.y = CY;

    // Example row
    const pgnRow = frame({
      name:'Pagination (Example)', dir:'HORIZONTAL', gap:4,
      pAxis:'AUTO', cAxis:'AUTO', fills:noFill(),
    });
    ['←','1','2','3','…','12','→'].forEach(lbl => {
      const btn = frame({
        dir:'HORIZONTAL', w:32, h:32, radius:6,
        pAxis:'FIXED', cAxis:'FIXED', pAlign:'CENTER', cAlign:'CENTER',
        fills: lbl==='2' ? cv('color/primary',HEX.primary) : noFill(),
        strokes: lbl!=='2' ? solidRgba(0.631,0.741,0.776,0.15) : [],
        strokeW:1,
      });
      btn.appendChild(txt(lbl, F.med, 13,
        lbl==='2' ? cv('color/ink',HEX.ink) : cv('text/primary',HEX.textPri), 0, 'Label/LG'));
      pgnRow.appendChild(btn);
    });
    pgnRow.x = CX + pgnSet.width + COMP_GAP;
    pgnRow.y = CY;
    page.appendChild(pgnRow);

    CY += Math.max(pgnSet.height, pgnRow.height) + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  BREADCRUMBS  ████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Breadcrumbs');
  {
    const crumb = comp({
      name:'Breadcrumb', dir:'HORIZONTAL', gap:6,
      pAxis:'AUTO', cAxis:'AUTO', cAlign:'CENTER', fills:noFill(),
    });
    const crumbItems = ['Home','Members','Current Page'];
    crumbItems.forEach((item,i) => {
      if (i>0) crumb.appendChild(txt('›', F.reg, 11, cv('border/strong',HEX.borderDef)));
      crumb.appendChild(txt(item, i===crumbItems.length-1?F.med:F.reg, 13,
        i===crumbItems.length-1 ? cv('text/primary',HEX.textPri) : cv('text/muted',HEX.muted), 0, 'Label/MD'));
    });
    crumb.x = CX; crumb.y = CY;
    page.appendChild(crumb);
    CY += crumb.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  LOADING INDICATORS  █████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Loading Indicators');
  {
    let rowX = CX;

    // Spinner
    const spinVariants = [];
    for (const s of [{ size:'SM',d:16,bw:2 },{ size:'MD',d:24,bw:2.5 },{ size:'LG',d:36,bw:3 }]) {
      const c = comp({
        name:`Size=${s.size}`, w:s.d, h:s.d,
        dir:'HORIZONTAL', pAxis:'FIXED', cAxis:'FIXED',
        pAlign:'CENTER', cAlign:'CENTER', fills:noFill(), radius:s.d/2,
        strokes:solidRgba(0.631,0.741,0.776,0.15), strokeW:s.bw,
      });
      const arc = ellipse(Math.max(s.d-s.bw*2,2), cv('color/primary',HEX.primary));
      arc.opacity = 0.4;
      c.appendChild(arc);
      spinVariants.push(c);
    }
    spreadVariants(spinVariants);
    const spinSet = mkSet(spinVariants, page);
    spinSet.name = 'Spinner';
    spinSet.x = rowX; spinSet.y = CY;
    rowX += spinSet.width + COMP_GAP;

    // Progress bar — VERTICAL: pAxis=height(AUTO), cAxis=width(FIXED)
    const progressComp = comp({
      name:'Progress Bar', dir:'VERTICAL', gap:6,
      pAxis:'AUTO', cAxis:'FIXED', w:280, fills:noFill(),
    });
    const progLabel = frame({
      dir:'HORIZONTAL', pAxis:'FIXED', cAxis:'AUTO', w:280,
      pAlign:'SPACE_BETWEEN', fills:noFill(),
    });
    progLabel.appendChild(txt('Loading…', F.reg, 11, cv('text/muted',HEX.muted), 0, 'Caption'));
    progLabel.appendChild(txt('68%', F.reg, 11, cv('text/muted',HEX.muted), 0, 'Caption'));
    progressComp.appendChild(progLabel);
    const track = frame({ w:280, h:6, radius:3, pAxis:'FIXED', cAxis:'FIXED', fills:solidRgba(0.631,0.741,0.776,0.1) });
    track.appendChild(frame({ w:190, h:6, radius:3, pAxis:'FIXED', cAxis:'FIXED', fills:cv('color/primary',HEX.primary) }));
    progressComp.appendChild(track);
    progressComp.x = rowX; progressComp.y = CY;
    page.appendChild(progressComp);
    rowX += 280 + COMP_GAP;

    // Skeleton — VERTICAL: pAxis=height(AUTO), cAxis=width(FIXED)
    const skelComp = comp({
      name:'Skeleton', dir:'VERTICAL', gap:10,
      pAxis:'AUTO', cAxis:'FIXED', w:280, fills:noFill(),
    });
    [[200,14],[280,12],[240,12],[180,12]].forEach(([w,h]) =>
      skelComp.appendChild(rect(w, h, solidRgba(0.631,0.741,0.776,0.08), 4)));
    skelComp.x = rowX; skelComp.y = CY;
    page.appendChild(skelComp);

    CY += Math.max(spinSet.height, progressComp.height, skelComp.height) + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  EMPTY STATE  ████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Empty State');
  {
    // VERTICAL: pAxis=height(AUTO), cAxis=width(FIXED)
    const emptyState = comp({
      name:'Empty State', dir:'VERTICAL', gap:16,
      pl:24, pr:24, pt:48, pb:48,
      pAxis:'AUTO', cAxis:'FIXED', w:480,
      pAlign:'CENTER', cAlign:'CENTER', fills:noFill(),
    });
    const iconBox = frame({
      w:48, h:48, radius:12, pAxis:'FIXED', cAxis:'FIXED',
      pAlign:'CENTER', cAlign:'CENTER',
      fills:solidRgba(0.631,0.741,0.776,0.08),
    });
    iconBox.appendChild(rect(20,20,cv('text/muted',HEX.muted),4));
    emptyState.appendChild(iconBox);
    emptyState.appendChild(txt('No results found', F.semi, 15, cv('text/primary',HEX.textPri), 0, 'Heading/LG'));
    // desc wrapper — VERTICAL, fixed width, auto height
    const desc = frame({ dir:'VERTICAL', pAxis:'AUTO', cAxis:'FIXED', w:320, fills:noFill() });
    desc.appendChild(wrapTxt(
      'Try adjusting your filters or search terms to find what you\'re looking for.',
      F.reg, 13, cv('text/muted',HEX.muted), 'Body/MD'));
    emptyState.appendChild(desc);
    const cta = frame({
      dir:'HORIZONTAL', pl:16, pr:16, pt:8, pb:8, gap:6, radius:6,
      pAxis:'AUTO', cAxis:'FIXED', h:32, pAlign:'CENTER', cAlign:'CENTER',
      fills:cv('color/primary',HEX.primary),
    });
    cta.appendChild(txt('Clear filters', F.semi, 13, cv('color/ink',HEX.ink), 0, 'Label/LG'));
    emptyState.appendChild(cta);

    emptyState.x = CX; emptyState.y = CY;
    page.appendChild(emptyState);
    CY += emptyState.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  FILE UPLOAD  ████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('File Upload');
  {
    const dropVariants = [];
    for (const drag of [false, true]) {
      // VERTICAL: pAxis=height(AUTO), cAxis=width(FIXED)
      const c = comp({
        name:`Drag=${drag}`, dir:'VERTICAL', gap:12,
        pl:24, pr:24, pt:32, pb:32, radius:10,
        pAxis:'AUTO', cAxis:'FIXED', w:400,
        pAlign:'CENTER', cAlign:'CENTER',
        fills: drag ? solidRgba(0,0.761,0.541,0.04) : noFill(),
        strokes: drag ? solidRgba(0,0.761,0.541,0.45) : solidRgba(0.631,0.741,0.776,0.2),
        strokeW:2,
      });
      c.appendChild(rect(32,32,cv('text/muted',HEX.muted),6));
      c.appendChild(txt('Drop files here or click to upload', F.semi, 14, cv('text/primary',HEX.textPri), 0, 'Heading/SM'));
      const sub = frame({ dir:'HORIZONTAL', pAxis:'AUTO', cAxis:'AUTO', gap:4, fills:noFill() });
      sub.appendChild(txt('PDF, PNG, JPG up to 10MB', F.reg, 12, cv('text/muted',HEX.muted), 0, 'Caption'));
      c.appendChild(sub);
      dropVariants.push(c);
    }
    spreadVariants(dropVariants);
    const dropSet = mkSet(dropVariants, page);
    dropSet.name = 'File Upload';
    dropSet.x = CX; dropSet.y = CY;
    CY += dropSet.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  STEPPER  ████████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Stepper');
  {
    const stepperComp = comp({
      name:'Stepper (3-step)', dir:'HORIZONTAL',
      gap:0, pAxis:'AUTO', cAxis:'AUTO', cAlign:'CENTER', fills:noFill(),
    });
    [
      { label:'Account', state:'done'    },
      { label:'Details', state:'current' },
      { label:'Review',  state:'todo'    },
    ].forEach((step, i, arr) => {
      const item = frame({
        dir:'HORIZONTAL', gap:0, pAxis:'AUTO', cAxis:'AUTO', cAlign:'CENTER', fills:noFill(),
      });
      const circle = frame({
        w:28, h:28, radius:14, pAxis:'FIXED', cAxis:'FIXED',
        pAlign:'CENTER', cAlign:'CENTER',
        fills: step.state==='done' ? cv('color/primary',HEX.primary) : noFill(),
        strokes: step.state==='current' ? cv('color/primary',HEX.primary)
          : step.state==='todo' ? solidRgba(0.631,0.741,0.776,0.2) : [],
        strokeW:2,
      });
      if (step.state === 'done') {
        const chk = makeIconNode('Check', 12, cv('color/ink', HEX.ink), 0.5);
        chk.name = 'icon/check';
        circle.appendChild(chk);
      } else {
        circle.appendChild(txt(
          String(i+1), F.bold, 12,
          step.state==='current' ? cv('color/primary',HEX.primary) : cv('text/muted',HEX.muted)));
      }
      item.appendChild(circle);
      if (i < arr.length-1) {
        item.appendChild(rect(48,1,
          step.state==='done' ? cv('color/primary',HEX.primary) : solidRgba(0.631,0.741,0.776,0.15)));
      }
      stepperComp.appendChild(item);
    });
    stepperComp.x = CX; stepperComp.y = CY;
    page.appendChild(stepperComp);
    CY += stepperComp.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  TOOLTIP & POPOVER  ██████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Tooltip & Popover');
  {
    const tooltip = comp({
      name:'Tooltip', dir:'HORIZONTAL',
      pl:10, pr:10, pt:6, pb:6, radius:6,
      pAxis:'AUTO', cAxis:'AUTO',
      fills:cv('surface/canvas',HEX.canvas),
      strokes:solidRgba(0.631,0.741,0.776,0.15), strokeW:1,
    });
    tooltip.appendChild(txt('Tooltip content', F.med, 11, cv('text/primary',HEX.textPri), 0, 'Caption'));
    tooltip.x = CX; tooltip.y = CY;
    page.appendChild(tooltip);

    // Popover — VERTICAL: pAxis=height(AUTO), cAxis=width(FIXED)
    const popover = comp({
      name:'Popover', dir:'VERTICAL',
      pl:16, pr:16, pt:16, pb:16, gap:6, radius:10,
      pAxis:'AUTO', cAxis:'FIXED', w:260,
      fills:cv('surface/card',HEX.card),
      strokes:solidRgba(0.631,0.741,0.776,0.15), strokeW:1,
    });
    popover.appendChild(txt('Popover Title', F.semi, 13, cv('text/primary',HEX.textPri), 0, 'Heading/SM'));
    popover.appendChild(wrapTxt('Supporting detail or context for the trigger element.', F.reg, 12, cv('text/muted',HEX.muted), 'Body/SM'));
    popover.x = CX + tooltip.width + COMP_GAP; popover.y = CY;
    page.appendChild(popover);

    CY += Math.max(tooltip.height, popover.height) + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████████  SIDE PANEL  █████████████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Side Panel');
  {
    const panel = comp({
      name:'Side Panel', dir:'VERTICAL',
      pAxis:'FIXED', cAxis:'FIXED', w:280, h:480, clip:true,
      fills:cv('surface/card',HEX.card),
      strokes:solidRgba(0.631,0.741,0.776,0.1), strokeW:1,
    });
    const panelHdr = frame({
      dir:'HORIZONTAL', pl:20, pr:20, pt:16, pb:16,
      pAxis:'FIXED', cAxis:'AUTO', w:280,
      pAlign:'SPACE_BETWEEN', cAlign:'CENTER',
      strokes:solidRgba(0.631,0.741,0.776,0.1), strokeW:1, strokeAlign:'OUTSIDE',
      fills:noFill(),
    });
    panelHdr.appendChild(txt('Panel Title', F.semi, 15, cv('text/primary',HEX.textPri), 0, 'Heading/LG'));
    const closeX = frame({
      w:30, h:30, radius:6, pAxis:'FIXED', cAxis:'FIXED',
      pAlign:'CENTER', cAlign:'CENTER',
      fills:solidRgba(0.631,0.741,0.776,0.06),
      strokes:solidRgba(0.631,0.741,0.776,0.15), strokeW:1,
    });
    closeX.appendChild(txt('✕', F.reg, 12, cv('text/muted',HEX.muted)));
    panelHdr.appendChild(closeX);
    panel.appendChild(panelHdr);

    const panelBody = frame({
      dir:'VERTICAL', pl:20, pr:20, pt:20, pb:20, gap:16,
      pAxis:'FIXED', cAxis:'FIXED', w:280, h:420, fills:noFill(),
    });
    [[220,14],[280,12],[180,12]].forEach(([w,h]) =>
      panelBody.appendChild(rect(w, h, solidRgba(0.631,0.741,0.776,0.06), 3)));
    panel.appendChild(panelBody);

    panel.x = CX; panel.y = CY;
    page.appendChild(panel);
    CY += panel.height + SECTION_GAP_V;
  }

  // ─────────────────────────────────────────────────────────────────────
  // ██████████████████  ANNOUNCEMENT BANNERS  ███████████████████████████
  // ─────────────────────────────────────────────────────────────────────
  sectionHeader('Announcement Banners');
  {
    const bannerSpecs = [
      {
        type:'Success',
        bg:solidRgba(0,0.761,0.541,0.1),
        border:solidRgba(0,0.761,0.541,0.25),
        accent:cv('color/primary',HEX.primary),
        btnLabel:cv('color/ink',HEX.ink),       // teal bg → dark label (same as primary button)
        icon:'Check Circle',
        title:'Membership renewed',
        msg:"Alex Johnson's annual membership has been renewed through Feb 2027.",
      },
      {
        type:'Danger',
        bg:solidRgba(0.831,0.094,0.251,0.1),
        border:solidRgba(0.831,0.094,0.251,0.25),
        accent:cv('color/danger',HEX.danger),
        btnLabel:solid(HEX.white),              // red bg → white label
        icon:'Info',
        title:'Payment failed',
        msg:'3 members had auto-pay declined this week. Review failed transactions to retry or contact them.',
      },
      {
        type:'Warning',
        bg:solidRgba(1,0.808,0,0.1),
        border:solidRgba(1,0.808,0,0.25),
        accent:solid(HEX.warningFill),
        btnLabel:cv('color/ink',HEX.ink),       // bright yellow bg → dark label
        icon:'Warning',
        title:'Class capacity reached',
        msg:"Wednesday's 6 PM Spin class is at maximum capacity. New sign-ups are being added to the waitlist.",
      },
      {
        type:'Info',
        bg:solidRgba(0,0.737,0.761,0.1),
        border:solidRgba(0,0.737,0.761,0.25),
        accent:cv('color/info',HEX.info),
        btnLabel:solid(HEX.white),              // cyan bg → white label
        icon:'Info',
        title:null,
        msg:"A new release ships on May 15. See what's coming in the changelog.",
      },
    ];

    const bannerVariants = [];
    const bannerActions = ['None', 'Link', 'Button'];
    for (const sp of bannerSpecs) {
      for (const action of bannerActions) {
        for (const dismissable of [true, false]) {
          const c = comp({
            name:`Type=${sp.type}, Action=${action}, Dismissable=${dismissable}`,
            dir:'HORIZONTAL',
            pl:16, pr:16, pt:14, pb:14, gap:12, radius:8,
            pAxis:'FIXED', cAxis:'AUTO', w:560,
            cAlign:'CENTER',
            fills:sp.bg,
            strokes:sp.border, strokeW:1,
          });

          // Semantic icon
          const iconNode = makeIcon(sp.icon, 18, sp.accent);
          c.appendChild(iconNode);

          // Body — grows to fill remaining width
          const body = frame({
            dir:'VERTICAL', gap:3,
            pAxis:'AUTO', cAxis:'AUTO',
            fills:noFill(),
          });
          body.layoutGrow = 1;
          if (sp.title) {
            body.appendChild(txt(sp.title, F.semi, 13, cv('text/primary',HEX.textPri), 0, 'Heading/SM'));
          }
          body.appendChild(wrapTxt(sp.msg, F.reg, 13, cv('text/muted',HEX.muted), 'Body/MD'));
          c.appendChild(body);

          // Action slot — Link or Button CTA
          if (action === 'Link') {
            // Text link CTA — uses primary colour, semi-bold label style
            const linkLabel = txt('Learn more', F.semi, 12, cv('color/primary',HEX.primary), 0, 'Label/SM');
            linkLabel.textDecoration = 'UNDERLINE';
            c.appendChild(linkLabel);
          } else if (action === 'Button') {
            // Small primary button CTA
            const actBtn = frame({
              dir:'HORIZONTAL', pl:12, pr:12, pt:6, pb:6,
              pAxis:'AUTO', cAxis:'AUTO', radius:6,
              pAlign:'CENTER', cAlign:'CENTER',
              fills:sp.accent,
            });
            actBtn.appendChild(txt('Take action', F.semi, 12, sp.btnLabel, 0, 'Label/SM'));
            c.appendChild(actBtn);
          }

          // Close button — only on dismissable variants
          if (dismissable) {
            const closeBtn = frame({
              w:24, h:24, radius:4,
              pAxis:'FIXED', cAxis:'FIXED',
              pAlign:'CENTER', cAlign:'CENTER',
              fills:noFill(),
            });
            closeBtn.appendChild(txt('✕', F.reg, 12, cv('text/muted',HEX.muted)));
            c.appendChild(closeBtn);
          }

          bannerVariants.push(c);
        }
      }
    }

    spreadVariants(bannerVariants);
    const bannerSet = mkSet(bannerVariants, page);
    bannerSet.name = 'Announcement Banner';
    bannerSet.cornerRadius = 0;
    bannerSet.clipsContent = false;
    bannerSet.x = CX; bannerSet.y = CY;
    CY += bannerSet.height + SECTION_GAP_V;
  }

  // -------------------------------------------------------------------------
  // ================================  LOGOS  ================================
  // -------------------------------------------------------------------------
  sectionHeader('Logos');
  {
    const LOGO_GAP = 24, LOGO_PAD = 16;
    let logoX = CX, logoY = CY, rowMaxH = 0;

    {
      const svgStr = `<svg width="370" height="89" viewBox="0 0 370 89" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_612)">
<path d="M18.4534 55.9295V43.8145H35.9206V31.7964H18.4534V20.5537H37.4605V8.18018H0.630859V68.3892H37.4605V55.9295H18.4534Z" fill="#182023"/>
<path d="M84.6715 54.4542H59.9353L83.8961 21.4152V8.18018H42.7589V21.6736H63.3921L42.7589 49.7374V68.3892H81.8608L84.6715 54.4542Z" fill="#182023"/>
<path d="M89.6898 68.3892V8.18018H127.919L125.023 20.5537H107.512V33.7025H123.86V46.0652H107.512V68.3892H89.6898Z" fill="#00C28A"/>
<path d="M166.935 57.0064C167.403 57.8497 168.172 58.4847 169.089 58.7833L165.632 69.7676C163.005 69.6594 160.422 69.0565 158.018 67.9907C155.979 66.9681 154.291 65.3593 153.172 63.3708C150.179 67.8579 145.537 70.105 139.248 70.1122C137.229 70.2024 135.212 69.8857 133.318 69.1808C131.423 68.476 129.69 67.3974 128.221 66.0092C126.828 64.6282 125.737 62.9736 125.016 61.1497C124.295 59.3259 123.96 57.3725 124.032 55.4126C124.032 50.2722 125.934 46.3488 129.739 43.6422C133.544 40.9356 139.08 39.5823 146.345 39.5823H149.629V38.5054C149.629 36.2009 149.166 34.6501 148.251 33.8425C147.336 33.0348 145.57 32.6256 142.974 32.6256C141.185 32.6724 139.403 32.8887 137.654 33.2717C135.414 33.7336 133.202 34.3269 131.032 35.0486L127.316 24.1504C133.131 21.84 139.314 20.5925 145.57 20.4675C152.828 20.4675 158.105 21.8638 161.4 24.6566C164.695 27.4493 166.336 31.7318 166.321 37.5039V53.4203C166.248 54.647 166.458 55.874 166.935 57.0064ZM147.422 57.3079C148.293 56.8161 149.047 56.1398 149.629 55.3264V48.4666H147.81C145.922 48.3198 144.037 48.776 142.425 49.7697C141.836 50.2414 141.371 50.8501 141.07 51.5427C140.77 52.2353 140.644 52.9908 140.702 53.7434C140.653 54.893 141.037 56.0192 141.779 56.8987C142.124 57.2877 142.552 57.5949 143.03 57.7979C143.509 58.0009 144.027 58.0948 144.547 58.0725C145.557 58.0827 146.55 57.8184 147.422 57.3079Z" fill="#00C28A"/>
<path d="M212.692 26.6058L205.596 36.5563C203.343 34.5668 200.468 33.4244 197.465 33.3256C196.33 33.2427 195.192 33.4538 194.162 33.9386C193.132 34.4234 192.245 35.1655 191.585 36.0932C190.314 37.9383 189.679 41.1079 189.679 45.6021C189.679 49.9097 190.329 52.864 191.628 54.465C192.323 55.274 193.196 55.9103 194.18 56.3234C195.163 56.7365 196.229 56.915 197.293 56.8449C198.56 56.855 199.819 56.6361 201.008 56.1988C202.516 55.5774 203.958 54.8091 205.316 53.905L212.671 64.3724C208.069 68.1501 202.276 70.1726 196.323 70.0799C191.778 70.1943 187.28 69.1374 183.261 67.0107C179.641 65.0436 176.687 62.0449 174.775 58.3956C172.76 54.4487 171.75 50.0653 171.835 45.6345C171.767 41.1475 172.794 36.7116 174.829 32.7118C176.731 28.9634 179.663 25.8362 183.282 23.6982C187.115 21.4867 191.48 20.3692 195.904 20.4675C202.074 20.3186 208.073 22.5117 212.692 26.6058Z" fill="#00C28A"/>
<path d="M232.679 22.1905H215.557V68.3784H232.679V22.1905Z" fill="#00C28A"/>
<path d="M243.179 66.1815C240.666 63.5539 239.41 59.8494 239.41 55.068V4.03415L256.543 2.30035V54.368C256.543 55.9295 257.232 56.7049 258.622 56.7049C259.242 56.7103 259.856 56.5932 260.431 56.3603L265.621 68.5615C262.908 69.6384 257.577 70.1122 253.948 70.1122C249.274 70.1122 245.685 68.802 243.179 66.1815Z" fill="#00C28A"/>
<path d="M284.747 22.1905H267.625V68.3784H284.747V22.1905Z" fill="#00C28A"/>
<path d="M321.458 66.1385C319.475 67.4984 317.265 68.494 314.932 69.0784C312.553 69.7557 310.094 70.1177 307.62 70.1553C301.877 70.105 297.652 68.504 294.945 65.3523C292.239 62.2006 290.871 57.5341 290.842 51.3527V12.5093L308.008 10.517V22.1905H318.389L316.623 33.7886H308.008V51.1697C307.871 52.669 308.202 54.1739 308.956 55.4772C309.271 55.8839 309.679 56.2095 310.145 56.4268C310.611 56.6441 311.123 56.7468 311.637 56.7264C313.153 56.7027 314.637 56.2872 315.945 55.5203L321.458 66.1385Z" fill="#00C28A"/>
<path d="M355.186 68.303C353.227 74.6997 349.881 79.5421 345.15 82.8302C340.419 86.1183 334.191 87.8773 326.466 88.107L323.58 76.4658C328.017 76.0027 332.399 75.1951 334.553 74.0428C336.816 72.7808 338.596 70.8037 339.615 68.4214H333.735L320.586 22.1905H338.753L344.547 57.9217L351.73 22.1905H369.391L355.186 68.303Z" fill="#00C28A"/>
<path d="M224.118 17.7753C228.965 17.7753 232.895 13.8458 232.895 8.99859C232.895 4.15137 228.965 0.221924 224.118 0.221924C219.271 0.221924 215.341 4.15137 215.341 8.99859C215.341 13.8458 219.271 17.7753 224.118 17.7753Z" fill="#00C28A"/>
<path d="M276.186 17.7753C281.033 17.7753 284.962 13.8458 284.962 8.99859C284.962 4.15137 281.033 0.221924 276.186 0.221924C271.339 0.221924 267.409 4.15137 267.409 8.99859C267.409 13.8458 271.339 17.7753 276.186 17.7753Z" fill="#00C28A"/>
</g>
<defs>
<clipPath id="clip0_3333_612">
<rect width="370" height="88.1977" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Full Color/Full Width';
      c.resize(370, 89);
      c.fills = noFill();
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 0; svgNode.y = 0;
      c.appendChild(svgNode);
      if (logoX + 370 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 370 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 89);
    }

    {
      const svgStr = `<svg width="78" height="56" viewBox="0 0 78 56" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_617)">
<path d="M16.6 44.3V33.1H32.8V21.9H16.6V11.5H34.2V0H0V55.9H34.2V44.3H16.6Z" fill="#182023"/>
<path d="M78 43H55.1L77.3 12.3V0H39.1V12.5H58.3L39.1 38.6V55.9H75.4L78 43Z" fill="#00C28A"/>
</g>
<defs>
<clipPath id="clip0_3333_617">
<rect width="78" height="55.9" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Full Color/Short';
      c.resize(78, 56);
      c.fills = noFill();
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 0; svgNode.y = 0;
      c.appendChild(svgNode);
      if (logoX + 78 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 78 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 56);
    }

    {
      const svgStr = `<svg width="370" height="89" viewBox="0 0 370 89" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M18.4363 55.9069V43.8441H35.8843V31.7813H18.4363V20.4724H37.4998V8.19421H0.665161V68.4006H37.4998V55.9069H18.4363Z" fill="white"/>
<path d="M84.674 54.3991H59.9022L83.9201 21.3341V8.19421H42.7773V21.6572H63.3487L42.7773 49.7678V68.4006H81.8737L84.674 54.3991Z" fill="white"/>
<path d="M89.7361 68.4006V8.19421H127.971L125.063 20.4724H107.507V33.72H123.878V46.1059H107.507V68.4006H89.7361Z" fill="#00C28A"/>
<path d="M166.96 56.984C167.39 57.8456 168.252 58.4918 169.114 58.7072L165.667 69.693C163.082 69.5853 160.497 68.9391 158.02 67.9698C155.974 66.8927 154.251 65.2772 153.174 63.3385C150.158 67.8621 145.527 70.1238 139.28 70.1238C135.187 70.3392 131.202 68.8314 128.294 66.0311C125.494 63.2308 123.986 59.3535 124.094 55.4761C124.094 50.3064 126.032 46.429 129.802 43.7364C133.572 41.0438 139.172 39.6437 146.388 39.6437H149.727V38.5667C149.727 36.3049 149.296 34.6893 148.327 33.9354C147.358 33.1815 145.634 32.7507 143.049 32.7507C141.218 32.7507 139.495 33.0738 137.772 33.3969C135.51 33.8277 133.356 34.4739 131.202 35.1201L127.54 24.2421C133.356 21.9803 139.495 20.6878 145.85 20.5801C153.066 20.5801 158.343 21.9803 161.682 24.7806C165.021 27.5809 166.637 31.889 166.637 37.5973V53.4298C166.313 54.6145 166.529 55.7992 166.96 56.984ZM147.465 57.3071C148.327 56.7686 149.081 56.1224 149.727 55.3684V48.4754H147.896C145.957 48.3677 144.126 48.7985 142.511 49.7678C141.326 50.7372 140.68 52.245 140.788 53.7529C140.788 54.9376 141.111 56.0146 141.865 56.8763C142.619 57.6302 143.588 58.061 144.665 58.061C145.634 58.061 146.604 57.8456 147.465 57.3071Z" fill="#00C28A"/>
<path d="M212.734 26.6115L205.625 36.5203C203.363 34.5816 200.455 33.3969 197.44 33.2892C195.178 33.0738 192.916 34.1508 191.516 36.0895C190.224 37.9204 189.577 41.1515 189.577 45.5674C189.577 49.9832 190.224 52.8912 191.516 54.3991C192.916 56.0146 195.07 56.8763 197.224 56.7686C198.517 56.7686 199.702 56.5532 200.886 56.1223C202.394 55.4761 203.794 54.7222 205.194 53.8606L212.518 64.3078C207.887 68.0774 202.071 70.1238 196.147 70.0161C191.624 70.1238 187.1 69.0468 183.115 67.0004C179.453 65.0617 176.545 62.046 174.607 58.3841C172.56 54.3991 171.591 50.0909 171.699 45.6751C171.591 41.1515 172.668 36.7357 174.714 32.7506C176.653 28.981 179.561 25.8576 183.223 23.8112C187.1 21.5495 191.408 20.4724 195.824 20.5801C202.071 20.3647 208.102 22.5188 212.734 26.6115Z" fill="#00C28A"/>
<path d="M232.659 22.1957H215.534V68.4006H232.659V22.1957Z" fill="#00C28A"/>
<path d="M243.214 66.1388C240.737 63.5539 239.444 59.7843 239.444 55.0453V3.99377L256.569 2.27051V54.3991C256.569 55.9069 257.215 56.7686 258.615 56.7686C259.262 56.7686 259.8 56.6609 260.446 56.4455L265.616 68.616C262.924 69.693 257.538 70.1238 253.984 70.1238C249.353 70.1238 245.691 68.7237 243.214 66.1388Z" fill="#00C28A"/>
<path d="M284.787 22.1957H267.663V68.4006H284.787V22.1957Z" fill="#00C28A"/>
<path d="M321.514 66.1388C319.576 67.5389 317.314 68.5083 314.944 69.0468C312.575 69.693 310.098 70.1238 307.621 70.1238C301.912 70.1238 297.604 68.5083 294.912 65.3849C292.219 62.2615 290.819 57.5225 290.819 51.3834V12.5024L307.944 10.5637V22.1957H318.283L316.668 33.72H308.051V51.0603C307.944 52.5681 308.267 54.076 309.021 55.3684C309.667 56.2301 310.636 56.6609 311.713 56.6609C313.221 56.6609 314.729 56.2301 316.022 55.4761L321.514 66.1388Z" fill="#00C28A"/>
<path d="M355.226 68.2929C353.287 74.6474 349.948 79.494 345.209 82.8329C340.47 86.1717 334.223 87.8949 326.469 88.1103L323.561 76.4783C327.977 76.0475 332.392 75.1859 334.547 74.0011C336.808 72.7087 338.639 70.77 339.609 68.4006H333.685L320.545 22.1957H338.747L344.563 57.9533L351.779 22.1957H369.443L355.226 68.2929Z" fill="#00C28A"/>
<path d="M224.15 17.6721C228.968 17.6721 232.874 13.7663 232.874 8.94815C232.874 4.13002 228.968 0.224152 224.15 0.224152C219.332 0.224152 215.426 4.13002 215.426 8.94815C215.426 13.7663 219.332 17.6721 224.15 17.6721Z" fill="#00C28A"/>
<path d="M276.279 17.6721C281.097 17.6721 285.003 13.7663 285.003 8.94815C285.003 4.13002 281.097 0.224152 276.279 0.224152C271.461 0.224152 267.555 4.13002 267.555 8.94815C267.555 13.7663 271.461 17.6721 276.279 17.6721Z" fill="#00C28A"/>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Reversed/Full Width';
      c.resize(402, 121);
      c.fills = cv('surface/canvas', HEX.canvas);
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 16; svgNode.y = 16;
      c.appendChild(svgNode);
      if (logoX + 402 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 402 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 121);
    }

    {
      const svgStr = `<svg width="78" height="56" viewBox="0 0 78 56" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3334_121)">
<path d="M16.6 44.3V33.1H32.8V21.9H16.6V11.5H34.2V0H0V55.9H34.2V44.3H16.6Z" fill="white"/>
<path d="M78 43H55.1L77.3 12.3V0H39.1V12.5H58.3L39.1 38.6V55.9H75.4L78 43Z" fill="#00C28A"/>
</g>
<defs>
<clipPath id="clip0_3334_121">
<rect width="78" height="55.9" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Reversed/Short';
      c.resize(110, 88);
      c.fills = cv('surface/canvas', HEX.canvas);
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 16; svgNode.y = 16;
      c.appendChild(svgNode);
      if (logoX + 110 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 110 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 88);
    }

    {
      const svgStr = `<svg width="370" height="89" viewBox="0 0 370 89" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_616)">
<path d="M18.4363 55.9069V43.8441H35.8843V31.7813H18.4363V20.4724H37.4998V8.19421H0.665161V68.4006H37.4998V55.9069H18.4363Z" fill="#182023"/>
<path d="M84.674 54.3991H59.9022L83.9201 21.3341V8.19421H42.7773V21.6572H63.3487L42.7773 49.7678V68.4006H81.8737L84.674 54.3991Z" fill="#182023"/>
<path d="M89.7361 68.4006V8.19421H127.971L125.063 20.4724H107.507V33.72H123.878V46.1059H107.507V68.4006H89.7361Z" fill="#182023"/>
<path d="M166.96 56.984C167.39 57.8456 168.252 58.4918 169.114 58.7072L165.667 69.693C163.082 69.5853 160.497 68.9391 158.02 67.9698C155.974 66.8927 154.251 65.2772 153.174 63.3385C150.158 67.8621 145.527 70.1238 139.28 70.1238C135.187 70.3392 131.202 68.8314 128.294 66.0311C125.494 63.2308 123.986 59.3535 124.094 55.4761C124.094 50.3064 126.032 46.429 129.802 43.7364C133.572 41.0438 139.172 39.6437 146.388 39.6437H149.727V38.5667C149.727 36.3049 149.296 34.6893 148.327 33.9354C147.358 33.1815 145.634 32.7507 143.049 32.7507C141.218 32.7507 139.495 33.0738 137.772 33.3969C135.51 33.8277 133.356 34.4739 131.202 35.1201L127.54 24.2421C133.356 21.9803 139.495 20.6878 145.85 20.5801C153.066 20.5801 158.343 21.9803 161.682 24.7806C165.021 27.5809 166.637 31.889 166.637 37.5973V53.4298C166.313 54.6145 166.529 55.7992 166.96 56.984ZM147.465 57.3071C148.327 56.7686 149.081 56.1224 149.727 55.3684V48.4754H147.896C145.957 48.3677 144.126 48.7985 142.511 49.7678C141.326 50.7372 140.68 52.245 140.788 53.7529C140.788 54.9376 141.111 56.0146 141.865 56.8763C142.619 57.6302 143.588 58.061 144.665 58.061C145.634 58.061 146.604 57.8456 147.465 57.3071Z" fill="#182023"/>
<path d="M212.734 26.6116L205.625 36.5203C203.363 34.5816 200.455 33.3969 197.44 33.2892C195.178 33.0738 192.916 34.1508 191.516 36.0895C190.224 37.9205 189.577 41.1516 189.577 45.5674C189.577 49.9833 190.224 52.8913 191.516 54.3991C192.916 56.0147 195.07 56.8763 197.224 56.7686C198.517 56.7686 199.702 56.5532 200.886 56.1224C202.394 55.4762 203.794 54.7222 205.194 53.8606L212.518 64.3078C207.887 68.0775 202.071 70.1239 196.147 70.0161C191.624 70.1239 187.1 69.0468 183.115 67.0004C179.453 65.0618 176.545 62.0461 174.607 58.3842C172.56 54.3991 171.591 50.091 171.699 45.6751C171.591 41.1516 172.668 36.7357 174.714 32.7507C176.653 28.981 179.561 25.8576 183.223 23.8113C187.1 21.5495 191.408 20.4725 195.824 20.5802C202.071 20.3647 208.102 22.5188 212.734 26.6116Z" fill="#182023"/>
<path d="M232.659 22.1957H215.534V68.4006H232.659V22.1957Z" fill="#182023"/>
<path d="M243.214 66.1388C240.737 63.5539 239.444 59.7843 239.444 55.0453V3.99377L256.569 2.27051V54.3991C256.569 55.9069 257.215 56.7686 258.615 56.7686C259.262 56.7686 259.8 56.6609 260.446 56.4455L265.616 68.616C262.924 69.693 257.538 70.1238 253.984 70.1238C249.353 70.1238 245.691 68.7237 243.214 66.1388Z" fill="#182023"/>
<path d="M284.787 22.1957H267.663V68.4006H284.787V22.1957Z" fill="#182023"/>
<path d="M321.514 66.1388C319.576 67.539 317.314 68.5083 314.944 69.0468C312.575 69.693 310.098 70.1239 307.621 70.1239C301.912 70.1239 297.604 68.5083 294.912 65.3849C292.219 62.2615 290.819 57.5225 290.819 51.3834V12.5024L307.944 10.5637V22.1957H318.283L316.668 33.72H308.051V51.0603C307.944 52.5682 308.267 54.076 309.021 55.3685C309.667 56.2301 310.636 56.6609 311.713 56.6609C313.221 56.6609 314.729 56.2301 316.022 55.4762L321.514 66.1388Z" fill="#182023"/>
<path d="M355.226 68.2929C353.287 74.6474 349.948 79.494 345.209 82.8329C340.47 86.1717 334.223 87.8949 326.469 88.1103L323.561 76.4783C327.977 76.0475 332.392 75.1859 334.547 74.0011C336.808 72.7087 338.639 70.77 339.609 68.4006H333.685L320.545 22.1957H338.747L344.563 57.9533L351.779 22.1957H369.443L355.226 68.2929Z" fill="#182023"/>
<path d="M224.15 17.6721C228.968 17.6721 232.874 13.7663 232.874 8.94812C232.874 4.12999 228.968 0.224121 224.15 0.224121C219.332 0.224121 215.426 4.12999 215.426 8.94812C215.426 13.7663 219.332 17.6721 224.15 17.6721Z" fill="#182023"/>
<path d="M276.279 17.6721C281.097 17.6721 285.003 13.7663 285.003 8.94812C285.003 4.12999 281.097 0.224121 276.279 0.224121C271.461 0.224121 267.555 4.12999 267.555 8.94812C267.555 13.7663 271.461 17.6721 276.279 17.6721Z" fill="#182023"/>
</g>
<defs>
<clipPath id="clip0_3333_616">
<rect width="370" height="88.1977" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Black/Full Width';
      c.resize(370, 89);
      c.fills = noFill();
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 0; svgNode.y = 0;
      c.appendChild(svgNode);
      if (logoX + 370 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 370 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 89);
    }

    {
      const svgStr = `<svg width="78" height="56" viewBox="0 0 78 56" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_651)">
<path d="M16.6 44.3V33.1H32.8V21.9H16.6V11.5H34.2V0H0V55.9H34.2V44.3H16.6Z" fill="#182023"/>
<path d="M78 43H55.1L77.3 12.3V0H39.1V12.5H58.3L39.1 38.6V55.9H75.4L78 43Z" fill="#182023"/>
</g>
<defs>
<clipPath id="clip0_3333_651">
<rect width="78" height="55.9" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Black/Short';
      c.resize(78, 56);
      c.fills = noFill();
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 0; svgNode.y = 0;
      c.appendChild(svgNode);
      if (logoX + 78 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 78 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 56);
    }

    {
      const svgStr = `<svg width="370" height="89" viewBox="0 0 370 89" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_620)">
<path fill-rule="evenodd" clip-rule="evenodd" d="M18.1961 56.737V44.6313H36.0294V32.6224H18.1961V21.3883H37.6016V9.02438H0V69.187H37.6016V56.737H18.1961Z" fill="white"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M84.2277 55.2627H59.3727L83.4486 22.2492V9.02438H42.1138V22.5074H62.8461L42.1138 50.5496V69.187H81.4035L84.2277 55.2627Z" fill="white"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M90.2439 69.187V9.02438H127.846L124.996 21.3883H107.774V34.527H123.852V46.8802H107.774V69.187H90.2439Z" fill="white"/>
<path d="M167.803 57.577C168.271 58.4199 169.041 59.0545 169.959 59.353L166.498 70.3316C163.868 70.2235 161.282 69.621 158.875 68.5556C156.833 67.5336 155.144 65.9256 154.023 63.9382C151.026 68.4229 146.379 70.6688 140.082 70.676C135.997 70.8582 132.013 69.3785 129.041 66.5752C126.223 63.7846 124.702 59.9443 124.847 55.984C124.847 50.8463 126.752 46.9249 130.561 44.2197C134.371 41.5145 139.913 40.1619 147.187 40.1619H150.476V39.0855C150.476 36.7822 150.012 35.2323 149.096 34.425C148.179 33.6178 146.411 33.2088 143.813 33.2088C142.021 33.2555 140.237 33.4718 138.486 33.8546C136.243 34.3162 134.029 34.9092 131.855 35.6305L128.135 24.738C133.958 22.4287 140.148 21.1819 146.411 21.0569C153.678 21.0569 158.962 22.4526 162.261 25.2439C165.56 28.0352 167.203 32.3154 167.188 38.0846V53.9928C167.115 55.2188 167.325 56.4452 167.803 57.577ZM148.266 57.8784C149.138 57.3868 149.893 56.7109 150.476 55.8979V49.0417H148.654C146.764 48.8949 144.876 49.3509 143.263 50.344C142.065 51.3013 141.419 52.7884 141.538 54.3157C141.488 55.4647 141.873 56.5903 142.616 57.4694C143.316 58.2567 144.333 58.6876 145.387 58.6426C146.398 58.6527 147.393 58.3886 148.266 57.8784Z" fill="white"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M213.577 27.2031L206.524 37.1548C204.286 35.1651 201.429 34.0226 198.444 33.9237C196.149 33.7552 193.934 34.8046 192.601 36.6917C191.338 38.537 190.706 41.707 190.706 46.2018C190.706 50.5099 191.352 53.4646 192.643 55.0658C194.043 56.7064 196.129 57.5882 198.273 57.446C199.532 57.4561 200.783 57.2372 201.965 56.7998C203.463 56.1783 204.897 55.4099 206.246 54.5057L213.556 64.9744C208.983 68.7527 203.226 70.7754 197.31 70.6827C192.792 70.7971 188.322 69.7401 184.328 67.6131C180.73 65.6457 177.795 62.6467 175.894 58.9969C173.891 55.0495 172.888 50.6656 172.972 46.2342C172.905 41.7466 173.926 37.3102 175.948 33.3098C177.838 29.561 180.753 26.4334 184.349 24.2951C188.158 22.0833 192.496 20.9657 196.892 21.064C203.025 20.9151 208.986 23.1085 213.577 27.2031Z" fill="white"/>
<path d="M233.13 22.561H216.585V69.187H233.13V22.561Z" fill="white"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M244.327 66.7679C241.876 64.1453 240.65 60.4478 240.65 55.6755V4.73863L257.364 3.00813V54.9768C257.364 56.5354 258.036 57.3093 259.391 57.3093C259.996 57.3147 260.596 57.1978 261.156 56.9653L266.219 69.1433C263.572 70.2181 258.372 70.6911 254.832 70.6911C250.273 70.6911 246.771 69.3833 244.327 66.7679Z" fill="white"/>
<path d="M284.268 22.561H267.724V69.187H284.268V22.561Z" fill="white"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M321.87 66.6389C319.921 68.0109 317.75 69.0152 315.458 69.6047C313.12 70.288 310.704 70.6532 308.274 70.6911C302.63 70.6404 298.479 69.0253 295.82 65.8459C293.161 62.6665 291.817 57.9589 291.789 51.7232V12.5382L308.654 10.5285V22.3046H318.854L317.119 34.0047H308.654V51.5385C308.52 53.051 308.845 54.5692 309.586 55.884C310.214 56.7164 311.195 57.1858 312.22 57.1442C313.71 57.1202 315.168 56.7011 316.453 55.9274L321.87 66.6389Z" fill="white"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M355.554 68.857C353.561 75.2792 350.159 80.1409 345.347 83.4421C340.536 86.7433 334.202 88.5092 326.346 88.7398L323.41 77.0523C327.923 76.5874 332.38 75.7765 334.57 74.6197C336.872 73.3526 338.682 71.3677 339.718 68.9759H333.738L320.366 22.561H338.842L344.734 58.4344L352.039 22.561H370L355.554 68.857Z" fill="white"/>
<path d="M224.106 18.0488C229.09 18.0488 233.13 14.0084 233.13 9.02439C233.13 4.04036 229.09 0 224.106 0C219.122 0 215.081 4.04036 215.081 9.02439C215.081 14.0084 219.122 18.0488 224.106 18.0488Z" fill="white"/>
<path d="M276.748 18.0488C281.732 18.0488 285.772 14.0084 285.772 9.02439C285.772 4.04036 281.732 0 276.748 0C271.764 0 267.724 4.04036 267.724 9.02439C267.724 14.0084 271.764 18.0488 276.748 18.0488Z" fill="white"/>
</g>
<defs>
<clipPath id="clip0_3333_620">
<rect width="370" height="88.7398" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/White/Full Width';
      c.resize(402, 121);
      c.fills = cv('surface/canvas', HEX.canvas);
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 16; svgNode.y = 16;
      c.appendChild(svgNode);
      if (logoX + 402 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 402 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 121);
    }

    {
      const svgStr = `<svg width="78" height="56" viewBox="0 0 78 56" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_648)">
<path d="M16.6 44.3V33.1H32.8V21.9H16.6V11.5H34.2V0H0V55.9H34.2V44.3H16.6Z" fill="white"/>
<path d="M78 43H55.1L77.3 12.3V0H39.1V12.5H58.3L39.1 38.6V55.9H75.4L78 43Z" fill="white"/>
</g>
<defs>
<clipPath id="clip0_3333_648">
<rect width="78" height="55.9" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/White/Short';
      c.resize(110, 88);
      c.fills = cv('surface/canvas', HEX.canvas);
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 16; svgNode.y = 16;
      c.appendChild(svgNode);
      if (logoX + 110 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 110 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 88);
    }

    {
      const svgStr = `<svg width="370" height="89" viewBox="0 0 370 89" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_618)">
<path fill-rule="evenodd" clip-rule="evenodd" d="M18.1992 56.7032V44.6707H36.0976V32.6382H18.1992V21.3577H37.6016V9.02438H0V69.187H37.6016V56.7032H18.1992Z" fill="#00C28A"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M84.2277 55.1992H59.4106L83.4756 22.2602V9.02438H42.1138V22.561H62.8699L42.1138 50.5366V69.187H81.3699L84.2277 55.1992Z" fill="#00C28A"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M90.2439 69.187V9.02438H127.846L124.988 21.3577H107.841V34.5935H123.785V46.9268H107.841V69.187H90.2439Z" fill="#00C28A"/>
<path d="M167.854 57.6057C168.305 58.5081 169.057 59.1098 169.959 59.4106L166.5 70.3902C163.943 70.2398 161.236 69.6382 158.829 68.5854C156.724 67.5325 155.069 66.0285 154.016 63.9228C151.008 68.435 146.346 70.6911 140.028 70.6911C135.967 70.8415 131.907 69.3374 129.049 66.6301C126.191 63.7724 124.687 60.0122 124.837 56.1016C124.837 50.9878 126.793 47.0772 130.553 44.3699C134.313 41.6626 139.878 40.3089 147.248 40.3089H150.557V39.1057C150.557 36.8496 150.106 35.1951 149.203 34.4431C148.301 33.6911 146.496 33.2398 143.939 33.2398C142.134 33.2398 140.329 33.5407 138.675 33.8415C136.419 34.2927 134.163 34.8943 132.057 35.6463L128.297 24.8171C134.163 22.561 140.329 21.2073 146.646 21.2073C153.866 21.2073 159.13 22.561 162.439 25.4187C165.748 28.2764 167.402 32.4878 167.402 38.2033V54.1463C167.102 55.1992 167.252 56.4024 167.854 57.6057ZM148.301 57.9065C149.203 57.4553 149.955 56.7033 150.557 55.9512V49.0325H148.752C146.797 48.8821 144.992 49.3333 143.337 50.3862C142.134 51.2886 141.533 52.7927 141.683 54.2967C141.683 55.5 141.984 56.5528 142.736 57.4553C143.488 58.2073 144.39 58.6585 145.443 58.6585C146.346 58.6585 147.398 58.3577 148.301 57.9065Z" fill="#00C28A"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M213.577 27.2236L206.508 37.1504C204.252 35.1951 201.394 33.9919 198.386 33.9919C196.13 33.8415 193.874 34.8943 192.52 36.6992C191.317 38.5041 190.565 41.6626 190.565 46.1748C190.565 50.5366 191.167 53.3943 192.52 55.0488C193.874 56.7032 195.98 57.6057 198.085 57.4553C199.289 57.4553 200.642 57.3049 201.846 56.8536C203.35 56.252 204.703 55.5 206.057 54.5976L213.427 65.126C208.915 68.8862 203.049 70.9919 197.183 70.8415C192.671 70.9919 188.159 69.939 184.248 67.8333C180.638 65.878 177.78 62.8699 175.825 59.2602C173.87 55.3496 172.817 50.9878 172.967 46.4756C172.967 41.9634 173.87 37.6016 175.976 33.5406C177.931 29.7805 180.789 26.6219 184.398 24.5163C188.159 22.2602 192.52 21.2073 196.882 21.3577C203.049 20.9065 208.915 23.1626 213.577 27.2236Z" fill="#00C28A"/>
<path d="M233.13 22.561H216.585V69.187H233.13V22.561Z" fill="#00C28A"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M244.26 66.7805C241.854 64.2236 240.65 60.4634 240.65 55.6504V4.81301L257.346 3.00813V55.0488C257.346 56.5528 257.947 57.4553 259.301 57.4553C259.902 57.4553 260.504 57.3049 261.106 57.1545L266.219 69.187C263.512 70.2398 258.398 70.6911 254.789 70.6911C250.276 70.6911 246.817 69.3374 244.26 66.7805Z" fill="#00C28A"/>
<path d="M284.268 22.561H267.724V69.187H284.268V22.561Z" fill="#00C28A"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M321.87 66.6301C319.915 67.9837 317.809 69.0366 315.402 69.6382C312.996 70.3902 310.589 70.6911 308.183 70.6911C302.467 70.6911 298.407 69.0366 295.699 65.878C292.992 62.7195 291.638 58.0569 291.638 51.7398V12.4837L308.634 10.5285V22.2602H318.862L317.057 33.9919H308.634V51.5894C308.484 53.0935 308.785 54.5976 309.537 55.9512C310.138 56.8537 311.191 57.3049 312.244 57.1545C313.748 57.1545 315.252 56.7033 316.455 55.9512L321.87 66.6301Z" fill="#00C28A"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M355.561 68.8862C353.606 75.3537 350.146 80.1667 345.333 83.4756C340.52 86.7846 334.203 88.5894 326.382 88.7398L323.374 77.0081C327.886 76.5569 332.398 75.8049 334.504 74.6016C336.76 73.3984 338.565 71.2927 339.618 68.8862H333.602L320.366 22.561H338.866L344.732 58.5081L352.102 22.561H370L355.561 68.8862Z" fill="#00C28A"/>
<path d="M224.106 18.0488C229.09 18.0488 233.13 14.0084 233.13 9.02439C233.13 4.04036 229.09 0 224.106 0C219.122 0 215.081 4.04036 215.081 9.02439C215.081 14.0084 219.122 18.0488 224.106 18.0488Z" fill="#00C28A"/>
<path d="M276.748 18.0488C281.732 18.0488 285.772 14.0084 285.772 9.02439C285.772 4.04036 281.732 0 276.748 0C271.764 0 267.724 4.04036 267.724 9.02439C267.724 14.0084 271.764 18.0488 276.748 18.0488Z" fill="#00C28A"/>
</g>
<defs>
<clipPath id="clip0_3333_618">
<rect width="370" height="88.7398" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Green/Full Width';
      c.resize(370, 89);
      c.fills = noFill();
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 0; svgNode.y = 0;
      c.appendChild(svgNode);
      if (logoX + 370 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 370 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 89);
    }

    {
      const svgStr = `<svg width="370" height="89" viewBox="0 0 370 89" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_615)">
<path fill-rule="evenodd" clip-rule="evenodd" d="M18.1961 56.737V44.6313H36.0294V32.6224H18.1961V21.3883H37.6016V9.02438H0V69.187H37.6016V56.737H18.1961Z" fill="#182023"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M84.2277 55.2627H59.3727L83.4486 22.2492V9.02438H42.1138V22.5074H62.8461L42.1138 50.5496V69.187H81.4035L84.2277 55.2627Z" fill="#182023"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M90.2439 69.187V9.02438H127.846L124.996 21.3883H107.774V34.527H123.852V46.8802H107.774V69.187H90.2439Z" fill="#999999"/>
<path d="M167.803 57.577C168.271 58.4199 169.041 59.0545 169.959 59.353L166.498 70.3316C163.868 70.2235 161.282 69.621 158.875 68.5556C156.833 67.5336 155.144 65.9256 154.023 63.9382C151.026 68.4229 146.379 70.6688 140.082 70.676C135.997 70.8582 132.013 69.3785 129.041 66.5752C126.223 63.7846 124.702 59.9443 124.847 55.984C124.847 50.8463 126.752 46.9249 130.561 44.2197C134.371 41.5145 139.913 40.1619 147.187 40.1619H150.476V39.0855C150.476 36.7822 150.012 35.2323 149.096 34.425C148.179 33.6178 146.411 33.2088 143.813 33.2088C142.021 33.2555 140.237 33.4718 138.486 33.8546C136.243 34.3162 134.029 34.9092 131.855 35.6305L128.135 24.738C133.958 22.4287 140.148 21.1819 146.411 21.0569C153.678 21.0569 158.962 22.4526 162.261 25.2439C165.56 28.0352 167.203 32.3154 167.188 38.0846V53.9928C167.115 55.2188 167.325 56.4452 167.803 57.577ZM148.266 57.8784C149.138 57.3868 149.893 56.7109 150.476 55.8979V49.0417H148.654C146.764 48.8949 144.876 49.3509 143.263 50.344C142.065 51.3013 141.419 52.7884 141.538 54.3157C141.488 55.4647 141.873 56.5903 142.616 57.4694C143.316 58.2567 144.333 58.6876 145.387 58.6426C146.398 58.6527 147.393 58.3886 148.266 57.8784Z" fill="#999999"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M213.577 27.2031L206.524 37.1548C204.286 35.1651 201.429 34.0226 198.444 33.9237C196.149 33.7552 193.934 34.8046 192.601 36.6917C191.338 38.537 190.706 41.707 190.706 46.2018C190.706 50.5099 191.352 53.4646 192.643 55.0658C194.043 56.7064 196.129 57.5882 198.273 57.446C199.532 57.4561 200.783 57.2372 201.965 56.7998C203.463 56.1783 204.897 55.4099 206.246 54.5057L213.556 64.9744C208.983 68.7527 203.226 70.7754 197.31 70.6827C192.792 70.7971 188.322 69.7401 184.328 67.6131C180.73 65.6457 177.795 62.6467 175.894 58.9969C173.891 55.0495 172.888 50.6656 172.972 46.2342C172.905 41.7466 173.926 37.3102 175.948 33.3098C177.838 29.561 180.753 26.4334 184.349 24.2951C188.158 22.0833 192.496 20.9657 196.892 21.064C203.025 20.9151 208.986 23.1085 213.577 27.2031Z" fill="#999999"/>
<path d="M233.13 22.561H216.585V69.187H233.13V22.561Z" fill="#999999"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M244.327 66.7679C241.876 64.1453 240.65 60.4478 240.65 55.6755V4.73862L257.364 3.00812V54.9768C257.364 56.5354 258.036 57.3092 259.391 57.3092C259.996 57.3146 260.596 57.1978 261.156 56.9653L266.219 69.1433C263.572 70.2181 258.372 70.691 254.832 70.691C250.273 70.691 246.771 69.3833 244.327 66.7679Z" fill="#999999"/>
<path d="M284.268 22.561H267.724V69.187H284.268V22.561Z" fill="#999999"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M321.87 66.6389C319.921 68.0109 317.75 69.0152 315.458 69.6047C313.12 70.2879 310.704 70.6532 308.274 70.691C302.63 70.6403 298.479 69.0253 295.82 65.8459C293.161 62.6665 291.817 57.9589 291.789 51.7232V12.5382L308.654 10.5284V22.3046H318.854L317.119 34.0047H308.654V51.5385C308.52 53.051 308.845 54.5692 309.586 55.884C310.214 56.7164 311.195 57.1858 312.22 57.1441C313.71 57.1202 315.168 56.701 316.453 55.9274L321.87 66.6389Z" fill="#999999"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M355.554 68.857C353.561 75.2792 350.159 80.1409 345.347 83.4421C340.536 86.7433 334.202 88.5092 326.346 88.7398L323.41 77.0523C327.923 76.5874 332.38 75.7765 334.57 74.6197C336.872 73.3526 338.682 71.3677 339.718 68.9759H333.738L320.366 22.561H338.842L344.734 58.4344L352.039 22.561H370L355.554 68.857Z" fill="#999999"/>
<path d="M224.106 18.0488C229.09 18.0488 233.13 14.0084 233.13 9.02439C233.13 4.04036 229.09 0 224.106 0C219.122 0 215.081 4.04036 215.081 9.02439C215.081 14.0084 219.122 18.0488 224.106 18.0488Z" fill="#999999"/>
<path d="M276.748 18.0488C281.732 18.0488 285.772 14.0084 285.772 9.02439C285.772 4.04036 281.732 0 276.748 0C271.764 0 267.724 4.04036 267.724 9.02439C267.724 14.0084 271.764 18.0488 276.748 18.0488Z" fill="#999999"/>
</g>
<defs>
<clipPath id="clip0_3333_615">
<rect width="370" height="88.7398" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Grayscale/Full Width';
      c.resize(370, 89);
      c.fills = noFill();
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 0; svgNode.y = 0;
      c.appendChild(svgNode);
      if (logoX + 370 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 370 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 89);
    }

    {
      const svgStr = `<svg width="370" height="89" viewBox="0 0 370 89" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_614)">
<path fill-rule="evenodd" clip-rule="evenodd" d="M18.1992 56.7033V44.6708H36.0976V32.6382H18.1992V21.3577H37.6016V9.02441H0V69.187H37.6016V56.7033H18.1992Z" fill="#597179"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M84.2277 55.1992H59.4106L83.4756 22.2602V9.02441H42.1138V22.561H62.8699L42.1138 50.5366V69.187H81.3699L84.2277 55.1992Z" fill="#597179"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M90.2439 69.187V9.02441H127.846L124.988 21.3577H107.841V34.5935H123.785V46.9269H107.841V69.187H90.2439Z" fill="#597179"/>
<path d="M167.854 57.6057C168.305 58.5081 169.057 59.1098 169.959 59.4106L166.5 70.3903C163.943 70.2399 161.236 69.6382 158.829 68.5854C156.724 67.5325 155.069 66.0285 154.016 63.9228C151.008 68.435 146.346 70.6911 140.028 70.6911C135.967 70.8415 131.907 69.3374 129.049 66.6301C126.191 63.7724 124.687 60.0122 124.837 56.1016C124.837 50.9878 126.793 47.0773 130.553 44.3699C134.313 41.6626 139.878 40.309 147.248 40.309H150.557V39.1057C150.557 36.8496 150.106 35.1951 149.203 34.4431C148.301 33.6911 146.496 33.2399 143.939 33.2399C142.134 33.2399 140.329 33.5407 138.675 33.8415C136.419 34.2927 134.163 34.8943 132.057 35.6464L128.297 24.8171C134.163 22.561 140.329 21.2073 146.646 21.2073C153.866 21.2073 159.13 22.561 162.439 25.4187C165.748 28.2764 167.402 32.4878 167.402 38.2033V54.1464C167.102 55.1992 167.252 56.4025 167.854 57.6057ZM148.301 57.9065C149.203 57.4553 149.955 56.7033 150.557 55.9512V49.0325H148.752C146.797 48.8821 144.992 49.3334 143.337 50.3862C142.134 51.2886 141.533 52.7927 141.683 54.2968C141.683 55.5 141.984 56.5529 142.736 57.4553C143.488 58.2073 144.39 58.6586 145.443 58.6586C146.346 58.6586 147.398 58.3577 148.301 57.9065Z" fill="#597179"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M213.577 27.2236L206.508 37.1504C204.252 35.1951 201.394 33.9919 198.386 33.9919C196.13 33.8415 193.874 34.8943 192.52 36.6992C191.317 38.5041 190.565 41.6626 190.565 46.1748C190.565 50.5366 191.167 53.3943 192.52 55.0488C193.874 56.7032 195.98 57.6057 198.085 57.4553C199.289 57.4553 200.642 57.3049 201.846 56.8536C203.35 56.252 204.703 55.5 206.057 54.5976L213.427 65.126C208.915 68.8862 203.049 70.9919 197.183 70.8415C192.671 70.9919 188.159 69.939 184.248 67.8333C180.638 65.878 177.78 62.8699 175.825 59.2602C173.87 55.3496 172.817 50.9878 172.967 46.4756C172.967 41.9634 173.87 37.6016 175.976 33.5406C177.931 29.7805 180.789 26.6219 184.398 24.5163C188.159 22.2602 192.52 21.2073 196.882 21.3577C203.049 20.9065 208.915 23.1626 213.577 27.2236Z" fill="#597179"/>
<path d="M233.13 22.561H216.585V69.187H233.13V22.561Z" fill="#597179"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M244.26 66.7805C241.854 64.2236 240.65 60.4634 240.65 55.6504V4.813L257.346 3.00812V55.0488C257.346 56.5528 257.947 57.4553 259.301 57.4553C259.902 57.4553 260.504 57.3049 261.106 57.1545L266.219 69.187C263.512 70.2398 258.398 70.691 254.789 70.691C250.276 70.691 246.817 69.3374 244.26 66.7805Z" fill="#597179"/>
<path d="M284.268 22.561H267.724V69.187H284.268V22.561Z" fill="#597179"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M321.87 66.6301C319.915 67.9837 317.809 69.0366 315.402 69.6382C312.996 70.3902 310.589 70.691 308.183 70.691C302.467 70.691 298.407 69.0366 295.699 65.878C292.992 62.7195 291.638 58.0569 291.638 51.7398V12.4837L308.634 10.5284V22.2601H318.862L317.057 33.9919H308.634V51.5894C308.484 53.0935 308.785 54.5975 309.537 55.9512C310.138 56.8536 311.191 57.3049 312.244 57.1545C313.748 57.1545 315.252 56.7032 316.455 55.9512L321.87 66.6301Z" fill="#597179"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M355.561 68.8862C353.606 75.3537 350.146 80.1667 345.333 83.4756C340.52 86.7846 334.203 88.5894 326.382 88.7398L323.374 77.0081C327.886 76.5569 332.398 75.8049 334.504 74.6016C336.76 73.3984 338.565 71.2927 339.618 68.8862H333.602L320.366 22.561H338.866L344.732 58.5081L352.102 22.561H370L355.561 68.8862Z" fill="#597179"/>
<path d="M224.106 18.0488C229.09 18.0488 233.13 14.0084 233.13 9.02439C233.13 4.04036 229.09 0 224.106 0C219.122 0 215.081 4.04036 215.081 9.02439C215.081 14.0084 219.122 18.0488 224.106 18.0488Z" fill="#597179"/>
<path d="M276.748 18.0488C281.732 18.0488 285.772 14.0084 285.772 9.02439C285.772 4.04036 281.732 0 276.748 0C271.764 0 267.724 4.04036 267.724 9.02439C267.724 14.0084 271.764 18.0488 276.748 18.0488Z" fill="#597179"/>
</g>
<defs>
<clipPath id="clip0_3333_614">
<rect width="370" height="88.7398" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Slate/Full Width';
      c.resize(370, 89);
      c.fills = noFill();
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 0; svgNode.y = 0;
      c.appendChild(svgNode);
      if (logoX + 370 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 370 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 89);
    }

    {
      const svgStr = `<svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3333_619)">
<path d="M75 0H5C2.23858 0 0 2.23858 0 5V75C0 77.7614 2.23858 80 5 80H75C77.7614 80 80 77.7614 80 75V5C80 2.23858 77.7614 0 75 0Z" fill="url(#paint0_linear_3333_619)"/>
<g filter="url(#filter0_d_3333_619)">
<path fill-rule="evenodd" clip-rule="evenodd" d="M22.849 52.6382V43.9608H35.595V35.3527H22.849V27.3001H36.7188V18.4375H9.84375V61.5625H36.7188V52.6382H22.849Z" fill="white"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M70.1562 51.5815H52.3585L69.5984 27.9171V18.4375H40V28.1023H54.8457L40 48.2031V61.5625H68.134L70.1562 51.5815Z" fill="white"/>
</g>
</g>
<defs>
<filter id="filter0_d_3333_619" x="5.84375" y="16.4375" width="68.3125" height="51.125" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feOffset dy="2"/>
<feGaussianBlur stdDeviation="2"/>
<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.296903 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_3333_619"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_3333_619" result="shape"/>
</filter>
<linearGradient id="paint0_linear_3333_619" x1="6585.69" y1="8000" x2="1844.97" y2="-0.00016655" gradientUnits="userSpaceOnUse">
<stop stop-color="#182023"/>
<stop offset="0.440158" stop-color="#0B7559"/>
<stop offset="1" stop-color="#00C28A"/>
</linearGradient>
<clipPath id="clip0_3333_619">
<rect width="80" height="80" fill="white"/>
</clipPath>
</defs>
</svg>`;
      const c = figma.createComponent();
      c.name = 'Logo/Icon/Mark';
      c.resize(80, 80);
      c.fills = noFill();
      const svgNode = figma.createNodeFromSvg(svgStr);
      svgNode.x = 0; svgNode.y = 0;
      c.appendChild(svgNode);
      if (logoX + 80 > CX + COL_W && logoX > CX) {
        logoX = CX; logoY += rowMaxH + LOGO_GAP; rowMaxH = 0;
      }
      c.x = logoX; c.y = logoY;
      page.appendChild(c);
      logoX += 80 + LOGO_GAP;
      rowMaxH = Math.max(rowMaxH, 80);
    }

    CY = logoY + rowMaxH + SECTION_GAP_V;
  }

  // ── Flush async text-style queue ─────────────────────────────────────
  // Apply shared text styles now that all nodes exist in the document tree.
  let _tsApplied = 0;
  for (const { node, id, fills } of _tsQueue) {
    try {
      await node.setTextStyleIdAsync(id);
      _tsApplied++;
      // Re-apply fills: setTextStyleIdAsync bakes the style's own color into the node,
      // overriding any custom fill (e.g. white on Danger buttons). Restore it here.
      if (fills) node.fills = fills;
    } catch (_) {}
  }
  console.log(`✅ Text styles applied via setTextStyleIdAsync: ${_tsApplied} / ${_tsQueue.length}`);

  // ── Zoom to fit ───────────────────────────────────────────────────────
  figma.viewport.scrollAndZoomIntoView(page.children);

  console.log('✅ EZFacility component generation complete!');
  console.log(`   Page: "${page.name}"`);
  console.log(`   Nodes on page: ${page.children.length}`);
  console.log(`   Text styles: ${TEXT_STYLE_DEFS.length}  |  Effect styles: ${EFFECT_STYLE_DEFS.length}`);
  if (allVars.length === 0) {
    console.warn('   ⚠️  No variables were bound. Re-run after importing variable collections.');
  }

})();
