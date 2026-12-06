"use client";

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  useSuspenseProfile,
  useUpdateProfileName,
  useUpdateProfileUsername,
} from '@/features/profile/hooks/use-profile';
import {
  CalendarDaysIcon,
  CheckIcon,
  CopyIcon,
  KeyRoundIcon,
  MailIcon,
  MessageCircleIcon,
  UserRoundIcon,
} from 'lucide-react';
import { ProfileImageEditor } from '@/features/profile/components/profile-image-editor';
import { toast } from '@/components/ui/toast';
import {
  normalizeUsername,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_PATTERN,
} from '@/features/auth/username';
import { PUBLIC_NAME_MAX_LENGTH } from '@/features/profile/constants';

export function Profile() {
  const { data: profile } = useSuspenseProfile();
  const updateName = useUpdateProfileName();
  const updateUsername = useUpdateProfileUsername();
  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(profile.username);
  const createdAt = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'long',
  }).format(profile.createdAt);
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `My Gemezy profile: @${profile.username}`,
  )}`;

  const copyAccountId = async () => {
    await navigator.clipboard.writeText(profile.publicId);
    toast.success('Account ID copied');
  };

  const saveName = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const updatedName = name.trim();

    if (!updatedName || updatedName.length > PUBLIC_NAME_MAX_LENGTH || updatedName === profile.name) return;

    updateName.mutate(
      { name: updatedName },
      {
        onSuccess: ({ name: savedName }) => {
          setName(savedName);
          toast.success('Public name updated');
        },
        onError: () => toast.error('Could not update your public name'),
      },
    );
  };

  const saveUsername = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const updatedUsername = normalizeUsername(username);

    if (
      updatedUsername.length < USERNAME_MIN_LENGTH ||
      updatedUsername.length > USERNAME_MAX_LENGTH ||
      !USERNAME_PATTERN.test(updatedUsername) ||
      updatedUsername === profile.username
    ) return;

    updateUsername.mutate(
      { username: updatedUsername },
      {
        onSuccess: ({ username: savedUsername }) => {
          setUsername(savedUsername);
          toast.success('Username updated');
        },
        onError: (error) =>
          toast.error(
            error.message.toLowerCase().includes('username is taken')
              ? 'Username is taken'
              : 'Could not update your username',
          ),
      },
    );
  };

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:space-y-8 sm:p-6 md:p-10">
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Account</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Profile</h1>
      </header>

      <section className="rounded-lg border bg-card p-4 text-card-foreground sm:p-6">
        <div className="flex flex-wrap items-center gap-4 sm:gap-5">
          <ProfileImageEditor image={profile.image} name={profile.name} />
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="truncate text-xl font-semibold sm:text-2xl">{profile.name}</h2>
            <p className="truncate text-sm text-primary">@{profile.username}</p>
            <p className="truncate text-muted-foreground">{profile.email}</p>
          </div>
          <Badge variant={profile.emailVerified ? 'default' : 'secondary'}>
            {profile.emailVerified ? <><CheckIcon /> Verified email</> : 'Email not verified'}
          </Badge>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Account details</h2>
        <div className="divide-y rounded-lg border bg-card text-card-foreground">
          <form onSubmit={saveName} className="flex flex-wrap items-end gap-3 p-4">
            <UserRoundIcon className="mb-1 hidden size-5 text-muted-foreground sm:block" />
            <div className="w-full min-w-0 flex-1 space-y-1.5 sm:min-w-48">
              <label htmlFor="profile-public-name" className="text-sm text-muted-foreground">
                Public name
              </label>
              <input
                id="profile-public-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={PUBLIC_NAME_MAX_LENGTH}
                required
                minLength={1}
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
                disabled={updateName.isPending}
                className="min-h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-9"
              />
            </div>
            <Button
              type="submit"
              className="min-h-11 w-full sm:w-auto"
              disabled={
                updateName.isPending ||
                !name.trim() ||
                name.length > PUBLIC_NAME_MAX_LENGTH ||
                name.trim() === profile.name
              }
            >
              {updateName.isPending ? 'Saving...' : 'Save public name'}
            </Button>
          </form>
          <form onSubmit={saveUsername} className="flex flex-wrap items-end gap-3 p-4">
            <UserRoundIcon className="mb-1 hidden size-5 text-muted-foreground sm:block" />
            <div className="w-full min-w-0 flex-1 space-y-1.5 sm:min-w-48">
              <label htmlFor="profile-username" className="text-sm text-muted-foreground">
                Username
              </label>
              <input
                id="profile-username"
                name="username"
                type="text"
                autoComplete="username"
                maxLength={USERNAME_MAX_LENGTH}
                required
                minLength={USERNAME_MIN_LENGTH}
                value={username}
                onChange={(event) => setUsername(event.currentTarget.value)}
                disabled={updateUsername.isPending}
                className="min-h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-9"
              />

            </div>
            <Button
              type="submit"
              className="min-h-11 w-full sm:w-auto"
              disabled={
                updateUsername.isPending ||
                username.length < USERNAME_MIN_LENGTH ||
                username.length > USERNAME_MAX_LENGTH ||
                !USERNAME_PATTERN.test(username) ||
                normalizeUsername(username) === profile.username
              }
            >
              {updateUsername.isPending ? 'Saving...' : 'Save username'}
            </Button>
          </form>
          <div className="flex flex-wrap items-center gap-3 p-4">
            <KeyRoundIcon className="size-5 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted-foreground">Gemezy account ID</p>
              <p className="break-all font-mono font-medium">{profile.publicId}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 sm:size-8"
              title="Copy account ID"
              aria-label="Copy account ID"
              onClick={copyAccountId}
            >
              <CopyIcon />
            </Button>
            <a
              className={`${buttonVariants({ variant: 'outline' })} min-h-11 w-full sm:w-auto`}
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircleIcon />
              Share on WhatsApp
            </a>
          </div>
          <div className="flex min-w-0 items-start gap-3 p-4">
            <MailIcon className="size-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Email address</p>
              <p className="font-medium">{profile.email}</p>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-3 p-4">
            <CalendarDaysIcon className="size-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Member since</p>
              <p className="font-medium">{createdAt}</p>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-3 p-4">
            <KeyRoundIcon className="size-5 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">Sign-in methods</p>
              <p className="font-medium">
                {profile.accounts
                  .map(({ providerId }) => providerId === 'credential' ? 'Email and password' : providerId)
                  .join(', ') || 'No sign-in method available'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}