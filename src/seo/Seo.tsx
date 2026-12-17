import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { headTags } from './metadata';

export default function Seo() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const tags = headTags(pathname, {
      privateBuild: import.meta.env.BASE_URL !== '/',
      editing: new URLSearchParams(search).get('edit') === '1',
    });
    const previous = document.head.querySelectorAll('[data-site-seo]');
    const next = document.createDocumentFragment();
    for (const { tag, attributes, text } of tags) {
      const element = document.createElement(tag);
      element.setAttribute('data-site-seo', '');
      for (const [name, value] of Object.entries(attributes ?? {})) {
        element.setAttribute(name, value);
      }
      if (text) element.textContent = text;
      next.append(element);
    }
    previous.forEach((element) => element.remove());
    document.head.append(next);
  }, [pathname, search]);
  return null;
}
