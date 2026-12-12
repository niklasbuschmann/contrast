const search_icon = `<svg aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
  <circle cx="10" cy="10" r="7"></circle>
  <path d="m15 15 6 6"></path>
</svg>`;
const color_icon = `<svg viewBox="0 0 24 24" style="width: 1.25rem; height: 1.25rem; stroke: currentColor; stroke-width: 1.85; fill: none" aria-hidden="true">
  <g style="stroke:light-dark(currentColor, transparent)"><path d="M20.8 14.1A9 9 0 0 1 9.9 3.2a9 9 0 1 0 10.9 10.9Z"/></g>
  <g style="stroke:light-dark(transparent, currentColor)"><circle cx="12" cy="12" r="4.3"/><path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></g>
</svg>`;

const $ = id => document.querySelector(id);

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[href="javascript:toggle()"]').forEach(element => element.innerHTML = color_icon);
  document.querySelectorAll('a[href="javascript:search()"]').forEach(element => element.innerHTML = search_icon);
});

document.body.style.colorScheme = localStorage.getItem('theme') || 'light dark';

window.toggle = () => {
  const light = localStorage.theme ? localStorage.theme == 'light' : matchMedia('(prefers-color-scheme: light)').matches;
  localStorage.theme = light ? 'dark' : 'light';
  document.body.style.colorScheme = light ? 'dark' : 'light';
};

window.search = async () => {
  $('dialog').showModal();
  const posts = JSON.parse(localStorage.posts || null) || await fetch($('dialog').dataset.searchUrl).then(response => response.json());
  posts.forEach(post => post.text = [post.title, post.content].concat(post.categories || []).concat(post.tags || []).join(' ').toLowerCase());
  $('dialog input').oninput = ({target}) => {
    const term = target.value.toLowerCase().trim();
    const mark = text => {
      const start = text.toLowerCase().indexOf(term);
      return start < 0 || !term ? text : text.replace(text.slice(start, start + term.length), '<mark>$&</mark>');
    };
    $('dialog main div').innerHTML = posts.filter(post => post.text.includes(term))
      .map(({title, content, url, date}) => {
        const start = Math.max(content.toLowerCase().indexOf(term) - 60, 0);
        const excerpt = content.slice(start, start + 180);
        return `<article onclick="window.location.href = '${url}'"><header><a>${mark(title)}</a><time datetime="${date}">${new Date(date).toLocaleDateString('en-US', {month: 'short', year: 'numeric'})}</time></header><div>${mark(excerpt)}</div></article>`;
      })
      .join('');
  };
  $('dialog').onclick = () => $('dialog').close();
  $('dialog main').onclick = event => event.stopPropagation();
  localStorage.posts = JSON.stringify(posts);
};
