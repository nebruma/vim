" Headless smoke test: vim -Nu NONE -i NONE -es -S tests/smoke.vim
let s:root = fnamemodify(expand('<sfile>:p'), ':h:h')
execute 'set rtp^=' . fnameescape(s:root)
set termguicolors
syntax on

let s:fail = []
function! s:check(cond, msg) abort
  if !a:cond
    call add(s:fail, a:msg)
  endif
endfunction
function! s:attr(group, what) abort
  return synIDattr(synIDtrans(hlID(a:group)), a:what, 'gui')
endfunction

for [s:f, s:bg, s:base] in [['dark', 'dark', '#0d0c16'], ['light', 'light', '#f5f3fa']]
  let v:errmsg = ''
  execute 'colorscheme nebruma-' . s:f
  call s:check(empty(v:errmsg), s:f . ': error ' . v:errmsg)
  call s:check(g:colors_name ==# 'nebruma-' . s:f, s:f . ': colors_name ' . g:colors_name)
  call s:check(&background ==# s:bg, s:f . ': background ' . &background)
  call s:check(s:attr('Normal', 'bg#') ==# s:base, s:f . ': Normal bg ' . s:attr('Normal', 'bg#'))
  call s:check(s:attr('Comment', 'italic') ==# '1', s:f . ': Comment italic')
  call s:check(s:attr('Keyword', 'italic') ==# '1', s:f . ': Keyword italic')
  call s:check(s:attr('Conditional', 'italic') !=# '1', s:f . ': Conditional upright')
  call s:check(len(g:terminal_ansi_colors) == 16, s:f . ': 16 ANSI colours')
  call s:check(s:attr('CurSearch', 'bg#') ==# s:attr('IncSearch', 'bg#'), s:f . ': CurSearch links IncSearch')
endfor

" auto follows 'background' and reloads when it changes
set background=dark
colorscheme nebruma
call s:check(g:colors_name ==# 'nebruma', 'auto colors_name')
call s:check(s:attr('Normal', 'bg#') ==# '#0d0c16', 'auto dark')
set background=light
call s:check(s:attr('Normal', 'bg#') ==# '#f5f3fa', 'background=light reloads light')

" options
set background=dark
let g:nebruma_italic = 0
let g:nebruma_transparent = 1
colorscheme nebruma
call s:check(s:attr('Comment', 'italic') !=# '1', 'g:nebruma_italic = 0')
call s:check(s:attr('Normal', 'bg#') ==# '', 'transparent background')

" 256-colour mode uses cterm values
set notermguicolors t_Co=256
call s:check(synIDattr(hlID('Normal'), 'fg', 'cterm') =~# '^\d\+$', '256-colour ctermfg set')

runtime autoload/lightline/colorscheme/nebruma.vim
call s:check(exists('g:lightline#colorscheme#nebruma#palette'), 'lightline palette')

if empty(s:fail)
  call writefile(['nebruma vim smoke: 0 failures'], '/dev/stdout')
  qall!
else
  call writefile(['nebruma vim smoke: ' . len(s:fail) . ' failure(s)'] + s:fail, '/dev/stderr')
  cquit!
endif
