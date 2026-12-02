// Runtime validation coverage for: landing-page navigation and section content
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('landing page', () => {
  it('renders every section linked from the main navigation', () => {
    const markup = renderToStaticMarkup(React.createElement(App));

    ['hero', 'features', 'pdf-guide', 'comparison', 'faqs', 'contributors', 'contact'].forEach((id) => {
      expect(markup).toContain(`id="${id}"`);
      expect(markup).toContain(`href="#${id}"`);
    });
  });

  it('provides a controllable mobile menu and collapsed FAQ controls', () => {
    const markup = renderToStaticMarkup(React.createElement(App));

    expect(markup).toContain('aria-controls="primary-navigation"');
    expect(markup).toContain('aria-expanded="false"');
    expect(markup).toContain('Is the extension safe?');
    expect(markup).toContain('Is the extension free?');
    expect(markup).toContain('Is the extension easy to use?');
  });

  it('keeps touch-readable feature details and contributor contact links in the page', () => {
    const markup = renderToStaticMarkup(React.createElement(App));

    expect(markup).toContain('Advance short format blocking system');
    expect(markup).toContain('Realtime tracking system');
    expect(markup).toContain('Analytics');
    expect(markup).toContain('mailto:pratapsinghmanav2006@gmail.com');
    expect(markup).toContain('mailto:ashishguptaknw96@gmail.com');
  });
});
