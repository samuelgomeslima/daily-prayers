import { HowToUseVideos } from '@/components/how-to-use-videos';
import ParallaxScrollView from '@/components/parallax-scroll-view';

/** Goes out by link, so it must open for anyone, without an account. */
export default function HowToUseScreen() {
  return (
    <ParallaxScrollView>
      <HowToUseVideos />
    </ParallaxScrollView>
  );
}
