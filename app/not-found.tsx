import SiteLayout from './(site)/layout';
import NotFound from './(site)/not-found';

export { metadata } from './(site)/not-found';

/** For addresses outside the site's frame, such as a film that the player cannot find. */
export default function RootNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
