// Generates the Vim colour scheme (Vim 8.2+ / 9) from @nebruma/palette.
// Truecolour with `termguicolors`, plus a 256-colour fallback picked by CIEDE2000.
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { theme, flavorList, darkFlavor, lightFlavor, version, nearestXterm, mix } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const id = theme.id;
const G = `g:${id}`;

// Group spec helpers. Colours are palette keys (resolved per flavour) or "NONE".
// Attributes: plain strings ("bold") or italic slots ("@comments") that the user can switch off.
const H = (fg, bg, attr = "", sp) => ({ fg, bg, attr, sp });
const L = (to) => ({ link: to });

/** Vim group table for one flavour. Values are palette keys, role names (syntax.x) or tints. */
function spec(f) {
  const c = f.colors;
  const k = (hex) => Object.keys(c).find((key) => c[key] === hex); // hex → palette key
  const x = Object.fromEntries(Object.entries(f.syntax).map(([r, h]) => [r, k(h)]));
  const s = Object.fromEntries(Object.entries(f.state).map(([r, h]) => [r, k(h)]));
  const u = Object.fromEntries(Object.entries(f.ui).map(([r, h]) => [r, k(h)]));
  // Tints are mixed at build time and stored as extra palette entries.
  const tint = (key, a) => `#${key}_${Math.round(a * 100)}`;

  return {
    // --- UI -------------------------------------------------------------
    Normal: H("text", "@bg"),
    NormalFloat: H("text", u.float),
    Terminal: H("text", "@bg"),
    Cursor: H("base", "text"),
    CursorIM: L("Cursor"),
    lCursor: L("Cursor"),
    CursorLine: H("NONE", u.cursorline),
    CursorColumn: H("NONE", u.cursorline),
    ColorColumn: H("NONE", u.cursorline),
    CursorLineNr: H(u.line_nr_active, "NONE", "bold"),
    CursorLineSign: H("NONE", "NONE"),
    CursorLineFold: H(u.line_nr, "NONE"),
    LineNr: H(u.line_nr, "NONE"),
    LineNrAbove: L("LineNr"),
    LineNrBelow: L("LineNr"),
    SignColumn: H(u.line_nr, "NONE"),
    FoldColumn: H(u.line_nr, "NONE"),
    Folded: H("subtext", "surface0"),
    Conceal: H("overlay1", "NONE"),
    Directory: H("lavender", "NONE"),
    EndOfBuffer: H("surface2", "NONE"),
    NonText: H("surface2", "NONE"),
    SpecialKey: H("surface2", "NONE"),
    VertSplit: H("surface1", "NONE"),
    MatchParen: H("nova", tint("nova", 0.18), "bold"),
    ModeMsg: H("text", "NONE", "bold"),
    MoreMsg: H("comet", "NONE"),
    Question: H("comet", "NONE"),
    ErrorMsg: H(s.error, "NONE"),
    WarningMsg: H(s.warn, "NONE"),
    Title: H("nova", "NONE", "bold"),
    Visual: H("NONE", u.selection),
    VisualNOS: H("NONE", u.selection),
    Search: H("text", tint(u.search, 0.28)),
    IncSearch: H("crust", u.search, "bold"),
    CurSearch: L("IncSearch"),
    QuickFixLine: H("NONE", u.selection, "bold"),
    WildMenu: H("text", u.selection, "bold"),
    Pmenu: H("subtext", "surface0"),
    PmenuSel: H("text", u.selection, "bold"),
    PmenuSbar: H("NONE", "surface1"),
    PmenuThumb: H("NONE", "overlay0"),
    PmenuKind: H("lavender", "surface0"),
    PmenuKindSel: H("lavender", u.selection),
    PmenuExtra: H("comment", "surface0"),
    PmenuExtraSel: H("comment", u.selection),
    PmenuMatch: H("nova", "surface0", "bold"),
    PmenuMatchSel: H("nova", u.selection, "bold"),
    PopupNotification: H("text", u.float),
    MessageWindow: H("text", u.float),
    StatusLine: H("subtext", "mantle"),
    StatusLineNC: H("overlay1", "mantle"),
    StatusLineTerm: L("StatusLine"),
    StatusLineTermNC: L("StatusLineNC"),
    TabLine: H("comment", "mantle"),
    TabLineFill: H("NONE", "crust"),
    TabLineSel: H("text", "base", "bold"),
    ToolbarLine: H("NONE", "mantle"),
    ToolbarButton: H("text", "surface1", "bold"),
    SpellBad: H("NONE", "NONE", "undercurl", s.error),
    SpellCap: H("NONE", "NONE", "undercurl", s.warn),
    SpellLocal: H("NONE", "NONE", "undercurl", s.info),
    SpellRare: H("NONE", "NONE", "undercurl", s.hint),
    DiffAdd: H("NONE", tint(s.added, 0.14)),
    DiffChange: H("NONE", tint("ion", 0.12)),
    DiffDelete: H(tint(s.removed, 0.6), tint(s.removed, 0.12)),
    DiffText: H("NONE", tint("ion", 0.3)),
    Added: H(s.added, "NONE"),
    Changed: H(s.changed, "NONE"),
    Removed: H(s.removed, "NONE"),

    // --- Syntax (:h group-name) ------------------------------------------
    Comment: H(x.comment, "NONE", "@comments"),
    SpecialComment: H(x.comment, "NONE", "bold"),
    Todo: H("crust", "nova", "bold"),
    Constant: H(x.constant, "NONE"),
    String: H(x.string, "NONE"),
    Character: H(x.string, "NONE"),
    Number: H(x.number, "NONE"),
    Float: H(x.number, "NONE"),
    Boolean: H(x.number, "NONE"),
    Identifier: H(x.variable, "NONE"),
    Function: H(x.function, "NONE"),
    Statement: H(x.keyword, "NONE", "@keywords"),
    Keyword: H(x.keyword, "NONE", "@keywords"),
    Conditional: H(x.control, "NONE"),
    Repeat: H(x.control, "NONE"),
    Label: H(x.control, "NONE"),
    Exception: H(x.exception, "NONE"),
    Operator: H(x.operator, "NONE"),
    PreProc: H(x.flow, "NONE"),
    Include: H(x.flow, "NONE"),
    PreCondit: H(x.flow, "NONE"),
    Define: H(x.meta, "NONE"),
    Macro: H(x.meta, "NONE"),
    Type: H(x.type, "NONE"),
    StorageClass: H(x.keyword, "NONE", "@keywords"),
    Structure: H(x.keyword, "NONE", "@keywords"),
    Typedef: H(x.keyword, "NONE", "@keywords"),
    Special: H(x.meta, "NONE"),
    SpecialChar: H(x.escape, "NONE"),
    Tag: H(x.tag, "NONE"),
    Delimiter: H(x.punct, "NONE"),
    Debug: H("mars", "NONE"),
    Underlined: H("NONE", "NONE", "underline"),
    Ignore: H("overlay0", "NONE"),
    Error: H(s.error, "NONE", "bold"),
    Bold: H("NONE", "NONE", "bold"),
    Italic: H("NONE", "NONE", "italic"),

    // --- Filetypes (Vim's built-in syntax files) --------------------------
    htmlTag: H(x.punct, "NONE"),
    htmlEndTag: H(x.punct, "NONE"),
    htmlTagName: H(x.tag, "NONE"),
    htmlArg: H(x.attr, "NONE", "@parameters"),
    htmlSpecialChar: H(x.escape, "NONE"),
    htmlTitle: H("text", "NONE", "bold"),
    htmlH1: H(x.heading, "NONE", "bold"),
    xmlTag: L("htmlTag"), xmlEndTag: L("htmlEndTag"), xmlTagName: L("htmlTagName"), xmlAttrib: L("htmlArg"),
    cssClassName: H(x.type, "NONE"),
    cssIdentifier: H(x.function, "NONE"),
    cssTagName: H(x.tag, "NONE"),
    cssProp: H(x.property, "NONE"),
    cssAttr: H(x.constant, "NONE"),
    cssPseudoClassId: H(x.control, "NONE"),
    cssBraces: H(x.punct, "NONE"),
    cssUnitDecorators: H(x.number, "NONE"),
    javaScriptFunction: H(x.keyword, "NONE", "@keywords"),
    javaScriptIdentifier: H(x.keyword, "NONE", "@keywords"),
    javaScriptBraces: H(x.punct, "NONE"),
    javaScriptParens: H(x.punct, "NONE"),
    javaScriptNumber: H(x.number, "NONE"),
    javaScriptNull: H(x.number, "NONE"),
    javaScriptMember: H(x.property, "NONE"),
    typescriptImport: H(x.flow, "NONE"),
    typescriptExport: H(x.flow, "NONE"),
    typescriptCall: H(x.param, "NONE", "@parameters"),
    typescriptParens: H(x.punct, "NONE"),
    typescriptBraces: H(x.punct, "NONE"),
    pythonBuiltin: H(x.builtin, "NONE"),
    pythonDecorator: H(x.meta, "NONE"),
    pythonFunction: H(x.function, "NONE"),
    rubySymbol: H(x.constant, "NONE"),
    rubyBlockParameter: H(x.param, "NONE", "@parameters"),
    rubyInstanceVariable: H(x.property, "NONE"),
    rubyConstant: H(x.type, "NONE"),
    goBuiltins: H(x.builtin, "NONE"),
    goFunctionCall: H(x.function, "NONE"),
    rustFuncCall: H(x.function, "NONE"),
    rustMacro: H(x.meta, "NONE"),
    rustLifetime: H(x.meta, "NONE"),
    rustSelf: H(x.builtin, "NONE"),
    shDeref: H(x.variable, "NONE"),
    shVariable: H(x.variable, "NONE"),
    shQuote: H(x.string, "NONE"),
    vimCommand: H(x.keyword, "NONE", "@keywords"),
    vimLet: H(x.keyword, "NONE", "@keywords"),
    vimFunction: H(x.function, "NONE"),
    vimUserFunc: H(x.function, "NONE"),
    vimOption: H(x.property, "NONE"),
    vimVar: H(x.variable, "NONE"),
    yamlKey: H(x.property, "NONE"),
    yamlAnchor: H(x.meta, "NONE"),
    yamlAlias: H(x.meta, "NONE"),
    yamlDocumentStart: H(x.punct, "NONE"),
    jsonKeyword: H(x.property, "NONE"),
    jsonQuote: H(x.punct, "NONE"),
    markdownH1: H("nova", "NONE", "bold"),
    markdownH2: H("lavender", "NONE", "bold"),
    markdownH3: H("comet", "NONE", "bold"),
    markdownH4: H("sky", "NONE", "bold"),
    markdownH5: H("pink", "NONE", "bold"),
    markdownH6: H("subtext", "NONE", "bold"),
    markdownHeadingDelimiter: H(x.punct, "NONE"),
    markdownCode: H("flare", "NONE"),
    markdownCodeBlock: H("text", "NONE"),
    markdownCodeDelimiter: H(x.punct, "NONE"),
    markdownUrl: H(x.link, "NONE", "underline"),
    markdownLinkText: H("lavender", "NONE"),
    markdownListMarker: H(x.flow, "NONE"),
    markdownBold: H("NONE", "NONE", "bold"),
    markdownItalic: H("NONE", "NONE", "italic"),
    diffAdded: H(s.added, "NONE"),
    diffRemoved: H(s.removed, "NONE"),
    diffChanged: H(s.changed, "NONE"),
    diffFile: H("lavender", "NONE", "bold"),
    diffLine: H("comment", "NONE"),
    diffSubname: H("comment", "NONE"),
    gitcommitSummary: H("text", "NONE", "bold"),
    gitcommitOverflow: H("mars", "NONE"),
    gitcommitBranch: H("plasma", "NONE"),
    helpHyperTextJump: H("lavender", "NONE", "underline"),
    helpHeader: H("nova", "NONE", "bold"),
    helpExample: H(x.string, "NONE"),

    // --- Plugins ---------------------------------------------------------
    GitGutterAdd: H(s.added, "NONE"),
    GitGutterChange: H(s.changed, "NONE"),
    GitGutterDelete: H(s.removed, "NONE"),
    GitGutterChangeDelete: H(s.removed, "NONE"),
    SignifySignAdd: L("GitGutterAdd"),
    SignifySignChange: L("GitGutterChange"),
    SignifySignDelete: L("GitGutterDelete"),
    ALEErrorSign: H(s.error, "NONE"),
    ALEWarningSign: H(s.warn, "NONE"),
    ALEInfoSign: H(s.info, "NONE"),
    ALEError: H("NONE", "NONE", "undercurl", s.error),
    ALEWarning: H("NONE", "NONE", "undercurl", s.warn),
    ALEInfo: H("NONE", "NONE", "undercurl", s.info),
    ALEVirtualTextError: H(s.error, "NONE", "italic"),
    ALEVirtualTextWarning: H(s.warn, "NONE", "italic"),
    CocErrorSign: H(s.error, "NONE"),
    CocWarningSign: H(s.warn, "NONE"),
    CocInfoSign: H(s.info, "NONE"),
    CocHintSign: H(s.hint, "NONE"),
    CocErrorHighlight: H("NONE", "NONE", "undercurl", s.error),
    CocWarningHighlight: H("NONE", "NONE", "undercurl", s.warn),
    CocInfoHighlight: H("NONE", "NONE", "undercurl", s.info),
    CocHintHighlight: H("NONE", "NONE", "undercurl", s.hint),
    CocErrorVirtualText: H(s.error, "NONE", "italic"),
    CocWarningVirtualText: H(s.warn, "NONE", "italic"),
    CocInlayHint: H("overlay1", "NONE", "italic"),
    CocHighlightText: H("NONE", "surface1"),
    CocFloating: H("text", u.float),
    CocMenuSel: H("text", u.selection, "bold"),
    CocSearch: H("nova", "NONE", "bold"),
    CocSemTypeParameter: L("Identifier"),
    LspDiagnosticsDefaultError: H(s.error, "NONE"),
    LspDiagnosticsDefaultWarning: H(s.warn, "NONE"),
    NERDTreeDir: H("lavender", "NONE"),
    NERDTreeDirSlash: H("lavender", "NONE"),
    NERDTreeOpenable: H("overlay1", "NONE"),
    NERDTreeClosable: H("overlay1", "NONE"),
    NERDTreeCWD: H(u.accent, "NONE", "bold"),
    NERDTreeExecFile: H("mint", "NONE"),
    fzf1: H("nova", "mantle"),
    fzf2: H("nova", "mantle"),
    fzf3: H("nova", "mantle"),
  };
}

