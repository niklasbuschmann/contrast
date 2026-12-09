const $ = x => document.querySelector(x);

const excerpt = (content, terms) => {
  const positions = terms.map(term => content.toLowerCase().indexOf(term)).filter(position => position >= 0);
  const start = positions.length ? Math.max(0, Math.min(...positions) - 60) : 0;
  const end = start + 200;
  return (start ? '…' : '') + content.slice(start, end) + (content.length > end ? '…' : '');
};

const search_svg = `<svg aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
  <circle cx="10" cy="10" r="7"></circle>
  <path d="m15 15 6 6"></path>
</svg>`;

document.addEventListener('DOMContentLoaded', () => fetch($('dialog').dataset.searchUrl)
  .then(response => response.json())
  .then(posts => posts.map(post => ({
    title: post.title,
    content: post.content,
    url: post.url,
    text: [post.title, post.content].concat(post.categories || []).concat(post.tags || []).join(' ').toLowerCase()
  })))
  .then(posts => {
    $('a[href="javascript:search()"]').innerHTML = search_svg;
    $('dialog input').addEventListener('input', () => {
      const terms = $('dialog input').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      $('dialog main div').innerHTML = posts.filter(post => terms.every(term => post.text.includes(term)))
        .map(post => `<div><h3><a href="${post.url}">${post.title}</a></h3><p>${excerpt(post.content, terms)}</p></div><hr>`)
        .join('');
    });
    $('dialog').onclick = () => $('dialog').close();
    $('dialog main').onclick = event => event.stopPropagation();
}));

window.search = () => $('dialog').showModal();