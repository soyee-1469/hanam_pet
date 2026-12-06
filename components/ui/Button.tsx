import { Pressable, View, Text, StyleSheet, type ViewStyle } from 'react-native'
import { Colors, Shadows } from '../../constants/Colors'
import { Type, TypeStyle } from '../../constants/Typography'

type ButtonProps = {
  label: string
  onPress: () => void
  /** disabled여도 탭 시 안내 등 */
  onDisabledPress?: () => void
  disabled?: boolean
  style?: ViewStyle
  /** Primary만 — CTA 주목도 강화 */
  emphasized?: boolean
  /**
   * Primary만 — 미선택(옵션 미선택과 동일 톤)
   * Colors.unselected(=border) 테두리, inactive 비활성과 구분
   */
  unselected?: boolean
}

export function PrimaryButton({
  label,
  onPress,
  onDisabledPress,
  disabled,
  style,
  emphasized,
  unselected,
}: ButtonProps) {
  const showUnselected = !!unselected && !disabled
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled && !onDisabledPress}
      onPress={() => {
        if (disabled) {
          onDisabledPress?.()
          return
        }
        onPress()
      }}
      android_ripple={{ color: 'transparent' }}
      style={({ pressed }) => [
        styles.primaryPressable,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabledWrap,
        style,
      ]}
    >
      <View
        style={[
          styles.primaryInner,
          emphasized && !showUnselected && styles.primaryEmphasized,
          showUnselected && styles.primaryUnselected,
          disabled && styles.primaryDisabled,
        ]}
        dataSet={{ fit: 'btn' }}
        collapsable={false}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          dataSet={{ fit: 'label' }}
          style={[
            styles.primaryText,
            showUnselected && styles.primaryTextUnselected,
            disabled && styles.primaryTextDisabled,
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  )
}

export function SecondaryButton({ label, onPress, disabled, style }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      android_ripple={{ color: 'transparent' }}
      style={({ pressed }) => [
        pressed && !disabled && styles.pressed,
        disabled && styles.disabledWrap,
        style,
      ]}
    >
      <View
        style={[styles.secondaryInner, disabled && styles.secondaryDisabled]}
        collapsable={false}
      >
        <Text
          style={[styles.secondaryText, disabled && styles.secondaryTextDisabled]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  )
}

/** Outline / ghost — 보조 CTA 위계용 */
export function GhostButton({ label, onPress, disabled, style }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      android_ripple={{ color: 'transparent' }}
      style={({ pressed }) => [
        pressed && !disabled && styles.ghostPressed,
        disabled && styles.disabledWrap,
        style,
      ]}
    >
      <View
        style={[styles.ghostInner, disabled && styles.ghostDisabled]}
        collapsable={false}
      >
        <Text style={[styles.ghostText, disabled && styles.ghostTextDisabled]}>
          {label}
        </Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.92,
  },
  ghostPressed: {
    opacity: 0.7,
  },
  disabledWrap: {
    opacity: 1,
  },
  primaryPressable: {
    alignSelf: 'stretch',
    width: '100%',
    maxWidth: '100%',
  },
  primaryInner: {
    height: 56,
    width: '100%',
    borderRadius: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.buttonPrimaryBg,
    ...Shadows.elevation,
  },
  primaryEmphasized: {
    height: 56,
    backgroundColor: Colors.primary,
  },
  /** 미선택 — 면·테두리 Colors.unselected(=border), 글자 textSecondary */
  primaryUnselected: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.unselected,
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryDisabled: {
    backgroundColor: Colors.inactive,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryText: {
    ...TypeStyle.button,
    lineHeight: 24,
    color: Colors.buttonPrimaryText,
    textAlign: 'center',
    maxWidth: '100%',
  },
  primaryTextUnselected: {
    color: Colors.textSecondary,
  },
  primaryTextDisabled: {
    color: Colors.inactiveText,
  },
  secondaryInner: {
    height: 56,
    width: '100%',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.buttonSecondaryBg,
    borderWidth: 1.5,
    borderColor: Colors.cocoa,
    },
  secondaryDisabled: {
    backgroundColor: Colors.inactive,
    borderColor: Colors.inactive,
  },
  secondaryText: {
    ...TypeStyle.button,
    lineHeight: 24,
    color: Colors.buttonSecondaryText,
    textAlign: 'center',
  },
  secondaryTextDisabled: {
    color: Colors.inactiveText,
  },
  ghostInner: {
    height: 48,
    width: '100%',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.unselected,
  },
  ghostDisabled: {
    borderColor: Colors.inactive,
  },
  ghostText: {
    fontSize: Type.body,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  ghostTextDisabled: {
    color: Colors.inactiveText,
  },
})
