import type { User } from "@/lib/types";

type AvatarProps = {
  user: Pick<User, "name" | "avatar_url">;
  size?: "sm" | "md";
};

export function Avatar({ user, size = "md" }: AvatarProps) {
  const sizeClass = size === "sm" ? "h-8 w-8 text-sm" : "h-11 w-11 text-base";

  if (user.avatar_url) {
    return (
      <img
        src={user.avatar_url}
        alt={user.name}
        className={`${sizeClass} rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full bg-leaf text-white`}
    >
      {user.name.slice(0, 1)}
    </span>
  );
}
