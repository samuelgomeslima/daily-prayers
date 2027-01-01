// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'sun.max.fill': 'wb-sunny',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'circle.grid.3x3.fill': 'apps',
  'bubble.left.and.bubble.right.fill': 'forum',
  'book.fill': 'menu-book',
  'building.columns.fill': 'church',
  'hands.sparkles.fill': 'blur-circular',
  'square.and.pencil': 'note-alt',
  'gearshape.fill': 'settings',
  'person.crop.circle.fill': 'account-circle',
  'checkmark.circle.fill': 'check-circle',
  'info.circle.fill': 'info',
  'xmark.circle.fill': 'close',
  calendar: 'calendar-month',
  'heart.fill': 'favorite',
  sparkles: 'blur-circular',
  'chevron.right.circle': 'chevron-right',
  'arrow.up.right': 'arrow-outward',
  'play.circle.fill': 'play-circle',
  'chevron.up.circle.fill': 'arrow-circle-up',
  'chevron.down.circle': 'arrow-circle-down',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  const iconStyle: StyleProp<TextStyle> = [
    {
      height: size,
      lineHeight: size,
      textAlign: 'center',
      width: size,
    },
    style,
  ];

  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={iconStyle} />;
}
