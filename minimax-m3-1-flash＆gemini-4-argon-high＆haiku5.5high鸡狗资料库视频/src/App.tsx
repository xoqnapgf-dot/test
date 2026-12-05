import { useFonts } from './lib/fonts';
import { WikiStyle } from './components/SiteChrome';
import { Player } from './video/Player';

export default function App() {
  useFonts();
  return (
    <>
      <WikiStyle />
      <Player />
    </>
  );
}
