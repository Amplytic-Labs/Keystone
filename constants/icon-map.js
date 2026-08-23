/**
 * Lucide → Material Community Icons mapping
 *
 * Used during migration from lucide-react-native to react-native-vector-icons.
 * Maps every lucide icon used in the HRMS app to its closest Material Community equivalent.
 *
 * All icons default to the "material-community" provider.
 * Usage: <Icon icon={LUCIDE_MAP['star']} size={22} color={colors.primary} />
 *        → <Icon icon="material-community:star" ... />
 */

export const LUCIDE_MAP = {
  // Navigation & UI
  'menu':            'menu',
  'bell':            'bell-outline',
  'search':          'magnify',
  'filter':          'filter-outline',
  'plus':            'plus',
  'x':               'close',
  'chevron-down':    'chevron-down',
  'chevron-up':      'chevron-up',
  'chevron-right':   'chevron-right',
  'chevron-left':    'chevron-left',
  'arrow-left':      'arrow-left',
  'arrow-right':     'arrow-right',
  'check':           'check',
  'more-horizontal': 'dots-horizontal',
  'more-vertical':   'dots-vertical',

  // Dashboard & Layout
  'layout-dashboard':  'view-dashboard-outline',
  'bar-chart-3':       'chart-bar',
  'trending-up':       'trending-up',
  'flame':             'fire',
  'info':              'information-outline',

  // Calendar & Time
  'calendar':          'calendar',
  'calendar-days':     'calendar-month',
  'calendar-clock':    'calendar-clock',
  'calendar-check':    'calendar-check',
  'clock':             'clock-outline',
  'clock-3':           'clock-outline',

  // Leave & Status
  'check-circle':      'check-circle',
  'check-circle-2':    'check-circle-outline',
  'star':              'star',
  'party-popper':      'party-popper',
  'palmtree':          'palm-tree',
  'clipboard-check':   'clipboard-check-outline',

  // User & People
  'user':              'account-outline',
  'user-circle':       'account-circle-outline',
  'user-cog':          'account-cog-outline',
  'user-round-plus':   'account-plus-outline',
  'users':             'account-group-outline',
  'users-round':       'account-group-outline',

  // Work & Actions
  'fingerprint':       'fingerprint',
  'pencil':            'pencil-outline',
  'download':          'download',
  'upload':            'upload',
  'shield-check':      'shield-check-outline',
  'award':             'award-outline',
  'sliders-horizontal':'tune',

  // Finance
  'wallet':            'wallet-outline',
  'dollar-sign':       'currency-usd',

  // Devices & Assets
  'monitor':           'monitor',
  'laptop':            'laptop',
  'smartphone':        'cellphone',
  'package':           'package-variant-closed',
  'archive':           'archive-outline',

  // Communication
  'megaphone':         'bullhorn-outline',
  'message-circle':    'message-outline',
  'message-square':    'message-text-outline',

  // Documents
  'file-text':         'file-document-outline',

  // Location
  'map-pin':           'map-marker',

  // Theme
  'sun':               'white-balance-sunny',
  'moon':              'moon-waning-crescent',

  // Special: ChevronDownIcon / ChevronUpIcon (internal RN primitives)
  'chevron-down-icon': 'chevron-down',
  'chevron-up-icon':   'chevron-up',
};

/**
 * Quick helper: returns "material-community:<mapped-name>"
 * If no mapping found, returns "material-community:<original>" as fallback.
 */
export function lucideToMaterial(lucideName) {
  const mapped = LUCIDE_MAP[lucideName] || lucideName;
  return `material-community:${mapped}`;
}