// --- Vimscript emitter ------------------------------------------------------

function emit(f) {
  const groups = spec(f);
  const colors = { ...f.colors };
  const usedTints = new Set();
  for (const g of Object.values(groups))
    for (const v of [g.fg, g.bg, g.sp]) if (typeof v === "string" && v.startsWith("#")) usedTints.add(v);
  for (const t of usedTints) {
    const [, key, pct] = t.match(/^#(\w+?)_(\d+)$/);
    colors[`${key}_${pct}`] = mix(f.colors.base, f.colors[key], Number(pct) / 100);
  }

  let maxDelta = { deltaE: 0 };
  const entry = (name, hex) => {
    const n = nearestXterm(hex);
    if (n.deltaE > maxDelta.deltaE) maxDelta = { ...n, name, hex };
    return `\\ '${name}': ['${hex}', ${n.index}],`;
  };

  const ref = (v) => {
    if (v === undefined) return "[]";
    if (v === "NONE") return "[]";
    if (v === "@bg") return "s:bg";
    if (v.startsWith("#")) return `s:p.${v.slice(1)}`;
    if (!(v in colors)) throw new Error(`${f.id}: unknown colour ${v}`);
    return `s:p.${v}`;
  };
  const attr = (a) => (a.startsWith("@") ? `s:it_${a.slice(1)}` : `'${a}'`);

  const lines = Object.entries(groups).map(([name, g]) =>
    g.link
      ? `hi! link ${name} ${g.link}`
      : `call s:hi('${name}', ${ref(g.fg)}, ${ref(g.bg)}, ${attr(g.attr)}, ${ref(g.sp)})`);

  const ansi = f.ansi.map((h) => `'${h}'`).join(", ");
  const body = `" ${theme.name} — ${f.name} (${f.appearance})
" Generated by scripts/build.mjs from @${id}/palette v${version}. Do not edit.
" Options (set before :colorscheme):
"   let ${G}_italic = 0            " no italics at all
"   let ${G}_italic_comments = 0   " or per element: _comments, _keywords, _parameters
"   let ${G}_transparent = 1       " no editor background

hi clear
if exists('syntax_on')
  syntax reset
endif
unlet! g:colors_name
if &background !=# '${f.appearance}'
  set background=${f.appearance}
endif

let s:p = {
${Object.entries(colors).map(([k, v]) => entry(k, v)).join("\n")}
\\ }

let s:italic = get(g:, '${id}_italic', 1)
let s:it_comments = s:italic && get(g:, '${id}_italic_comments', 1) ? 'italic' : ''
let s:it_keywords = s:italic && get(g:, '${id}_italic_keywords', 1) ? 'italic' : ''
let s:it_parameters = s:italic && get(g:, '${id}_italic_parameters', 1) ? 'italic' : ''
let s:bg = get(g:, '${id}_transparent', 0) ? [] : s:p.base

" s:hi(group, fg, bg, attr, sp): fg/bg/sp are [hex, xterm256] or [] for NONE.
function! s:hi(group, fg, bg, attr, sp) abort
  let l:a = empty(a:attr) ? 'NONE' : a:attr
  let l:cmd = 'hi ' . a:group
        \\ . ' guifg=' . (empty(a:fg) ? 'NONE' : a:fg[0]) . ' ctermfg=' . (empty(a:fg) ? 'NONE' : a:fg[1])
        \\ . ' guibg=' . (empty(a:bg) ? 'NONE' : a:bg[0]) . ' ctermbg=' . (empty(a:bg) ? 'NONE' : a:bg[1])
        \\ . ' gui=' . l:a . ' cterm=' . substitute(l:a, 'undercurl', 'underline', '')
  if !empty(a:sp)
    let l:cmd .= ' guisp=' . a:sp[0]
  endif
  execute l:cmd
endfunction

${lines.join("\n")}

let g:terminal_ansi_colors = [${ansi}]

delfunction s:hi
let g:colors_name = '${id}-${f.id}'
" vim: set nowrap:
`;
  return { body, maxDelta };
}

mkdirSync(join(root, "colors"), { recursive: true });
for (const f of flavorList) {
  const { body, maxDelta } = emit(f);
  writeFileSync(join(root, "colors", `${id}-${f.id}.vim`), body);
  console.log(`vim: ${id}-${f.id}.vim — worst 256-colour match: ${maxDelta.name} ${maxDelta.hex} → ${maxDelta.index} ${maxDelta.hex && nearestXterm(maxDelta.hex).hex} (ΔE ${maxDelta.deltaE.toFixed(1)})`);
}

writeFileSync(join(root, "colors", `${id}.vim`), `" ${theme.name}: follows 'background' (dark → ${darkFlavor.name}, light → ${lightFlavor.name}).
" Generated by scripts/build.mjs. Do not edit.
if &background ==# 'light'
  runtime colors/${id}-${lightFlavor.id}.vim
else
  runtime colors/${id}-${darkFlavor.id}.vim
endif
let g:colors_name = '${id}'
`);

// lightline.vim colour scheme (follows 'background' when lightline loads it).
const ll = (f) => {
  const c = f.colors;
  const m = f.modes;
  const cell = (fg, bg) => `['${fg}', '${bg}', ${nearestXterm(fg).index}, ${nearestXterm(bg).index}]`;
  const mode = (color) => `[ ${cell(c.crust, color)}, ${cell(c.text, c.surface1)} ]`;
  return `  let l:p = {'normal': {}, 'insert': {}, 'visual': {}, 'replace': {}, 'inactive': {}, 'tabline': {}}
  let l:mid = [ ${cell(c.subtext, c.mantle)} ]
  let l:p.normal.left = ${mode(m.normal)}
  let l:p.insert.left = ${mode(m.insert)}
  let l:p.visual.left = ${mode(m.visual)}
  let l:p.replace.left = ${mode(m.replace)}
  let l:p.normal.right = [ ${cell(c.text, c.surface1)}, ${cell(c.subtext, c.mantle)} ]
  let l:p.insert.right = l:p.normal.right
  let l:p.visual.right = l:p.normal.right
  let l:p.replace.right = l:p.normal.right
  let l:p.normal.middle = l:mid
  let l:p.insert.middle = l:mid
  let l:p.visual.middle = l:mid
  let l:p.replace.middle = l:mid
  let l:p.inactive.left = [ ${cell(c.overlay1, c.mantle)} ]
  let l:p.inactive.middle = [ ${cell(c.overlay1, c.mantle)} ]
  let l:p.inactive.right = [ ${cell(c.overlay1, c.mantle)} ]
  let l:p.tabline.left = [ ${cell(c.comment, c.mantle)} ]
  let l:p.tabline.tabsel = [ ${cell(c.text, c.base)} ]
  let l:p.tabline.middle = [ ${cell(c.subtext, c.crust)} ]
  let l:p.tabline.right = [ ${cell(c.text, c.surface1)} ]
  let l:p.normal.error = [ ${cell(c.crust, f.state.error)} ]
  let l:p.normal.warning = [ ${cell(c.crust, f.state.warn)} ]
  return l:p`;
};
mkdirSync(join(root, "autoload", "lightline", "colorscheme"), { recursive: true });
writeFileSync(join(root, "autoload", "lightline", "colorscheme", `${id}.vim`), `" lightline.vim theme: let g:lightline = {'colorscheme': '${id}'}
" Generated by scripts/build.mjs. Do not edit.
function! s:palette(flavour) abort
  if a:flavour ==# '${lightFlavor.id}'
${ll(lightFlavor)}
  endif
${ll(darkFlavor)}
endfunction

let g:lightline#colorscheme#${id}#palette = s:palette(&background ==# 'light' ? '${lightFlavor.id}' : '${darkFlavor.id}')
`);
console.log("vim: wrote colors/ and lightline theme");
