export interface AccountPageData {
  title: string;
  description: string;
  demoNotice: string;
  avatar: {
    changeLabel: string;
    uploadingLabel: string;
    hint: string;
    maxSizeMb: number;
  };
  dangerZone: {
    title: string;
    description: string;
    actionLabel: string;
    confirmText: string;
  };
}

export const accountPageData: AccountPageData = {
  title: 'Account settings',
  description: 'Manage your profile, password, and account preferences.',
  demoNotice:
    'Profile, password, and account deletion actions are disabled in demo mode. Set NEXT_PUBLIC_DEMO_MODE=false to enable them.',
  avatar: {
    changeLabel: 'Change avatar',
    uploadingLabel: 'Uploading...',
    hint: 'JPG, PNG, or WebP. Max 2MB.',
    maxSizeMb: 2,
  },
  dangerZone: {
    title: 'Danger zone',
    description: 'Irreversible and destructive actions.',
    actionLabel: 'Delete account',
    confirmText: 'This permanently deletes your account, profile, and subscription data. Continue?',
  },
};
