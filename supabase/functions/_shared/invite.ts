// The group code inside an invite link (t.me/<bot>?start=c_<code>) or a bare "c_<code>" a student pasted.
// Telegram drops the start code now and then (Menu button pressed instead of START, some clients),
// so the bot also accepts the link sent as a plain message.
export const inviteCodeIn = (text: string): string | undefined =>
  text.match(/(?:^|[^a-z0-9_])c_([a-f0-9]{12})(?![a-z0-9])/i)?.[1]?.toLowerCase();
