const $ = id => document.querySelector(id);

document.body.style.colorScheme = localStorage.getItem('theme') || 'light dark';

window.toggle = () => {
  const light = localStorage.theme ? localStorage.theme == 'light' : matchMedia('(prefers-color-scheme: light)').matches;
  localStorage.theme = document.body.style.colorScheme = light ? 'dark' : 'light';
};

window.search = async () => {
  $('dialog').showModal();
  window.posts = JSON.parse(localStorage.posts || null) || await fetch($('dialog').dataset.searchUrl).then(response => response.json());
  localStorage.posts = JSON.stringify(posts);
  for (let post of window.posts)
    post.text = [post.title, post.content].concat(post.categories || []).concat(post.tags || []).join(' ').toLowerCase();
  $('dialog').onclick = ({target, currentTarget}) => (target == currentTarget) ? $('dialog').close() : '';
};

$('dialog input').oninput = ({target}) => {
  const regex = new RegExp(RegExp.escape(target.value.trim()), 'i');
  const mark = str => str.replace(regex, text => `<mark>${text}</mark>`);
  $('dialog main div').innerHTML = window.posts ? window.posts.filter(({text}) => regex.test(text)).map(({title, text, content, url, date, time}) => `<article onclick="location.href='${url}'">
    <header><a>${mark(title)}</a><time datetime="${date}">${new Date(date).toDateString().slice(4, 15)}</time></header>
    <div>${mark(content.slice(Math.max(0, content.search(regex) - 60)).slice(0, 180))}</div>
  </article>`).join('') : '<article>Loading ...</article>';
};
