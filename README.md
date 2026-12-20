---
title: "About"
permalink: "/about/"
layout: page
description: A simple and elegant Jekyll theme.
hero: "/assets/about.svg"
---

## Github Pages

Just fork this [repository](https://github.com/niklasbuschmann/contrast) to `your_username.github.io` and adjust the `_config.yml` to use with [Github Pages](https://pages.github.com/) and your page is done.

## Features

 - dark mode included
 - [KaTeX](https://katex.org) support
 - archive page
 - full-text RSS at `/rss.xml` and Atom at `/feed.xml`
 - search posts by title, tags, categories, and content
 - syntax highlighting
 - supports comments via [disqus](https://disqus.com/) or [isso](http://posativ.org/isso/)

## Config

Set `url` to your public origin and `baseurl` to the site path when deploying in a subdirectory. Both feeds use these settings for article links.

Example `_config.yml`

```yaml
title: "Blog Title"
author: "Blog Author"
description: "My blog"
permalink: /:title/
lang: "en"
excerpt_separator: "\n\n\n"
date_format: "%B %d, %Y"

# Layout

show_frame: false               # display a grey frame on larger screens
show_minimal: false             # use minimalistic header and footer

# Menu                          # for available icons see https://fontawesome.com/v5/icons/

navigation:                     # accepts {file, title, url, icon}
  - {file: "archive.html", sidebaricon: home}
  - {file: "README.md", sidebaricon: address-card}

external:                       # accepts {file, title, url, icon}
  - {title: "", url: "javascript:toggle()"}
  - {title: "", url: "javascript:search()"}
  - {title: Github, icon: github, url: "https://github.com/niklasbuschmann/contrast"}
  - {title: Subscribe, icon: rss, url: "/rss.xml"}

comments:
#  disqus_shortname: ""         # see https://disqus.com
#  isso_domain: ""              # see https://isso-comments.de

plugins:
 - jekyll-feed
```

## Math

Contrast comes preinstalled with a leightweight alternative to MathJax called [KaTeX](https://katex.org/). To display equations in a post simply set `mathjax: true` in the article's front matter. [Jektex](https://github.com/yagarea/jektex) can be used to pre-render math on the server side.

## Screenshot

![screenshot](https://niklasbuschmann.de/contrast.png))

## Installation

### Jekyll

Install [Ruby 3.4](https://www.ruby-lang.org/en/documentation/installation/) with its development tools. The `bundle add` command installs the blog’s dependencies. Then run:

```sh
git clone https://github.com/niklasbuschmann/contrast.git blog
cd blog
gem install bundler jekyll jekyll-feed
bundle exec jekyll serve
```

Open [localhost:4000](http://localhost:4000/) and edit `_posts/2017-03-01-welcome-to-jekyll.md`.


### Astro

Install [Node.js 24](https://nodejs.org/en/download) and run:

```sh
git clone https://github.com/niklasbuschmann/contrast-astro-demo.git blog
cd blog
npm install
npm run dev
```

Open [localhost:4321](http://localhost:4321/) and edit `posts/welcome.md`.

### Zola

Install [Zola](https://www.getzola.org/documentation/getting-started/installation/) and run:

```sh
git clone https://github.com/niklasbuschmann/contrast-zola.git blog
cd blog
zola serve
```

Open [localhost:1111](http://localhost:1111/) and edit `content/2017-03-01-welcome-to-zola.md`.

### Hexo

Install [Node.js 24](https://nodejs.org/en/download) and run:

```sh
git clone https://github.com/niklasbuschmann/contrast-hexo-demo.git blog
cd blog
npm ci
npm run dev
```

Open [localhost:4000/contrast-hexo-demo/](http://localhost:4000/contrast-hexo-demo/) and edit `source/_posts/welcome.md`.

### Hugo

Install [Hugo](https://gohugo.io/installation/) and run:

```sh
hugo new site blog --format yaml
cd blog
git clone https://github.com/niklasbuschmann/contrast-hugo.git themes/contrast
echo 'theme: contrast' >> hugo.yaml
hugo new content posts/hello.md
echo 'Hello, world!' >> content/posts/hello.md
hugo server --buildDrafts
```

Open [localhost:1313](http://localhost:1313/).

## License

[public domain](http://unlicense.org/)
