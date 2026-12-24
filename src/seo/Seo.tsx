import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { signal, contactClick } from './events';
import { services } from '../data/services';
import { headTags, normalizePath, publicRoutes } from './metadata';
import { isAboutPreview } from '../data/aboutStory';

export default function Seo() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const path = normalizePath(pathname);
    if (!publicRoutes.includes(path) || import.meta.env.BASE_URL !== '/')
      return;
    const service = services.find((item) => item.path === path);
    if (service)
      signal(
        service.category === 'Wedding' ? 'wedding_visit' : 'portrait_visit',
      );
    document.addEventListener('click', contactClick, true);
    return () => document.removeEventListener('click', contactClick, true);
  }, [pathname]);

  useEffect(() => {
    const tags = headTags(pathname, {
      privateBuild: import.meta.env.BASE_URL !== '/',
      editing: new URLSearchParams(search).get('edit') === '1',
      aboutPreview:
        isAboutPreview && ['/', '/about'].includes(normalizePath(pathname)),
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
