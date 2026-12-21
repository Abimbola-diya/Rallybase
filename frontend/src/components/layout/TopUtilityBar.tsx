import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FolderArchive,
  Inbox,
  Mail,
  Settings,
  User,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  DEFAULT_USER_PROFILE,
  useAllOpportunities,
  useWorkspaceStore,
} from '../../store/useWorkspaceStore';
import { getRelativeDeadline, getTimezoneAbbreviation, getUserTimezone } from '../../utils/dateUtils';
import { AccessibleModal } from '../ui/AccessibleModal';
import { Avatar } from '../ui/Avatar';
import { PlatformRole } from '../../types';

interface TopUtilityBarProps {
  onOpenVault: () => void;
  onOpenCalendar: () => void;
}

export const TopUtilityBar: React.FC<TopUtilityBarProps> = ({
  onOpenVault,
  onOpenCalendar,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const activeRole = useWorkspaceStore((state) => state.activeRole);
  const setRole = useWorkspaceStore((state) => state.setRole);
  const rawProfile = useWorkspaceStore((state) => state.userProfile);
  const userProfile = rawProfile ?? DEFAULT_USER_PROFILE;
  const updateUserProfile = useWorkspaceStore((state) => state.updateUserProfile);
  const invitedEmails = useWorkspaceStore((state) => state.invitedEmails) ?? [];
  const sendTeamInvite = useWorkspaceStore((state) => state.sendTeamInvite);
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const vaultItems = useWorkspaceStore((state) => state.vaultItems);
  const selectedInterests = useWorkspaceStore((state) => state.selectedInterests);
  const clearInterests = useWorkspaceStore((state) => state.clearInterests);
  const organizerSubmissions = useWorkspaceStore((state) => state.organizerSubmissions);
  const notificationsReadAt = useWorkspaceStore((state) => state.notificationsReadAt);
  const markNotificationsRead = useWorkspaceStore((state) => state.markNotificationsRead);
  const allOpportunities = useAllOpportunities();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Profile edit form state (initialized when opening modal)
  const [draftName, setDraftName] = useState(userProfile.name);
  const [draftHandle, setDraftHandle] = useState(userProfile.handle);
  const [draftRoleTitle, setDraftRoleTitle] = useState(userProfile.roleTitle);
  const [draftBio, setDraftBio] = useState(userProfile.bio);

  // Invite form state
  const [inviteEmail, setInviteEmail] = useState('');
  const [copiedInviteLink, setCopiedInviteLink] = useState(false);

  const notificationContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!notificationsOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        notificationContainerRef.current &&
        !notificationContainerRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notificationsOpen]);

  const notificationItems = useMemo(() => {
    if (activeRole === 'organizer') {
      return organizerSubmissions
        .filter((s) => s.status === 'pending')
        .slice(0, 5)
        .map((sub) => ({
          id: sub.id,
          title: `${sub.projectTitle} · Pending Review`,
          subtitle: `${sub.teamName} · ${sub.trackName}`,
          tone: 'alert' as const,
          to: '/organizer/submissions',
        }));
    }

    return Object.values(savedWorkspaces)
      .map((ws) => {
        const opp = allOpportunities.find((o) => o.id === ws.opportunityId);
        if (!opp) return null;
        const deadline = getRelativeDeadline(opp.applicationDeadline);
        const mandatoryReqs = opp.requirements.filter((r) => r.mandatory);
        const incompleteCount = mandatoryReqs.filter((r) => !ws.items[r.id]?.completed).length;
        const isApplied = ws.stage === 'applied' || ws.stage === 'results';

        return {
          id: ws.id,
          title: opp.title,
          subtitle: isApplied
            ? 'Application submitted · alerts cleared'
            : incompleteCount > 0
              ? `${incompleteCount} mandatory item${incompleteCount > 1 ? 's' : ''} left · ${deadline.label}`
              : `Checklist ready · ${deadline.label}`,
          tone: isApplied ? ('done' as const) : ('alert' as const),
          to: `/workspaces/${opp.id}`,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .slice(0, 5);
  }, [activeRole, organizerSubmissions, savedWorkspaces, allOpportunities]);

  const alertCount = useMemo(
    () => notificationItems.filter((item) => item.tone === 'alert').length,
    [notificationItems]
  );
  const hasUnreadAlerts = alertCount > 0 && !notificationsReadAt;

  const openProfileModal = () => {
    setDraftName(userProfile.name);
    setDraftHandle(userProfile.handle);
    setDraftRoleTitle(userProfile.roleTitle);
    setDraftBio(userProfile.bio);
    setNotificationsOpen(false);
    setProfileModalOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draftName.trim() || DEFAULT_USER_PROFILE.name;
    const rawHandle = draftHandle.trim() || DEFAULT_USER_PROFILE.handle;
    const cleanedHandle = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;
    updateUserProfile({
      name: cleanedName,
      handle: cleanedHandle,
      roleTitle: draftRoleTitle.trim() || DEFAULT_USER_PROFILE.roleTitle,
      bio: draftBio.trim(),
    });
    setProfileModalOpen(false);
    toast.success('Profile updated', { description: `${cleanedName} (${cleanedHandle})` });
  };

  const shareHandle = userProfile.handle.replace(/^@/, '') || 'rally';
  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/discover?invite=${encodeURIComponent(shareHandle)}`
      : `https://rallybase.app/discover?invite=${encodeURIComponent(shareHandle)}`;

  const handleCopyInviteLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopiedInviteLink(true);
    toast.success('Invite link copied', { description: 'Share with teammates to collaborate.' });
    setTimeout(() => setCopiedInviteLink(false), 2000);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inviteEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      toast.error('Enter a valid email address');
      return;
    }
    sendTeamInvite(trimmed);
    setInviteEmail('');
    toast.success('Teammate invite sent', { description: trimmed });
  };

  const handleRoleChange = (nextRole: PlatformRole) => {
    setRole(nextRole);
    if (nextRole === 'organizer' && !location.pathname.startsWith('/organizer')) {
      navigate('/organizer');
    } else if (nextRole === 'developer' && location.pathname.startsWith('/organizer')) {
      navigate('/discover');
    }
    toast.success(`Switched to ${nextRole === 'organizer' ? 'Organizer' : 'Developer'} mode`);
  };

  const savedCount = Object.keys(savedWorkspaces).length;
  const tzAbbr = getTimezoneAbbreviation();
  const tzName = getUserTimezone();

  return (
    <>
      <div
        ref={notificationContainerRef}
        className="relative z-40 flex items-center justify-end gap-2 px-4 sm:px-8 lg:px-10 pt-3.5 pb-1 flex-shrink-0"
      >
        {/* Profile Trigger */}
        <button
          type="button"
          onClick={openProfileModal}
          className="px-2.5 h-9 rounded-xl text-[13px] font-semibold text-[#FF2E93] hover:text-[#D91B78] hover:bg-[#FFF0F7] transition-colors active:scale-[0.97] whitespace-nowrap"
        >
          Profile
        </button>

        {/* Invite Pill */}
        <button
          type="button"
          onClick={() => {
            setNotificationsOpen(false);
            setInviteModalOpen(true);
          }}
          className="h-9 px-3.5 rounded-xl bg-[#F4F4F6] hover:bg-[#EAEAEF] text-[#18181B] text-[13px] font-medium inline-flex items-center gap-2 transition-colors active:scale-[0.97] whitespace-nowrap"
        >
          <UserPlus aria-hidden="true" className="w-4 h-4 stroke-[1.85]" />
          <span>Invite</span>
        </button>

        {/* Settings Button */}
        <button
          type="button"
          onClick={() => {
            setNotificationsOpen(false);
            setSettingsModalOpen(true);
          }}
          aria-label="Open settings"
          title="Settings"
          className="w-9 h-9 rounded-xl bg-[#F4F4F6] hover:bg-[#EAEAEF] text-[#18181B] inline-flex items-center justify-center transition-colors active:scale-[0.97] flex-shrink-0"
        >
          <Settings aria-hidden="true" className="w-[17px] h-[17px] stroke-[1.85]" />
        </button>

        {/* Notification Bar Toggle */}
        <button
          type="button"
          onClick={() => setNotificationsOpen((prev) => !prev)}
          aria-label="Toggle notification bar"
          aria-expanded={notificationsOpen}
          title="Notifications"
          className={`relative w-9 h-9 rounded-xl border inline-flex items-center justify-center transition-colors active:scale-[0.97] flex-shrink-0 ${
            notificationsOpen
              ? 'border-[#18181B]/20 bg-[#F4F4F6] text-[#18181B]'
              : 'border-black/[0.08] bg-white hover:bg-[#F4F4F6] text-[#18181B]'
          }`}
        >
          <Bell aria-hidden="true" className="w-[17px] h-[17px] stroke-[1.85]" />
          {hasUnreadAlerts && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF2E93] ring-2 ring-white"
            />
          )}
        </button>

        {/* Circular Profile Pic */}
        <button
          type="button"
          onClick={openProfileModal}
          aria-label={`Open profile for ${userProfile.name}`}
          title={`${userProfile.name} (${userProfile.handle})`}
          className="w-9 h-9 rounded-full overflow-hidden ring-1 ring-black/10 hover:ring-[#FF2E93]/60 transition-all active:scale-[0.97] flex-shrink-0"
        >
          <Avatar
            src={userProfile.avatarUrl}
            name={userProfile.name}
            sizeClass="w-9 h-9 rounded-full"
          />
        </button>

        {/* Notification Bar Dropdown */}
        {notificationsOpen && (
          <div
            role="region"
            aria-label="Notification bar"
            className="absolute right-4 sm:right-8 lg:right-10 top-full mt-2 w-[min(92vw,360px)] bg-white rounded-2xl border border-black/[0.08] shadow-[0_18px_48px_rgba(9,3,25,0.12)] overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-black/[0.06] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold text-[#18181B]">Notifications</span>
                {alertCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#FFF0F7] text-[#FF2E93] text-[11px] font-semibold tabular-nums">
                    {alertCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {hasUnreadAlerts && (
                  <button
                    type="button"
                    onClick={markNotificationsRead}
                    className="text-[11px] font-medium text-[#52525B] hover:text-[#18181B] transition-colors"
                  >
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen(false);
                    navigate(activeRole === 'organizer' ? '/organizer/submissions' : '/notifications');
                  }}
                  className="text-[11px] font-semibold text-[#FF2E93] hover:text-[#D91B78] inline-flex items-center gap-0.5 transition-colors"
                >
                  <span>View all</span>
                  <ArrowRight aria-hidden="true" className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="max-h-[320px] overflow-y-auto divide-y divide-black/[0.05]">
              {notificationItems.length === 0 ? (
                <div className="px-4 py-8 text-center space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-[#F4F4F6] text-[#52525B] flex items-center justify-center mx-auto">
                    <Bell aria-hidden="true" className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-medium text-[#18181B]">You&apos;re all caught up</p>
                  <p className="text-[11px] text-[#52525B]">
                    Save an opportunity to activate deadline and deliverable alerts.
                  </p>
                </div>
              ) : (
                notificationItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      markNotificationsRead();
                      setNotificationsOpen(false);
                      navigate(item.to);
                    }}
                    className="w-full px-4 py-3 text-start hover:bg-[#F8F8FA] transition-colors flex items-start gap-3"
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        item.tone === 'done'
                          ? 'bg-emerald-50 text-emerald-700'
                          : activeRole === 'organizer'
                            ? 'bg-[#EFE6FF] text-[#6B35EC]'
                            : 'bg-[#FFF0F7] text-[#FF2E93]'
                      }`}
                    >
                      {item.tone === 'done' ? (
                        <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                      ) : activeRole === 'organizer' ? (
                        <Inbox aria-hidden="true" className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle aria-hidden="true" className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-[12px] font-semibold text-[#18181B] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#52525B] line-clamp-2">{item.subtitle}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Profile Modal */}
      <AccessibleModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        titleId="top-profile-modal-title"
        descriptionId="top-profile-modal-desc"
        maxWidthClass="max-w-lg"
        title="Profile"
        description="Manage your builder identity and workspace shortcuts."
        icon={<User className="w-4 h-4 stroke-[1.85]" />}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setProfileModalOpen(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="top-profile-form"
              className="btn-tactile-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Save profile
            </button>
          </div>
        }
      >
        <form id="top-profile-form" onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8F8FA] border border-black/[0.06] flex-wrap sm:flex-nowrap">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <Avatar
                src={userProfile.avatarUrl}
                name={userProfile.name}
                sizeClass="w-14 h-14 rounded-full ring-2 ring-white shadow-sm shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-[#18181B] truncate">{userProfile.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#EFE6FF] text-[#6B35EC] text-[11px] font-semibold capitalize">
                    {activeRole}
                  </span>
                </div>
                <p className="text-xs text-[#52525B] truncate">{userProfile.handle}</p>
                <p className="text-[11px] text-[#71717A] mt-0.5">
                  {savedCount} active workspace{savedCount === 1 ? '' : 's'} · {vaultItems.length} vault snippets
                </p>
              </div>
            </div>

            <button
              type="button"
              data-profile-vault-button
              onClick={() => {
                setProfileModalOpen(false);
                onOpenVault();
              }}
              className="btn-tactile-secondary px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <FolderArchive aria-hidden="true" className="w-3.5 h-3.5 text-[#52525B]" />
              <span>Reusable Vault</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-[#18181B]">Display name</span>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Mayowa"
                className="w-full h-10 px-3 rounded-xl bg-[#F4F4F6] text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#18181B]/15"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-[#18181B]">Handle</span>
              <input
                type="text"
                value={draftHandle}
                onChange={(e) => setDraftHandle(e.target.value)}
                placeholder="@mayowadev"
                className="w-full h-10 px-3 rounded-xl bg-[#F4F4F6] text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#18181B]/15"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[#18181B]">Role / specialty</span>
            <input
              type="text"
              value={draftRoleTitle}
              onChange={(e) => setDraftRoleTitle(e.target.value)}
              placeholder="Full-Stack Developer"
              className="w-full h-10 px-3 rounded-xl bg-[#F4F4F6] text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#18181B]/15"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[#18181B]">Bio</span>
            <textarea
              rows={3}
              value={draftBio}
              onChange={(e) => setDraftBio(e.target.value)}
              placeholder="What are you building?"
              className="w-full p-3 rounded-xl bg-[#F4F4F6] text-sm text-[#18181B] resize-none focus:outline-none focus:ring-2 focus:ring-[#18181B]/15"
            />
          </label>
        </form>
      </AccessibleModal>

      {/* Invite Modal */}
      <AccessibleModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        titleId="top-invite-modal-title"
        descriptionId="top-invite-modal-desc"
        maxWidthClass="max-w-lg"
        title="Invite teammates"
        description="Bring collaborators into your hackathon & grant workspaces."
        icon={<UserPlus className="w-4 h-4 stroke-[1.85]" />}
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#18181B] block">Shareable invite link</span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                aria-label="Shareable invite link"
                className="flex-1 h-10 px-3 rounded-xl bg-[#F4F4F6] text-xs font-mono text-[#52525B] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyInviteLink}
                className="btn-tactile-secondary h-10 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 flex-shrink-0"
              >
                {copiedInviteLink ? (
                  <>
                    <Check aria-hidden="true" className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <form onSubmit={handleSendInvite} className="space-y-2">
            <span className="text-xs font-semibold text-[#18181B] block">Invite by email</span>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Mail
                  aria-hidden="true"
                  className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2"
                />
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@example.com"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F4F4F6] text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#18181B]/15"
                />
              </div>
              <button
                type="submit"
                className="btn-tactile-primary h-10 px-4 rounded-xl text-xs font-semibold flex-shrink-0"
              >
                Send invite
              </button>
            </div>
          </form>

          {invitedEmails.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#18181B] block">
                Pending invites ({invitedEmails.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {invitedEmails.map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F4F6] text-xs font-medium text-[#18181B]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF2E93]" />
                    {email}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </AccessibleModal>

      {/* Settings Modal */}
      <AccessibleModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        titleId="top-settings-modal-title"
        descriptionId="top-settings-modal-desc"
        maxWidthClass="max-w-lg"
        title="Settings"
        description="Configure your workspace role, calendar sync, and discovery preferences."
        icon={<Settings className="w-4 h-4 stroke-[1.85]" />}
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#18181B] block">Platform role</span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F4F4F6]">
              <button
                type="button"
                onClick={() => handleRoleChange('developer')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  activeRole === 'developer'
                    ? 'bg-white text-[#18181B] shadow-sm'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                Developer / Builder
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange('organizer')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  activeRole === 'organizer'
                    ? 'bg-[#18181B] text-white shadow-sm'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                Organizer Studio
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F8F8FA] border border-black/[0.06] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white border border-black/[0.06] flex items-center justify-center flex-shrink-0">
                <Clock aria-hidden="true" className="w-4 h-4 text-[#18181B]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#18181B]">Local timezone</p>
                <p className="text-[11px] text-[#52525B] truncate">
                  {tzAbbr} · {tzName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSettingsModalOpen(false);
                onOpenCalendar();
              }}
              className="btn-tactile-secondary px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 flex-shrink-0"
            >
              <Calendar aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Calendar sync</span>
            </button>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F8F8FA] border border-black/[0.06] flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#18181B]">Discovery interest filters</p>
              <p className="text-[11px] text-[#52525B]">
                {selectedInterests.length > 0
                  ? `${selectedInterests.length} active tag${selectedInterests.length === 1 ? '' : 's'}: ${selectedInterests.join(', ')}`
                  : 'No active interest boosts applied'}
              </p>
            </div>
            {selectedInterests.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearInterests();
                  toast.success('Interest filters cleared');
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white border border-black/[0.08] text-[#18181B] hover:bg-[#F4F4F6]"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </AccessibleModal>
    </>
  );
};
