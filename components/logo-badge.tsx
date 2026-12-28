import { Image } from 'react-native';

/** The logo on its own blue, so that the white branches show over any liturgical colour. */
export function LogoBadge({ size = 64 }: { size?: number }) {
  return (
    <Image
      source={require('@/assets/images/logo-badge.png')}
      accessible={false}
      style={{ width: size, height: size, borderRadius: size / 2 }}
    />
  );
}
