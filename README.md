<p align="center">
  <img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" />
</p>

<h1 align="center">Nebruma for Vim</h1>

A dark, vibrant space colour scheme for Vim 8.2+ and Vim 9, with a light flavour. It uses truecolour when `termguicolors` is on and falls back to automatically matched 256-colour values otherwise.

It is the successor to [vim-space](https://github.com/dciccale/vim-space) (2018), rebuilt from a shared palette. On Neovim, use the [Neovim port](https://github.com/nebruma/nvim) instead: it adds Treesitter, LSP and plugin support.

## Install

```vim
" vim-plug (once published: Plug 'nebruma/vim', { 'as': 'nebruma' })
Plug '~/git/nebruma/vim'

syntax on
filetype plugin indent on
set termguicolors
colorscheme nebruma          " follows 'background'
" colorscheme nebruma-dark " always dark
" colorscheme nebruma-light  " always light
```

Without a plugin manager, copy or symlink the repo into `~/.vim/pack/themes/start/nebruma`.

> [!NOTE]
> On macOS, `/usr/bin/vim` reads Apple's system vimrc, which sets `skip_defaults_vim`. Vim then skips `defaults.vim`, so syntax highlighting stays off unless your vimrc has `syntax on`. Without it, the colour scheme loads but every token looks like plain text.

If TypeScript loses its colours when you scroll, check `:set regexpengine?`. On Apple's Vim 9.1, engine 1 can exceed the syntax redraw time limit. If Vim reports `regexpengine=1`, put `set regexpengine=0` before `syntax on` in your vimrc, then reopen the file in a new Vim session.

## Options

Set these before `:colorscheme`:

```vim
let g:nebruma_italic = 0             " turn off all italics
let g:nebruma_italic_comments = 0    " …or per element: _comments, _keywords, _parameters
let g:nebruma_transparent = 1        " no editor background
```

lightline: `let g:lightline = {'colorscheme': 'nebruma'}`

## What's covered

- **Core:** all built-in highlight groups, including the 9.1 popup-menu groups, and `g:terminal_ansi_colors`.
- **Syntax:** standard syntax groups, plus tuned groups for HTML/XML, CSS, JavaScript/TypeScript, Python, Ruby, Go, Rust, shell, Vimscript, YAML, JSON, Markdown, diff, gitcommit and help.
- **Plugins:** vim-gitgutter, vim-signify, ALE, coc.nvim, NERDTree, fzf.vim and lightline.

## Develop

`colors/` and the lightline theme are generated. Edit `scripts/build.mjs`, not the output:

```sh
npm install
npm run build   # also prints the worst 256-colour match per flavour
npm test        # headless smoke test
```

## Licence

MIT
