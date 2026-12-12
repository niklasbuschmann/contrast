const $ = id => document.querySelector(id);

document.body.style.colorScheme = localStorage.getItem('theme') || 'light dark';

window.toggle = () => {
  const light = localStorage.theme ? localStorage.theme == 'light' : matchMedia('(prefers-color-scheme: light)').matches;
  localStorage.theme = document.body.style.colorScheme = light ? 'dark' : 'light';
};

window.search = async () => {
  $('dialog').showModal();
  const posts = JSON.parse(localStorage.posts || null) || await fetch($('dialog').dataset.searchUrl).then(response => response.json());
  posts.forEach(post => {
    post.time = new Date(post.date).toLocaleDateString('en-US', {month: 'short', year: 'numeric'});
    post.text = [post.title, post.content].concat(post.categories || []).concat(post.tags || []).join(' ').toLowerCase();
    post.extract = regex => post.content.slice(Math.max(0, post.content.search(regex) - 60), Math.max(0, post.content.search(regex) - 60)  + 180);
  });
  $('dialog input').oninput = ({target}) => {
    const regex = new RegExp(RegExp.escape(target.value.trim()), 'i');
    const mark = str => str.replace(regex, text => `<mark>${text}</mark>`);
    $('dialog main div').innerHTML = posts.filter(post => regex.test(post.text))
      .map(({title, extract, url, date, time}) => `<article onclick="location.href='${url}'">
        <header><a>${mark(title)}</a><time datetime="${date}">${time}</time></header>
        <div>${mark(extract(regex))}</div>
      </article>`).join('');
  };
  $('dialog').onclick = ({target, currentTarget}) => {
    if (target == currentTarget) $('dialog').close();
  };
  localStorage.posts = JSON.stringify(posts);
};
