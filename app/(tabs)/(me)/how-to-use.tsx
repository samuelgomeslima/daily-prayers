import { HowToUseVideo } from '@/components/how-to-use-video';
import ParallaxScrollView from '@/components/parallax-scroll-view';

/** Goes out by link, so it must open for anyone, without an account. */
export default function HowToUseScreen() {
  return (
    <ParallaxScrollView>
      <HowToUseVideo />
    </ParallaxScrollView>
  );
}
