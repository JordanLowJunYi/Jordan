import React, { lazy, Suspense, useEffect } from 'react';
import Hero from './elements/Hero';
import MenuButton from './elements/Menu/MenuButton';
import ProjectSection from './elements/Sections/ProjectSection';
import Highlights from './elements/Sections/Highlights/Highlights';
import Testimonials from './elements/Sections/Testimonials';
import { sections } from '../content/siteContent';
import { homePage } from '../content/pages';

// The music switch and its song load after the page, in their own chunk.
const HomeMusic = lazy(() => import('./elements/HomeMusic/HomeMusic'));

const Doux: React.FC = () => {
  // Every other page has its own title, so a visit that starts there must set
  // this one when it comes home.
  useEffect(() => {
    document.title = homePage.title;
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>

      <main id="main-content">
        <Hero />

        {sections.map((section) => (
          <div id={section.id} key={section.id}>
            {section.kind === 'projects' ? (
              <ProjectSection section={section} />
            ) : section.kind === 'testimonials' ? (
              <Testimonials section={section} />
            ) : (
              <Highlights section={section} />
            )}
          </div>
        ))}
      </main>

      <MenuButton />

      {/* fallback={null}: never swap the page for the loading screen */}
      <Suspense fallback={null}>
        <HomeMusic />
      </Suspense>
    </>
  );
};

export default Doux;
