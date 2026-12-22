for (const file of ['pruner_main.js','bg_play.js']) {
  const tag = document.createElement('script');
  tag.src = browser.runtime.getURL(file);
  tag.async = false;
  tag.onload = () => tag.remove();
  document.documentElement.append(tag);
}
